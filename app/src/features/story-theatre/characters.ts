// Jointed 2D characters. Feet stand at 0,0 and the character faces +x; the theatre flips them with a negative x scale.
import { el, gradient } from "./svg";

export type Face = "smile" | "sad" | "surprised";
export type Arm = {
  g: SVGGElement;
  fg: SVGGElement;
  s: -1 | 1;
  sx: number;
  sy: number;
  U: number;
  F: number;
  a1: number;
  a2: number;
  swing: number;
};
export interface Look {
  robot?: boolean;
  skin?: string;
  skinShade?: string;
  hair?: "pony" | "short" | "bun";
  hairColor?: string;
  top: string;
  topShade: string;
  bottom: string;
  shoe: string;
  scarf?: string;
  glasses?: boolean;
  long?: boolean;
}
export interface Rig {
  root: SVGGElement;
  head: SVGGElement;
  legs: SVGGElement[];
  arms: Arm[];
  eyes: SVGGElement;
  mouth: SVGElement;
  smile: SVGElement;
  brows: SVGGElement;
  extra: SVGElement | null;
  dims: { hipY: number; legX: number; headY: number; headTop: number };
}

function limb(parent: Element, len: number, width: number, color: string) {
  return el(
    "line",
    {
      x1: 0,
      y1: 0,
      x2: 0,
      y2: len,
      stroke: color,
      "stroke-width": width,
      "stroke-linecap": "round",
    },
    parent,
  );
}
function hand(
  parent: Element,
  y: number,
  r: number,
  color: string,
  shade: string,
) {
  el("circle", { cx: 0, cy: y, r, fill: color }, parent);
  el(
    "ellipse",
    {
      cx: r * 0.7,
      cy: y - r * 0.2,
      rx: r * 0.42,
      ry: r * 0.75,
      fill: color,
      transform: `rotate(-28 ${r * 0.7} ${y})`,
    },
    parent,
  );
  el(
    "path",
    {
      d: `M${-r * 0.5} ${y + r * 0.5} Q0 ${y + r} ${r * 0.5} ${y + r * 0.5}`,
      fill: "none",
      stroke: shade,
      "stroke-width": 1,
      "stroke-linecap": "round",
      opacity: 0.5,
    },
    parent,
  );
}

export function buildCharacter(
  svg: SVGSVGElement,
  layer: Element,
  look: Look,
): Rig {
  const robot = !!look.robot;
  const root = el("g", {}, layer);
  el(
    "ellipse",
    { cx: 0, cy: 2, rx: robot ? 34 : 30, ry: 7, fill: "#0000002e" },
    root,
  );
  const hipY = robot ? -42 : -52,
    legX = robot ? 13 : 9,
    headY = robot ? -112 : -131,
    headTop = robot ? -158 : -156;
  const skin = look.skin ?? "#e2a97f",
    shade = look.skinShade ?? "#c98c63";
  const skinG = gradient(svg, skin, shade, true);
  const topG = gradient(svg, look.top, look.topShade);
  const legs = [0, 1].map((i) => {
    const g = el(
      "g",
      { transform: `translate(${(i ? 1 : -1) * legX},${hipY})` },
      root,
    );
    const len = -hipY - 6;
    limb(g, len, robot ? 13 : 14, look.bottom);
    if (robot) {
      el(
        "rect",
        {
          x: -9,
          y: len * 0.45,
          width: 18,
          height: 5,
          rx: 2.5,
          fill: "#7d929b",
        },
        g,
      );
      el(
        "path",
        {
          d: `M-9 ${len + 1} Q-10 ${len + 8} 0 ${len + 8} L12 ${len + 8} Q16 ${len + 1} 8 ${len - 3} Z`,
          fill: look.shoe,
        },
        g,
      );
    } else {
      el(
        "path",
        {
          d: `M-8 ${len - 2} Q-9 ${len + 7} 0 ${len + 7} L12 ${len + 7} Q17 ${len + 2} 9 ${len - 3} Z`,
          fill: look.shoe,
        },
        g,
      );
      el(
        "rect",
        { x: -9, y: len + 5, width: 22, height: 3, rx: 1.5, fill: "#f4f1ea" },
        g,
      );
    }
    return g;
  });
  let extra: SVGElement | null = null;
  // Back hair sits behind the body.
  if (!robot && look.hair === "pony") {
    extra = el("g", { transform: `translate(-18,${headY - 6})` }, root);
    el(
      "path",
      {
        d: "M0 0 Q-16 4 -14 26 Q-12 40 -6 44 Q0 30 4 12 Z",
        fill: look.hairColor ?? "#2a1f1c",
      },
      extra,
    );
  }
  const body = el("g", {}, root);
  if (robot) {
    el(
      "rect",
      { x: -26, y: -100, width: 52, height: 62, rx: 17, fill: topG },
      body,
    );
    el(
      "rect",
      { x: -16, y: -88, width: 32, height: 28, rx: 9, fill: "#eefbff" },
      body,
    );
    el("circle", { cx: 0, cy: -74, r: 6.5, fill: "#3be3d4" }, body);
    el("circle", { cx: -2, cy: -76, r: 2, fill: "#d9fffa" }, body);
    el(
      "rect",
      { x: -12, y: -52, width: 24, height: 5, rx: 2.5, fill: "#0e7f7b" },
      body,
    );
  } else {
    const len = look.long ? 68 : 60;
    el(
      "path",
      {
        d: `M-22 -112 Q-22 -121 -12 -122 L12 -122 Q22 -121 22 -112 L25 ${-52 + len - 60 + 8} Q0 ${-44 + len - 60} -25 ${-52 + len - 60 + 8} Z`,
        fill: topG,
      },
      body,
    );
    el(
      "path",
      {
        d: `M-25 ${-52 + len - 60 + 6} Q0 ${-44 + len - 60} 25 ${-52 + len - 60 + 6}`,
        fill: "none",
        stroke: look.topShade,
        "stroke-width": 3,
      },
      body,
    );
    el(
      "rect",
      { x: -5.5, y: -128, width: 11, height: 13, rx: 4, fill: shade },
      body,
    );
    el(
      "path",
      { d: "M-9 -122 L0 -108 L9 -122 Z", fill: "#ffffff", opacity: 0.9 },
      body,
    );
    el("circle", { cx: 0, cy: -100, r: 1.5, fill: look.topShade }, body);
    el("circle", { cx: 0, cy: -90, r: 1.5, fill: look.topShade }, body);
    if (look.scarf) {
      el(
        "path",
        {
          d: "M-23 -114 Q0 -96 23 -118 L23 -104 Q4 -84 -23 -100 Z",
          fill: look.scarf,
          opacity: 0.97,
        },
        body,
      );
      el(
        "path",
        {
          d: "M12 -108 Q24 -80 16 -48 L24 -48 Q34 -80 20 -110 Z",
          fill: look.scarf,
        },
        body,
      );
    }
  }
  // Head.
  const head = el("g", { transform: `translate(0,${headY})` }, root);
  const faceCol = robot ? "#f4fafc" : skinG;
  if (robot) {
    el(
      "line",
      { x1: 0, y1: -36, x2: 0, y2: -50, stroke: "#9fb4bd", "stroke-width": 3 },
      head,
    );
    const ball = el("circle", { cx: 0, cy: -52, r: 6, fill: "#ff8a5b" }, head);
    ball.setAttribute("data-antenna", "1");
    el(
      "rect",
      {
        x: -33,
        y: -38,
        width: 66,
        height: 52,
        rx: 19,
        fill: gradient(svg, "#ffffff", "#d7e4ea"),
      },
      head,
    );
    el("circle", { cx: -33, cy: -12, r: 8, fill: "#14a39d" }, head);
    el("circle", { cx: 33, cy: -12, r: 8, fill: "#14a39d" }, head);
    el(
      "rect",
      { x: -26, y: -31, width: 52, height: 38, rx: 13, fill: "#10242d" },
      head,
    );
    el(
      "circle",
      { cx: -17, cy: -2, r: 3.4, fill: "#ff8aa0", opacity: 0.55 },
      head,
    );
    el(
      "circle",
      { cx: 17, cy: -2, r: 3.4, fill: "#ff8aa0", opacity: 0.55 },
      head,
    );
  } else {
    el("circle", { cx: -21, cy: -13, r: 5.2, fill: shade }, head);
    el("circle", { cx: 21, cy: -13, r: 5.2, fill: shade }, head);
    el("ellipse", { cx: 0, cy: -14, rx: 21.5, ry: 23, fill: faceCol }, head);
    el(
      "ellipse",
      { cx: 0, cy: 5, rx: 12, ry: 4, fill: shade, opacity: 0.25 },
      head,
    );
    el(
      "circle",
      { cx: -13.5, cy: -3, r: 4, fill: "#ff8f86", opacity: 0.35 },
      head,
    );
    el(
      "circle",
      { cx: 13.5, cy: -3, r: 4, fill: "#ff8f86", opacity: 0.35 },
      head,
    );
  }
  const eyes = el("g", {}, head);
  if (robot) {
    for (const x of [-10.5, 10.5]) {
      el("ellipse", { cx: x, cy: -13, rx: 6, ry: 7.5, fill: "#4cf0e0" }, eyes);
      el("circle", { cx: x - 1.6, cy: -15.5, r: 2.2, fill: "#eafffd" }, eyes);
    }
  } else {
    for (const x of [-8.5, 8.5]) {
      el("ellipse", { cx: x, cy: -13, rx: 5, ry: 5.8, fill: "#ffffff" }, eyes);
      el("circle", { cx: x + 0.6, cy: -12.6, r: 3.5, fill: "#5b3a24" }, eyes);
      el("circle", { cx: x + 0.6, cy: -12.6, r: 1.9, fill: "#171210" }, eyes);
      el("circle", { cx: x - 0.7, cy: -14.2, r: 1.1, fill: "#ffffff" }, eyes);
    }
  }
  const brows = el("g", {}, head);
  if (!robot) {
    const hc = look.hairColor ?? "#2a1f1c";
    for (const x of [-8.5, 8.5])
      el(
        "path",
        {
          d: `M${x - 5} -22 Q${x} -25 ${x + 5} -22`,
          fill: "none",
          stroke: hc,
          "stroke-width": 2,
          "stroke-linecap": "round",
        },
        brows,
      );
    el(
      "path",
      {
        d: "M-1.2 -6 Q0 -3.5 1.4 -5",
        fill: "none",
        stroke: shade,
        "stroke-width": 1.6,
        "stroke-linecap": "round",
      },
      head,
    );
    if (look.glasses) {
      for (const x of [-8.5, 8.5])
        el(
          "circle",
          {
            cx: x,
            cy: -13,
            r: 8,
            fill: "#ffffff22",
            stroke: "#2b2b2b",
            "stroke-width": 1.8,
          },
          head,
        );
      el(
        "line",
        {
          x1: -0.5,
          y1: -13,
          x2: 0.5,
          y2: -13,
          stroke: "#2b2b2b",
          "stroke-width": 1.8,
        },
        head,
      );
    }
  }
  const smile = el(
    "path",
    {
      d: robot ? "M-7 4 Q0 10 7 4" : "M-6.5 6.5 Q0 12 6.5 6.5",
      fill: "none",
      stroke: robot ? "#4cf0e0" : "#8a3b3b",
      "stroke-width": robot ? 2.6 : 2.2,
      "stroke-linecap": "round",
    },
    head,
  );
  const mouth = robot
    ? el(
        "rect",
        { x: -7, y: 3, width: 14, height: 3, rx: 1.5, fill: "#4cf0e0" },
        head,
      )
    : el("ellipse", { cx: 0, cy: 8, rx: 5, ry: 0.1, fill: "#7a2f2f" }, head);
  // Hair over the forehead.
  if (!robot) {
    const hc = look.hairColor ?? "#2a1f1c";
    if (look.hair === "pony") {
      el(
        "path",
        {
          d: "M-23 -12 Q-27 -42 0 -41 Q27 -42 23 -12 Q18 -29 4 -31 Q-14 -27 -23 -12 Z",
          fill: hc,
        },
        head,
      );
      el(
        "path",
        { d: "M-23 -14 Q-30 -4 -25 6 Q-22 -2 -20 -10 Z", fill: hc },
        head,
      );
      el(
        "path",
        {
          d: "M-6 -37 Q4 -40 12 -35",
          fill: "none",
          stroke: "#ffffff",
          opacity: 0.25,
          "stroke-width": 2,
          "stroke-linecap": "round",
        },
        head,
      );
      el("circle", { cx: -19, cy: -28, r: 3.2, fill: "#ff7b9c" }, head);
    } else if (look.hair === "short") {
      el(
        "path",
        {
          d: "M-23 -10 Q-27 -40 0 -40 Q27 -40 23 -10 Q20 -24 8 -26 L-2 -31 L-8 -25 Q-19 -23 -23 -10 Z",
          fill: hc,
        },
        head,
      );
      el(
        "path",
        {
          d: "M-8 -37 Q2 -40 10 -36",
          fill: "none",
          stroke: "#ffffff",
          opacity: 0.22,
          "stroke-width": 2,
          "stroke-linecap": "round",
        },
        head,
      );
    } else {
      el("circle", { cx: 0, cy: -43, r: 10, fill: hc }, head);
      el(
        "path",
        {
          d: "M-23 -10 Q-27 -38 0 -38 Q27 -38 23 -10 Q18 -26 0 -27 Q-18 -26 -23 -10 Z",
          fill: hc,
        },
        head,
      );
    }
  }
  // Arms come last so they sit in front of the body.
  const sx = robot ? 31 : 22,
    sy = robot ? -88 : -113,
    U = robot ? 34 : 38,
    F = robot ? 32 : 36;
  const sleeve = robot ? "#f4fafc" : look.top,
    sleeveShade = robot ? "#c9d6dd" : look.topShade;
  const arms = ([-1, 1] as const).map((s) => {
    const g = el("g", {}, root);
    limb(g, U, robot ? 11 : 12, sleeve);
    el("circle", { cx: 0, cy: 0, r: robot ? 8 : 7, fill: sleeve }, g);
    const fg = el("g", {}, g);
    limb(fg, F, robot ? 9.5 : 9, robot ? sleeve : skin);
    if (!robot)
      el(
        "rect",
        { x: -6, y: -3, width: 12, height: 5, rx: 2.5, fill: sleeveShade },
        fg,
      );
    else el("circle", { cx: 0, cy: 0, r: 5.5, fill: "#14a39d" }, fg);
    hand(fg, F, robot ? 7 : 6, robot ? "#f4fafc" : skin, shade);
    return {
      g,
      fg,
      s,
      sx: s * sx,
      sy,
      U,
      F,
      a1: -s * 0.1,
      a2: 0.1,
      swing: 1,
    } as Arm;
  });
  return {
    root,
    head,
    legs,
    arms,
    eyes,
    mouth,
    smile,
    brows,
    extra,
    dims: { hipY, legX, headY, headTop },
  };
}
