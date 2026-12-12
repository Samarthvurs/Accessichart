import { barPatterns, type MarkerShape } from "../theme/tokens";
import { r, svgEl } from "./svg";

const TILE = 8;

export function patternId(prefix: string, seriesIndex: number): string {
  return `${prefix}-pattern-${String(seriesIndex)}`;
}

/** True when the series is drawn with a texture rather than a flat fill. */
export function isPatterned(seriesIndex: number): boolean {
  return (barPatterns[seriesIndex] ?? "solid") !== "solid";
}

/**
 * Adds one <pattern> per textured series. The tile is the series color with marks in the
 * surface color, so the texture stays visible in every theme and in grayscale (FR-4).
 */
export function addPatternDefs(
  doc: Document,
  defs: SVGDefsElement,
  prefix: string,
  count: number,
): void {
  for (let i = 0; i < count; i++) {
    const kind = barPatterns[i] ?? "solid";
    if (kind === "solid") continue;
    const p = svgEl(
      doc,
      "pattern",
      { id: patternId(prefix, i), width: TILE, height: TILE, patternUnits: "userSpaceOnUse" },
      defs,
    );
    svgEl(doc, "rect", { class: `ac-pattern-base ac-s${String(i)}`, width: TILE, height: TILE }, p);
    if (kind === "diagonal") {
      svgEl(
        doc,
        "path",
        { class: "ac-pattern-ink", d: "M-2,2 L2,-2 M0,8 L8,0 M6,10 L10,6", "stroke-width": 2 },
        p,
      );
    } else if (kind === "dots") {
      svgEl(
        doc,
        "circle",
        { class: "ac-pattern-ink", cx: 4, cy: 4, r: 1.75, "stroke-width": 0 },
        p,
      );
    } else {
      svgEl(
        doc,
        "path",
        { class: "ac-pattern-ink", d: "M0,0 L8,8 M8,0 L0,8", "stroke-width": 1.5 },
        p,
      );
    }
  }
}

/** Path data for a marker of the given shape centred on (cx, cy). `size` is the bounding box. */
export function markerPath(shape: MarkerShape, cx: number, cy: number, size: number): string {
  const h = size / 2;
  switch (shape) {
    case "circle":
      return `M${r(cx - h)},${r(cy)}a${r(h)},${r(h)} 0 1,0 ${r(size)},0a${r(h)},${r(h)} 0 1,0 ${r(-size)},0Z`;
    case "square": {
      const s = h * 0.9;
      return `M${r(cx - s)},${r(cy - s)}h${r(2 * s)}v${r(2 * s)}h${r(-2 * s)}Z`;
    }
    case "triangle": {
      const t = h * 1.15;
      return `M${r(cx)},${r(cy - t)}L${r(cx + t)},${r(cy + t * 0.8)}L${r(cx - t)},${r(cy + t * 0.8)}Z`;
    }
    case "diamond": {
      const d = h * 1.2;
      return `M${r(cx)},${r(cy - d)}L${r(cx + d)},${r(cy)}L${r(cx)},${r(cy + d)}L${r(cx - d)},${r(cy)}Z`;
    }
  }
}
