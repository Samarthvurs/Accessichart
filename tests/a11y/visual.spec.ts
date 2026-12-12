import { expect, test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { openDemo, THEMES } from "./helpers";

/**
 * Layout checks (FR-2, FR-4, FR-21, WCAG 1.4.4, 1.4.10, 1.4.12). Screenshots are saved to
 * docs/audit/screenshots as evidence for the audit report.
 */
const SHOTS = "docs/audit/screenshots";
mkdirSync(SHOTS, { recursive: true });

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

// 640 CSS px is a 1280 px window at 200% zoom; 320 CSS px is 1280 px at 400% zoom.
for (const width of [640, 320]) {
  test(`reflows without horizontal scrolling at ${String(width)} CSS px (FR-2, 1.4.10)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await openDemo(page, "light");
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
    // Every chart SVG fits inside its container.
    for (const chart of await page.locator(".ac-chart").all()) {
      const overflow = await chart.evaluate((n) => n.scrollWidth - n.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    }
    await page.locator("#try").screenshot({ path: `${SHOTS}/try-it-${String(width)}px.png` });
  });
}

test("text scales: doubling the font size keeps the page within the viewport (1.4.4)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openDemo(page, "light");
  await page.addStyleTag({ content: "html { font-size: 200% !important; }" });
  // Trigger a re-measure; the chart re-renders through its ResizeObserver on width changes.
  await page.setViewportSize({ width: 1279, height: 900 });
  await page.waitForTimeout(200);
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  await page.locator("#hero-chart").screenshot({ path: `${SHOTS}/text-200-percent.png` });
});

test("survives the WCAG text-spacing overrides (1.4.12)", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 });
  await openDemo(page, "light");
  await page.addStyleTag({
    content:
      "* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }",
  });
  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(0);
  // Legend names stay on screen and do not overlap each other.
  const boxes = await page
    .locator("#hero-chart .ac-legend-item")
    .evaluateAll((items) =>
      items.map((i) => i.getBoundingClientRect()).map((r) => [r.left, r.top, r.right, r.bottom]),
    );
  for (let a = 0; a < boxes.length; a++) {
    for (let b = a + 1; b < boxes.length; b++) {
      const [al = 0, at = 0, ar = 0, ab = 0] = boxes[a] ?? [];
      const [bl = 0, bt = 0, br = 0, bb = 0] = boxes[b] ?? [];
      const overlap = al < br && bl < ar && at < bb && bt < ab;
      expect(overlap).toBe(false);
    }
  }
});

test("bar series carry distinct patterns and the legend repeats them (FR-4)", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openDemo(page, "light");
  await page.check("#type-bar");
  await page.selectOption("#series-count", "4");
  const tryChart = page.locator("#try-chart");
  await expect(tryChart.locator("pattern")).toHaveCount(3);
  const fills = await tryChart
    .locator(".ac-marks .ac-series")
    .evaluateAll((gs) =>
      gs.map((g) => g.querySelector(".ac-bar")?.getAttribute("fill") ?? "solid"),
    );
  expect(new Set(fills).size).toBe(4);
  await tryChart.screenshot({ path: `${SHOTS}/bar-patterns-light.png` });
});

for (const theme of THEMES) {
  test(`renders in the ${theme} theme with the theme's surface color`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await openDemo(page, theme);
    const bg = await page
      .locator("#hero-chart .ac-chart")
      .evaluate((n) => getComputedStyle(n).backgroundColor);
    const expected = {
      light: "rgb(255, 255, 255)",
      dark: "rgb(18, 18, 18)",
      "high-contrast": "rgb(0, 0, 0)",
    };
    expect(bg).toBe(expected[theme]);
    await page.locator("#hero-chart").screenshot({ path: `${SHOTS}/hero-${theme}.png` });
  });
}

test("no animation with prefers-reduced-motion: reduce (FR-21)", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openDemo(page, "light");
  await page.locator("#hero-chart .ac-plot").focus();
  await page.keyboard.press("ArrowRight");
  const animations = await page.evaluate(() => document.getAnimations().length);
  expect(animations).toBe(0);
});

test("auto theme follows prefers-color-scheme and prefers-contrast (FR-19)", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await page.locator(".ac-chart svg").first().waitFor();
  const chart = page.locator("#hero-chart .ac-chart");
  await expect(chart).toHaveClass(/ac-theme-auto/);
  expect(await chart.evaluate((n) => getComputedStyle(n).backgroundColor)).toBe("rgb(18, 18, 18)");
  await page.emulateMedia({ colorScheme: "light", contrast: "more" });
  expect(await chart.evaluate((n) => getComputedStyle(n).backgroundColor)).toBe("rgb(0, 0, 0)");
});

test("forced-colors mode keeps patterns and markers (Windows High Contrast)", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await openDemo(page, "light");
  await page.check("#type-bar");
  await page.selectOption("#series-count", "4");
  await expect(page.locator("#try-chart pattern")).toHaveCount(3);
  await page.locator("#try-chart").screenshot({ path: `${SHOTS}/forced-colors-bars.png` });
});
