/** Tiny DOM helpers. Everything goes through setAttribute and textContent, never innerHTML. */

export const SVG_NS = "http://www.w3.org/2000/svg";

type Attrs = Record<string, string | number | undefined>;

function apply(node: Element, attrs: Attrs): void {
  for (const [key, value] of Object.entries(attrs)) {
    if (value !== undefined) node.setAttribute(key, String(value));
  }
}

export function svgEl<K extends keyof SVGElementTagNameMap>(
  doc: Document,
  tag: K,
  attrs: Attrs = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const node = doc.createElementNS(SVG_NS, tag);
  apply(node, attrs);
  parent?.appendChild(node);
  return node;
}

export function svgText(
  doc: Document,
  text: string,
  attrs: Attrs,
  parent?: Element,
): SVGTextElement {
  const node = svgEl(doc, "text", attrs, parent);
  node.textContent = text;
  return node;
}

export function htmlEl<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K,
  className: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = doc.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Rounds coordinates to 0.01px so the SVG stays small and diff-friendly. */
export function r(n: number): number {
  return Math.round(n * 100) / 100;
}
