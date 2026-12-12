import { strings } from "../a11y/strings";
import { estimateTextWidth, type Formatter } from "../format";
import { bandScale, linearScale, linearTicks, type BandScale } from "../scales";
import type { ChartOptions } from "../types";

/** Space kept clear around the plot so a focus ring is never clipped (FR-11). */
export const EDGE_PAD = 8;
export const MIN_HEIGHT = 240;
export const MAX_HEIGHT = 420;
/** Tick and label text is 0.875em in the stylesheet. */
export const SMALL_TEXT = 0.875;

export interface Layout {
  width: number;
  height: number;
  /** Pixel size of tick and label text, used for spacing decisions. */
  textPx: number;
  plot: { left: number; top: number; right: number; bottom: number };
  /** Baseline y of the x tick labels, below any room kept for negative bar value labels. */
  xTickY: number;
  categories: string[];
  x: BandScale;
  y: (value: number) => number;
  yTicks: number[];
  yDomain: [number, number];
  yHeading: string | undefined;
  /** Whether direct labels are drawn; dropped if they would squeeze the plot too much. */
  directLabels: boolean;
}

export interface LayoutInput {
  options: ChartOptions;
  width: number;
  fontPx: number;
  formatY: Formatter;
  formatX: (x: string | number) => string;
}

export function computeLayout({ options, width, fontPx, formatY, formatX }: LayoutInput): Layout {
  const textPx = fontPx * SMALL_TEXT;
  const height = Math.round(Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, width * 0.6)));
  const isBar = options.type === "bar";
  const firstSeries = options.series[0];
  const categories = firstSeries ? firstSeries.values.map((p) => formatX(p.x)) : [];

  const ys = options.series.flatMap((s) => s.values.map((p) => p.y));
  const min = Math.min(...ys);
  const max = Math.max(...ys);

  const yHeading = options.yLabel ? strings.axis.yHeading(options.yLabel, options.unit) : undefined;
  let wantDirect = options.directLabels === true;

  // Vertical space: y heading above the plot, x tick labels and x heading below.
  const barValueRoom = isBar && wantDirect ? textPx * 1.4 : 0;
  const top = EDGE_PAD + (yHeading ? textPx * 2 : textPx * 0.75) + barValueRoom;
  // Negative bars put their value label under the bar, so keep a row free above the x ticks.
  const belowRoom = isBar && wantDirect && min < 0 ? textPx * 1.4 : 0;
  const bottom = height - EDGE_PAD - textPx * 1.6 - (options.xLabel ? textPx * 1.8 : 0) - belowRoom;
  const plotHeight = Math.max(40, bottom - top);

  const tickCount = Math.max(2, Math.floor(plotHeight / (textPx * 3)));
  const { domain, ticks } = linearTicks(min, max, tickCount, isBar);

  // Horizontal space: y tick labels on the left, direct line labels on the right.
  const widestTick = Math.max(...ticks.map((t) => estimateTextWidth(formatY(t), textPx)));
  const left = EDGE_PAD + widestTick + 8;
  let right = width - EDGE_PAD - 8;
  if (wantDirect && !isBar) {
    const widestName = Math.max(...options.series.map((s) => estimateTextWidth(s.name, textPx)));
    const candidate = width - EDGE_PAD - widestName - 12;
    // Keep at least 60% of the width for data; the legend still names every series.
    if (candidate - left >= (width - left) * 0.6) right = candidate;
    else wantDirect = false;
  }
  right = Math.max(left + 40, right);

  return {
    width,
    height,
    textPx,
    plot: { left, top, right, bottom: top + plotHeight },
    xTickY: top + plotHeight + belowRoom + textPx * 1.3,
    categories,
    x: bandScale(categories.length, [left, right], isBar ? 0.2 : 0),
    y: linearScale(domain, [top + plotHeight, top]),
    yTicks: ticks,
    yDomain: domain,
    yHeading,
    directLabels: wantDirect,
  };
}
