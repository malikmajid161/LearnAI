// Shared drawing helpers for the Chapter 3 and Chapter 4 stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { CARD_Y, looks } from "./cast";

export const T = (en: string, ur: string): Text => ({ en, ur });

export type BallKind = "small" | "big";

/** A ball. Small balls are light and big balls are heavy. Paint can be misleading. */
export function ball(
  t: Theatre,
  id: string,
  x: number,
  y = CARD_Y - 8,
  kind: BallKind = "small",
  paint?: string,
  sc = 1,
) {
  const r = kind === "small" ? 13 : 21;
  const fill = paint ?? (kind === "small" ? "#f6c445" : "#4f8fd8");
  return t.prop(
    id,
    (g) => {
      el(
        "ellipse",
        { cx: 0, cy: r + 1, rx: r * 0.85, ry: 4, fill: "#000", opacity: 0.12 },
        g,
      );
      el("circle", { r, fill, stroke: "#22404f", "stroke-width": 2 }, g);
      el(
        "path",
        {
          d: `M${-r * 0.7} ${-r * 0.2} Q0 ${-r * 0.9} ${r * 0.7} ${-r * 0.2}`,
          stroke: "#fff",
          "stroke-width": 2,
          fill: "none",
          opacity: 0.7,
        },
        g,
      );
    },
    x,
    y,
    sc,
  );
}

/** A rounded card with one line of text. */
export function card(
  t: Theatre,
  id: string,
  text: Text,
  x: number,
  y: number,
  w = 78,
  tone: "" | "good" | "bad" = "",
) {
  const stroke =
    tone === "bad" ? "#e45b4e" : tone === "good" ? "#3c9a5f" : "#cdb89a";
  const fill =
    tone === "bad" ? "#fde4e1" : tone === "good" ? "#e6f6ea" : "#fff";
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -w / 2,
          y: -17,
          width: w,
          height: 34,
          rx: 9,
          fill,
          stroke,
          "stroke-width": 2,
        },
        g,
      );
      t.write(g, text, {
        y: 5,
        "text-anchor": "middle",
        "font-size": 13,
        "font-weight": 800,
        fill: "#22404f",
      });
    },
    x,
    y,
  );
}

/** A small name tag. */
export function tag(
  t: Theatre,
  id: string,
  text: Text,
  x: number,
  y: number,
  bad = false,
) {
  return card(t, id, text, x, y, 62, bad ? "bad" : "good");
}

/** A tick or a cross. */
export function mark(
  t: Theatre,
  id: string,
  ok: boolean,
  x: number,
  y: number,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "circle",
        {
          r: 11,
          fill: ok ? "#3c9a5f" : "#e45b4e",
          stroke: "#fff",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "path",
        {
          d: ok ? "M-5 0 L-1 4 L6 -4" : "M-4 -4 L4 4 M4 -4 L-4 4",
          stroke: "#fff",
          "stroke-width": 3,
          fill: "none",
          "stroke-linecap": "round",
        },
        g,
      );
    },
    x,
    y,
  );
}

/** An arrow from (x1,y1) to (x2,y2). */
export function arrow(
  t: Theatre,
  id: string,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color = "#6b7b86",
) {
  const dx = x2 - x1,
    dy = y2 - y1,
    a = Math.atan2(dy, dx);
  const hx = (k: number) => dx - 9 * Math.cos(a + k),
    hy = (k: number) => dy - 9 * Math.sin(a + k);
  return t.prop(
    id,
    (g) => {
      el(
        "path",
        {
          d: `M0 0 L${dx} ${dy}`,
          stroke: color,
          "stroke-width": 3,
          fill: "none",
          "stroke-linecap": "round",
        },
        g,
      );
      el(
        "path",
        {
          d: `M${dx} ${dy} L${hx(0.5)} ${hy(0.5)} M${dx} ${dy} L${hx(-0.5)} ${hy(-0.5)}`,
          stroke: color,
          "stroke-width": 3,
          fill: "none",
          "stroke-linecap": "round",
        },
        g,
      );
    },
    x1,
    y1,
  );
}

/** A slider whose knob can be moved with set(0..1). */
export function slider(
  t: Theatre,
  id: string,
  label: Text,
  x: number,
  y: number,
  v = 0.5,
) {
  let knob!: SVGCircleElement;
  const p = t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -48,
          y: -26,
          width: 96,
          height: 50,
          rx: 9,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      t.write(g, label, {
        y: -10,
        "text-anchor": "middle",
        "font-size": 11.5,
        "font-weight": 800,
        fill: "#22404f",
      });
      el(
        "rect",
        { x: -34, y: 6, width: 68, height: 6, rx: 3, fill: "#d9e2ea" },
        g,
      );
      knob = el(
        "circle",
        {
          cx: -34 + 68 * v,
          cy: 9,
          r: 8,
          fill: "#e8833a",
          stroke: "#fff",
          "stroke-width": 2,
        },
        g,
      );
    },
    x,
    y,
  );
  return {
    prop: p,
    set: (value: number) =>
      knob.setAttribute(
        "cx",
        String(-34 + 68 * Math.max(0, Math.min(1, value))),
      ),
  };
}

/** A clipboard of answers: one tick per ball, or a cross where an answer is wrong. */
export function answerKey(
  t: Theatre,
  id: string,
  wrong: number[],
  x: number,
  y: number,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -38,
          y: -48,
          width: 76,
          height: 96,
          rx: 8,
          fill: "#fff7e0",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "rect",
        { x: -16, y: -54, width: 32, height: 12, rx: 4, fill: "#8a6d3b" },
        g,
      );
      for (let i = 0; i < 4; i++) {
        const bad = wrong.includes(i);
        el(
          "circle",
          {
            cx: -18,
            cy: -22 + i * 20,
            r: 7,
            fill: bad ? "#e45b4e" : "#3c9a5f",
          },
          g,
        );
        el(
          "rect",
          {
            x: -4,
            y: -25 + i * 20,
            width: 32,
            height: 6,
            rx: 3,
            fill: "#9aa8b4",
          },
          g,
        );
      }
    },
    x,
    y,
  );
}

export async function pop(t: Theatre, p: { sc: number }) {
  p.sc = 0.01;
  await t.tween(340, (k) => (p.sc = k), false);
}

/** Moves a prop in a smooth arc to a point. */
export async function fly(
  t: Theatre,
  p: { x: number; y: number },
  x: number,
  y: number,
  ms = 900,
  arc = 60,
) {
  const x0 = p.x,
    y0 = p.y;
  await t.tween(
    ms,
    (k) => {
      p.x = x0 + (x - x0) * k;
      p.y = y0 + (y - y0) * k - Math.sin(Math.PI * k) * arc;
    },
    false,
  );
}

/** A quiet extra character who belongs to the place, such as a visitor or a librarian. */
export function extra(t: Theatre, who: "ali" | "rabia", x = 885) {
  return t.cast(who, looks[who], x, who === "rabia" ? 1.6 : 1.45, -1);
}
