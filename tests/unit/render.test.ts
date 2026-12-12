import { createChart, ChartDataError, type ChartOptions } from "../../src";
import { barPath } from "../../src/render/bar";
import { markerIndices, spreadLabels } from "../../src/render/line";
import { lineDashes } from "../../src/theme/tokens";

const months = ["Jan", "Feb", "Mar", "Apr"];

function opts(
  type: "bar" | "line",
  seriesCount = 2,
  extra: Partial<ChartOptions> = {},
): ChartOptions {
  return {
    type,
    title: "Support cases per month, 2026",
    xLabel: "Month",
    yLabel: "Cases",
    unit: "cases",
    series: ["North", "South", "East", "West"].slice(0, seriesCount).map((name, si) => ({
      name,
      values: months.map((x, i) => ({ x, y: 100 + si * 10 + i * 25 })),
    })),
    ...extra,
  };
}

let container: HTMLElement;
beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
});
afterEach(() => {
  container.remove();
});

const texts = (sel: string) =>
  Array.from(container.querySelectorAll(sel)).map((n) => n.textContent);

describe("rendering (FR-1)", () => {
  it("renders a bar chart: one bar per point per series", () => {
    createChart(container, opts("bar", 3));
    const series = container.querySelectorAll(".ac-marks .ac-series");
    expect(series).toHaveLength(3);
    series.forEach((g) => {
      expect(g.querySelectorAll(".ac-bar")).toHaveLength(4);
    });
  });

  it("renders a line chart: one path and markers per series", () => {
    createChart(container, opts("line", 4));
    expect(container.querySelectorAll(".ac-marks .ac-line")).toHaveLength(4);
    expect(container.querySelectorAll(".ac-marks .ac-marker").length).toBe(16);
  });

  it("renders a single-point line as a marker only", () => {
    createChart(container, {
      type: "line",
      title: "One",
      series: [{ name: "A", values: [{ x: "Jan", y: 5 }] }],
    });
    expect(container.querySelectorAll(".ac-line")).toHaveLength(0);
    expect(container.querySelectorAll(".ac-marker")).toHaveLength(1);
  });

  it("draws negative bars below the zero baseline", () => {
    createChart(container, {
      type: "bar",
      title: "Profit",
      series: [
        {
          name: "P",
          values: [
            { x: "A", y: 50 },
            { x: "B", y: -30 },
          ],
        },
      ],
    });
    expect(texts(".ac-tick")).toContain("0");
    expect(container.querySelectorAll(".ac-bar")).toHaveLength(2);
  });

  it("shows the title, description, axis headings and unit", () => {
    createChart(container, opts("bar", 1, { description: "All regions.", unit: "tickets" }));
    expect(container.querySelector(".ac-title")?.textContent).toBe("Support cases per month, 2026");
    expect(container.querySelector(".ac-description")?.textContent).toBe("All regions.");
    expect(texts(".ac-axis-label")).toEqual(["Cases (tickets)", "Month"]);
  });

  it("does not repeat the unit when it matches the label", () => {
    createChart(container, opts("bar", 1));
    expect(texts(".ac-axis-label")).toContain("Cases");
  });

  it("uses formatValue for tick labels", () => {
    createChart(container, opts("bar", 1, { formatValue: (y) => `${String(y)}!` }));
    expect(texts(".ac-tick").some((t) => t.endsWith("!"))).toBe(true);
  });

  it("never uses an element the developer did not give it", () => {
    createChart(container, opts("line"));
    expect(container.children).toHaveLength(1);
    expect(container.firstElementChild?.className).toContain("ac-chart");
  });
});

describe("no information by color alone (FR-4)", () => {
  it("gives bar series distinct patterns, defined per chart instance", () => {
    createChart(container, opts("bar", 4));
    const other = document.createElement("div");
    document.body.appendChild(other);
    createChart(other, opts("bar", 4));

    const ids = Array.from(document.querySelectorAll("pattern")).map((p) => p.id);
    expect(ids).toHaveLength(6); // 3 textured series x 2 charts
    expect(new Set(ids).size).toBe(6);
    const fills = Array.from(container.querySelectorAll(".ac-marks .ac-series")).map(
      (g) => g.querySelector(".ac-bar")?.getAttribute("fill") ?? "solid",
    );
    expect(new Set(fills).size).toBe(4);
    other.remove();
  });

  it("gives line series distinct dashes and marker shapes", () => {
    createChart(container, opts("line", 4));
    const dashes = Array.from(container.querySelectorAll(".ac-marks .ac-line")).map(
      (l) => l.getAttribute("stroke-dasharray") ?? "",
    );
    expect(dashes).toEqual([...lineDashes]);
    const shapes = Array.from(container.querySelectorAll(".ac-marks .ac-series")).map(
      (g) => g.querySelector(".ac-marker")?.getAttribute("d")?.length,
    );
    expect(new Set(shapes).size).toBe(4);
  });

  it("repeats the encodings in an HTML legend list", () => {
    createChart(container, opts("line", 3));
    const items = container.querySelectorAll(".ac-legend li");
    expect(items).toHaveLength(3);
    expect(items[1]?.textContent).toBe("South, dashed line, square markers");
    expect(items[1]?.querySelector(".ac-line")?.getAttribute("stroke-dasharray")).toBe(
      lineDashes[1],
    );
  });

  it("omits the legend for a single series", () => {
    createChart(container, opts("bar", 1));
    expect(container.querySelector(".ac-legend")).toBeNull();
  });
});

describe("direct labels (FR-5)", () => {
  it("labels the end of each line with its series name", () => {
    createChart(container, opts("line", 2, { directLabels: true }));
    expect(texts(".ac-direct-label")).toEqual(["North", "South"]);
  });

  it("labels bar values when they fit", () => {
    createChart(container, opts("bar", 1, { directLabels: true }));
    expect(texts(".ac-direct-label")).toEqual(["100", "125", "150", "175"]);
  });

  it("is off by default", () => {
    createChart(container, opts("line"));
    expect(container.querySelector(".ac-direct-label")).toBeNull();
  });
});

describe("decorative SVG (FR-15)", () => {
  it("hides the SVG and legend swatches from assistive technology", () => {
    createChart(container, opts("bar", 2));
    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(1);
    svgs.forEach((s) => {
      expect(s.getAttribute("aria-hidden")).toBe("true");
    });
  });
});

describe("themes (FR-19)", () => {
  it("defaults to auto and applies a named theme", () => {
    const chart = createChart(container, opts("bar"));
    const root = container.querySelector(".ac-chart");
    expect(root?.classList.contains("ac-theme-auto")).toBe(true);
    chart.update({ theme: "high-contrast" });
    expect(root?.classList.contains("ac-theme-high-contrast")).toBe(true);
  });

  it("injects the stylesheet once for many charts", () => {
    createChart(container, opts("bar"));
    createChart(container, opts("line"));
    expect(document.querySelectorAll("style#ac-styles")).toHaveLength(1);
    expect(document.getElementById("ac-styles")?.textContent).toContain("prefers-contrast: more");
  });
});

describe("tick labels never overlap (FR-3)", () => {
  it("thins x labels at narrow widths", () => {
    const values = Array.from({ length: 60 }, (_, i) => ({ x: `Day ${String(i + 1)}`, y: i }));
    createChart(container, { type: "line", title: "Daily", series: [{ name: "A", values }] });
    const xLabels = Array.from(container.querySelectorAll(".ac-tick")).filter(
      (t) => t.getAttribute("text-anchor") !== "end" || t.textContent.startsWith("Day"),
    );
    const dayLabels = xLabels.filter((t) => t.textContent.startsWith("Day"));
    expect(dayLabels.length).toBeGreaterThan(1);
    expect(dayLabels.length).toBeLessThan(60);
  });
});

describe("update() and destroy() (FR-23)", () => {
  it("re-renders with new data", () => {
    const chart = createChart(container, opts("bar", 1));
    chart.update(opts("line", 2));
    expect(container.querySelectorAll(".ac-marks .ac-line")).toHaveLength(2);
    expect(container.querySelectorAll(".ac-chart")).toHaveLength(1);
  });

  it("rejects a bad update and keeps the previous chart", () => {
    const chart = createChart(container, opts("bar", 2));
    expect(() => {
      chart.update({ series: [] });
    }).toThrow(ChartDataError);
    expect(container.querySelectorAll(".ac-marks .ac-series")).toHaveLength(2);
  });

  it("disconnects its ResizeObserver on destroy", () => {
    const disconnect = vi.fn();
    const observe = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe = observe;
        disconnect = disconnect;
        unobserve = vi.fn();
      },
    );
    const chart = createChart(container, opts("line"));
    expect(observe).toHaveBeenCalledOnce();
    chart.destroy();
    expect(disconnect).toHaveBeenCalledOnce();
    expect(container.childElementCount).toBe(0);
    vi.unstubAllGlobals();
  });
});

describe("render helpers", () => {
  it("anchors bars at the baseline with a rounded data end", () => {
    expect(barPath(0, 10, 100, 50)).toMatch(/^M0,100V54Q0,50 4,50H6Q10,50 10,54V100Z$/);
    expect(barPath(0, 10, 100, 150)).toMatch(/^M0,100V146Q0,150 4,150H6Q10,150 10,146V100Z$/);
  });

  it("thins markers on dense lines but always marks the last point", () => {
    expect(markerIndices(5, 50)).toEqual([0, 1, 2, 3, 4]);
    const dense = markerIndices(100, 3);
    expect(dense[dense.length - 1]).toBe(99);
    expect(dense.length).toBeLessThan(100);
  });

  it("spreads colliding direct labels apart", () => {
    const ys = spreadLabels([100, 102, 300], 14, 0, 400);
    expect((ys[1] ?? 0) - (ys[0] ?? 0)).toBeGreaterThanOrEqual(14);
    expect(ys[2]).toBe(300);
  });
});
