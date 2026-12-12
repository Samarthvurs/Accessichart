import { estimateTextWidth, type Formatter } from "../format";
import { thinLabels } from "../scales";
import type { ChartOptions } from "../types";
import { EDGE_PAD, type Layout } from "./layout";
import { r, svgEl, svgText } from "./svg";

/** Gridlines, y tick labels and the y heading. Drawn first so data sits on top. */
export function drawYAxis(doc: Document, g: SVGGElement, L: Layout, formatY: Formatter): void {
  const { plot } = L;
  for (const t of L.yTicks) {
    const y = r(L.y(t));
    svgEl(doc, "line", { class: "ac-grid", x1: r(plot.left), x2: r(plot.right), y1: y, y2: y }, g);
    svgText(
      doc,
      formatY(t),
      {
        class: "ac-tick",
        x: r(plot.left - 8),
        y,
        "text-anchor": "end",
        "dominant-baseline": "middle",
      },
      g,
    );
  }
  if (L.yHeading) {
    svgText(doc, L.yHeading, { class: "ac-axis-label", x: EDGE_PAD, y: r(EDGE_PAD + L.textPx) }, g);
  }
}

/** Zero baseline (bars) or bottom axis line (lines), x tick labels and the x heading (FR-3). */
export function drawXAxis(doc: Document, g: SVGGElement, L: Layout, options: ChartOptions): void {
  const { plot } = L;
  const [d0, d1] = L.yDomain;
  const baselineValue = d0 <= 0 && d1 >= 0 ? 0 : d0;
  const by = r(L.y(baselineValue));
  svgEl(
    doc,
    "line",
    { class: "ac-baseline", x1: r(plot.left), x2: r(plot.right), y1: by, y2: by },
    g,
  );
  if (baselineValue !== d0) {
    // Negative values: keep a bottom axis line too so the plot area reads as bounded.
    const bottom = r(plot.bottom);
    svgEl(
      doc,
      "line",
      { class: "ac-axis-line", x1: r(plot.left), x2: r(plot.right), y1: bottom, y2: bottom },
      g,
    );
  }

  const widths = L.categories.map((c) => estimateTextWidth(c, L.textPx));
  const shown = thinLabels(widths, L.x.step, L.textPx);
  const labelY = r(plot.bottom + L.textPx * 1.3);
  const maxRight = L.width - EDGE_PAD;
  for (const i of shown) {
    const label = L.categories[i] ?? "";
    const w = widths[i] ?? 0;
    let x = L.x.center(i);
    let anchor = "middle";
    // Keep end labels inside the SVG instead of letting them spill past the edge (FR-2).
    if (x + w / 2 > maxRight) {
      x = maxRight;
      anchor = "end";
    } else if (x - w / 2 < EDGE_PAD) {
      x = EDGE_PAD;
      anchor = "start";
    }
    svgText(doc, label, { class: "ac-tick", x: r(x), y: labelY, "text-anchor": anchor }, g);
  }

  if (options.xLabel) {
    svgText(
      doc,
      options.xLabel,
      {
        class: "ac-axis-label",
        x: r((plot.left + plot.right) / 2),
        y: r(L.height - EDGE_PAD - L.textPx * 0.3),
        "text-anchor": "middle",
      },
      g,
    );
  }
}
