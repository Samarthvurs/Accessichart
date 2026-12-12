import { strings } from "./a11y/strings";
import { createValueFormatter, createXFormatter } from "./format";
import { renderSvg } from "./render/chart";
import { buildLegend } from "./render/legend";
import { htmlEl } from "./render/svg";
import { injectStyles } from "./theme/styles";
import type { ChartController, ChartOptions, ChartView } from "./types";
import { ChartDataError, validateOptions } from "./validate";

/** CSS class prefix for everything the library adds (SPEC section 5, API rules). */
export const CLASS_PREFIX = "ac-";

/** Width used when the container has no layout yet (hidden, detached, or jsdom). */
const FALLBACK_WIDTH = 640;
const FALLBACK_FONT_PX = 16;

let instanceCount = 0;

/**
 * Renders an accessible chart into `container` and returns a controller.
 * M2: validation, rendering, themes, resize. The accessibility layer (roles, keyboard,
 * announcements, summary, data table) is added in M3.
 */
export function createChart(container: HTMLElement, options: ChartOptions): ChartController {
  // Runtime guard for plain-JS callers; TypeScript callers can never hit this.
  if (typeof HTMLElement === "undefined" || !(container instanceof HTMLElement)) {
    throw new TypeError(strings.errors.notElement);
  }
  validateOptions(options);

  const doc = container.ownerDocument;
  const win = doc.defaultView;
  injectStyles(doc);

  const prefix = `ac${String(++instanceCount)}`;
  let current: ChartOptions = { ...options };
  let view: ChartView = "chart";
  let destroyed = false;
  let lastWidth = -1;
  let frame = 0;

  const root = htmlEl(doc, "div", "");
  const title = htmlEl(doc, "p", "ac-title");
  const description = htmlEl(doc, "p", "ac-description");
  const plot = htmlEl(doc, "div", "ac-plot");
  root.append(title, description, plot);
  container.appendChild(root);

  function measureWidth(): number {
    const w = plot.clientWidth || container.clientWidth;
    return w > 0 ? Math.floor(w) : FALLBACK_WIDTH;
  }

  function measureFont(): number {
    const px = win ? parseFloat(win.getComputedStyle(root).fontSize) : NaN;
    return Number.isFinite(px) && px > 0 ? px : FALLBACK_FONT_PX;
  }

  function renderFrame(): void {
    root.className = `${CLASS_PREFIX}chart ${CLASS_PREFIX}theme-${current.theme ?? "auto"}`;
    root.dataset.acType = current.type;
    root.dataset.acView = view;
    title.textContent = current.title;
    description.textContent = current.description ?? "";
    description.hidden = !current.description;

    const legend = buildLegend(doc, current, prefix);
    root.querySelector(":scope > .ac-legend")?.remove();
    if (legend) root.appendChild(legend);
  }

  function renderPlot(): void {
    const width = measureWidth();
    lastWidth = width;
    const { svg } = renderSvg({
      doc,
      options: current,
      width,
      fontPx: measureFont(),
      prefix,
      formatY: createValueFormatter(current),
      formatX: createXFormatter(current.locale),
    });
    plot.replaceChildren(svg);
  }

  function renderAll(): void {
    renderFrame();
    renderPlot();
  }

  // Re-render at the new width so text stays at its real size instead of being scaled (FR-2).
  const observer =
    typeof ResizeObserver === "undefined"
      ? null
      : new ResizeObserver(() => {
          if (destroyed || measureWidth() === lastWidth) return;
          if (frame) return;
          const run = () => {
            frame = 0;
            if (!destroyed) renderPlot();
          };
          if (win?.requestAnimationFrame) frame = win.requestAnimationFrame(run);
          else run();
        });
  observer?.observe(plot);

  renderAll();

  function assertAlive(method: string): void {
    if (destroyed) throw new Error(strings.errors.afterDestroy(method));
  }

  return {
    update(next) {
      assertAlive("update");
      const merged: unknown = { ...current, ...next };
      // Validate before touching state, so a bad update leaves the chart as it was.
      validateOptions(merged);
      current = merged;
      renderAll();
    },
    setView(next) {
      assertAlive("setView");
      // Runtime guard for plain-JS callers; the type already rules this out.
      const value: unknown = next;
      if (value !== "chart" && value !== "table") {
        throw new ChartDataError(strings.errors.badView(JSON.stringify(next)));
      }
      view = next;
      root.dataset.acView = view;
    },
    getSummary() {
      assertAlive("getSummary");
      // Placeholder until the summary generator lands in M3.
      return current.title;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer?.disconnect();
      if (frame && win) win.cancelAnimationFrame(frame);
      root.remove();
    },
  };
}
