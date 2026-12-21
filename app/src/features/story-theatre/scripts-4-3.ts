// Lesson 4.3: overfitting and underfitting, told as eight automatic stories in the school garden. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";
import story from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_03_overfitting_and_underfitting/story.json";
import { T, card, pop, extra } from "./scripts-common";

const SANA = { ...looks.sana, top: "#3f8fd2", topShade: "#2d6ea8" };
const L = (id: string) => "l43." + id;

function cast(t: Theatre) {
  return {
    sana: t.cast("sana", SANA, 330, 1.55, 1),
    robo: t.cast("robo", looks.robo, 150, 1.5, 1),
  };
}

type Pt = { x: number; y: number };
// Days: temperature (x) and water the plants needed (y), with small irregular noise.
const NOISE = [
  0.1, -0.12, 0.08, -0.05, 0.14, -0.1, 0.06, -0.14, 0.09, -0.07, 0.12, -0.09,
];
const DAYS: Pt[] = NOISE.map((n, i) => {
  const x = 0.06 + (i / (NOISE.length - 1)) * 0.88;
  return { x, y: Math.min(0.95, Math.max(0.05, 0.15 + 0.7 * x + n)) };
});
const PX = 520,
  PY = 262,
  PW = 250,
  PH = 112;
const sx = (x: number) => PX + x * PW;
const sy = (y: number) => PY + (1 - y) * PH;

function plot(t: Theatre) {
  t.prop(
    "plot",
    (g) => {
      el(
        "rect",
        {
          x: -16,
          y: -12,
          width: PW + 32,
          height: PH + 40,
          rx: 10,
          fill: "#fff7e8",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "path",
        {
          d: `M0 ${PH} H${PW} M0 ${PH} V0`,
          stroke: "#8b96a0",
          "stroke-width": 2,
          fill: "none",
        },
        g,
      );
      t.write(g, T("Heat", "گرمی"), {
        x: PW / 2,
        y: PH + 22,
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 800,
        fill: "#22404f",
      });
      t.write(g, T("Water", "پانی"), {
        x: 4,
        y: -2,
        "font-size": 12,
        "font-weight": 800,
        fill: "#22404f",
      });
    },
    PX,
    PY,
  );
}

function days(t: Theatre) {
  return DAYS.map((d, i) =>
    t.prop(
      "d" + i,
      (g) =>
        el(
          "circle",
          { r: 5, fill: "#3f8fd2", stroke: "#22404f", "stroke-width": 2 },
          g,
        ),
      sx(d.x),
      sy(d.y),
    ),
  );
}

/** Prediction at x from the k nearest days. */
function knn(x: number, k: number) {
  const near = [...DAYS]
    .sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))
    .slice(0, k);
  return near.reduce((s, p) => s + p.y, 0) / near.length;
}

function curve(t: Theatre, id: string, k: number, colour: string) {
  const pts: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const x = 0.06 + (i / 40) * 0.88;
    pts.push(
      `${i ? "L" : "M"}${(x * PW).toFixed(1)} ${((1 - knn(x, k)) * PH).toFixed(1)}`,
    );
  }
  return t.prop(
    id,
    (g) =>
      el(
        "path",
        {
          d: pts.join(" "),
          stroke: colour,
          "stroke-width": 4,
          fill: "none",
          "stroke-linejoin": "round",
        },
        g,
      ),
    PX,
    PY,
  );
}

function bed(
  t: Theatre,
  id: string,
  title: Text,
  x: number,
  tone: string,
  locked = false,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "ellipse",
        { rx: 56, ry: 20, fill: tone, stroke: "#5a3a22", "stroke-width": 3 },
        g,
      );
      el("circle", { cx: -18, cy: -6, r: 6, fill: "#e45b4e" }, g);
      el("circle", { cx: 14, cy: -4, r: 6, fill: "#f6c445" }, g);
      if (locked) {
        el(
          "rect",
          {
            x: -9,
            y: -12,
            width: 18,
            height: 14,
            rx: 3,
            fill: "#8da4b5",
            stroke: "#22404f",
            "stroke-width": 2,
          },
          g,
        );
        el(
          "path",
          {
            d: "M-5 -12 v-5 a5 5 0 0 1 10 0 v5",
            stroke: "#22404f",
            "stroke-width": 2.5,
            fill: "none",
          },
          g,
        );
      }
      t.write(g, title, {
        y: 42,
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 800,
        fill: "#22404f",
      });
    },
    x,
    CARD_Y + 20,
  );
}

/** 1. A pattern with irregular readings. */
async function c1(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c1.1"));
  plot(t);
  await t.sleep(1200);
  for (const p of days(t)) {
    await pop(t, p);
    await t.sleep(160);
  }
  t.hud("search", T("Hotter day, more water", "گرم دن، زیادہ پانی"), 0);
  await t.sleep(2200);
  t.hud(
    "question",
    T("But readings are never exact", "مگر ریڈنگ ٹھیک نہیں ہوتی"),
    0,
    "bad",
  );
  t.setBoard([T("Pattern + small noise", "پیٹرن + معمولی فرق")]);
  await say;
}

/** 2. Three separate beds: learn, choose, final test. */
async function c2(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c2.1"));
  await t.sleep(900);
  await pop(t, bed(t, "b1", T("Learn from", "سیکھنے کے لیے"), 560, "#8a5a3a"));
  await t.sleep(1800);
  await pop(
    t,
    bed(t, "b2", T("Choose settings", "سیٹنگ چننے کے لیے"), 680, "#8a6a3a"),
  );
  await t.sleep(1800);
  await pop(
    t,
    bed(
      t,
      "b3",
      T("Final test (locked)", "آخری آزمائش (بند)"),
      800,
      "#6f7f8c",
      true,
    ),
  );
  t.hud("gear", T("Three beds, three jobs", "تین کیاریاں، تین کام"), 0);
  t.setBoard([T("Train | Validate | Test", "تربیت | توثیق | آزمائش")]);
  await t.hop(robo, 1);
  await say;
}

/** 3. Predict from nearby days: k. */
async function c3(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c3.1"));
  plot(t);
  days(t);
  await t.sleep(1400);
  const q = t.prop(
    "q",
    (g) => {
      el(
        "path",
        {
          d: "M0 -12 L12 0 L0 12 L-12 0 Z",
          fill: "#e45b4e",
          stroke: "#fff",
          "stroke-width": 2,
        },
        g,
      );
    },
    sx(0.5),
    sy(0.1),
  );
  await pop(t, q);
  t.hud("question", T("New day: how much water?", "نیا دن: کتنا پانی؟"), 0);
  await t.sleep(2200);
  const near = [...DAYS]
    .sort((a, b) => Math.abs(a.x - 0.5) - Math.abs(b.x - 0.5))
    .slice(0, 5);
  near.forEach((d) =>
    t.prop(
      "h" + d.x,
      (g) =>
        el(
          "circle",
          { r: 9, fill: "none", stroke: "#e8833a", "stroke-width": 3 },
          g,
        ),
      sx(d.x),
      sy(d.y),
    ),
  );
  t.hud(
    "search",
    T("Average the 5 nearest days", "۵ قریب ترین دنوں کا اوسط"),
    0,
  );
  await t.sleep(2400);
  q.y = sy(knn(0.5, 5));
  card(t, "kc", T("k = 5", "k = ۵"), 810, PY + 20, 64);
  t.setBoard([T("k = how many days to look at", "k = کتنے دن دیکھیں")]);
  await say;
}

/** 4. k = 1 follows every accident: overfitting. */
async function c4(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c4.1"));
  plot(t);
  days(t);
  card(t, "kc", T("k = 1", "k = ۱"), 810, PY + 20, 64);
  await t.sleep(1400);
  const c = curve(t, "cv", 1, "#e45b4e");
  await pop(t, c);
  t.hud(
    "check",
    T("Seen days: looks perfect", "دیکھے دن: بالکل ٹھیک"),
    0,
    "good",
  );
  await t.sleep(3000);
  t.hud(
    "cross",
    T("New days: copies the accidents", "نئے دن: اتفاقی غلطیاں نقل"),
    0,
    "bad",
  );
  t.setBoard([T("Too close = overfitting", "بہت قریب = overfitting")]);
  await t.shake(robo);
  await say;
}

/** 5. Averaging nearly everything: underfitting. */
async function c5(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c5.1"));
  plot(t);
  days(t);
  card(t, "kc", T("k = 12", "k = ۱۲"), 810, PY + 20, 64);
  await t.sleep(1400);
  const c = curve(t, "cv", DAYS.length, "#8a5aa8");
  await pop(t, c);
  t.hud(
    "cross",
    T("Hot day and cool day: same water", "گرم اور ٹھنڈا دن: وہی پانی"),
    0,
    "bad",
  );
  await t.sleep(3000);
  t.hud(
    "question",
    T("The pattern was not learned", "پیٹرن سیکھا ہی نہیں"),
    0,
    "bad",
  );
  t.setBoard([T("Too far = underfitting", "بہت دور = underfitting")]);
  await t.shake(sana);
  await say;
}

/** 6. Measure the error: mean squared error. */
async function c6(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c6.1"));
  plot(t);
  days(t);
  await t.sleep(1200);
  const c = curve(t, "cv", 5, "#3c9a5f");
  await pop(t, c);
  t.hud("search", T("How far is each guess?", "ہر اندازہ کتنا دور؟"), 0);
  await t.sleep(1800);
  DAYS.forEach((d, i) => {
    const e = Math.abs(knn(d.x, 5) - d.y);
    t.prop(
      "e" + i,
      (g) =>
        el(
          "path",
          {
            d: `M0 0 V${((knn(d.x, 5) - d.y) * PH).toFixed(1)}`,
            stroke: "#e45b4e",
            "stroke-width": 3,
          },
          g,
        ),
      sx(d.x),
      sy(d.y),
    );
    void e;
  });
  await t.sleep(2200);
  t.hud("gear", T("Square it, then average", "مربع بنائیں، پھر اوسط"), 0);
  t.setBoard([
    T("Mean squared error", "اوسط مربع غلطی"),
    T("Smaller is better", "جتنی کم اتنا بہتر"),
  ]);
  await say;
}

/** 7. Choose k on the middle bed, then open the final test once. */
async function c7(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c7.1"));
  await t.sleep(900);
  bed(t, "b2", T("Choose settings", "سیٹنگ چننے کے لیے"), 600, "#8a6a3a");
  bed(
    t,
    "b3",
    T("Final test (locked)", "آخری آزمائش (بند)"),
    780,
    "#6f7f8c",
    true,
  );
  const ks = [1, 5, 15];
  for (const k of ks) {
    card(
      t,
      "k" + k,
      T(`k = ${k}`, `k = ${k}`),
      560 + ks.indexOf(k) * 56,
      CARD_Y - 44,
      50,
      k === 5 ? "good" : "",
    );
    t.hud(
      "gear",
      T(`Try k = ${k} on this bed`, `اس کیاری پر k = ${k} آزمائیں`),
      0,
    );
    await t.sleep(1500);
  }
  t.hud("check", T("Best k chosen: 5", "بہترین k چنا: ۵"), 0, "good");
  await t.sleep(1800);
  t.props["b3"].show = false;
  bed(t, "b3o", T("Open once", "ایک بار کھولیں"), 780, "#8a6a3a");
  t.hud(
    "question",
    T("Peek then change k = no real test", "جھانک کر k بدلا تو آزمائش جھوٹی"),
    0,
    "bad",
  );
  t.setBoard([T("Open the locked bed once", "بند کیاری صرف ایک بار")]);
  await say;
}

/** 8. Bring it together. */
async function c8(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c8.1"));
  plot(t);
  days(t);
  await t.sleep(1000);
  card(
    t,
    "o",
    T("k small: overfit", "k چھوٹا: overfit"),
    575,
    PY + 156,
    110,
    "bad",
  );
  card(
    t,
    "u",
    T("k big: underfit", "k بڑا: underfit"),
    715,
    PY + 156,
    110,
    "bad",
  );
  await pop(t, curve(t, "cv", 5, "#3c9a5f"));
  t.hud(
    "check",
    T("Good model sits in between", "اچھا ماڈل بیچ میں"),
    0,
    "good",
  );
  t.setBoard([T("Only new data tells", "صرف نیا ڈیٹا بتاتا ہے")]);
  await t.hop(robo, 1);
  await t.sleep(2600);
  t.hud(
    "question",
    T("Next: inside a neural network", "اگلا: نیورل نیٹ ورک کے اندر"),
    0,
  );
  await say;
}

const runs = [c1, c2, c3, c4, c5, c6, c7, c8];
export const lesson43 = {
  chapters: story.chapters.map((title, i) => ({
    id: "c" + (i + 1),
    title,
    run: runs[i],
  })),
};
