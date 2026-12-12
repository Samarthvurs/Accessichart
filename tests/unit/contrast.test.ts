import { readFileSync } from "node:fs";
import { format, resolveConfig } from "prettier";
import { contrastRatio, formatRatio, hexToRgb } from "../../src/theme/contrast";
import { buildContrastReport, contrastChecks } from "../../src/theme/report";

describe("contrast math", () => {
  it("parses short and long hex", () => {
    expect(hexToRgb("#fff")).toEqual([255, 255, 255]);
    expect(hexToRgb("0072B2")).toEqual([0, 114, 178]);
    expect(() => hexToRgb("red")).toThrow();
  });

  it("matches known WCAG reference values", () => {
    expect(contrastRatio("#000000", "#FFFFFF")).toBeCloseTo(21, 5);
    expect(contrastRatio("#FFFFFF", "#FFFFFF")).toBe(1);
    // #767676 on white is the classic "just passes 4.5:1" grey.
    expect(contrastRatio("#767676", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio("#777777", "#FFFFFF")).toBeLessThan(4.5);
  });

  it("is symmetric", () => {
    expect(contrastRatio("#0072B2", "#FFFFFF")).toBe(contrastRatio("#FFFFFF", "#0072B2"));
  });

  it("never rounds a ratio up when formatting", () => {
    expect(formatRatio(4.499)).toBe("4.49");
  });
});

describe("theme tokens (FR-20)", () => {
  it.each(contrastChecks().map((c) => [c.theme, c.element, c.ratio, c.required] as const))(
    "%s: %s meets its requirement",
    (_theme, _element, ratio, required) => {
      expect(ratio).toBeGreaterThanOrEqual(required);
    },
  );
});

describe("docs/contrast.md", () => {
  it("is up to date with the tokens (run npm run docs:contrast)", async () => {
    const path = "docs/contrast.md";
    const config = (await resolveConfig(path)) ?? {};
    const expected = await format(buildContrastReport(), { ...config, parser: "markdown" });
    expect(readFileSync(path, "utf8").replace(/\r\n/g, "\n")).toBe(expected);
  });
});
