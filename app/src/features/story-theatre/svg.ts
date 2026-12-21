// Tiny SVG helpers shared by the story theatre drawing code.
export const NS = "http://www.w3.org/2000/svg";
export type Attrs = Record<string, string | number>;
export function el<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  parent?: Element,
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(NS, tag);
  for (const key in attrs) node.setAttribute(key, String(attrs[key]));
  parent?.appendChild(node);
  return node;
}
let gradientCount = 0;
/** Adds a vertical gradient to the svg's defs and returns a url() reference. */
export function gradient(
  svg: SVGSVGElement,
  top: string,
  bottom: string,
  radial = false,
) {
  let defs = svg.querySelector("defs");
  if (!defs) defs = el("defs", {}, svg);
  const id = `st-g${gradientCount++}`;
  const g = radial
    ? el("radialGradient", { id, cx: "40%", cy: "35%", r: "75%" }, defs)
    : el("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
  el("stop", { offset: 0, "stop-color": top }, g);
  el("stop", { offset: 1, "stop-color": bottom }, g);
  return `url(#${id})`;
}
