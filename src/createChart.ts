import { createAnnouncer } from "./a11y/announcer";
import { handleKey, type Position } from "./a11y/keyboard";
import { strings } from "./a11y/strings";
import { buildSummary, pointAnnouncement, type TextFormatters } from "./a11y/summary";
import { createValueFormatter, createXFormatter } from "./format";
import { renderSvg } from "./render/chart";
import { drawFocus, pointBox } from "./render/focus";
import type { Layout } from "./render/layout";
import { buildLegend } from "./render/legend";
import { htmlEl } from "./render/svg";
import { buildTable } from "./render/table";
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
 *
 * Structure (all inside one root element the library owns):
 *   figure root  - named by the title, described by the description and summary (FR-12)
 *   toolbar      - Summary (aria-expanded) and Data table (aria-pressed) buttons (FR-16)
 *   summary      - always in the accessibility tree, visible on demand (FR-14)
 *   plot         - the single tab stop with the keyboard model (FR-6 to FR-10)
 *   table        - semantic data table, shown instead of the plot in table view (FR-16, FR-17)
 *   live region  - polite announcements for points and view changes (FR-13, FR-18)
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
  const id = (part: string) => `${prefix}-${part}`;

  let current: ChartOptions = { ...options };
  let text: TextFormatters = formattersFor(current);
  let summaryText = "";
  let view: ChartView = "chart";
  let destroyed = false;
  let lastWidth = -1;
  let frame = 0;
  let layout: Layout | null = null;
  /** Last keyboard position; kept on blur and Escape so the user never loses their place. */
  let active: Position | null = null;
  /** Whether keyboard point navigation is showing its indicator. */
  let pointMode = false;
  let hover: Position | null = null;
  let focused = false;

  // ---- DOM -------------------------------------------------------------------------------
  const root = htmlEl(doc, "div", "");
  root.setAttribute("role", "figure");
  root.setAttribute("aria-labelledby", id("title"));

  const title = htmlEl(doc, "p", "ac-title");
  title.id = id("title");
  const description = htmlEl(doc, "p", "ac-description");
  description.id = id("desc");

  const toolbar = htmlEl(doc, "div", "ac-toolbar");
  const summaryButton = htmlEl(doc, "button", "ac-btn", strings.controls.summary);
  summaryButton.type = "button";
  summaryButton.setAttribute("aria-expanded", "false");
  summaryButton.setAttribute("aria-controls", id("summary"));
  const tableButton = htmlEl(doc, "button", "ac-btn", strings.controls.table);
  tableButton.type = "button";
  tableButton.setAttribute("aria-pressed", "false");
  tableButton.setAttribute("aria-controls", id("table"));
  toolbar.append(summaryButton, tableButton);

  const summary = htmlEl(doc, "p", "ac-summary ac-sr-only");
  summary.id = id("summary");

  const chartView = htmlEl(doc, "div", "ac-chart-view");
  const plot = htmlEl(doc, "div", "ac-plot");
  plot.tabIndex = 0;
  // A custom keyboard widget: application role lets arrow keys reach the chart in screen
  // readers' browse mode. Named by the title, with the keyboard help as its description.
  plot.setAttribute("role", "application");
  plot.setAttribute("aria-roledescription", strings.plot.roleDescription);
  plot.setAttribute("aria-describedby", id("help"));
  const readout = htmlEl(doc, "p", "ac-readout");
  // Visual twin of the live region for sighted keyboard and mouse users; hidden from AT so
  // screen readers do not hear every point twice.
  readout.setAttribute("aria-hidden", "true");
  chartView.append(plot, readout);

  const help = htmlEl(doc, "p", "ac-sr-only");
  help.id = id("help");

  const tableWrap = htmlEl(doc, "div", "ac-table-wrap");
  tableWrap.id = id("table");
  tableWrap.setAttribute("role", "region");
  // Focusable so keyboard users can scroll a wide table (WCAG 2.1.1).
  tableWrap.tabIndex = 0;
  tableWrap.hidden = true;

  const announcer = createAnnouncer(doc);
  root.append(title, description, toolbar, summary, chartView, help, tableWrap, announcer.element);
  container.appendChild(root);

  // ---- Rendering -------------------------------------------------------------------------
  function formattersFor(o: ChartOptions): TextFormatters {
    return { formatY: createValueFormatter(o), formatX: createXFormatter(o.locale) };
  }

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
    title.textContent = current.title;
    description.textContent = current.description ?? "";
    description.hidden = !current.description;
    root.setAttribute(
      "aria-describedby",
      current.description ? `${id("desc")} ${id("summary")}` : id("summary"),
    );

    summaryText = buildSummary(current, text);
    summary.textContent = summaryText;
    plot.setAttribute("aria-label", strings.plot.label(current.title));
    help.textContent = strings.plot.instructions(current.series.length > 1);
    tableWrap.setAttribute("aria-label", strings.controls.tableRegion(current.title));
    tableButton.hidden = current.showDataTableToggle === false;

    chartView.querySelector(":scope > .ac-legend")?.remove();
    const legend = buildLegend(doc, current, prefix);
    if (legend) chartView.appendChild(legend);

    tableWrap.replaceChildren(buildTable(doc, current, text.formatY, text.formatX));
    applyView();
  }

  function renderPlot(): void {
    const width = measureWidth();
    lastWidth = width;
    const result = renderSvg({
      doc,
      options: current,
      width,
      fontPx: measureFont(),
      prefix,
      formatY: text.formatY,
      formatX: text.formatX,
    });
    layout = result.layout;
    plot.replaceChildren(result.svg);
    drawIndicator();
  }

  function renderAll(): void {
    renderFrame();
    renderPlot();
  }

  /** Shows the ring on the hovered point, else on the keyboard point while focused. */
  function drawIndicator(): void {
    const svg = plot.querySelector("svg");
    svg?.querySelector(".ac-focus")?.remove();
    const shown = hover ?? (focused && pointMode ? active : null);
    if (!svg || !layout || !shown) {
      readout.textContent = focused && !pointMode ? strings.plot.hint : "";
      return;
    }
    const box = pointBox(layout, current, shown.series, shown.index);
    if (box) drawFocus(doc, svg, box, current.type === "line");
    readout.textContent = pointAnnouncement(current, shown.series, shown.index, text);
  }

  function applyView(): void {
    const table = view === "table";
    root.dataset.acView = view;
    chartView.hidden = table;
    tableWrap.hidden = !table;
    tableButton.setAttribute("aria-pressed", String(table));
  }

  // ---- Interaction -----------------------------------------------------------------------
  function dims() {
    return { seriesCount: current.series.length, points: current.series[0]?.values.length ?? 0 };
  }

  function toggleView(fromKeyboard: boolean): void {
    view = view === "chart" ? "table" : "chart";
    applyView();
    announcer.announce(
      view === "table" ? strings.controls.showingTable : strings.controls.showingChart,
    );
    // The plot was just hidden, so focus must go somewhere predictable: the toggle button if
    // there is one, otherwise the table itself (FR-18, 2.4.3).
    if (fromKeyboard && view === "table") {
      if (!tableButton.hidden) tableButton.focus();
      else tableWrap.focus();
    }
  }

  function onKeyDown(event: KeyboardEvent): void {
    const action = handleKey(event.key, active, dims(), {
      ctrl: event.ctrlKey,
      alt: event.altKey,
      meta: event.metaKey,
    });
    if (action.kind === "none") return;
    event.preventDefault();
    switch (action.kind) {
      case "move":
        active = action.to;
        pointMode = true;
        hover = null;
        drawIndicator();
        announcer.announce(pointAnnouncement(current, active.series, active.index, text));
        break;
      case "summary":
        announcer.announce(summaryText);
        break;
      case "toggleTable":
        toggleView(true);
        break;
      case "exit":
        // Leave point navigation but keep the position and keep focus on the chart (FR-10).
        pointMode = false;
        drawIndicator();
        announcer.announce(strings.plot.exited);
        break;
    }
  }

  function onFocus(): void {
    focused = true;
    drawIndicator();
  }

  function onBlur(): void {
    focused = false;
    drawIndicator();
  }

  /** Maps a pointer position to the nearest data point, for mouse and pen users. */
  function onPointerMove(event: PointerEvent): void {
    const svg = plot.querySelector("svg");
    if (!svg || !layout) return;
    const rect = svg.getBoundingClientRect();
    if (rect.width === 0) return;
    const scale = layout.width / rect.width;
    const px = (event.clientX - rect.left) * scale;
    const py = (event.clientY - rect.top) * scale;
    const { points, seriesCount } = dims();
    const index = Math.floor((px - layout.plot.left) / layout.x.step);
    if (index < 0 || index >= points || py < layout.plot.top - 8 || py > layout.plot.bottom + 8) {
      if (hover) {
        hover = null;
        drawIndicator();
      }
      return;
    }
    let series = 0;
    if (current.type === "bar") {
      const within = px - layout.x.start(index);
      series = Math.min(
        seriesCount - 1,
        Math.max(0, Math.floor((within / layout.x.bandwidth) * seriesCount)),
      );
    } else {
      let best = Infinity;
      current.series.forEach((s, si) => {
        const y = s.values[index]?.y;
        if (y === undefined || !layout) return;
        const d = Math.abs(layout.y(y) - py);
        if (d < best) {
          best = d;
          series = si;
        }
      });
    }
    if (hover?.series !== series || hover.index !== index) {
      hover = { series, index };
      drawIndicator();
    }
  }

  function onPointerLeave(): void {
    hover = null;
    drawIndicator();
  }

  function onSummaryClick(): void {
    const open = summaryButton.getAttribute("aria-expanded") !== "true";
    summaryButton.setAttribute("aria-expanded", String(open));
    summary.classList.toggle("ac-sr-only", !open);
  }

  function onTableClick(): void {
    toggleView(false);
  }

  plot.addEventListener("keydown", onKeyDown);
  plot.addEventListener("focus", onFocus);
  plot.addEventListener("blur", onBlur);
  plot.addEventListener("pointermove", onPointerMove);
  plot.addEventListener("pointerleave", onPointerLeave);
  summaryButton.addEventListener("click", onSummaryClick);
  tableButton.addEventListener("click", onTableClick);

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
      text = formattersFor(current);
      const { seriesCount, points } = dims();
      if (active && (active.series >= seriesCount || active.index >= points)) {
        active = null;
        pointMode = false;
      }
      hover = null;
      renderAll();
    },
    setView(next) {
      assertAlive("setView");
      // Runtime guard for plain-JS callers; the type already rules this out.
      const value: unknown = next;
      if (value !== "chart" && value !== "table") {
        throw new ChartDataError(strings.errors.badView(JSON.stringify(next)));
      }
      if (next !== view) {
        view = next;
        applyView();
      }
    },
    getSummary() {
      assertAlive("getSummary");
      return summaryText;
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      observer?.disconnect();
      if (frame && win) win.cancelAnimationFrame(frame);
      plot.removeEventListener("keydown", onKeyDown);
      plot.removeEventListener("focus", onFocus);
      plot.removeEventListener("blur", onBlur);
      plot.removeEventListener("pointermove", onPointerMove);
      plot.removeEventListener("pointerleave", onPointerLeave);
      summaryButton.removeEventListener("click", onSummaryClick);
      tableButton.removeEventListener("click", onTableClick);
      root.remove();
    },
  };
}
