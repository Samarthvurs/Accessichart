import { bandScale, linearScale, linearTicks, niceStep, thinLabels } from "../../src/scales";

describe("niceStep", () => {
  it.each([
    [100, 5, 20],
    [1, 5, 0.2],
    [420, 4, 200],
    [110, 4, 50],
    [7, 10, 1],
  ])("span %d over %d ticks -> %d", (span, count, expected) => {
    expect(niceStep(span, count)).toBe(expected);
  });
});

describe("linearTicks", () => {
  it("covers the data with nice, evenly spaced ticks", () => {
    const { domain, ticks } = linearTicks(310, 420, 5);
    expect(domain[0]).toBeLessThanOrEqual(310);
    expect(domain[1]).toBeGreaterThanOrEqual(420);
    expect(ticks[0]).toBe(domain[0]);
    expect(ticks[ticks.length - 1]).toBe(domain[1]);
    const steps = ticks.slice(1).map((t, i) => t - (ticks[i] ?? 0));
    expect(new Set(steps).size).toBe(1);
  });

  it("includes zero when asked (bar charts)", () => {
    expect(linearTicks(310, 420, 5, true).domain[0]).toBe(0);
    expect(linearTicks(-40, -10, 5, true).domain[1]).toBe(0);
  });

  it("spans negative and positive values", () => {
    const { domain, ticks } = linearTicks(-35, 80, 5, true);
    expect(domain[0]).toBeLessThanOrEqual(-35);
    expect(ticks).toContain(0);
  });

  it("gives a flat series some room", () => {
    const { domain } = linearTicks(50, 50, 4);
    expect(domain[0]).toBeLessThan(50);
    expect(domain[1]).toBeGreaterThan(50);
    expect(linearTicks(0, 0, 4).domain[1]).toBeGreaterThan(0);
  });

  it("produces clean decimals", () => {
    expect(linearTicks(0, 0.3, 3).ticks).toEqual([0, 0.1, 0.2, 0.3]);
  });
});

describe("linearScale", () => {
  it("maps linearly and supports inverted ranges", () => {
    const y = linearScale([0, 100], [200, 0]);
    expect(y(0)).toBe(200);
    expect(y(100)).toBe(0);
    expect(y(25)).toBe(150);
  });
});

describe("bandScale", () => {
  it("splits the range into equal bands", () => {
    const x = bandScale(4, [0, 400], 0.2);
    expect(x.step).toBe(100);
    expect(x.bandwidth).toBe(80);
    expect(x.start(1)).toBe(110);
    expect(x.center(3)).toBe(350);
  });
});

describe("thinLabels (FR-3)", () => {
  it("keeps every label when they fit", () => {
    expect(thinLabels([20, 20, 20], 50, 8)).toEqual([0, 1, 2]);
  });

  it("shows every k-th label so none overlap", () => {
    const shown = thinLabels(new Array<number>(12).fill(40), 20, 8);
    expect(shown).toEqual([0, 3, 6, 9]);
    // Neighbouring shown labels are at least widest + gap apart.
    expect((shown[1] ?? 0) * 20 - (shown[0] ?? 0) * 20).toBeGreaterThanOrEqual(48);
  });
});
