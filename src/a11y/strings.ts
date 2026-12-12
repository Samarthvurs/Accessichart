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
  /** Joins names as "A", "A and B", "A, B and C". */
  list: (items: readonly string[]) =>
    items.length <= 1
      ? (items[0] ?? "")
      : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1] ?? ""}`,
  chartKind: { bar: "Bar chart", line: "Line chart" },
  summary: {
    intro: (kind: string, title: string, n: number, names: string) =>
      `${kind} titled ${title}. ${String(n)} series: ${names}.`,
    xAxis: (label: string | undefined, first: string, last: string) =>
      first === last
        ? `${label ? `X axis: ${label}, ` : "X axis: "}${first}.`
        : `${label ? `X axis: ${label}, from ` : "X axis from "}${first} to ${last}.`,
    yAxis: (label: string | undefined, unit: string | undefined) => {
      if (label && unit && label.toLowerCase() !== unit.toLowerCase()) {
        return `Y axis: ${label} in ${unit}.`;
      }
      if (label) return `Y axis: ${label}.`;
      if (unit) return `Y axis in ${unit}.`;
      return "";
    },
    single: (name: string, value: string, x: string) => `${name} has one point: ${value} in ${x}.`,
    constant: (name: string, value: string) =>
      `${name} stays at ${value} throughout, with no change.`,
    range: (name: string, min: string, minAt: string, max: string, maxAt: string) =>
      `${name} ranges from ${min} in ${minAt} to ${max} in ${maxAt}`,
    trendRising: (pct: string) => `, rises overall (${pct})`,
    trendFalling: (pct: string) => `, falls overall (${pct})`,
    trendFlat: ", is roughly flat overall",
    largest: (change: string, from: string, to: string) =>
      `, and its largest change is ${change} from ${from} to ${to}.`,
    noLargest: ".",
    explore: "Use arrow keys to move between points. Press T for a data table.",
    exploreWithRest: (names: string) =>
      `Use arrow keys to move between points. Press T for a data table, which also covers ${names}.`,
  },
  /** "up 12 percent", "down 30", "no change". Words only, never arrows or symbols. */
  change: {
    upPercent: (p: string) => `up ${p} percent`,
    downPercent: (p: string) => `down ${p} percent`,
    upLessThanOnePercent: "up less than 1 percent",
    downLessThanOnePercent: "down less than 1 percent",
    up: (v: string) => `up ${v}`,
    down: (v: string) => `down ${v}`,
    none: "no change",
  },
  point: {
    /** "March, Cases: 420 cases, up 12 percent from February. Point 3 of 12." */
    announce: (
      x: string,
      series: string,
      value: string,
      change: string | null,
      prevX: string | null,
      i: number,
      n: number,
    ) =>
      `${x}, ${series}: ${value}${change && prevX ? `, ${change} from ${prevX}` : ""}. Point ${String(i)} of ${String(n)}.`,
    valueWithUnit: (value: string, unit: string | undefined) => (unit ? `${value} ${unit}` : value),
  },
  plot: {
    roleDescription: "interactive chart",
    label: (title: string) => title,
    instructions: (multiSeries: boolean) =>
      `Use left and right arrow keys to move between points${multiSeries ? ", up and down arrow keys to switch series" : ""}, Home and End to jump to the first or last point. Press S to hear the summary and T to show the data table.`,
    exited: "Left point navigation. Use arrow keys to continue.",
    hint: "Use arrow keys to explore the data points.",
  },
  controls: {
    toolbar: "Chart options",
    summary: "Summary",
    table: "Data table",
    showingTable: "Showing data table.",
    showingChart: "Showing chart.",
    tableRegion: (title: string) => `${title}, data table`,
    xHeaderFallback: "Category",
    seriesHeader: (name: string, unit: string | undefined) => (unit ? `${name} (${unit})` : name),
  },
} as const;
