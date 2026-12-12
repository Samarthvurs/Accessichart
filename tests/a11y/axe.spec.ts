import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { openDemo, showAllTables, THEMES, WCAG_TAGS } from "./helpers";

/**
 * Zero axe violations on the demo in every theme, in chart and table views, at desktop and
 * 320 px widths (SPEC 10.1). The deliberately naive baseline chart is excluded here and
 * scanned on its own, so its count becomes the "before" number (SPEC 10.3).
 * Results are written to docs/audit/automated-results.json, which the demo's report shows.
 */
test.describe.configure({ mode: "serial" });

interface Scan {
  theme: string;
  view: string;
  width: number;
  violations: number;
  rules: string[];
}
const scans: Scan[] = [];
let baseline: { violations: number; nodes: number; rules: string[] } | null = null;

for (const width of [1280, 320]) {
  for (const theme of THEMES) {
    for (const view of ["chart", "table"] as const) {
      test(`no violations: ${theme}, ${view} view, ${String(width)}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await openDemo(page, theme);
        if (view === "table") await showAllTables(page);
        const result = await new AxeBuilder({ page })
          .withTags(WCAG_TAGS)
          .exclude("#baseline")
          .analyze();
        scans.push({
          theme,
          view,
          width,
          violations: result.violations.length,
          rules: result.violations.map((v) => v.id),
        });
        expect(
          result.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`,
          ),
        ).toEqual([]);
      });
    }
  }
}

test("baseline chart (before) is measured on its own", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await openDemo(page, "light");
  const result = await new AxeBuilder({ page }).withTags(WCAG_TAGS).include("#baseline").analyze();
  baseline = {
    violations: result.violations.length,
    nodes: result.violations.reduce((sum, v) => sum + v.nodes.length, 0),
    rules: result.violations.map((v) => v.id),
  };
  // Recorded, not asserted: this chart is inaccessible on purpose.
  expect(baseline.violations).toBeGreaterThanOrEqual(0);
});

test.afterAll(() => {
  if (scans.length === 0 || !baseline) return;
  const out = {
    generatedBy:
      "tests/a11y/axe.spec.ts (Playwright + axe-core). Overwritten on every run of npm run test:a11y.",
    measuredAt: new Date().toISOString().slice(0, 10),
    axe: {
      tags: WCAG_TAGS,
      scans: scans.length,
      siteViolations: scans.reduce((sum, s) => sum + s.violations, 0),
      baselineViolations: baseline.violations,
      baselineNodes: baseline.nodes,
      baselineRules: baseline.rules,
      details: scans,
    },
  };
  writeFileSync("docs/audit/automated-results.json", `${JSON.stringify(out, null, 2)}\n`);
});
