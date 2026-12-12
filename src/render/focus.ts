import type { ChartOptions } from "../types";
import { BAR_GAP, barWidth } from "./bar";
import type { Layout } from "./layout";
import { MARKER_SIZE } from "./line";
import { r, svgEl } from "./svg";

export interface PointBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Screen box of one data point: the bar itself, or a square around a line point. */
export function pointBox(
  L: Layout,
  options: ChartOptions,
  series: number,
  index: number,
): PointBox | null {
  const value = options.series[series]?.values[index]?.y;
  if (value === undefined) return null;
  if (options.type === "bar") {
    const w = barWidth(L, options.series.length);
    const x = L.x.start(index) + series * (w + BAR_GAP);
    const a = L.y(0);
    const b = L.y(value);
    return { x, y: Math.min(a, b), width: w, height: Math.abs(a - b) };
  }
  const cx = L.x.center(index);
  const cy = L.y(value);
  const h = MARKER_SIZE / 2;
  return { x: cx - h, y: cy - h, width: MARKER_SIZE, height: MARKER_SIZE };
}

/** Gap between the mark and the ring, and the ring's width. */
const OFFSET = 3;
const RING = 3;

/**
 * Draws the focus indicator for the active point (FR-11): a ring in the focus color over a
 * wider halo in the surface color. The halo guarantees the ring has at least 3:1 against
 * whatever it sits on, because the focus token is checked against the surface. The plot keeps
 * EDGE_PAD of free space on every side, and the SVG has overflow visible, so it is not clipped.
 */
export function drawFocus(
  doc: Document,
  svg: SVGSVGElement,
  box: PointBox,
  round: boolean,
): SVGGElement {
  const g = svgEl(doc, "g", { class: "ac-focus" }, svg);
  const pad = OFFSET + RING / 2;
  const x = r(box.x - pad);
  const y = r(box.y - pad);
  const w = r(box.width + pad * 2);
  const h = r(Math.max(box.height, 2) + pad * 2);
  const rx = round ? r(Math.min(w, h) / 2) : 4;
  const common = { x, y, width: w, height: h, rx, fill: "none" };
  svgEl(doc, "rect", { ...common, class: "ac-focus-halo" }, g);
  svgEl(doc, "rect", { ...common, class: "ac-focus-ring" }, g);
  return g;
}
