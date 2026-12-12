import { createChart, type ChartController, type ChartOptions } from "../../src";

const options: ChartOptions = {
  type: "line",
  title: "Support cases per month, 2026",
  description: "Monthly new support cases across all regions.",
  xLabel: "Month",
  yLabel: "Cases",
  unit: "cases",
  series: [
    {
      name: "North",
      values: [
        { x: "Jan", y: 310 },
        { x: "Feb", y: 375 },
        { x: "Mar", y: 420 },
      ],
    },
    {
      name: "South",
      values: [
        { x: "Jan", y: 220 },
        { x: "Feb", y: 240 },
        { x: "Mar", y: 260 },
      ],
    },
  ],
};

let container: HTMLElement;
let chart: ChartController;
// eslint-disable-next-line @typescript-eslint/no-unnecessary-type-parameters -- callers name the element type they expect
const $ = <T extends Element = HTMLElement>(sel: string) => {
  const el = container.querySelector<T>(sel);
  if (!el) throw new Error(`missing ${sel}`);
  return el;
};
const plot = () => $(".ac-plot");
const live = () => $(".ac-live").textContent.replace(/\u00a0$/, "");
const tableButton = () => $<HTMLButtonElement>(".ac-btn[aria-pressed]");
const press = (key: string, target: HTMLElement = plot()) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};

beforeEach(() => {
  container = document.createElement("div");
  document.body.appendChild(container);
  chart = createChart(container, options);
});
afterEach(() => {
  chart.destroy();
  container.remove();
});

describe("roles and names (FR-12, FR-15)", () => {
  it("is a figure named by the title and described by the description and summary", () => {
    const root = $(".ac-chart");
    expect(root.getAttribute("role")).toBe("figure");
    const titleId = root.getAttribute("aria-labelledby") ?? "";
    expect(document.getElementById(titleId)?.textContent).toBe(options.title);
    const described = (root.getAttribute("aria-describedby") ?? "").split(" ");
    expect(described.map((id) => document.getElementById(id)?.className)).toEqual([
      "ac-description",
      "ac-summary ac-sr-only",
    ]);
  });

  it("gives the plot a role, name and keyboard help", () => {
    const p = plot();
    expect(p.getAttribute("role")).toBe("application");
    expect(p.getAttribute("aria-label")).toBe(options.title);
    const help = document.getElementById(p.getAttribute("aria-describedby") ?? "");
    expect(help?.textContent).toMatch(/arrow keys/);
    expect(help?.textContent).toMatch(/up and down/);
  });

  it("hides the SVG from assistive technology", () => {
    expect($("svg.ac-svg").getAttribute("aria-hidden")).toBe("true");
  });
});

describe("single tab stop (FR-6)", () => {
  it("has exactly one focusable element in the plot", () => {
    const focusables = container.querySelectorAll(
      ".ac-chart-view [tabindex], .ac-chart-view a, .ac-chart-view button",
    );
    expect(focusables).toHaveLength(1);
    expect(plot().tabIndex).toBe(0);
  });

  it("does not trap Tab (2.1.2)", () => {
    expect(press("Tab").defaultPrevented).toBe(false);
  });
});

describe("keyboard navigation and announcements (FR-7 to FR-10, FR-13)", () => {
  it("announces points as the user moves", () => {
    plot().focus();
    press("ArrowRight");
    expect(live()).toBe("Jan, North: 310 cases. Point 1 of 3.");
    press("ArrowRight");
    expect(live()).toBe("Feb, North: 375 cases, up 21 percent from Jan. Point 2 of 3.");
    press("ArrowDown");
    expect(live()).toBe("Feb, South: 240 cases, up 9 percent from Jan. Point 2 of 3.");
    press("End");
    expect(live()).toBe("Mar, South: 260 cases, up 8 percent from Feb. Point 3 of 3.");
    press("Home");
    expect(live()).toMatch(/^Jan, South/);
  });

  it("re-announces when the same point is reached again", () => {
    plot().focus();
    press("ArrowRight");
    const first = $(".ac-live").textContent;
    press("ArrowLeft");
    expect($(".ac-live").textContent).not.toBe(first);
    expect(live()).toBe("Jan, North: 310 cases. Point 1 of 3.");
  });

  it("prevents page scrolling for handled keys only", () => {
    expect(press("ArrowDown").defaultPrevented).toBe(true);
    expect(press("x").defaultPrevented).toBe(false);
  });

  it("draws a focus indicator on the active point while focused (FR-11)", () => {
    plot().focus();
    expect(container.querySelector(".ac-focus")).toBeNull();
    press("ArrowRight");
    expect(container.querySelector(".ac-focus-ring")).not.toBeNull();
    expect(container.querySelector(".ac-focus-halo")).not.toBeNull();
    plot().blur();
    expect(container.querySelector(".ac-focus")).toBeNull();
  });

  it("shows the same text visibly in a readout for sighted keyboard users", () => {
    plot().focus();
    expect($(".ac-readout").textContent).toMatch(/arrow keys/);
    press("ArrowRight");
    expect($(".ac-readout").textContent).toBe(live());
    expect($(".ac-readout").getAttribute("aria-hidden")).toBe("true");
  });

  it("S repeats the summary (FR-9)", () => {
    press("s");
    expect(live()).toBe(chart.getSummary());
    expect(chart.getSummary()).toMatch(/^Line chart titled Support cases/);
  });

  it("Escape leaves point navigation but keeps focus and position (FR-10)", () => {
    plot().focus();
    press("ArrowRight");
    press("ArrowRight");
    press("Escape");
    expect(document.activeElement).toBe(plot());
    expect(container.querySelector(".ac-focus")).toBeNull();
    press("ArrowRight");
    expect(live()).toMatch(/^Mar, North/);
  });

  it("keeps the position across blur and refocus", () => {
    plot().focus();
    press("ArrowRight");
    press("ArrowDown");
    plot().blur();
    plot().focus();
    press("ArrowRight");
    expect(live()).toMatch(/^Feb, South/);
  });
});

describe("summary (FR-14)", () => {
  it("is always in the DOM and the summary button reveals it visually", () => {
    const summary = $(".ac-summary");
    expect(summary.textContent).toBe(chart.getSummary());
    const button = $<HTMLButtonElement>(".ac-btn[aria-expanded]");
    expect(button.getAttribute("aria-controls")).toBe(summary.id);
    button.click();
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(summary.classList.contains("ac-sr-only")).toBe(false);
    button.click();
    expect(summary.classList.contains("ac-sr-only")).toBe(true);
  });
});

describe("data table (FR-16 to FR-18)", () => {
  it("uses a real button with aria-pressed", () => {
    const b = tableButton();
    expect(b.tagName).toBe("BUTTON");
    expect(b.type).toBe("button");
    expect(b.getAttribute("aria-pressed")).toBe("false");
  });

  it("toggles views, keeps focus on the button and announces the change", () => {
    const b = tableButton();
    b.focus();
    b.click();
    expect(b.getAttribute("aria-pressed")).toBe("true");
    expect($(".ac-chart-view").hidden).toBe(true);
    expect($(".ac-table-wrap").hidden).toBe(false);
    expect(document.activeElement).toBe(b);
    expect(live()).toBe("Showing data table.");
    b.click();
    expect($(".ac-chart-view").hidden).toBe(false);
    expect(live()).toBe("Showing chart.");
    expect(document.activeElement).toBe(b);
  });

  it("T from the chart opens the table and moves focus to the toggle, not into nowhere", () => {
    plot().focus();
    press("t");
    expect($(".ac-table-wrap").hidden).toBe(false);
    expect(document.activeElement).toBe(tableButton());
  });

  it("builds a semantic table with caption, scoped headers, all values and units", () => {
    const table = $<HTMLTableElement>("table");
    expect(table.caption?.textContent).toBe(options.title);
    const cols = Array.from(table.querySelectorAll("thead th")).map((th) => [
      th.textContent,
      th.getAttribute("scope"),
    ]);
    expect(cols).toEqual([
      ["Month", "col"],
      ["North (cases)", "col"],
      ["South (cases)", "col"],
    ]);
    const rows = Array.from(table.querySelectorAll("tbody tr")).map((tr) =>
      Array.from(tr.children).map((c) => c.textContent),
    );
    expect(rows).toEqual([
      ["Jan", "310", "220"],
      ["Feb", "375", "240"],
      ["Mar", "420", "260"],
    ]);
    table.querySelectorAll("tbody th").forEach((th) => {
      expect(th.getAttribute("scope")).toBe("row");
    });
  });

  it("is a focusable, named region so a wide table can be scrolled by keyboard", () => {
    const wrap = $(".ac-table-wrap");
    expect(wrap.getAttribute("role")).toBe("region");
    expect(wrap.getAttribute("aria-label")).toBe(`${options.title}, data table`);
    expect(wrap.tabIndex).toBe(0);
  });

  it("setView switches programmatically", () => {
    chart.setView("table");
    expect(tableButton().getAttribute("aria-pressed")).toBe("true");
    chart.setView("chart");
    expect($(".ac-table-wrap").hidden).toBe(true);
    expect(() => {
      chart.setView("pie" as "chart");
    }).toThrow(/expects "chart" or "table"/);
  });

  it("hides the toggle button when showDataTableToggle is false; T still focuses the table", () => {
    chart.update({ showDataTableToggle: false });
    expect(tableButton().hidden).toBe(true);
    plot().focus();
    press("t");
    expect(document.activeElement).toBe($(".ac-table-wrap"));
  });
});

describe("update keeps accessibility state in step", () => {
  it("regenerates the summary and table", () => {
    chart.update({ title: "New title" });
    expect(chart.getSummary()).toMatch(/titled New title\./);
    expect($("table caption").textContent).toBe("New title");
    expect(plot().getAttribute("aria-label")).toBe("New title");
  });

  it("drops a keyboard position that no longer exists", () => {
    plot().focus();
    press("End");
    chart.update({ series: [{ name: "Only", values: [{ x: "Jan", y: 1 }] }] });
    press("ArrowRight");
    expect(live()).toBe("Jan, Only: 1 cases. Point 1 of 1.");
  });
});

describe("destroy (FR-23)", () => {
  it("removes listeners: a destroyed plot ignores keys", () => {
    const p = plot();
    chart.destroy();
    const event = new KeyboardEvent("keydown", { key: "ArrowRight", cancelable: true });
    p.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(container.childElementCount).toBe(0);
  });
});
