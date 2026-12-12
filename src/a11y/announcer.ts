import { htmlEl } from "../render/svg";

export interface Announcer {
  element: HTMLElement;
  announce(text: string): void;
}

/**
 * A polite live region (FR-13, 4.1.3). It is created empty when the chart is created,
 * because screen readers ignore regions that appear with text already inside.
 */
export function createAnnouncer(doc: Document): Announcer {
  const element = htmlEl(doc, "div", "ac-live ac-sr-only");
  element.setAttribute("aria-live", "polite");
  element.setAttribute("aria-atomic", "true");
  let flip = false;
  return {
    element,
    announce(text) {
      // Repeating the exact same text is not re-read by some screen readers, so alternate a
      // trailing no-break space to make every announcement a change.
      flip = !flip;
      element.textContent = flip ? text : `${text}\u00a0`;
    },
  };
}
