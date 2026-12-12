/**
 * Theme tokens. These are the single source of truth: the stylesheet, docs/contrast.md and
 * the contrast unit tests are all generated from or checked against this file.
 *
 * Series colors are Okabe-Ito hues. Light uses the original values; dark uses lightness-adjusted
 * variants; high-contrast uses brighter variants on black. Order was chosen with a CVD validator
 * so neighbouring series stay apart under protan, deutan and tritan simulation. Every series also
 * gets a pattern (bars) or dash and marker (lines), so color is never the only cue (FR-4).
 */

export type ConcreteTheme = "light" | "dark" | "high-contrast";

export interface ThemeTokens {
  /** Chart surface. Every ratio below is measured against it. */
  background: string;
  /** Title, axis headings, legend and label text (needs 4.5:1). */
  text: string;
  /** Tick labels and description text (needs 4.5:1). */
  mutedText: string;
  /** Axis lines and the zero baseline (needs 3:1). */
  axis: string;
  /** Gridlines. Decorative and recessive on purpose; no contrast requirement. */
  grid: string;
  /** Focus indicator (needs 3:1). */
  focus: string;
  /** Four series colors (each needs 3:1 against the background). */
  series: readonly [string, string, string, string];
  /** Width of line-chart strokes in px. */
  lineWidth: number;
}

export const themes: Record<ConcreteTheme, ThemeTokens> = {
  light: {
    background: "#FFFFFF",
    text: "#1A1A1A",
    mutedText: "#4D4D4D",
    axis: "#6B6B6B",
    grid: "#E3E3E3",
    focus: "#1A1A1A",
    series: ["#0072B2", "#009E73", "#D55E00", "#CC79A7"],
    lineWidth: 2,
  },
  dark: {
    background: "#121212",
    text: "#F2F2F2",
    mutedText: "#BDBDBD",
    axis: "#8F8F8F",
    grid: "#2E2E2E",
    focus: "#F2F2F2",
    series: ["#3D9BD6", "#00A57A", "#E0721F", "#CC79A7"],
    lineWidth: 2,
  },
  "high-contrast": {
    background: "#000000",
    text: "#FFFFFF",
    mutedText: "#FFFFFF",
    axis: "#FFFFFF",
    grid: "#5C5C5C",
    focus: "#FFFFFF",
    series: ["#5CC8FF", "#FFE14D", "#FF8F66", "#E3A8FF"],
    lineWidth: 3,
  },
};

/** WCAG 2.2 AA thresholds the tokens must meet (FR-20). */
export const CONTRAST_TEXT = 4.5;
export const CONTRAST_GRAPHIC = 3;

export type BarPattern = "solid" | "diagonal" | "dots" | "crosshatch";
export type MarkerShape = "circle" | "square" | "triangle" | "diamond";

/** Non-color encodings, one per series index (FR-4). */
export const barPatterns: readonly BarPattern[] = ["solid", "diagonal", "dots", "crosshatch"];
export const lineDashes: readonly string[] = ["", "8 4", "2 4", "12 4 2 4"];
export const markerShapes: readonly MarkerShape[] = ["circle", "square", "triangle", "diamond"];

/** Readable names for docs, e.g. the legend description and docs/contrast.md. */
export const dashNames: readonly string[] = ["solid", "dashed", "dotted", "dash-dot"];
