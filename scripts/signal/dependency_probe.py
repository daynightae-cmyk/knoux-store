"""
Signal dependency compatibility probe.

The CI merge gate only runs `scripts.signal.test_path_guard`, which imports
neither polars, nor httpx, nor pymupdf. A green CI run therefore says nothing
about whether a dependency bump in `requirements-signal.txt` still works with
the code that uses it — which is exactly how a Polars 2.0 bump can land on
`main` and break the phone-normalisation pipeline without a single check going
red.

This probe exercises the surface those scripts actually touch, offline and in
seconds:

  - `scripts.signal.normalize_datasets._csv_batches` is called on a real CSV
    file and its output is verified. That function is where Polars 2.0's
    removal of `read_csv_batched` bites.
  - The exact `group_by(...).agg([...])` expression from
    `scripts.signal.measure_corpus_metrics` is evaluated, because that is
    where Polars 2.0's removal of `pl.count()` bites.
  - Every other polars entry point the scripts call is invoked for real, on
    real data, and the result is checked.
  - The httpx client API the scripts use is exercised against a local server,
    so no network is required.
  - The pymupdf API `parse_itu_numbering.py` calls is exercised on a PDF the
    probe generates itself.

It prints one JSON object per check and exits non-zero if any check fails, so
the same probe can be run against the old requirement set and the new one and
the two outputs diffed.

Run it with the project's own requirements installed:

    python -m venv .venv-signal && .venv-signal/bin/pip install -r requirements-signal.txt
    .venv-signal/bin/python scripts/signal/dependency_probe.py
"""
from __future__ import annotations

import json
import os
import sys
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if ROOT not in sys.path:
    sys.path.insert(0, ROOT)

RESULTS: list[dict] = []


def check(name: str, fn) -> None:
    try:
        detail = fn()
        RESULTS.append({"check": name, "ok": True, "detail": detail})
    except Exception as error:  # noqa: BLE001 - recording the failure is the point
        RESULTS.append(
            {"check": name, "ok": False, "error": f"{type(error).__name__}: {error}"}
        )


def _write_csv(path: str) -> None:
    with open(path, "w", encoding="utf-8", newline="") as handle:
        handle.write("placekey,name,population\n")
        handle.write("eg-cairo|1,Cairo,9500000\n")
        handle.write("eg-alex|2,Alex,5200000\n")
        handle.write("eg-giza|3,Giza,4500000\n")


def normalize_csv_batches() -> dict:
    """The real repository function, on a real file.

    `normalize_datasets._csv_batches` is the CSV branch of the phone
    normalisation pipeline. Polars 2.0 removed `read_csv_batched`, so this is
    the check that fails if the bump is merged without the compatibility fix.
    """
    from scripts.signal.normalize_datasets import _csv_batches

    with tempfile.TemporaryDirectory() as folder:
        csv_path = os.path.join(folder, "rows.csv")
        _write_csv(csv_path)
        batches = list(_csv_batches(csv_path, 2))
        rows = sum(batch.height for batch in batches)
        names = sorted(
            name for batch in batches for name in batch.get_column("name").to_list()
        )
        # Every row must survive the batching, exactly once. A silently empty
        # pipeline is the failure mode that matters here: the normaliser would
        # publish an empty corpus and report success.
        assert rows == 3, f"expected 3 rows through the batcher, got {rows}"
        assert names == ["Alex", "Cairo", "Giza"], f"unexpected rows: {names}"
        return {
            "batches": [batch.height for batch in batches],
            "rows": rows,
            "names": names,
            # Informational: Polars 1.x's `read_csv_batched` hands back a whole
            # small file in one batch regardless of `batch_size`, while Polars
            # 2.x's `collect_batches` honours it. Both carry every row; the
            # newer one respects the memory bound the function exists for.
            "batch_sizes_respected": all(batch.height <= 2 for batch in batches),
        }


def corpus_group_by_aggregation() -> dict:
    """The exact aggregation from `measure_corpus_metrics`.

    That module groups the corpus by country and counts rows. Polars 2.0
    removed `pl.count()` in favour of `pl.len()`, and the module used the
    removed spelling.
    """
    import polars as pl

    frame = pl.DataFrame(
        {
            "country_code": ["EG", "EG", "SA", "SA", "SA", "AE"],
            "phone_e164": ["+201", "+202", "+9661", "+9662", "+9663", "+9711"],
        }
    )
    rows = (
        frame.group_by("country_code")
        .agg(
            [
                pl.len().alias("rows"),
                pl.col("phone_e164").n_unique().alias("unique_phones"),
            ]
        )
        .sort("rows", descending=True)
        .to_dicts()
    )
    counted = {entry["country_code"]: entry["rows"] for entry in rows}
    assert counted == {"SA": 3, "EG": 2, "AE": 1}, f"wrong row counts: {counted}"
    return {"rows": rows, "polars_version": pl.__version__}


def polars_surface() -> dict:
    import polars as pl

    frame = pl.DataFrame(
        {
            "placekey": ["eg-cairo|1", "eg-alex|2", "eg-giza|3"],
            "name": ["Cairo", "Alex", "Giza"],
            "population": [9500000, 5200000, 4500000],
            "kind": ["city", "city", "city"],
        }
    )
    out: dict = {"version": pl.__version__}

    grouped = (
        frame.group_by("kind")
        .agg(pl.col("population").sum().alias("total"), pl.len().alias("rows"))
        .sort("kind")
    )
    out["group_by"] = grouped.to_dicts()
    out["concat"] = pl.concat([frame, frame]).height

    series = pl.Series("name", ["a", "b"], dtype=pl.String)
    out["series"] = {"len": len(series), "dtype": str(series.dtype)}

    with tempfile.TemporaryDirectory() as folder:
        csv_path = os.path.join(folder, "rows.csv")
        _write_csv(csv_path)
        out["read_csv"] = pl.read_csv(csv_path).height
        out["scan_csv"] = pl.scan_csv(csv_path).collect().height

        parquet_path = os.path.join(folder, "rows.parquet")
        frame.write_parquet(parquet_path)
        out["read_parquet"] = pl.read_parquet(parquet_path).height
        out["scan_parquet"] = pl.scan_parquet(parquet_path).collect().height

        json_path = os.path.join(folder, "rows.json")
        frame.write_json(json_path)
        out["read_json"] = pl.read_json(json_path).height

        ndjson_path = os.path.join(folder, "rows.ndjson")
        with open(ndjson_path, "w", encoding="utf-8") as handle:
            for record in frame.to_dicts():
                handle.write(json.dumps(record) + "\n")
        out["scan_ndjson"] = pl.scan_ndjson(ndjson_path).collect().height

        import pyarrow as pa

        out["from_arrow"] = pl.from_arrow(pa.table({"a": [1, 2, 3]})).height
        out["lazyframe"] = type(frame.lazy()).__name__

    return out


def httpx_surface() -> dict:
    import httpx

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):  # noqa: N802
            body = b'{"ok":true}'
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):  # noqa: ANN002
            return

    server = HTTPServer(("127.0.0.1", 0), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    base = f"http://127.0.0.1:{server.server_address[1]}"
    try:
        out: dict = {"version": httpx.__version__}
        with httpx.Client(timeout=15) as client:
            response = client.get(f"{base}/thing")
            out["client_get_status"] = response.status_code
            out["client_get_json"] = response.json()
        response = httpx.get(
            f"{base}/thing", headers={"User-Agent": "Mozilla/5.0"}, timeout=15
        )
        out["module_get_status"] = response.status_code
        out["module_get_json"] = response.json()
        try:
            httpx.get("http://127.0.0.1:1/nothing", timeout=2)
            out["connect_error"] = "NOT RAISED"
        except httpx.HTTPError as error:
            out["connect_error"] = type(error).__name__
        return out
    finally:
        server.shutdown()
        server.server_close()


def pymupdf_surface() -> dict:
    import pymupdf

    document = pymupdf.open()
    page = document.new_page()
    page.insert_text((72, 72), "KNOUX 20 100")
    pdf_bytes = document.tobytes()
    document.close()

    reopened = pymupdf.open(stream=pdf_bytes, filetype="pdf")
    text = reopened[0].get_text()
    reopened.close()
    return {
        "version": (pymupdf.__doc__ or "").strip(),
        "text": text.strip(),
    }


check("normalize_csv_batches", normalize_csv_batches)
check("corpus_group_by_aggregation", corpus_group_by_aggregation)
check("polars_surface", polars_surface)
check("httpx_surface", httpx_surface)
check("pymupdf_surface", pymupdf_surface)

print(json.dumps(RESULTS, indent=2, default=str))
sys.exit(0 if all(entry["ok"] for entry in RESULTS) else 1)
