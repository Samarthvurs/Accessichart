/**
 * The keyboard model as a pure function (FR-6 to FR-10), so every key is unit-testable
 * without a DOM. createChart maps the returned action onto the page.
 */

export interface Position {
  series: number;
  index: number;
}

export interface Dimensions {
  seriesCount: number;
  points: number;
}

export type KeyAction =
  | { kind: "move"; to: Position }
  | { kind: "summary" }
  | { kind: "toggleTable" }
  | { kind: "exit" }
  | { kind: "none" };

/** Page Up and Page Down move by 10 percent of the points, at least one (FR-8). */
export function pageSize(points: number): number {
  return Math.max(1, Math.round(points * 0.1));
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/**
 * Decides what a key does. `current` is null before the first point has been visited;
 * the first arrow press then lands on the first point (End on the last).
 * Keys with modifiers are ignored so browser and screen-reader shortcuts keep working.
 */
export function handleKey(
  key: string,
  current: Position | null,
  dims: Dimensions,
  modifiers: { ctrl?: boolean; alt?: boolean; meta?: boolean } = {},
): KeyAction {
  if (modifiers.ctrl || modifiers.alt || modifiers.meta) return { kind: "none" };
  const last = dims.points - 1;
  const at: Position = current ?? { series: 0, index: 0 };
  const move = (series: number, index: number): KeyAction => ({
    kind: "move",
    to: { series: clamp(series, 0, dims.seriesCount - 1), index: clamp(index, 0, last) },
  });

  switch (key) {
    case "ArrowRight":
      return current ? move(at.series, at.index + 1) : move(0, 0);
    case "ArrowLeft":
      return current ? move(at.series, at.index - 1) : move(0, 0);
    case "ArrowDown":
      return current ? move(at.series + 1, at.index) : move(0, 0);
    case "ArrowUp":
      return current ? move(at.series - 1, at.index) : move(0, 0);
    case "Home":
      return move(at.series, 0);
    case "End":
      return move(at.series, last);
    case "PageDown":
      return move(at.series, at.index + pageSize(dims.points));
    case "PageUp":
      return move(at.series, at.index - pageSize(dims.points));
    case "s":
    case "S":
      return { kind: "summary" };
    case "t":
    case "T":
      return { kind: "toggleTable" };
    case "Escape":
      return { kind: "exit" };
    default:
      return { kind: "none" };
  }
}
