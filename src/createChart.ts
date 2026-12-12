import type { ChartController, ChartOptions, ChartView } from "./types";

/** CSS class prefix for everything the library adds (SPEC section 5, API rules). */
export const CLASS_PREFIX = "ac-";

/**
 * M1 stub: wires up the container and returns a working controller.
 * Rendering, validation and the accessibility layer arrive in M2 and M3.
 */
export function createChart(container: HTMLElement, options: ChartOptions): ChartController {
  // Runtime guard for plain-JS callers; TypeScript callers can never hit this.
  if (!(container instanceof HTMLElement)) {
    throw new TypeError("createChart: the first argument must be an HTMLElement.");
  }

  let current: ChartOptions = { ...options };
  let view: ChartView = "chart";
  let destroyed = false;

  const root = document.createElement("div");
  root.className = `${CLASS_PREFIX}chart`;
  root.dataset.acView = view;
  container.appendChild(root);

  function assertAlive(method: string): void {
    if (destroyed) {
      throw new Error(`createChart: ${method}() was called after destroy().`);
    }
  }

  return {
    update(next) {
      assertAlive("update");
      current = { ...current, ...next };
    },
    setView(next) {
      assertAlive("setView");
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
      root.remove();
    },
  };
}
