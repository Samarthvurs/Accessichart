import { buildSummary, describeChange, pointAnnouncement, trendOf } from "../../src/a11y/summary";
import { createValueFormatter, createXFormatter } from "../../src/format";
import type { ChartOptions, Series } from "../../src";

const f = { formatY: createValueFormatter({}), formatX: createXFormatter("en") };

const months = ["Jan", "Feb", "Mar", "Apr"];
const series = (name: string, ys: number[]): Series => ({
  name,
  values: ys.map((y, i) => ({ x: months[i] ?? String(i), y })),
});
const chart = (s: Series[], extra: Partial<ChartOptions> = {}): ChartOptions => ({
  type: "line",
  title: "Support cases per month, 2026",
  xLabel: "Month",
  yLabel: "Cases",
  unit: "cases",
  series: s,
  ...extra,
});

describe("trendOf", () => {
  it("detects rising, falling and flat (within 5 percent)", () => {
    expect(trendOf(100, 130)).toBe("rising");
    expect(trendOf(100, 70)).toBe("falling");
    expect(trendOf(100, 104)).toBe("flat");
    expect(trendOf(100, 95)).toBe("flat");
    expect(trendOf(100, 94)).toBe("falling");
  });

  it("handles zero and negative starting values", () => {
    expect(trendOf(0, 5)).toBe("rising");
    expect(trendOf(0, 0)).toBe("flat");
    expect(trendOf(-100, -50)).toBe("rising");
    expect(trendOf(-100, -150)).toBe("falling");
  });
});

describe("describeChange (words, never symbols)", () => {
  it("uses percents when the previous value is not zero", () => {
    expect(describeChange(375, 420, f.formatY)).toBe("up 12 percent");
    expect(describeChange(200, 150, f.formatY)).toBe("down 25 percent");
    expect(describeChange(1000, 1001, f.formatY)).toBe("up less than 1 percent");
  });

  it("uses absolute amounts from zero and says no change", () => {
    expect(describeChange(0, 65, f.formatY)).toBe("up 65");
    expect(describeChange(5, 5, f.formatY)).toBe("no change");
  });

  it("never contains arrows or plus/minus symbols", () => {
    for (const [a, b] of [
      [1, 2],
      [2, 1],
      [0, -3],
      [-3, 0],
    ] as const) {
      expect(describeChange(a, b, f.formatY)).not.toMatch(/[+−↑↓→←]/);
    }
  });
});

describe("buildSummary (section 7)", () => {
  it("matches the spec template for the rising example", () => {
    const text = buildSummary(
      chart([series("North", [310, 375, 420]), series("South", [220, 240, 260])]),
      f,
    );
    expect(text).toBe(
      "Line chart titled Support cases per month, 2026. 2 series: North and South. " +
        "X axis: Month, from Jan to Mar. Y axis: Cases. " +
        "North ranges from 310 in Jan to 420 in Mar, rises overall (up 35 percent), " +
        "and its largest change is up 65 from Jan to Feb. " +
        "South ranges from 220 in Jan to 260 in Mar, rises overall (up 18 percent), " +
        "and its largest change is up 20 from Jan to Feb. " +
        "Use arrow keys to move between points. Press T for a data table.",
    );
  });

  it("describes a falling series", () => {
    const text = buildSummary(chart([series("A", [400, 300, 250, 100])]), f);
    expect(text).toContain("falls overall (down 75 percent)");
    expect(text).toContain("largest change is down 150 from Mar to Apr");
  });

  it("describes a flat series", () => {
    const text = buildSummary(chart([series("A", [100, 120, 90, 103])]), f);
    expect(text).toContain("is roughly flat overall");
  });

  it("describes a constant series", () => {
    expect(buildSummary(chart([series("A", [7, 7, 7])]), f)).toContain(
      "A stays at 7 throughout, with no change.",
    );
  });

  it("describes a single-point chart", () => {
    const text = buildSummary(chart([series("A", [42])]), f);
    expect(text).toContain("X axis: Month, Jan.");
    expect(text).toContain("A has one point: 42 in Jan.");
  });

  it("handles negative values", () => {
    const text = buildSummary(chart([series("Profit", [-20, -5, 10, -30])], { unit: "USD" }), f);
    expect(text).toContain("Y axis: Cases in USD.");
    expect(text).toContain("Profit ranges from -30 in Apr to 10 in Mar");
    expect(text).toContain("largest change is down 40 from Mar to Apr");
  });

  it("lists every position of a tied minimum or maximum, and picks the first largest change", () => {
    const text = buildSummary(chart([series("A", [5, 9, 5, 9])]), f);
    expect(text).toContain("ranges from 5 in Jan and Mar to 9 in Feb and Apr");
    expect(text).toContain("largest change is up 4 from Jan to Feb");
  });

  it("details only the first 3 series and names the rest", () => {
    const text = buildSummary(chart(["N", "S", "E", "W"].map((n) => series(n, [1, 2, 3]))), f);
    expect(text).toContain("4 series: N, S, E and W.");
    expect(text).not.toContain("W ranges");
    expect(text).toContain("which also covers W.");
  });

  it("uses formatValue", () => {
    const text = buildSummary(chart([series("A", [1000, 2000])]), {
      ...f,
      formatY: (y) => `$${String(y / 1000)}k`,
    });
    expect(text).toContain("ranges from $1k in Jan to $2k in Feb");
  });

  it("is deterministic", () => {
    const o = chart([series("A", [3, 1, 4, 1])]);
    expect(buildSummary(o, f)).toBe(buildSummary(o, f));
  });
});

describe("pointAnnouncement (FR-13)", () => {
  const o = chart([series("North", [310, 375, 420])]);

  it("follows the spec pattern with change from the previous point", () => {
    expect(pointAnnouncement(o, 0, 2, f)).toBe(
      "Mar, North: 420 cases, up 12 percent from Feb. Point 3 of 3.",
    );
  });

  it("omits the change for the first point", () => {
    expect(pointAnnouncement(o, 0, 0, f)).toBe("Jan, North: 310 cases. Point 1 of 3.");
  });

  it("omits the unit when none is given", () => {
    expect(pointAnnouncement({ ...o, unit: undefined }, 0, 0, f)).toBe(
      "Jan, North: 310. Point 1 of 3.",
    );
  });
});
