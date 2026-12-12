/**
 * Deterministic text summary and point announcements (SPEC section 7, FR-13, FR-14).
 * No AI and no network: the same input always gives the same words.
 */
import type { Formatter } from "../format";
import type { ChartOptions, Series } from "../types";
import { strings } from "./strings";

const S = strings.summary;
const C = strings.change;

/** "Flat" means the last value is within 5 percent of the first (SPEC section 7). */
export const FLAT_THRESHOLD = 0.05;
/** Only the first three series get a detailed sentence (SPEC section 7). */
export const DETAILED_SERIES = 3;

export interface TextFormatters {
  formatY: Formatter;
  formatX: (x: string | number) => string;
}

export type Trend = "rising" | "falling" | "flat";

/** Compares first and last values. Relative to |first|, so negative series behave sensibly. */
export function trendOf(first: number, last: number): Trend {
  const diff = last - first;
  if (first === 0) return diff > 0 ? "rising" : diff < 0 ? "falling" : "flat";
  if (Math.abs(diff) / Math.abs(first) <= FLAT_THRESHOLD) return "flat";
  return diff > 0 ? "rising" : "falling";
}

/**
 * Describes a change in words: a percent when the previous value is non-zero, otherwise
 * an absolute amount. Never uses arrows or symbols.
 */
export function describeChange(prev: number, next: number, formatY: Formatter): string {
  const diff = next - prev;
  if (diff === 0) return C.none;
  if (prev !== 0) {
    const pct = (Math.abs(diff) / Math.abs(prev)) * 100;
    const rounded = Math.round(pct);
    if (rounded === 0) return diff > 0 ? C.upLessThanOnePercent : C.downLessThanOnePercent;
    return diff > 0 ? C.upPercent(String(rounded)) : C.downPercent(String(rounded));
  }
  const amount = formatY(Math.abs(diff));
  return diff > 0 ? C.up(amount) : C.down(amount);
}

/** Positions of every occurrence of `value`, as x labels: "Mar", "Mar and Jun", "Mar, Jun and 2 more". */
function where(series: Series, value: number, formatX: TextFormatters["formatX"]): string {
  const xs = series.values.filter((p) => p.y === value).map((p) => formatX(p.x));
  if (xs.length <= 2) return strings.list(xs);
  return `${xs.slice(0, 2).join(", ")} and ${String(xs.length - 2)} more`;
}

function seriesSentence(series: Series, { formatY, formatX }: TextFormatters): string {
  const values = series.values;
  const first = values[0];
  const last = values[values.length - 1];
  if (!first || !last) return "";
  if (values.length === 1) return S.single(series.name, formatY(first.y), formatX(first.x));

  const ys = values.map((p) => p.y);
  const min = Math.min(...ys);
  const max = Math.max(...ys);
  if (min === max) return S.constant(series.name, formatY(min));

  let text = S.range(
    series.name,
    formatY(min),
    where(series, min, formatX),
    formatY(max),
    where(series, max, formatX),
  );

  const trend = trendOf(first.y, last.y);
  const overall = describeChange(first.y, last.y, formatY);
  text +=
    trend === "rising"
      ? S.trendRising(overall)
      : trend === "falling"
        ? S.trendFalling(overall)
        : S.trendFlat;

  // Largest single change between neighbouring points; the first one wins a tie.
  let best = -1;
  let bestAt = 1;
  for (let i = 1; i < values.length; i++) {
    const d = Math.abs((values[i]?.y ?? 0) - (values[i - 1]?.y ?? 0));
    if (d > best) {
      best = d;
      bestAt = i;
    }
  }
  const a = values[bestAt - 1];
  const b = values[bestAt];
  if (a && b && best > 0) {
    const diff = b.y - a.y;
    const change = diff > 0 ? C.up(formatY(diff)) : C.down(formatY(-diff));
    text += S.largest(change, formatX(a.x), formatX(b.x));
  } else {
    text += S.noLargest;
  }
  return text;
}

/** The 3 to 5 sentence plain-language summary. */
export function buildSummary(options: ChartOptions, f: TextFormatters): string {
  const names = options.series.map((s) => s.name);
  const firstSeries = options.series[0];
  const xs = firstSeries ? firstSeries.values.map((p) => f.formatX(p.x)) : [];

  const intro = [
    S.intro(strings.chartKind[options.type], options.title, names.length, strings.list(names)),
    S.xAxis(options.xLabel, xs[0] ?? "", xs[xs.length - 1] ?? ""),
    S.yAxis(options.yLabel, options.unit),
  ]
    .filter(Boolean)
    .join(" ");

  const detailed = options.series.slice(0, DETAILED_SERIES).map((s) => seriesSentence(s, f));
  const rest = names.slice(DETAILED_SERIES);
  const explore = rest.length ? S.exploreWithRest(strings.list(rest)) : S.explore;

  return [intro, ...detailed, explore].join(" ");
}

/** "{x}, {series}: {value} {unit}, {change} from {previous x}. Point {i} of {n}." */
export function pointAnnouncement(
  options: ChartOptions,
  seriesIndex: number,
  pointIndex: number,
  { formatY, formatX }: TextFormatters,
): string {
  const series = options.series[seriesIndex];
  const point = series?.values[pointIndex];
  if (!series || !point) return "";
  const prev = pointIndex > 0 ? series.values[pointIndex - 1] : undefined;
  const value = strings.point.valueWithUnit(formatY(point.y), options.unit);
  return strings.point.announce(
    formatX(point.x),
    series.name,
    value,
    prev ? describeChange(prev.y, point.y, formatY) : null,
    prev ? formatX(prev.x) : null,
    pointIndex + 1,
    series.values.length,
  );
}
