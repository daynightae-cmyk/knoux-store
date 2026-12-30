"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useSiteLanguage } from "@/lib/i18n/use-language";

/**
 * KXLens — the one preview frame every public block declares (v2 brief).
 *
 * `kind` is a truth label, never decoration:
 *   shot  — a real capture of a real page        (لقطة حقيقية)
 *   live  — a live route in a sandboxed iframe   (معاينة حية)
 *   demo  — an explanatory simulation            (توضيحي)
 *   flow  — a diagram of how the work moves      (طريقة العمل)
 *   none  — nothing to show yet, honestly        (لا معاينة بعد)
 *
 * The size buttons exist only for `live`, where they really change the width
 * of the frame (desktop 100% / tablet 768px / mobile 390px). The expand
 * control opens the same stage in a native <dialog>; the stage is rendered
 * once at a time, measured by its wrapper, so there is never a hidden second
 * copy of a scene taking memory or duplicating ids.
 */

export type KXLensKind = "shot" | "live" | "demo" | "flow" | "none";

const BADGE: Record<"en" | "ar" | "ur", Record<KXLensKind, string>> = {
  en: { shot: "Real screenshot", live: "Live preview", demo: "Illustrative demo", flow: "How it works", none: "No preview yet" },
  ar: { shot: "لقطة حقيقية", live: "معاينة حية", demo: "توضيحي", flow: "طريقة العمل", none: "لا معاينة بعد" },
  ur: { shot: "حقیقی اسکرین شاٹ", live: "لائیو پیش منظر", demo: "وضاحتی نمونہ", flow: "طریقۂ کار", none: "ابھی پیش منظر نہیں" },
};

const W = { desktop: "100%", tablet: "768px", mobile: "390px" } as const;
type Device = keyof typeof W;
const DEVICES: Device[] = ["desktop", "tablet", "mobile"];

const LABEL = {
  en: { desktop: "Desktop", tablet: "Tablet", mobile: "Mobile", zoom: "Expand", close: "Close", request: "Request a preview", size: "Preview size", preview: "Preview" },
  ar: { desktop: "كمبيوتر", tablet: "تابلت", mobile: "موبايل", zoom: "تكبير", close: "إغلاق", request: "اطلب معاينة", size: "حجم المعاينة", preview: "معاينة" },
  ur: { desktop: "کمپیوٹر", tablet: "ٹیبلٹ", mobile: "موبائل", zoom: "بڑا کریں", close: "بند کریں", request: "پیش منظر کی درخواست", size: "پیش منظر کا سائز", preview: "پیش منظر" },
} as const;

export function KXLens({ kind, title, children, bare, src, frameTitle }: {
  kind: KXLensKind;
  title: string;
  children?: ReactNode;
  bare?: boolean;
  /** Live routes only: a same-origin URL rendered in a sandboxed iframe. */
  src?: string;
  /** Iframe accessible title (defaults to the lens title). */
  frameTitle?: string;
}) {
  const language = useSiteLanguage();
  const copy = LABEL[language];
  const [device, setDevice] = useState<Device>("desktop");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  const live = kind === "live";
  const body = live && src ? (
    <iframe
      className="kx-lens__frame"
      src={src}
      title={frameTitle ?? title}
      loading="lazy"
      sandbox="allow-scripts allow-same-origin allow-forms"
    />
  ) : children;

  const stage = (
    <div
      className="kx-lens-stage"
      data-device={live ? device : undefined}
      style={live ? { maxInlineSize: W[device], marginInline: "auto" } : undefined}
    >
      {body}
    </div>
  );

  const openDialog = () => {
    setOpen(true);
    ref.current?.showModal();
  };

  return (
    <figure className={bare ? "kx-lens kx-lens--bare" : "kx-lens"} data-kx-zone data-kx-kind={kind}>
      <figcaption>
        <strong dir="auto">{title}</strong>
        <span className="kx-lens-badge">{BADGE[language][kind]}</span>
      </figcaption>

      {kind === "none" ? (
        <div className="kx-lens-empty">
          <p>{BADGE[language].none}</p>
          <Link href="/contact">{copy.request}</Link>
        </div>
      ) : (
        <>
          {!open && stage}
          <div className="kx-lens__tools">
            {live ? (
              <div className="kx-lens__sizes" role="group" aria-label={copy.size}>
                {DEVICES.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="kx-lens__control"
                    aria-pressed={device === item}
                    onClick={() => setDevice(item)}
                  >
                    {copy[item]}
                  </button>
                ))}
              </div>
            ) : null}
            <button type="button" className="kx-lens__control kx-lens__expand" onClick={openDialog}>
              {copy.zoom}
              <span aria-hidden="true">⤢</span>
            </button>
          </div>
        </>
      )}

      <dialog ref={ref} className="kx-lens__dialog" aria-label={`${copy.preview}: ${title}`} onClose={() => setOpen(false)}>
        {open ? (
          <div className="kx-lens__dialogBody">
            <header>
              <strong dir="auto">{title}</strong>
              <span className="kx-lens-badge">{BADGE[language][kind]}</span>
            </header>
            {stage}
            <form method="dialog">
              <button type="submit" className="kx-lens__control">{copy.close}</button>
            </form>
          </div>
        ) : null}
      </dialog>
    </figure>
  );
}
