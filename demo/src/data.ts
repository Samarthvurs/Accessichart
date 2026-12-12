import type { ChartOptions, Series } from "accessichart";

/**
 * Sample data sets for the demo. These are illustrative numbers made up for the demo, and the
 * page labels them as sample data.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function monthly(name: string, ys: number[]): Series {
  return { name, values: ys.map((y, i) => ({ x: MONTHS[i] ?? String(i), y })) };
}

export interface DataSet {
  id: string;
  label: string;
  options: Omit<ChartOptions, "type" | "theme">;
}

export const dataSets: DataSet[] = [
  {
    id: "cases",
    label: "Support cases by region (monthly)",
    options: {
      title: "Support cases per month, 2026",
      description: "Sample data: new support cases per month in four regions.",
      xLabel: "Month",
      yLabel: "Cases",
      unit: "cases",
      series: [
        monthly("North", [310, 375, 420, 398, 441, 467, 452, 488, 503, 471, 520, 548]),
        monthly("South", [220, 240, 260, 255, 270, 262, 281, 290, 284, 301, 296, 310]),
        monthly("East", [180, 172, 190, 205, 198, 221, 230, 226, 241, 238, 250, 262]),
        monthly("West", [140, 151, 149, 160, 158, 149, 155, 162, 157, 166, 161, 170]),
      ],
    },
  },
  {
    id: "temperature",
    label: "Average temperature (includes negative values)",
    options: {
      title: "Average monthly temperature",
      description: "Sample data: average temperature in degrees Celsius for four cities.",
      xLabel: "Month",
      yLabel: "Temperature",
      unit: "°C",
      series: [
        monthly("Oslo", [-4, -4, 0, 5, 11, 15, 17, 16, 11, 6, 1, -3]),
        monthly("Toronto", [-6, -5, 0, 7, 14, 19, 22, 21, 17, 10, 4, -3]),
        monthly("Madrid", [6, 8, 11, 13, 17, 23, 26, 26, 21, 15, 10, 7]),
        monthly("Bengaluru", [21, 23, 26, 27, 26, 24, 23, 23, 23, 23, 22, 21]),
      ],
    },
  },
  {
    id: "visits",
    label: "Daily page views (90 days)",
    options: {
      title: "Daily page views, last 90 days",
      description: "Sample data: page views per day for four sections of a website.",
      xLabel: "Day",
      yLabel: "Page views",
      unit: "views",
      series: ["Docs", "Blog", "Pricing", "Support"].map((name, s) => ({
        name,
        values: Array.from({ length: 90 }, (_, i) => ({
          x: `Day ${String(i + 1)}`,
          // Deterministic weekly rhythm plus a slow trend; no randomness, so tests are stable.
          y: Math.round(
            (900 - s * 180) * (1 + 0.15 * Math.sin((i * 2 * Math.PI) / 7)) + i * (4 - s),
          ),
        })),
      })),
    },
  },
];

/** Keeps the first `count` series of a data set. */
export function withSeries(set: DataSet, count: number): DataSet["options"] {
  return { ...set.options, series: set.options.series.slice(0, count) };
}
