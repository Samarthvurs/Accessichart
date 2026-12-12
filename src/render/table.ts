import { strings } from "../a11y/strings";
import type { Formatter } from "../format";
import type { ChartOptions } from "../types";
import { htmlEl } from "./svg";

/**
 * The semantic data table (FR-16, FR-17): caption, column headers with scope="col",
 * one row header per x value with scope="row", and every value with its unit.
 * It is the canonical fallback, so it is never thinned or truncated.
 */
export function buildTable(
  doc: Document,
  options: ChartOptions,
  formatY: Formatter,
  formatX: (x: string | number) => string,
): HTMLTableElement {
  const table = htmlEl(doc, "table", "ac-table");
  const caption = htmlEl(doc, "caption", "ac-table-caption", options.title);
  table.appendChild(caption);

  const head = htmlEl(doc, "thead", "");
  const headRow = htmlEl(doc, "tr", "");
  const corner = htmlEl(doc, "th", "", options.xLabel ?? strings.controls.xHeaderFallback);
  corner.setAttribute("scope", "col");
  headRow.appendChild(corner);
  for (const s of options.series) {
    const th = htmlEl(doc, "th", "", strings.controls.seriesHeader(s.name, options.unit));
    th.setAttribute("scope", "col");
    headRow.appendChild(th);
  }
  head.appendChild(headRow);
  table.appendChild(head);

  const body = htmlEl(doc, "tbody", "");
  const rows = options.series[0]?.values.length ?? 0;
  for (let i = 0; i < rows; i++) {
    const tr = htmlEl(doc, "tr", "");
    const x = options.series[0]?.values[i]?.x;
    const th = htmlEl(doc, "th", "", x === undefined ? "" : formatX(x));
    th.setAttribute("scope", "row");
    tr.appendChild(th);
    for (const s of options.series) {
      const y = s.values[i]?.y;
      tr.appendChild(htmlEl(doc, "td", "", y === undefined ? "" : formatY(y)));
    }
    body.appendChild(tr);
  }
  table.appendChild(body);
  return table;
}
