import { createChart } from "../../src";
import type { ChartOptions } from "../../src";

const options: ChartOptions = {
  type: "line",
  title: "Support cases per month, 2026",
  series: [
    {
      name: "North",
      values: [
        { x: "Jan", y: 310 },
        { x: "Feb", y: 375 },
      ],
    },
  ],
};

describe("createChart (M1 stub)", () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
  });

  it("mounts a prefixed root inside the container", () => {
    createChart(container, options);
    expect(container.querySelector(".ac-chart")).not.toBeNull();
  });

  it("returns a controller with the documented methods", () => {
    const chart = createChart(container, options);
    expect(typeof chart.update).toBe("function");
    expect(typeof chart.setView).toBe("function");
    expect(typeof chart.getSummary).toBe("function");
    expect(typeof chart.destroy).toBe("function");
  });

  it("rejects a non-element container", () => {
    expect(() => createChart(null as unknown as HTMLElement, options)).toThrow(TypeError);
  });

  it("destroy() removes everything it added and is safe to call twice", () => {
    const chart = createChart(container, options);
    chart.destroy();
    chart.destroy();
    expect(container.childElementCount).toBe(0);
  });

  it("throws a clear error when used after destroy()", () => {
    const chart = createChart(container, options);
    chart.destroy();
    expect(() => {
      chart.update({ title: "x" });
    }).toThrow(/after destroy/);
  });
});
