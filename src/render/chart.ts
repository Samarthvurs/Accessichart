import type { Formatter } from "../format";
import type { ChartOptions } from "../types";
import { drawXAxis, drawYAxis } from "./axes";
import { drawBars } from "./bar";
import { computeLayout, type Layout } from "./layout";
import { drawLines } from "./line";
import { addPatternDefs } from "./patterns";
import { r, svgEl } from "./svg";

export interface RenderInput {
  doc: Document;
  options: ChartOptions;
  width: number;
  fontPx: number;
  prefix: string;
  formatY: Formatter;
  formatX: (x: string | number) => string;
}

export interface RenderResult {
  svg: SVGSVGElement;
  layout: Layout;
}

/**
 * Builds the whole SVG. It is purely visual: hidden from assistive technology because the
 * title, summary, legend and data table carry the same information as text (FR-15).
 */
export function renderSvg(input: RenderInput): RenderResult {
  const { doc, options, prefix, formatY } = input;
  const layout = computeLayout(input);

  const svg = svgEl(doc, "svg", {
    class: `ac-svg ac-type-${options.type}`,
    viewBox: `0 0 ${String(r(layout.width))} ${String(layout.height)}`,
    width: r(layout.width),
    height: layout.height,
    "aria-hidden": "true",
    focusable: "false",
  });
  const defs = svgEl(doc, "defs", {}, svg);
  if (options.type === "bar") addPatternDefs(doc, defs, prefix, options.series.length);

  const axes = svgEl(doc, "g", { class: "ac-axes" }, svg);
  drawYAxis(doc, axes, layout, formatY);
  const marks = svgEl(doc, "g", { class: "ac-marks" }, svg);
  if (options.type === "bar") drawBars(doc, marks, layout, options, prefix, formatY);
  else drawLines(doc, marks, layout, options);
  // Baseline and x labels go over the bars so the zero line is never hidden.
  const xAxis = svgEl(doc, "g", { class: "ac-axes" }, svg);
  drawXAxis(doc, xAxis, layout, options);

  return { svg, layout };
}
