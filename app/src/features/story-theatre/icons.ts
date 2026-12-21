// Clear, flat icons drawn in a 48 x 48 box centred on 0,0. Used on cards, props and the phone screen.
import { el } from "./svg";

export type IconName =
  | "lock"
  | "unlock"
  | "camera"
  | "check"
  | "cross"
  | "bulb"
  | "search"
  | "sparkle"
  | "gear"
  | "question"
  | "calc"
  | "idcard"
  | "face"
  | "cat"
  | "dog"
  | "fox"
  | "shoe"
  | "robotFront"
  | "robotSide"
  | "robotSmile"
  | "keyboard"
  | "torch"
  | "mic"
  | "phone"
  | "clock"
  | "brain";

const INK = "#1d3340";
const stroke = {
  stroke: INK,
  "stroke-width": 2.4,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
} as const;

export function drawIcon(name: IconName, g: Element) {
  const p = (
    d: string,
    fill = "none",
    extra: Record<string, string | number> = {},
  ) => el("path", { d, fill, ...stroke, ...extra }, g);
  const c = (
    cx: number,
    cy: number,
    r: number,
    fill: string,
    strokeIt = false,
  ) => el("circle", { cx, cy, r, fill, ...(strokeIt ? stroke : {}) }, g);
  const r = (
    x: number,
    y: number,
    w: number,
    h: number,
    rx: number,
    fill: string,
    strokeIt = true,
  ) =>
    el(
      "rect",
      { x, y, width: w, height: h, rx, fill, ...(strokeIt ? stroke : {}) },
      g,
    );
  switch (name) {
    case "lock":
      p("M-9 -4 V-11 A9 9 0 0 1 9 -11 V-4", "none", { "stroke-width": 4 });
      r(-14, -4, 28, 22, 5, "#ffc94d");
      c(0, 6, 3, INK);
      p("M0 8 V13", "none", { "stroke-width": 3 });
      break;
    case "unlock":
      p("M-9 -4 V-11 A9 9 0 0 1 9 -13", "none", { "stroke-width": 4 });
      r(-14, -4, 28, 22, 5, "#5fd6a4");
      c(0, 6, 3, INK);
      p("M0 8 V13", "none", { "stroke-width": 3 });
      break;
    case "camera":
      r(-18, -10, 36, 26, 6, "#e8eef2");
      p("M-8 -10 L-5 -16 H5 L8 -10", "#e8eef2");
      c(0, 3, 9, "#7cc4ff", true);
      c(0, 3, 3.5, "#fff");
      break;
    case "check":
      c(0, 0, 20, "#43d19e", true);
      p("M-9 1 L-3 8 L10 -7", "none", { stroke: "#fff", "stroke-width": 5 });
      break;
    case "cross":
      c(0, 0, 20, "#ff7a6b", true);
      p("M-8 -8 L8 8 M8 -8 L-8 8", "none", {
        stroke: "#fff",
        "stroke-width": 5,
      });
      break;
    case "bulb":
      p(
        "M-10 -2 A12 12 0 1 1 10 -2 C10 4 5 6 5 12 H-5 C-5 6 -10 4 -10 -2 Z",
        "#ffe27a",
      );
      r(-6, 13, 12, 7, 3, "#9fb4bd");
      p("M-3 -4 L0 3 L3 -4", "none", { "stroke-width": 2 });
      break;
    case "brain":
      p(
        "M-4 -16 C-16 -18 -22 -6 -16 0 C-22 6 -14 16 -5 14 C-2 18 6 18 8 14 C18 16 22 4 16 -1 C21 -9 12 -18 4 -14 C2 -17 -2 -17 -4 -16 Z",
        "#ff9fb5",
      );
      p("M0 -14 V15 M-9 -5 Q-4 -3 0 -6 M9 4 Q4 6 0 3", "none", {
        "stroke-width": 1.8,
      });
      break;
    case "search":
      c(-3, -3, 13, "#dff4ff", true);
      p("M7 7 L19 19", "none", { "stroke-width": 5 });
      break;
    case "sparkle":
      p("M0 -20 Q2 -4 18 0 Q2 4 0 20 Q-2 4 -18 0 Q-2 -4 0 -20 Z", "#ffd24d");
      break;
    case "gear": {
      c(0, 0, 8, "#c9d6dd", true);
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        el(
          "rect",
          {
            x: -3.5,
            y: -19,
            width: 7,
            height: 9,
            rx: 2,
            fill: "#9fb4bd",
            ...stroke,
            transform: `rotate(${(a * 180) / Math.PI})`,
          },
          g,
        );
      }
      c(0, 0, 13, "#c9d6dd", true);
      c(0, 0, 5, "#fff", true);
      break;
    }
    case "question":
      c(0, 0, 20, "#b79bff", true);
      p("M-7 -6 A7 7 0 1 1 3 0 C0 2 0 4 0 7", "none", {
        stroke: "#fff",
        "stroke-width": 4.5,
      });
      c(0, 14, 2.6, "#fff");
      break;
    case "calc":
      r(-15, -19, 30, 38, 5, "#dfe9ee");
      r(-11, -15, 22, 9, 2, "#a8e6cf");
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++) c(-7 + i * 7, 0 + j * 7, 2.3, INK);
      break;
    case "idcard":
      r(-20, -13, 40, 26, 5, "#ffffff");
      c(-11, -2, 5, "#e9b48e", true);
      p("M-3 -5 H14 M-3 1 H14 M-3 7 H9", "none", { "stroke-width": 2 });
      p("M-17 8 Q-11 3 -5 8", "none", { "stroke-width": 2 });
      break;
    case "face":
      r(-12, -20, 24, 40, 5, "#27353d");
      r(-9, -15, 18, 28, 2, "#a8e6cf", false);
      c(0, -3, 6, "#f0c49b", true);
      p("M-4 -3 h0.1 M4 -3 h0.1", "none", { "stroke-width": 3 });
      p("M-3 1 Q0 3 3 1", "none", { "stroke-width": 1.6 });
      p("M-9 -12 v-3 h3 M9 -12 v-3 h-3", "none", { "stroke-width": 1.8 });
      break;
    case "cat":
      p(
        "M-17 2 L-15 -18 L-6 -10 H6 L15 -18 L17 2 Q17 18 0 18 Q-17 18 -17 2 Z",
        "#f4a64f",
      );
      c(-6, 1, 2.6, INK);
      c(6, 1, 2.6, INK);
      p("M-2 7 L0 9 L2 7 M0 9 V12 M-12 8 H-18 M12 8 H18", "none", {
        "stroke-width": 1.8,
      });
      break;
    case "dog":
      p(
        "M-17 -10 Q-22 4 -14 8 L-12 -8 Z M17 -10 Q22 4 14 8 L12 -8 Z",
        "#8a5a3a",
      );
      p("M-13 -12 Q0 -20 13 -12 Q16 10 0 18 Q-16 10 -13 -12 Z", "#d9a066");
      c(-5, -2, 2.6, INK);
      c(5, -2, 2.6, INK);
      el("ellipse", { cx: 0, cy: 7, rx: 4, ry: 3, fill: INK }, g);
      break;
    case "fox":
      p(
        "M-18 4 L-14 -20 L-5 -9 H5 L14 -20 L18 4 Q16 18 0 19 Q-16 18 -18 4 Z",
        "#f08a3c",
      );
      p("M-8 8 Q0 20 8 8 Q0 4 -8 8 Z", "#ffffff", { "stroke-width": 1.6 });
      c(-6, 0, 2.4, INK);
      c(6, 0, 2.4, INK);
      c(0, 9, 2.2, INK);
      break;
    case "shoe":
      p("M-19 11 V-6 Q-8 -6 -4 2 L10 4 Q20 6 20 11 Z", "#e0553b");
      r(-19, 11, 39, 5, 2.5, "#ffffff");
      p("M-9 -1 l5 4 M-5 -3 l5 4", "none", {
        stroke: "#fff",
        "stroke-width": 2,
      });
      break;
    case "robotFront":
    case "robotSmile":
      p("M0 -14 V-20", "none", { "stroke-width": 2.4 });
      c(0, -21, 2.4, "#ff8a5b");
      r(-16, -14, 32, 28, 9, "#f4fafc");
      r(-12, -9, 24, 17, 6, "#13262f", false);
      if (name === "robotFront") {
        c(-5, -1, 3, "#58f0e3");
        c(5, -1, 3, "#58f0e3");
        p("M-3 4 H3", "none", { stroke: "#58f0e3", "stroke-width": 2 });
      } else {
        p("M-8 -1 Q-5 -6 -2 -1 M2 -1 Q5 -6 8 -1", "none", {
          stroke: "#58f0e3",
          "stroke-width": 2.2,
        });
        p("M-4 3 Q0 8 4 3", "none", { stroke: "#58f0e3", "stroke-width": 2.2 });
      }
      break;
    case "robotSide":
      p("M-2 -14 V-20", "none", { "stroke-width": 2.4 });
      c(-2, -21, 2.4, "#ff8a5b");
      r(-12, -14, 28, 28, 9, "#f4fafc");
      r(0, -9, 14, 17, 6, "#13262f", false);
      c(6, -1, 3, "#58f0e3");
      r(-14, -3, 5, 10, 2.5, "#9fb4bd");
      break;
    case "keyboard":
      r(-20, -10, 40, 22, 5, "#e0e8ec");
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 2; j++)
          r(-16 + i * 8.5, -6 + j * 8, 6, 5, 1.2, "#fff", false);
      r(-12, 5, 24, 4, 1.5, "#fff", false);
      p("M-10 -17 H10", "none", {
        "stroke-width": 2,
        "stroke-dasharray": "3 3",
      });
      break;
    case "torch":
      p("M-7 -4 H7 L10 -14 H-10 Z", "#c9d6dd");
      r(-7, -4, 14, 24, 3, "#5a7a8c");
      p("M-14 -18 L-19 -24 M0 -20 V-27 M14 -18 L19 -24", "none", {
        stroke: "#ffc94d",
        "stroke-width": 3,
      });
      break;
    case "mic":
      r(-6, -19, 12, 22, 6, "#c9d6dd");
      p("M-12 -2 Q-12 12 0 12 Q12 12 12 -2 M0 12 V19 M-6 19 H6", "none");
      break;
    case "phone":
      r(-11, -19, 22, 38, 5, "#27353d");
      r(-8, -14, 16, 26, 2, "#58f0e3", false);
      break;
    case "clock":
      c(0, 0, 18, "#fff", true);
      p("M0 -9 V0 L7 5", "none", { "stroke-width": 3 });
      break;
  }
}
