import { ChartDataError, validateOptions } from "../../src/validate";

const ok = () => ({
  type: "line",
  title: "Cases",
  series: [
    {
      name: "North",
      values: [
        { x: "Jan", y: 1 },
        { x: "Feb", y: 2 },
      ],
    },
    {
      name: "South",
      values: [
        { x: "Jan", y: 3 },
        { x: "Feb", y: 4 },
      ],
    },
  ],
});

function expectError(input: unknown, message: RegExp): void {
  expect(() => {
    validateOptions(input);
  }).toThrow(ChartDataError);
  expect(() => {
    validateOptions(input);
  }).toThrow(message);
}

describe("validateOptions (FR-22)", () => {
  it("accepts valid options", () => {
    expect(() => {
      validateOptions(ok());
    }).not.toThrow();
  });

  it("rejects non-object options", () => {
    expectError(null, /options must be an object/);
    expectError([], /options must be an object/);
  });

  it("rejects an unknown chart type", () => {
    expectError({ ...ok(), type: "pie" }, /must be "bar" or "line", got "pie"/);
  });

  it("requires a non-empty title", () => {
    expectError({ ...ok(), title: "  " }, /title must be a non-empty string/);
  });

  it("rejects bad optional fields", () => {
    expectError({ ...ok(), unit: 5 }, /options\.unit must be a string/);
    expectError({ ...ok(), directLabels: "yes" }, /options\.directLabels must be true or false/);
    expectError({ ...ok(), theme: "neon" }, /options\.theme must be/);
    expectError({ ...ok(), formatValue: "x" }, /formatValue must be a function/);
  });

  it("rejects empty data", () => {
    expectError({ ...ok(), series: [] }, /non-empty array/);
    expectError({ ...ok(), series: [{ name: "A", values: [] }] }, /Series "A" has no values/);
  });

  it("enforces the 4-series and 200-point limits", () => {
    const s = { name: "S", values: [{ x: 1, y: 1 }] };
    expectError({ ...ok(), series: [s, s, s, s, s] }, /5 series; the maximum is 4/);
    const many = Array.from({ length: 201 }, (_, i) => ({ x: i, y: i }));
    expectError(
      { ...ok(), series: [{ name: "Big", values: many }] },
      /201 points; the maximum is 200/,
    );
  });

  it("rejects non-numeric, NaN and infinite y values", () => {
    for (const y of ["3", NaN, Infinity, null]) {
      expectError(
        { ...ok(), series: [{ name: "A", values: [{ x: "Jan", y }] }] },
        /Series "A", point 0: y must be a finite number/,
      );
    }
  });

  it("rejects bad x values", () => {
    expectError(
      { ...ok(), series: [{ name: "A", values: [{ x: {}, y: 1 }] }] },
      /x must be a string or a finite number, got object/,
    );
  });

  it("rejects series with mismatched lengths, naming both", () => {
    const o = ok();
    o.series[1] = { name: "South", values: [{ x: "Jan", y: 3 }] };
    expectError(o, /Series "South" has 1 points but "North" has 2/);
  });

  it("names the first x mismatch", () => {
    const o = ok();
    o.series[1] = {
      name: "South",
      values: [
        { x: "Jan", y: 3 },
        { x: "Mar", y: 4 },
      ],
    };
    expectError(o, /Series "South", point 1 has x "Mar" but "North" has x "Feb"/);
  });

  it('treats 1 and "1" as different x values', () => {
    const o = {
      ...ok(),
      series: [
        { name: "A", values: [{ x: 1, y: 1 }] },
        { name: "B", values: [{ x: "1", y: 1 }] },
      ],
    };
    expectError(o, /has x "1" but "A" has x 1/);
  });
});
