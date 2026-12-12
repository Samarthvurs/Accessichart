// Measures Lighthouse accessibility scores for the comparison fixtures and the demo page and
// writes docs/audit/lighthouse.json. Run `npm run demo:build && npm run demo:preview` first,
// then `npm run audit:lighthouse` in a second terminal.
// Chromium is started through Playwright and Lighthouse attaches to it on a debugging port,
// which also works where Lighthouse cannot launch a browser itself.
import { chromium } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const BASE = process.env.DEMO_URL ?? "http://localhost:4173";
const PAGES = {
  baseline: `${BASE}/fixtures/baseline.html`,
  accessible: `${BASE}/fixtures/accessible.html`,
  demo: `${BASE}/`,
};
const PORT = 9222;
const dir = mkdtempSync(join(tmpdir(), "lh-"));
const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
const results = {};
try {
  for (const [name, url] of Object.entries(PAGES)) {
    const out = join(dir, `${name}.json`);
    execFileSync(
      "npx",
      [
        "--yes",
        "lighthouse@12",
        url,
        `--port=${PORT}`,
        "--only-categories=accessibility",
        "--output=json",
        `--output-path=${out}`,
        "--quiet",
      ],
      { stdio: "inherit", shell: process.platform === "win32" },
    );
    const report = JSON.parse(readFileSync(out, "utf8"));
    const category = report.categories.accessibility;
    const failed = category.auditRefs
      .filter((ref) => ref.weight > 0 && report.audits[ref.id]?.score === 0)
      .map((ref) => ref.id);
    results[name] = { url, score: Math.round(category.score * 100), failedAudits: failed };
    results.lighthouseVersion = report.lighthouseVersion;
  }
} finally {
  await browser.close();
}
const doc = { measuredAt: new Date().toISOString().slice(0, 10), ...results };
writeFileSync("docs/audit/lighthouse.json", `${JSON.stringify(doc, null, 2)}\n`);
console.log(doc);
