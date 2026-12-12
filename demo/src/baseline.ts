import type { Series } from "accessichart";

/**
 * A deliberately naive chart, built the way many charts on the web are: a bare SVG with no
 * role or name, small light-grey labels, series told apart by color only, values only in a
 * hover tooltip, and no keyboard support. It exists only as the "before" in the comparison
 * and is scanned separately from the rest of the demo (see tests/a11y).
 */
const COLORS = ["#3b82f6", "#22c55e", "#ef4444", "#f59e0b"];
const NS = "http://www.w3.org/2000/svg";

export function renderBaseline(container: HTMLElement, series: Series[]): void {
  container.replaceChildren();
  const width = 560;
  const height = 280;
  const pad = { l: 36, r: 12, t: 12, b: 28 };
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${String(width)} ${String(height)}`);
  svg.setAttribute("class", "baseline-svg");

  const all = series.flatMap((s) => s.values.map((v) => v.y));
  const max = Math.max(...all);
  const min = Math.min(0, ...all);
  const n = series[0]?.values.length ?? 0;
  const x = (i: number) => pad.l + (i * (width - pad.l - pad.r)) / Math.max(1, n - 1);
  const y = (v: number) => pad.t + ((max - v) * (height - pad.t - pad.b)) / (max - min || 1);

  const tooltip = document.createElement("div");
  tooltip.className = "baseline-tooltip";
  tooltip.hidden = true;

  series.forEach((s, si) => {
    const path = document.createElementNS(NS, "path");
    path.setAttribute(
      "d",
      s.values.map((v, i) => `${i ? "L" : "M"}${String(x(i))},${String(y(v.y))}`).join(""),
    );
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", COLORS[si] ?? "#999");
    path.setAttribute("stroke-width", "2");
    svg.appendChild(path);
    s.values.forEach((v, i) => {
      const dot = document.createElementNS(NS, "circle");
      dot.setAttribute("cx", String(x(i)));
      dot.setAttribute("cy", String(y(v.y)));
      dot.setAttribute("r", "4");
      dot.setAttribute("fill", COLORS[si] ?? "#999");
      // Hover-only values: unreachable by keyboard and invisible to screen readers.
      dot.addEventListener("mouseenter", () => {
        tooltip.textContent = `${String(v.x)}: ${String(v.y)}`;
        tooltip.hidden = false;
      });
      dot.addEventListener("mouseleave", () => {
        tooltip.hidden = true;
      });
      svg.appendChild(dot);
    });
  });

  // Small, low-contrast axis text, typical of default chart styling.
  [0, 0.5, 1].forEach((f) => {
    const v = Math.round(min + (max - min) * f);
    const t = document.createElementNS(NS, "text");
    t.setAttribute("x", "4");
    t.setAttribute("y", String(y(v) + 4));
    t.setAttribute("fill", "#aaaaaa");
    t.setAttribute("font-size", "10");
    t.textContent = String(v);
    svg.appendChild(t);
  });

  // Legend as colored boxes with names in light grey text.
  const legend = document.createElement("div");
  legend.className = "baseline-legend";
  series.forEach((s, si) => {
    const item = document.createElement("span");
    const box = document.createElement("span");
    box.className = "baseline-swatch";
    box.style.background = COLORS[si] ?? "#999";
    item.append(box, document.createTextNode(s.name));
    legend.appendChild(item);
  });

  container.append(svg, legend, tooltip);
}
