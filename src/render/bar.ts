import { estimateTextWidth, type Formatter } from "../format";
import type { ChartOptions } from "../types";
import type { Layout } from "./layout";
import { isPatterned, patternId } from "./patterns";
import { r, svgEl, svgText } from "./svg";

/** Surface gap between neighbouring bars in a group, so touching fills stay separable. */
export const BAR_GAP = 2;
const RADIUS = 4;

/** Width of one bar when `seriesCount` bars share a band. */
export function barWidth(L: Layout, seriesCount: number): number {
  return Math.max(1, (L.x.bandwidth - BAR_GAP * (seriesCount - 1)) / seriesCount);
}

/**
 * A bar anchored square at the baseline with rounded corners only at the data end.
 * Negative values grow downward with the rounded end at the bottom.
 */
export function barPath(x: number, w: number, base: number, end: number): string {
  const h = Math.abs(end - base);
  const rad = Math.min(RADIUS, w / 2, h);
  const right = x + w;
  if (end <= base) {
    return (
      `M${r(x)},${r(base)}V${r(end + rad)}Q${r(x)},${r(end)} ${r(x + rad)},${r(end)}` +
      `H${r(right - rad)}Q${r(right)},${r(end)} ${r(right)},${r(end + rad)}V${r(base)}Z`
    );
  }
  return (
    `M${r(x)},${r(base)}V${r(end - rad)}Q${r(x)},${r(end)} ${r(x + rad)},${r(end)}` +
    `H${r(right - rad)}Q${r(right)},${r(end)} ${r(right)},${r(end - rad)}V${r(base)}Z`
  );
}

export function drawBars(
  doc: Document,
  g: SVGGElement,
  L: Layout,
  options: ChartOptions,
  prefix: string,
  formatY: Formatter,
): void {
  const k = options.series.length;
  const barW = barWidth(L, k);
  const base = L.y(0);

  options.series.forEach((s, si) => {
    const sg = svgEl(doc, "g", { class: `ac-series ac-s${String(si)}`, "data-series": si }, g);
    s.values.forEach((p, pi) => {
      const x = L.x.start(pi) + si * (barW + BAR_GAP);
      const end = L.y(p.y);
      if (Math.abs(end - base) >= 0.5) {
        const patterned = isPatterned(si);
        svgEl(
          doc,
          "path",
          {
            class: patterned ? "ac-bar" : "ac-bar ac-solid",
            d: barPath(x, barW, base, end),
            fill: patterned ? `url(#${patternId(prefix, si)})` : undefined,
            "data-index": pi,
          },
          sg,
        );
      }
      if (L.directLabels) {
        const label = formatY(p.y);
        // Only label a bar when the value fits over it; the data table always has every value.
        if (estimateTextWidth(label, L.textPx) <= barW + BAR_GAP) {
          const above = p.y >= 0;
          svgText(
            doc,
            label,
            {
              class: "ac-direct-label",
              x: r(x + barW / 2),
              y: r(above ? end - 4 : end + L.textPx + 2),
              "text-anchor": "middle",
            },
            sg,
          );
        }
      }
    });
  });
}
