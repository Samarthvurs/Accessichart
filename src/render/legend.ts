import { strings } from "../a11y/strings";
import { barPatterns, dashNames, lineDashes, markerShapes } from "../theme/tokens";
import type { ChartOptions } from "../types";
import { isPatterned, markerPath, patternId } from "./patterns";
import { htmlEl, svgEl } from "./svg";

/**
 * An HTML list, so it is real text that scales, wraps and is read as a list (1.3.1).
 * Each swatch repeats the exact pattern, dash and marker used in the plot (FR-4).
 * Not drawn for a single series: the title already names it.
 */
export function buildLegend(
  doc: Document,
  options: ChartOptions,
  prefix: string,
): HTMLUListElement | null {
  if (options.series.length < 2) return null;
  const list = htmlEl(doc, "ul", "ac-legend");
  list.setAttribute("aria-label", strings.legend.label);

  options.series.forEach((s, i) => {
    const item = htmlEl(doc, "li", "ac-legend-item");
    const sw = svgEl(doc, "svg", {
      class: `ac-swatch ac-s${String(i)}`,
      viewBox: "0 0 32 18",
      "aria-hidden": "true",
      focusable: "false",
    });
    if (options.type === "bar") {
      const patterned = isPatterned(i);
      svgEl(
        doc,
        "rect",
        {
          class: patterned ? "ac-bar" : "ac-bar ac-solid",
          x: 4,
          y: 2,
          width: 24,
          height: 14,
          rx: 2,
          fill: patterned ? `url(#${patternId(prefix, i)})` : undefined,
        },
        sw,
      );
    } else {
      svgEl(
        doc,
        "path",
        { class: "ac-line", d: "M1,9H31", "stroke-dasharray": lineDashes[i] || undefined },
        sw,
      );
      svgEl(
        doc,
        "path",
        { class: "ac-marker", d: markerPath(markerShapes[i] ?? "circle", 16, 9, 9) },
        sw,
      );
    }
    item.appendChild(sw);
    item.appendChild(htmlEl(doc, "span", "ac-legend-name", s.name));
    // Lets a screen-reader user describe the series to a sighted colleague.
    const encoding =
      options.type === "bar"
        ? strings.legend.barEncoding(barPatterns[i] ?? "solid")
        : strings.legend.lineEncoding(dashNames[i] ?? "solid", markerShapes[i] ?? "circle");
    item.appendChild(htmlEl(doc, "span", "ac-sr-only", `, ${encoding}`));
    list.appendChild(item);
  });
  return list;
}
