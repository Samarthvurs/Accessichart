/**
 * Every user-facing and developer-facing sentence lives here so the library can be
 * translated later (SPEC section 7). Functions take already-formatted values.
 */
export const strings = {
  errors: {
    notElement: "createChart: the first argument must be an HTMLElement.",
    notObject: "createChart: options must be an object.",
    afterDestroy: (method: string) => `createChart: ${method}() was called after destroy().`,
    badType: (got: string) => `options.type must be "bar" or "line", got ${got}.`,
    badTitle: "options.title must be a non-empty string; it becomes the chart's accessible name.",
    badTheme: (got: string) =>
      `options.theme must be "auto", "light", "dark" or "high-contrast", got ${got}.`,
    badView: (got: string) => `setView() expects "chart" or "table", got ${got}.`,
    badFormatValue: "options.formatValue must be a function that takes a number.",
    badOptionalString: (key: string) => `options.${key} must be a string when provided.`,
    badBoolean: (key: string) => `options.${key} must be true or false when provided.`,
    noSeries: "options.series must be a non-empty array of { name, values }.",
    tooManySeries: (n: number, max: number) =>
      `options.series has ${String(n)} series; the maximum is ${String(max)}.`,
    badSeries: (i: number) =>
      `options.series[${String(i)}] must be an object with name and values.`,
    badSeriesName: (i: number) => `options.series[${String(i)}].name must be a non-empty string.`,
    noValues: (name: string) => `Series "${name}" has no values; give it at least one point.`,
    tooManyPoints: (name: string, n: number, max: number) =>
      `Series "${name}" has ${String(n)} points; the maximum is ${String(max)}.`,
    badPoint: (name: string, i: number) =>
      `Series "${name}", point ${String(i)} must be an object like { x: "Jan", y: 42 }.`,
    badX: (name: string, i: number, got: string) =>
      `Series "${name}", point ${String(i)}: x must be a string or a finite number, got ${got}.`,
    badY: (name: string, i: number, got: string) =>
      `Series "${name}", point ${String(i)}: y must be a finite number, got ${got}.`,
    lengthMismatch: (name: string, n: number, first: string, m: number) =>
      `Series "${name}" has ${String(n)} points but "${first}" has ${String(m)}; all series need the same x values.`,
    xMismatch: (name: string, i: number, got: string, first: string, expected: string) =>
      `Series "${name}", point ${String(i)} has x ${got} but "${first}" has x ${expected} there; all series need the same x values in the same order.`,
  },
  axis: {
    /** Y axis heading, e.g. "Cases" or "Revenue (USD)". */
    yHeading: (label: string, unit: string | undefined) =>
      unit && unit.toLowerCase() !== label.toLowerCase() ? `${label} (${unit})` : label,
  },
  legend: {
    label: "Legend",
    barEncoding: (pattern: string) => (pattern === "solid" ? "solid fill" : `${pattern} pattern`),
    lineEncoding: (dash: string, marker: string) => `${dash} line, ${marker} markers`,
  },
} as const;
