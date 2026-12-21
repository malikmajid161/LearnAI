// Extra backdrops so each lesson happens where its topic belongs. Owner: Majid.
import { el, gradient } from "./svg";

export type PlaceKind =
  "fair" | "garden" | "sports" | "library" | "market" | "home";

type Pair = [string, string];

function sky(g: Element, svg: SVGSVGElement, a: string, b: string) {
  el("rect", { width: 960, height: 470, fill: gradient(svg, a, b) }, g);
}
function floor(
  g: Element,
  svg: SVGSVGElement,
  top: string,
  bottom: string,
  edge: string,
) {
  el(
    "rect",
    { y: 470, width: 960, height: 70, fill: gradient(svg, top, bottom) },
    g,
  );
  el("rect", { y: 452, width: 960, height: 18, fill: edge }, g);
  el("rect", { y: 466, width: 960, height: 4, fill: "#00000022" }, g);
}
/** The dark panel that carries the story text. */
function panel(g: Element, svg: SVGSVGElement, frame: string, face: Pair) {
  el(
    "rect",
    { x: 320, y: 62, width: 350, height: 186, rx: 10, fill: frame },
    g,
  );
  el(
    "rect",
    {
      x: 331,
      y: 73,
      width: 328,
      height: 164,
      rx: 5,
      fill: gradient(svg, face[0], face[1]),
    },
    g,
  );
}
/** The counter that props sit on. */
function table(g: Element, top: string, body: string, inset: string) {
  el("rect", { x: 490, y: 392, width: 300, height: 70, rx: 6, fill: body }, g);
  el("rect", { x: 482, y: 382, width: 316, height: 14, rx: 6, fill: top }, g);
  el("rect", { x: 500, y: 402, width: 130, height: 50, rx: 4, fill: inset }, g);
  el("rect", { x: 650, y: 402, width: 130, height: 50, rx: 4, fill: inset }, g);
}
function cloud(g: Element, x: number, y: number, s = 1) {
  el("ellipse", { cx: x, cy: y, rx: 40 * s, ry: 13 * s, fill: "#ffffffd0" }, g);
  el(
    "ellipse",
    {
      cx: x + 22 * s,
      cy: y - 8 * s,
      rx: 24 * s,
      ry: 12 * s,
      fill: "#ffffffd0",
    },
    g,
  );
}
function tree(g: Element, x: number, base: number, s = 1, leaf = "#58a862") {
  el(
    "rect",
    {
      x: x - 6 * s,
      y: base - 70 * s,
      width: 12 * s,
      height: 70 * s,
      fill: "#8a5a3a",
    },
    g,
  );
  el("circle", { cx: x, cy: base - 88 * s, r: 40 * s, fill: leaf }, g);
  el(
    "circle",
    { cx: x + 26 * s, cy: base - 70 * s, r: 28 * s, fill: leaf, opacity: 0.9 },
    g,
  );
}

/** School fair: bunting, tents and balloons. */
function fair(g: Element, svg: SVGSVGElement) {
  sky(g, svg, "#bfe6f7", "#fdf1d6");
  cloud(g, 120, 70);
  cloud(g, 820, 56, 0.8);
  // hills
  el(
    "path",
    {
      d: "M0 410 Q180 340 360 400 T720 390 T960 400 V470 H0Z",
      fill: "#a9d18b",
    },
    g,
  );
  // striped tents
  const tent = (x: number, c1: string, c2: string) => {
    el(
      "path",
      { d: `M${x} 300 L${x + 80} 210 L${x + 160} 300 Z`, fill: c1 },
      g,
    );
    for (let i = 0; i < 4; i++)
      el(
        "path",
        {
          d: `M${x + 80} 210 L${x + i * 40} 300 L${x + i * 40 + 20} 300 Z`,
          fill: c2,
        },
        g,
      );
    el(
      "rect",
      { x: x + 10, y: 300, width: 140, height: 110, fill: "#f4ead2" },
      g,
    );
    el(
      "rect",
      { x: x + 58, y: 336, width: 44, height: 74, rx: 4, fill: "#b78b5a" },
      g,
    );
  };
  tent(40, "#e45b4e", "#fff");
  tent(740, "#3f8fd2", "#fff");
  // bunting
  el(
    "path",
    {
      d: "M0 40 Q480 120 960 40",
      stroke: "#6b5b4b",
      "stroke-width": 3,
      fill: "none",
    },
    g,
  );
  const cols = ["#e45b4e", "#f6c445", "#3c9a5f", "#3f8fd2", "#c455a6"];
  for (let i = 0; i < 16; i++) {
    const x = 30 + i * 60,
      y = 40 + 80 * (1 - Math.pow((x - 480) / 480, 2)) * 0.5 + 8;
    el(
      "path",
      {
        d: `M${x - 12} ${y - 6} L${x + 12} ${y - 6} L${x} ${y + 22} Z`,
        fill: cols[i % 5],
      },
      g,
    );
  }
  // balloons
  [
    [280, 330, "#e45b4e"],
    [300, 300, "#f6c445"],
    [690, 320, "#3c9a5f"],
  ].forEach(([x, y, c]) => {
    el(
      "ellipse",
      { cx: x as number, cy: y as number, rx: 16, ry: 20, fill: c as string },
      g,
    );
    el(
      "path",
      {
        d: `M${x} ${(y as number) + 20} q-6 30 4 60`,
        stroke: "#8b96a0",
        "stroke-width": 2,
        fill: "none",
      },
      g,
    );
  });
  floor(g, svg, "#a9d18b", "#8bbd6e", "#c9a77c");
  panel(g, svg, "#8a5a3a", ["#33604f", "#2a5244"]);
  table(g, "#f4ead2", "#e45b4e", "#c94a3e");
  for (let i = 0; i < 6; i++)
    el(
      "rect",
      {
        x: 490 + i * 50,
        y: 400,
        width: 25,
        height: 62,
        fill: "#ffffff",
        opacity: 0.55,
      },
      g,
    );
}

/** School garden: fence, beds and a big tree. */
function garden(g: Element, svg: SVGSVGElement) {
  sky(g, svg, "#9fd8f0", "#e6f6df");
  el("circle", { cx: 860, cy: 90, r: 34, fill: "#ffe38a" }, g);
  cloud(g, 140, 80);
  cloud(g, 640, 60, 0.9);
  el(
    "path",
    {
      d: "M0 400 Q160 330 340 390 T700 380 T960 392 V470 H0Z",
      fill: "#93c97d",
    },
    g,
  );
  tree(g, 90, 430, 1.4, "#4f9d5a");
  tree(g, 880, 430, 1.2, "#5fb36a");
  // fence
  for (let i = 0; i < 24; i++)
    el(
      "rect",
      { x: 10 + i * 40, y: 380, width: 22, height: 70, rx: 3, fill: "#fff" },
      g,
    );
  el("rect", { x: 0, y: 398, width: 960, height: 8, fill: "#f2e9d8" }, g);
  el("rect", { x: 0, y: 426, width: 960, height: 8, fill: "#f2e9d8" }, g);
  floor(g, svg, "#7cb85f", "#639f4d", "#8a6a45");
  // flower beds
  for (let i = 0; i < 9; i++) {
    const x = 40 + i * 105;
    el("ellipse", { cx: x, cy: 505, rx: 38, ry: 13, fill: "#7a5638" }, g);
    el(
      "circle",
      {
        cx: x - 12,
        cy: 493,
        r: 7,
        fill: ["#e45b4e", "#f6c445", "#c455a6"][i % 3],
      },
      g,
    );
    el(
      "circle",
      {
        cx: x + 12,
        cy: 491,
        r: 7,
        fill: ["#f6c445", "#fff", "#e8833a"][i % 3],
      },
      g,
    );
  }
  panel(g, svg, "#8a5a3a", ["#3b6b4a", "#2f5a3e"]);
  el("rect", { x: 380, y: 248, width: 14, height: 60, fill: "#8a5a3a" }, g);
  el("rect", { x: 596, y: 248, width: 14, height: 60, fill: "#8a5a3a" }, g);
  table(g, "#d9b37a", "#a9794a", "#946438");
}

/** Sports room: wall bars, a hoop and a wooden floor. */
function sports(g: Element, svg: SVGSVGElement) {
  el(
    "rect",
    { width: 960, height: 470, fill: gradient(svg, "#dfeaf2", "#c9dae6") },
    g,
  );
  el("rect", { y: 300, width: 960, height: 170, fill: "#cfdde8" }, g);
  // wall bars
  el(
    "rect",
    { x: 40, y: 56, width: 220, height: 350, rx: 8, fill: "#b98a5e" },
    g,
  );
  for (let i = 0; i < 9; i++)
    el(
      "rect",
      { x: 50, y: 70 + i * 36, width: 200, height: 8, rx: 3, fill: "#e0b783" },
      g,
    );
  for (const x of [58, 150, 242])
    el("rect", { x, y: 56, width: 8, height: 350, fill: "#a67748" }, g);
  // hoop
  el(
    "rect",
    {
      x: 745,
      y: 74,
      width: 130,
      height: 90,
      rx: 6,
      fill: "#fff",
      stroke: "#8b96a0",
      "stroke-width": 4,
    },
    g,
  );
  el(
    "rect",
    {
      x: 786,
      y: 110,
      width: 48,
      height: 36,
      fill: "none",
      stroke: "#e45b4e",
      "stroke-width": 4,
    },
    g,
  );
  el(
    "ellipse",
    {
      cx: 810,
      cy: 168,
      rx: 30,
      ry: 8,
      fill: "none",
      stroke: "#e8833a",
      "stroke-width": 5,
    },
    g,
  );
  el(
    "path",
    {
      d: "M782 170 L792 200 M838 170 L828 200 M810 176 V204",
      stroke: "#fff",
      "stroke-width": 2,
    },
    g,
  );
  // pennants
  const c = ["#e45b4e", "#3f8fd2", "#f6c445", "#3c9a5f"];
  el(
    "path",
    {
      d: "M300 50 Q480 90 700 50",
      stroke: "#6b7b86",
      "stroke-width": 2,
      fill: "none",
    },
    g,
  );
  for (let i = 0; i < 9; i++)
    el(
      "path",
      {
        d: `M${310 + i * 42} ${58 + Math.sin((i / 8) * Math.PI) * 16} l18 0 l-9 22 Z`,
        fill: c[i % 4],
      },
      g,
    );
  floor(g, svg, "#dcb37a", "#c99b5f", "#b98a5e");
  for (let i = 0; i < 12; i++)
    el(
      "path",
      {
        d: `M${i * 90} 470 L${i * 90 - 40} 540`,
        stroke: "#b98a5e",
        "stroke-width": 2,
        opacity: 0.6,
      },
      g,
    );
  el(
    "ellipse",
    {
      cx: 480,
      cy: 520,
      rx: 150,
      ry: 14,
      fill: "none",
      stroke: "#fff",
      "stroke-width": 3,
      opacity: 0.8,
    },
    g,
  );
  panel(g, svg, "#e8833a", ["#22303c", "#1a2630"]);
  table(g, "#e0b783", "#4f8fd8", "#3a76bd");
}

/** Library: shelves full of books, a lamp and a desk. */
function library(g: Element, svg: SVGSVGElement) {
  el(
    "rect",
    { width: 960, height: 470, fill: gradient(svg, "#f1e3cb", "#e5cfae") },
    g,
  );
  const colors = [
    "#e45b4e",
    "#3f8fd2",
    "#f6c445",
    "#3c9a5f",
    "#8a5aa8",
    "#e8833a",
    "#4f6d8a",
  ];
  const shelf = (x: number, w: number) => {
    el("rect", { x, y: 50, width: w, height: 372, rx: 6, fill: "#8a5a3a" }, g);
    for (let r = 0; r < 4; r++) {
      const y = 62 + r * 90;
      el(
        "rect",
        { x: x + 8, y, width: w - 16, height: 78, fill: "#6e4528" },
        g,
      );
      let bx = x + 12;
      let i = r * 3;
      while (bx < x + w - 24) {
        const bw = 12 + ((i * 7) % 9),
          bh = 52 + ((i * 11) % 22);
        el(
          "rect",
          {
            x: bx,
            y: y + 78 - bh,
            width: bw,
            height: bh,
            rx: 2,
            fill: colors[i % colors.length],
          },
          g,
        );
        bx += bw + 2;
        i++;
      }
      el(
        "rect",
        { x: x + 6, y: y + 78, width: w - 12, height: 7, fill: "#a67748" },
        g,
      );
    }
  };
  shelf(30, 250);
  shelf(700, 230);
  // window and lamp
  el("rect", { x: 300, y: 20, width: 0.1, height: 0.1, fill: "none" }, g);
  el("circle", { cx: 495, cy: 40, r: 12, fill: "#ffe38a" }, g);
  el("path", { d: "M495 0 V28", stroke: "#6b5b4b", "stroke-width": 3 }, g);
  floor(g, svg, "#b98a5e", "#9d7448", "#8a6a45");
  for (let i = 0; i < 10; i++)
    el(
      "path",
      {
        d: `M${i * 100} 470 L${i * 100 - 30} 540`,
        stroke: "#8a6a45",
        "stroke-width": 2,
        opacity: 0.6,
      },
      g,
    );
  panel(g, svg, "#8a5a3a", ["#2f4a5c", "#263e4e"]);
  table(g, "#d9b37a", "#8a5a3a", "#73482c");
}

/** Fruit market: striped awning and crates. */
function market(g: Element, svg: SVGSVGElement) {
  sky(g, svg, "#fbe9c6", "#f6d9a8");
  // awning
  for (let i = 0; i < 12; i++)
    el(
      "path",
      {
        d: `M${i * 80} 0 H${i * 80 + 80} V46 Q${i * 80 + 40} 70 ${i * 80} 46 Z`,
        fill: i % 2 ? "#fff" : "#e45b4e",
      },
      g,
    );
  // building
  el("rect", { x: 0, y: 130, width: 300, height: 280, fill: "#e9c89a" }, g);
  el("rect", { x: 660, y: 150, width: 300, height: 260, fill: "#d9b484" }, g);
  for (const [x, y] of [
    [40, 170],
    [160, 170],
    [700, 190],
    [820, 190],
  ]) {
    el(
      "rect",
      {
        x,
        y,
        width: 80,
        height: 90,
        rx: 6,
        fill: "#8fd0ee",
        stroke: "#fff",
        "stroke-width": 6,
      },
      g,
    );
  }
  floor(g, svg, "#e6d2ac", "#d4bc8e", "#b49468");
  // crates with fruit
  const crate = (x: number, fruit: string, fruit2: string) => {
    el(
      "rect",
      { x, y: 418, width: 120, height: 48, rx: 4, fill: "#b98a5e" },
      g,
    );
    for (let i = 0; i < 5; i++)
      el(
        "circle",
        { cx: x + 14 + i * 23, cy: 414, r: 12, fill: i % 2 ? fruit : fruit2 },
        g,
      );
    el("rect", { x, y: 430, width: 120, height: 6, fill: "#9b7144" }, g);
  };
  crate(60, "#f6c445", "#e8833a");
  crate(190, "#e45b4e", "#c94a3e");
  crate(740, "#f6c445", "#e8a43a");
  crate(850, "#7cb85f", "#5fa046");
  panel(g, svg, "#6b4a2f", ["#2d4a3c", "#243d31"]);
  table(g, "#f4ead2", "#c94a3e", "#a93b30");
}

/** Living room: wallpaper, window, framed pictures, lamp and a rug. */
function home(g: Element, svg: SVGSVGElement) {
  el(
    "rect",
    { width: 960, height: 470, fill: gradient(svg, "#f7e3d4", "#f1d3bd") },
    g,
  );
  for (let i = 0; i < 24; i++)
    el(
      "rect",
      {
        x: i * 40 + 18,
        y: 0,
        width: 4,
        height: 452,
        fill: "#ffffff",
        opacity: 0.35,
      },
      g,
    );
  // window with evening sky
  el(
    "rect",
    { x: 60, y: 70, width: 170, height: 190, rx: 8, fill: "#8a5a3a" },
    g,
  );
  el(
    "rect",
    {
      x: 70,
      y: 80,
      width: 150,
      height: 170,
      fill: gradient(svg, "#9fd0f0", "#f7d9a6"),
    },
    g,
  );
  el(
    "path",
    { d: "M145 80 V250 M70 165 H220", stroke: "#8a5a3a", "stroke-width": 6 },
    g,
  );
  // framed pictures
  [
    [740, 70, "#3f8fd2"],
    [820, 110, "#e8833a"],
    [880, 60, "#3c9a5f"],
  ].forEach(([x, y, c]) => {
    el(
      "rect",
      {
        x: x as number,
        y: y as number,
        width: 54,
        height: 44,
        rx: 4,
        fill: "#fff",
        stroke: "#8a5a3a",
        "stroke-width": 5,
      },
      g,
    );
    el(
      "circle",
      {
        cx: (x as number) + 27,
        cy: (y as number) + 22,
        r: 12,
        fill: c as string,
        opacity: 0.8,
      },
      g,
    );
  });
  // lamp and plant
  el("path", { d: "M900 452 V300", stroke: "#6b5b4b", "stroke-width": 5 }, g);
  el(
    "path",
    { d: "M870 300 L930 300 L915 260 L885 260 Z", fill: "#f6d77a" },
    g,
  );
  el("ellipse", { cx: 40, cy: 440, rx: 22, ry: 10, fill: "#b4764a" }, g);
  for (const a of [-30, 0, 30])
    el(
      "ellipse",
      {
        cx: 40 + a * 0.6,
        cy: 395 - Math.abs(a) * 0.3,
        rx: 10,
        ry: 30,
        fill: "#4f9d5a",
        transform: `rotate(${a} ${40 + a * 0.6} 410)`,
      },
      g,
    );
  floor(g, svg, "#c9996a", "#b4845a", "#a87a52");
  el(
    "ellipse",
    { cx: 480, cy: 510, rx: 260, ry: 24, fill: "#e8b4a0", opacity: 0.8 },
    g,
  );
  el(
    "ellipse",
    {
      cx: 480,
      cy: 510,
      rx: 200,
      ry: 16,
      fill: "none",
      stroke: "#fff",
      "stroke-width": 3,
      opacity: 0.6,
    },
    g,
  );
  panel(g, svg, "#8a5a3a", ["#2f4a5c", "#263e4e"]);
  table(g, "#d9b37a", "#8a5a3a", "#73482c");
}

const drawers: Record<PlaceKind, (g: Element, svg: SVGSVGElement) => void> = {
  fair,
  garden,
  sports,
  library,
  market,
  home,
};
export function drawPlace(kind: PlaceKind, g: Element, svg: SVGSVGElement) {
  drawers[kind](g, svg);
}
