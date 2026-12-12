import { handleKey, pageSize } from "../../src/a11y/keyboard";

const dims = { seriesCount: 3, points: 20 };
const at = (series: number, index: number) => ({ series, index });
const moveTo = (series: number, index: number) => ({ kind: "move", to: at(series, index) });

describe("handleKey (FR-7 to FR-10)", () => {
  it("lands on the first point on the first arrow press", () => {
    for (const key of ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown"]) {
      expect(handleKey(key, null, dims)).toEqual(moveTo(0, 0));
    }
  });

  it("moves between points with Left and Right, clamped at the ends", () => {
    expect(handleKey("ArrowRight", at(0, 4), dims)).toEqual(moveTo(0, 5));
    expect(handleKey("ArrowLeft", at(0, 4), dims)).toEqual(moveTo(0, 3));
    expect(handleKey("ArrowRight", at(0, 19), dims)).toEqual(moveTo(0, 19));
    expect(handleKey("ArrowLeft", at(0, 0), dims)).toEqual(moveTo(0, 0));
  });

  it("switches series with Up and Down, keeping the x position", () => {
    expect(handleKey("ArrowDown", at(0, 7), dims)).toEqual(moveTo(1, 7));
    expect(handleKey("ArrowUp", at(1, 7), dims)).toEqual(moveTo(0, 7));
    expect(handleKey("ArrowDown", at(2, 7), dims)).toEqual(moveTo(2, 7));
    expect(handleKey("ArrowUp", at(0, 7), dims)).toEqual(moveTo(0, 7));
  });

  it("jumps with Home, End, Page Up and Page Down (10 percent)", () => {
    expect(handleKey("Home", at(1, 9), dims)).toEqual(moveTo(1, 0));
    expect(handleKey("End", at(1, 9), dims)).toEqual(moveTo(1, 19));
    expect(handleKey("PageDown", at(1, 9), dims)).toEqual(moveTo(1, 11));
    expect(handleKey("PageUp", at(1, 9), dims)).toEqual(moveTo(1, 7));
    expect(handleKey("PageDown", at(1, 19), dims)).toEqual(moveTo(1, 19));
    expect(handleKey("End", null, dims)).toEqual(moveTo(0, 19));
  });

  it("page size is 10 percent, at least one point", () => {
    expect(pageSize(200)).toBe(20);
    expect(pageSize(3)).toBe(1);
  });

  it("maps S, T and Escape (either case for letters)", () => {
    expect(handleKey("s", at(0, 0), dims)).toEqual({ kind: "summary" });
    expect(handleKey("S", null, dims)).toEqual({ kind: "summary" });
    expect(handleKey("t", null, dims)).toEqual({ kind: "toggleTable" });
    expect(handleKey("Escape", at(0, 0), dims)).toEqual({ kind: "exit" });
  });

  it("ignores Tab so focus can always leave (2.1.2) and keys with modifiers", () => {
    expect(handleKey("Tab", at(0, 0), dims)).toEqual({ kind: "none" });
    expect(handleKey("ArrowRight", at(0, 0), dims, { ctrl: true })).toEqual({ kind: "none" });
    expect(handleKey("t", at(0, 0), dims, { meta: true })).toEqual({ kind: "none" });
  });
});
