export type ChartType = "bar" | "line";
export type ThemeName = "auto" | "light" | "dark" | "high-contrast";
export type ChartView = "chart" | "table";

export interface DataPoint {
  x: string | number;
  y: number;
}

export interface Series {
  name: string;
  values: DataPoint[];
}

export interface ChartOptions {
  type: ChartType;
  title: string;
  description?: string;
  xLabel?: string;
  yLabel?: string;
  unit?: string;
  series: Series[];
  theme?: ThemeName;
  showDataTableToggle?: boolean;
  directLabels?: boolean;
  locale?: string;
  /** Custom number formatting, used in labels, the summary and announcements. */
  formatValue?: (y: number) => string;
}

export interface ChartController {
  update(options: Partial<ChartOptions>): void;
  setView(view: ChartView): void;
  getSummary(): string;
  destroy(): void;
}
