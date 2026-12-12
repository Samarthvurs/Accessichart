import { lineDashes, markerShapes } from "../theme/tokens";
import type { ChartOptions } from "../types";
import type { Layout } from "./layout";
import { markerPath } from "./patterns";
import { r, svgEl, svgText } from "./svg";

export const MARKER_SIZE = 9;

/**
 * Which point indices get a marker. With dense data, every k-th point plus the last one,
 * so markers never pile into a solid smear but every series still shows its shape.
 */
export function markerIndices(n: number, step: number): number[] {
  const every = step > 0 ? Math.max(1, Math.ceil((MARKER_SIZE + 6) / step)) : 1;
  const out: number[] = [];
  for (let i = 0; i < n; i += every) out.push(i);
  if (n > 0 && out[out.length - 1] !== n - 1) out.push(n - 1);
  return out;
}

/** Spreads label y positions so neighbours keep at least `gap` apart, within [min, max]. */
export function spreadLabels(ys: number[], gap: number, min: number, max: number): number[] {
  const order = ys.map((y, i) => ({ y, i })).sort((a, b) => a.y - b.y);
  for (let j = 1; j < order.length; j++) {
    const prev = order[j - 1];
    const cur = order[j];
    if (prev && cur && cur.y - prev.y < gap) cur.y = prev.y + gap;
  }
  // If the stack ran off the bottom, push it back up.
  const last = order[order.length - 1];
  if (last && last.y > max) {
    const shift = last.y - max;
    for (const o of order) o.y -= shift;
  }
  for (const o of order) o.y = Math.max(min, o.y);
  const out = new Array<number>(ys.length);
  for (const o of order) out[o.i] = o.y;
  return out;
}

export function drawLines(doc: Document, g: SVGGElement, L: Layout, options: ChartOptions): void {
  const markers = markerIndices(L.categories.length, L.x.step);
  const ends: { name: string; x: number; y: number }[] = [];

  options.series.forEach((s, si) => {
    const sg = svgEl(doc, "g", { class: `ac-series ac-s${String(si)}`, "data-series": si }, g);
    const pts = s.values.map((p, pi) => [L.x.center(pi), L.y(p.y)] as const);
    if (pts.length > 1) {
      const d = pts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${r(x)},${r(y)}`).join("");
      svgEl(
        doc,
        "path",
        { class: "ac-line", d, "stroke-dasharray": lineDashes[si] || undefined },
        sg,
      );
    }
    const shape = markerShapes[si] ?? "circle";
    for (const i of markers) {
      const pt = pts[i];
      if (!pt) continue;
      svgEl(
        doc,
        "path",
        { class: "ac-marker", d: markerPath(shape, pt[0], pt[1], MARKER_SIZE), "data-index": i },
        sg,
      );
    }
    const last = pts[pts.length - 1];
    if (last) ends.push({ name: s.name, x: last[0], y: last[1] });
  });

  if (L.directLabels) {
    const ys = spreadLabels(
      ends.map((e) => e.y),
      L.textPx * 1.25,
      L.plot.top,
      L.plot.bottom,
    );
    ends.forEach((e, i) => {
      svgText(
        doc,
        e.name,
        {
          class: "ac-direct-label",
          x: r(e.x + MARKER_SIZE / 2 + 6),
          y: r(ys[i] ?? e.y),
          "dominant-baseline": "middle",
        },
        g,
      );
    });
  }
}
