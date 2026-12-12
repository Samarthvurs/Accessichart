import { themes, type ThemeTokens } from "./tokens";

/**
 * The stylesheet is built from the tokens so colors cannot drift between the CSS, the docs and
 * the tests. createChart injects it once; the build also writes it to dist/styles.css for
 * strict-CSP pages that cannot allow inline styles.
 */

function vars(t: ThemeTokens): string {
  return [
    `--ac-bg:${t.background}`,
    `--ac-text:${t.text}`,
    `--ac-muted:${t.mutedText}`,
    `--ac-axis:${t.axis}`,
    `--ac-grid:${t.grid}`,
    `--ac-focus:${t.focus}`,
    ...t.series.map((c, i) => `--ac-s${String(i)}:${c}`),
    `--ac-line-width:${String(t.lineWidth)}px`,
  ].join(";");
}

const L = vars(themes.light);
const D = vars(themes.dark);
const H = vars(themes["high-contrast"]);

const seriesRules = [0, 1, 2, 3]
  .map(
    (i) =>
      `.ac-s${String(i)}{--ac-color:var(--ac-s${String(i)})}` +
      `.ac-pattern-base.ac-s${String(i)}{fill:var(--ac-s${String(i)})}`,
  )
  .join("\n");

export const STYLES = `/* accessichart - generated from src/theme/tokens.ts. All selectors use the ac- prefix. */
.ac-chart{${L}}
.ac-chart.ac-theme-dark{${D}}
.ac-chart.ac-theme-high-contrast{${H}}
@media (prefers-color-scheme: dark){.ac-chart.ac-theme-auto{${D}}}
@media (prefers-contrast: more){.ac-chart.ac-theme-auto{${H}}}
.ac-chart{box-sizing:border-box;width:100%;max-width:100%;padding:0.75em;color:var(--ac-text);background:var(--ac-bg);line-height:1.4}
.ac-chart *,.ac-chart *::before,.ac-chart *::after{box-sizing:inherit}
.ac-title{margin:0 0 0.25em;font-size:1.125em;font-weight:600}
.ac-description{margin:0 0 0.5em;color:var(--ac-muted)}
.ac-chart [hidden]{display:none!important}
.ac-toolbar{display:flex;flex-wrap:wrap;gap:0.5em;margin:0 0 0.5em}
.ac-btn{min-width:44px;min-height:44px;padding:0.375em 0.875em;font:inherit;color:var(--ac-text);background:var(--ac-bg);border:1px solid var(--ac-axis);border-radius:6px;cursor:pointer}
.ac-btn[aria-pressed="true"],.ac-btn[aria-expanded="true"]{border-width:2px;font-weight:600;text-decoration:underline;text-underline-offset:0.2em}
.ac-btn:focus-visible,.ac-plot:focus-visible,.ac-table-wrap:focus-visible{outline:3px solid var(--ac-focus);outline-offset:2px}
.ac-summary{margin:0 0 0.75em;max-width:70ch}
.ac-plot{position:relative;width:100%;border-radius:4px}
.ac-readout{min-height:1.4em;margin:0.25em 0 0;color:var(--ac-text);font-size:0.875em}
.ac-focus-halo{stroke:var(--ac-bg);stroke-width:7}
.ac-focus-ring{stroke:var(--ac-focus);stroke-width:3}
.ac-table-wrap{max-width:100%;overflow-x:auto;border-radius:4px}
.ac-table{border-collapse:collapse;min-width:100%;font-variant-numeric:tabular-nums}
.ac-table caption{text-align:start;font-weight:600;padding:0 0 0.5em}
.ac-table th,.ac-table td{padding:0.375em 0.75em;border-bottom:1px solid var(--ac-axis);text-align:end}
.ac-table th[scope="row"],.ac-table thead th:first-child{text-align:start}
.ac-table thead th{border-bottom-width:2px}
.ac-plot>svg{display:block;width:100%;height:auto;overflow:visible}
.ac-tick{fill:var(--ac-muted);font-size:0.875em}
.ac-axis-label{fill:var(--ac-text);font-size:0.875em;font-weight:600}
.ac-direct-label{fill:var(--ac-text);font-size:0.875em}
.ac-grid{stroke:var(--ac-grid);stroke-width:1}
.ac-axis-line{stroke:var(--ac-axis);stroke-width:1}
.ac-baseline{stroke:var(--ac-axis);stroke-width:1.5}
.ac-bar{stroke:var(--ac-color);stroke-width:1.5}
.ac-bar.ac-solid{fill:var(--ac-color)}
.ac-line{fill:none;stroke:var(--ac-color);stroke-width:var(--ac-line-width);stroke-linejoin:round;stroke-linecap:round}
.ac-marker{fill:var(--ac-color);stroke:var(--ac-bg);stroke-width:2}
.ac-pattern-ink{fill:var(--ac-bg);stroke:var(--ac-bg)}
.ac-legend{display:flex;flex-wrap:wrap;gap:0.375em 1.25em;margin:0.5em 0 0;padding:0;list-style:none}
.ac-legend-item{display:inline-flex;align-items:center;gap:0.5em}
.ac-sr-only{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;border:0}
.ac-swatch{flex:none;width:2em;height:1.125em;overflow:visible}
${seriesRules}
@media (prefers-reduced-motion: reduce){.ac-chart *,.ac-chart *::before,.ac-chart *::after{animation:none!important;transition:none!important}}
@media (forced-colors: active){
.ac-chart{--ac-bg:Canvas;--ac-text:CanvasText;--ac-muted:CanvasText;--ac-axis:CanvasText;--ac-grid:GrayText;--ac-focus:Highlight;--ac-s0:CanvasText;--ac-s1:CanvasText;--ac-s2:CanvasText;--ac-s3:CanvasText}
.ac-chart svg{forced-color-adjust:none}
}
`;

const STYLE_ID = "ac-styles";

/** Adds the stylesheet to the document once, however many charts are created. */
export function injectStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) return;
  const style = doc.createElement("style");
  style.id = STYLE_ID;
  style.textContent = STYLES;
  doc.head.appendChild(style);
}
