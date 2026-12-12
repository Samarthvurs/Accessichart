import type { ChartOptions, DataPoint } from "./types";

export type Formatter = (value: number) => string;

function numberFormat(locale: string | undefined): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale ?? "en", { maximumFractionDigits: 2 });
  } catch {
    // An invalid locale tag should not break the chart; fall back to English.
    return new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
  }
}

/** Formats y values: the developer's formatValue wins, otherwise locale-aware rounding. */
export function createValueFormatter(
  options: Pick<ChartOptions, "formatValue" | "locale">,
): Formatter {
  if (options.formatValue) return options.formatValue;
  const nf = numberFormat(options.locale);
  return (value) => nf.format(value);
}

/** Formats an x value for labels: strings as given, numbers locale-formatted. */
export function createXFormatter(locale: string | undefined): (x: DataPoint["x"]) => string {
  const nf = numberFormat(locale);
  return (x) => (typeof x === "number" ? nf.format(x) : x);
}

/** Rough text width for layout. Uses an average glyph width, deliberately on the wide side. */
export function estimateTextWidth(text: string, fontPx: number): number {
  return text.length * fontPx * 0.6;
}
