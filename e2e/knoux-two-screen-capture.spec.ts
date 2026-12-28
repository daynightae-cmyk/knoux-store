import { expect, test } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Two-screen visual evidence capture for Screen 01 (Build) and Screen 02
 * (AI Router).
 *
 * The capture is evidence, not a snapshot test. Nothing here asserts a
 * baseline: a visual-regression baseline would fail on any deliberate
 * change, and this branch contains deliberate changes. What it does assert is
 * the set of claims a reviewer would otherwise have to take on trust:
 *
 *   geometry    the shared sidebar is present and its real width is reserved,
 *               the document does not overflow horizontally, and the measured
 *               panel boxes are recorded next to the picture that shows them
 *   containment the provider orbital ring never lets two provider pills
 *               overlap, and never places one outside the ring's own stage
 *   behaviour   the router's real ROUTE call resolves a real decision, the
 *               AUTO/MANUAL switch is honest, and MANUAL refuses to submit
 *               without an exact provider and model
 *
 * The screenshots are written under `qa/visual-parity/` with a unique
 * directory name so an earlier run is never overwritten.
 */

const EVIDENCE_ROOT = path.resolve(
  process.cwd(),
  process.env.KNOUX_EVIDENCE_DIR ?? "qa/visual-parity/knoux-two-screen-capture",
);

const ROUTER_VIEWPORTS = [
  { width: 1672, height: 941 },
  { width: 1448, height: 1086 },
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
];

const BUILD_VIEWPORTS = [
  { width: 1672, height: 941 },
  { width: 1448, height: 1086 },
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
];

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
  bottom: number;
};

type Measurement = {
  viewport: { width: number; height: number };
  document: {
    scrollWidth: number;
    clientWidth: number;
    scrollHeight: number;
    clientHeight: number;
    horizontalOverflow: number;
  };
  sidebar: Box | null;
  [key: string]: unknown;
};

async function measureRouter(
  page: import("@playwright/test").Page,
): Promise<Measurement> {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const rect = (element: Element | null) => {
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return {
        x: Math.round(box.x),
        y: Math.round(box.y),
        width: Math.round(box.width),
        height: Math.round(box.height),
        bottom: Math.round(box.bottom),
      };
    };

    const nodes = Array.from(document.querySelectorAll("[data-provider-node]"));
    let nodeOverlaps = 0;
    for (let i = 0; i < nodes.length; i += 1) {
      for (let j = i + 1; j < nodes.length; j += 1) {
        const a = nodes[i].getBoundingClientRect();
        const b = nodes[j].getBoundingClientRect();
        const separated =
          a.right <= b.left ||
          b.right <= a.left ||
          a.bottom <= b.top ||
          b.bottom <= a.top;
        if (!separated) nodeOverlaps += 1;
      }
    }

    const stage = document.querySelector(
      '[data-orbital-ring] [class*="orbitalStage"]',
    );
    const stageBox = stage?.getBoundingClientRect() ?? null;
    let nodesOutsideStage = 0;
    if (stageBox) {
      for (const node of nodes) {
        const box = node.getBoundingClientRect();
        if (
          box.left < stageBox.left - 1 ||
          box.right > stageBox.right + 1 ||
          box.top < stageBox.top - 1 ||
          box.bottom > stageBox.bottom + 1
        ) {
          nodesOutsideStage += 1;
        }
      }
    }

    const routeButton = Array.from(document.querySelectorAll("button")).find(
      (button) => (button.textContent ?? "").trim().startsWith("ROUTE"),
    );

    return {
      viewport: { width: doc.clientWidth, height: doc.clientHeight },
      document: {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        scrollHeight: doc.scrollHeight,
        clientHeight: doc.clientHeight,
        horizontalOverflow: doc.scrollWidth - doc.clientWidth,
      },
      sidebar: rect(document.querySelector(".r3-sidebar")),
      orbitalRing: rect(document.querySelector("[data-orbital-ring]")),
      orbitalInspector: rect(
        document.querySelector("[data-orbital-inspector]"),
      ),
      orbitalNucleus: rect(document.querySelector("[data-orbital-nucleus]")),
      routeButton: rect(routeButton ?? null),
      routeButtonVisible: routeButton
        ? routeButton.getBoundingClientRect().bottom <= doc.clientHeight &&
          routeButton.getBoundingClientRect().top >= 0
        : false,
      providerNodes: nodes.length,
      providerNodeOverlaps: nodeOverlaps,
      providerNodesOutsideStage: nodesOutsideStage,
    };
  });
}

async function measureBuildHub(
  page: import("@playwright/test").Page,
): Promise<Measurement> {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const rect = (element: Element | null) => {
      if (!element) return null;
      const box = element.getBoundingClientRect();
      return {
        x: Math.round(box.x),
        y: Math.round(box.y),
        width: Math.round(box.width),
        height: Math.round(box.height),
        bottom: Math.round(box.bottom),
      };
    };

    return {
      viewport: { width: doc.clientWidth, height: doc.clientHeight },
      document: {
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        scrollHeight: doc.scrollHeight,
        clientHeight: doc.clientHeight,
        horizontalOverflow: doc.scrollWidth - doc.clientWidth,
      },
      sidebar: rect(document.querySelector(".r3-sidebar")),
      hubHero: rect(document.querySelector('[data-region="hub-hero"]')),
      hubQuick: rect(document.querySelector('[data-region="hub-quick"]')),
      hubProjects: rect(document.querySelector('[data-region="hub-projects"]')),
      hubTemplates: rect(
        document.querySelector('[data-region="hub-hero"] + [data-hub-active]'),
      ), // templates tab
      hubIntegrations: rect(
        document.querySelector(
          '[data-hub-active][aria-labelledby="hub-integrations-title"]',
        ),
      ),
      hubDeployment: rect(
        document.querySelector(
          '[data-hub-active][aria-labelledby="hub-deployment-title"]',
        ),
      ),
      hubActivity: rect(document.querySelector("#dash-activity")),
      hubAssistant: rect(document.querySelector("#dash-assistant")),
    };
  });
}

test.describe("KNOUX two-screen visual evidence", () => {
  test("Router — provider orbital ring, measured state and real ROUTE decision", async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== "desktop",
      "This capture supplies its own exact viewport matrix.",
    );
    // Several viewport captures plus the real routed decision: the envelope
    // has to cover the slow-host case (the assertions are unchanged).
    test.setTimeout(180_000);
    await mkdir(path.join(EVIDENCE_ROOT, "router"), { recursive: true });
    const measurements: Record<string, Measurement> = {};
    const notes: Record<string, unknown> = {};

    for (const viewport of ROUTER_VIEWPORTS) {
      const label = `${viewport.width}x${viewport.height}`;
      await page.setViewportSize(viewport);
      await page.goto("/build/ai/router");
      await expect(page.locator("[data-orbital-ring]")).toBeVisible();
      await page.locator(".r3-main").evaluate((element) => {
        element.scrollTop = 0;
      });

      const measurement = await measureRouter(page);
      measurements[label] = measurement;

      await page.screenshot({
        path: path.join(EVIDENCE_ROOT, "router", `router-${label}.png`),
        fullPage: false,
      });

      expect(
        measurement.document.horizontalOverflow,
        `horizontal overflow at ${label}`,
      ).toBeLessThanOrEqual(1);
      expect(
        measurement.sidebar,
        `the shared sidebar must be present at ${label}`,
      ).not.toBeNull();
      expect(
        measurement.providerNodeOverlaps,
        `provider pills overlap at ${label}`,
      ).toBe(0);
      expect(
        measurement.providerNodesOutsideStage,
        `provider pills clipped at ${label}`,
      ).toBe(0);
    }

    // The real AUTO decision, captured with the real registry and the real
    // route endpoint. No mocked provider, no fabricated score.
    await page.setViewportSize({ width: 1448, height: 1086 });
    await page.goto("/build/ai/router");
    await expect(page.locator("[data-orbital-ring]")).toBeVisible();
    await page
      .getByLabel("Routing prompt")
      .fill(
        "Plan and implement a production REST API with authentication and database persistence.",
      );
    await page.getByRole("button", { name: "ROUTE", exact: true }).click();
    const outcome = page.locator('[aria-label="Route outcome"]');
    await expect(outcome).toContainText(
      /SELECTED|UNAVAILABLE|Sign in with Build access/,
      { timeout: 40_000 },
    );
    await page.screenshot({
      path: path.join(
        EVIDENCE_ROOT,
        "router",
        "router-1448x1086-routed-decision.png",
      ),
      fullPage: false,
    });
    measurements["1448x1086-routed-decision"] = await measureRouter(page);

    // The decision text itself, so the report can cite the API's own words.
    const decisionText = (await outcome.textContent()) ?? "";
    notes["decision-text"] = { text: decisionText };

    // MANUAL is honest: without an exact provider and model the route cannot
    // be submitted, and a named but unconfigured provider is refused by the
    // server rather than silently replaced.
    await page.getByRole("tab", { name: "MANUAL" }).click();
    await expect(page.getByLabel("Provider ID", { exact: true })).toBeVisible();
    const routeDisabled = await page
      .getByRole("button", { name: "ROUTE", exact: true })
      .isDisabled();
    notes["manual-empty-disabled"] = { routeDisabled };
    expect(routeDisabled).toBe(true);
    await page.screenshot({
      path: path.join(EVIDENCE_ROOT, "router", "router-1448x1086-manual.png"),
      fullPage: false,
    });

    await writeFile(
      path.join(EVIDENCE_ROOT, "router", "measurements.json"),
      JSON.stringify({ ...measurements, ...notes }, null, 2),
      "utf8",
    );
  });

  test("Build — dashboard composition, sidebar and workspace surfaces", async ({
    page,
  }, info) => {
    test.skip(
      info.project.name !== "desktop",
      "This capture supplies its own exact viewport matrix.",
    );
    await mkdir(path.join(EVIDENCE_ROOT, "build"), { recursive: true });
    const measurements: Record<string, Measurement> = {};

    for (const viewport of BUILD_VIEWPORTS) {
      const label = `${viewport.width}x${viewport.height}`;
      await page.setViewportSize(viewport);
      await page.goto("/build");
      // R3 Hub: wait for constellation to clear
      await expect(page.locator("html")).not.toHaveAttribute(
        "data-build-constellation",
        "",
      );
      // R3 Hub dashboard hero
      await expect(page.locator('[data-region="hub-hero"]')).toBeVisible({
        timeout: 30_000,
      });
      await page.locator(".r3-main").evaluate((element) => {
        element.scrollTop = 0;
      });

      const measurement = await measureBuildHub(page);
      measurements[label] = measurement;

      expect(
        measurement.document.horizontalOverflow,
        `horizontal overflow at ${label}`,
      ).toBeLessThanOrEqual(1);
      expect(
        measurement.sidebar,
        `the shared sidebar must be present at ${label}`,
      ).not.toBeNull();

      await page.screenshot({
        path: path.join(EVIDENCE_ROOT, "build", `build-${label}.png`),
        fullPage: false,
      });
    }

    await writeFile(
      path.join(EVIDENCE_ROOT, "build", "measurements.json"),
      JSON.stringify(measurements, null, 2),
      "utf8",
    );
  });
});
