import { createChart, type ChartController, type ThemeName } from "accessichart";
import results from "../../docs/audit/automated-results.json";
import lighthouse from "../../docs/audit/lighthouse.json";
import keyboardDoc from "../../docs/keyboard.md?raw";
import { renderBaseline } from "./baseline";
import { dataSets, withSeries, type DataSet } from "./data";

// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- callers name the element type they expect
function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing #${id}`);
  return el as T;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

const firstSet = dataSets[0];
if (!firstSet) throw new Error("No data sets");
const cases: DataSet = firstSet;

// ---- Site theme ----------------------------------------------------------------------------
const siteTheme = byId<HTMLSelectElement>("site-theme");
const chartTheme = byId<HTMLSelectElement>("chart-theme");
let site: ThemeName = "auto";

/** Charts follow the site theme unless the Try it chart has its own theme picked. */
function applyThemes(): void {
  document.documentElement.dataset.theme = site;
  hero.update({ theme: site });
  after.update({ theme: site });
  tryChart.update({ theme: chartTheme.value === "auto" ? site : (chartTheme.value as ThemeName) });
}

// ---- Charts --------------------------------------------------------------------------------
const hero: ChartController = createChart(byId("hero-chart"), {
  type: "line",
  ...withSeries(cases, 2),
  directLabels: true,
});

const after: ChartController = createChart(byId("after-chart"), {
  type: "line",
  ...withSeries(cases, 3),
  title: "Support cases per month, 2026 (accessible)",
});
renderBaseline(byId("baseline"), withSeries(cases, 3).series);

const datasetSelect = byId<HTMLSelectElement>("dataset");
for (const set of dataSets) {
  const option = el("option", set.label);
  option.value = set.id;
  datasetSelect.appendChild(option);
}
const form = byId<HTMLFormElement>("controls");
const tryChart: ChartController = createChart(byId("try-chart"), {
  type: "line",
  ...withSeries(cases, 3),
});

function readControls(): void {
  const data = new FormData(form);
  const set = dataSets.find((d) => d.id === datasetSelect.value) ?? cases;
  const count = Number(byId<HTMLSelectElement>("series-count").value);
  tryChart.update({
    ...withSeries(set, count),
    type: data.get("type") === "bar" ? "bar" : "line",
    directLabels: byId<HTMLInputElement>("direct-labels").checked,
    theme: chartTheme.value === "auto" ? site : (chartTheme.value as ThemeName),
  });
}
form.addEventListener("change", readControls);
form.addEventListener("submit", (e) => {
  e.preventDefault();
});

siteTheme.addEventListener("change", () => {
  site = siteTheme.value as ThemeName;
  applyThemes();
});

// ---- Keyboard guide, generated from docs/keyboard.md --------------------------------------
function keyboardRows(markdown: string): string[][] {
  return markdown
    .split("\n")
    .filter((line) => line.startsWith("|") && !line.startsWith("| ---"))
    .slice(1) // header row
    .map((line) =>
      line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
}

function buildTable(caption: string, headers: string[], rows: string[][]): HTMLTableElement {
  const table = el("table");
  table.className = "data-table";
  table.appendChild(el("caption", caption));
  const head = el("thead");
  const hr = el("tr");
  for (const h of headers) {
    const th = el("th", h);
    th.scope = "col";
    hr.appendChild(th);
  }
  head.appendChild(hr);
  const body = el("tbody");
  for (const row of rows) {
    const tr = el("tr");
    row.forEach((cell, i) => {
      if (i === 0) {
        const th = el("th", cell);
        th.scope = "row";
        tr.appendChild(th);
      } else {
        tr.appendChild(el("td", cell));
      }
    });
    body.appendChild(tr);
  }
  table.append(head, body);
  return table;
}

byId("keyboard-table").appendChild(
  buildTable(
    "Keys that work when the chart has focus",
    ["Key", "Action"],
    keyboardRows(keyboardDoc),
  ),
);

// ---- Accessibility report summary ----------------------------------------------------------
interface AxeResults {
  baselineViolations: number;
  siteViolations: number;
  scans: number;
}
const axe = (results as { axe: AxeResults | null; measuredAt: string | null }).axe;
const pending = "Pending manual audit";
const notRun = "Not measured yet";
byId("report-table").appendChild(
  buildTable(
    `Results${(results as { measuredAt: string | null }).measuredAt ? `, automated checks measured ${String((results as { measuredAt: string | null }).measuredAt)}` : ""}`,
    ["Measure", "Typical chart (before)", "Accessichart (after)"],
    [
      [
        "axe-core violations",
        axe ? String(axe.baselineViolations) : notRun,
        axe ? `${String(axe.siteViolations)} across ${String(axe.scans)} scans` : notRun,
      ],
      [
        `Lighthouse accessibility score (fixture pages, Lighthouse ${lighthouse.lighthouseVersion})`,
        String(lighthouse.baseline.score),
        String(lighthouse.accessible.score),
      ],
      ["Screen-reader tasks completed (of 6)", pending, pending],
      ["Keyboard tasks completed (of 6)", pending, pending],
    ],
  ),
);

applyThemes();
