/** Pure scale and tick helpers. No DOM access, so they are easy to unit test. */

export interface LinearTicks {
  /** Rounded domain that starts and ends on a tick. */
  domain: [number, number];
  ticks: number[];
}

/** Picks a "nice" step (1, 2, 2.5 or 5 times a power of ten) near span / count. */
export function niceStep(span: number, count: number): number {
  if (!(span > 0) || !(count > 0)) return 1;
  const raw = span / count;
  const power = Math.pow(10, Math.floor(Math.log10(raw)));
  const fraction = raw / power;
  const nice =
    fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

/** Removes floating-point noise such as 0.30000000000000004. */
function clean(n: number): number {
  const v = Number(n.toPrecision(12));
  return Object.is(v, -0) ? 0 : v;
}

/**
 * Builds about `count` evenly spaced ticks covering [min, max].
 * With includeZero the domain always contains 0 (bars must grow from a zero baseline).
 */
export function linearTicks(
  min: number,
  max: number,
  count: number,
  includeZero = false,
): LinearTicks {
  let lo = includeZero ? Math.min(0, min) : min;
  let hi = includeZero ? Math.max(0, max) : max;
  if (lo === hi) {
    // A flat series: give it some room so the line sits mid-plot, not on an edge.
    const pad = lo === 0 ? 1 : Math.abs(lo) * 0.1;
    lo = includeZero && lo >= 0 ? 0 : lo - pad;
    hi = includeZero && hi <= 0 ? 0 : hi + pad;
  }
  const step = niceStep(hi - lo, Math.max(1, count));
  const start = Math.floor(lo / step) * step;
  const end = Math.ceil(hi / step) * step;
  const ticks: number[] = [];
  for (let i = 0; start + i * step <= end + step / 1e6; i++) ticks.push(clean(start + i * step));
  return { domain: [clean(start), clean(end)], ticks };
}

/** Maps a value from domain to range linearly. Range may be inverted (SVG y grows down). */
export function linearScale(
  domain: [number, number],
  range: [number, number],
): (value: number) => number {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0;
  return (value) => (span === 0 ? (r0 + r1) / 2 : r0 + ((value - d0) / span) * (r1 - r0));
}

export interface BandScale {
  /** Width of one band, the space a group of bars or one line point owns. */
  step: number;
  /** Drawable width inside a band after padding. */
  bandwidth: number;
  start(index: number): number;
  center(index: number): number;
}

/** Splits [r0, r1] into n equal bands with `padding` (0 to 1) of each band left empty. */
export function bandScale(n: number, range: [number, number], padding = 0.2): BandScale {
  const [r0, r1] = range;
  const step = n > 0 ? (r1 - r0) / n : 0;
  const bandwidth = step * (1 - padding);
  const offset = (step - bandwidth) / 2;
  return {
    step,
    bandwidth,
    start: (i) => r0 + i * step + offset,
    center: (i) => r0 + i * step + step / 2,
  };
}

/**
 * Returns the indices of category labels to show so that none overlap (FR-3).
 * Shows every k-th label starting at 0; the data table remains the complete source.
 */
export function thinLabels(labelWidths: number[], step: number, gap: number): number[] {
  const n = labelWidths.length;
  if (n === 0) return [];
  const widest = Math.max(...labelWidths);
  const every = step > 0 ? Math.max(1, Math.ceil((widest + gap) / step)) : n;
  const shown: number[] = [];
  for (let i = 0; i < n; i += every) shown.push(i);
  return shown;
}
