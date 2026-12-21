// Lesson 2.0: what is data? Counting school-fair visitors, told as four automatic stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";

const T = (en: string, ur: string): Text => ({ en, ur });
const SANA = { ...looks.sana, top: "#f0b43c", topShade: "#c98f1c" };
const L = (id: string) => "l20." + id;
const SHIRTS = ["#679fa5", "#e1b866", "#7993c5", "#a995bb", "#d98b73"];

/** A small visitor, drawn from the feet up. */
function visitor(t: Theatre, id: string, i: number, x: number, sc = 1.7) {
  return t.prop(
    id,
    (g) => {
      el("circle", { cx: 0, cy: -62, r: 9, fill: "#bd8968" }, g);
      el(
        "path",
        {
          d: "M-9 0V-21H-12V-39q12-12 24 0v18h-3V0H2V-21h-4V0z",
          fill: SHIRTS[i % SHIRTS.length],
        },
        g,
      );
    },
    x,
    458,
    sc,
  );
}

/** A paper card with a big number on it. */
export function numCard(
  t: Theatre,
  id: string,
  value: string,
  x: number,
  y = CARD_Y,
  fill = "#fff",
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -32,
          y: -28,
          width: 64,
          height: 56,
          rx: 8,
          fill,
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      const n = el(
        "text",
        {
          y: 12,
          "text-anchor": "middle",
          "font-size": 34,
          "font-weight": 800,
          fill: "#22404f",
        },
        g,
      );
      n.textContent = value;
    },
    x,
    y,
    1,
  );
}

/** 1. Count one round and write the number down. */
async function chapter1(t: Theatre) {
  t.scene("fair");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  await t.sleep(500);
  await t.say(sana, L("c1.1"));
  const guests = [
    { ...looks.ali, top: "#679fa5", topShade: "#4d7f85" },
    { ...looks.rabia, top: "#e1b866", topShade: "#c19a4d" },
    {
      ...SANA,
      top: "#7993c5",
      topShade: "#5d77a9",
      hairColor: "#3a2a24",
    },
    { ...looks.ali, top: "#a995bb", topShade: "#8b77a0", skin: "#bd8968" },
  ].map((look, i) => t.cast("g" + i, look, 1010, 1.2, -1));
  const speech = t.say(robo, L("c1.2"));
  await t.sleep(1500);
  for (let i = 0; i < guests.length; i++) {
    await t.walk(guests[i], 560 + i * 62, 230);
    t.hud("check", T(`Counted: ${i + 1}`, `گنتی: ${i + 1}`), 0, "good");
    await t.hop(sana, 1);
  }
  const four = numCard(t, "four", "4", 650, 230);
  four.sc = 0.01;
  await t.tween(380, (k) => (four.sc = k), false);
  t.setBoard([T("Round 1 → 4 visitors", "راؤنڈ ۱ ← ۴ آنے والے")]);
  await t.flash("good", 650, 200);
  await speech;
}

/** 2. Records, and the meaning that goes with a number. */
async function chapter2(t: Theatre) {
  t.scene("fair");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const speech = t.say(sana, L("c2.1"));
  const rows = [
    T("Round 1 → 4 visitors", "راؤنڈ ۱ ← ۴ آنے والے"),
    T("Round 2 → 8 visitors", "راؤنڈ ۲ ← ۸ آنے والے"),
    T("Round 3 → 12 visitors", "راؤنڈ ۳ ← ۱۲ آنے والے"),
  ];
  const vals = ["4", "8", "12"];
  for (let i = 0; i < 3; i++) {
    const c = numCard(t, "r" + i, vals[i], 540 + i * 80);
    c.sc = 0.01;
    await t.tween(380, (k) => (c.sc = k), false);
    t.setBoard(rows.slice(0, i + 1));
    await t.sleep(900);
  }
  await speech;
  await t.nod(robo);
  // A bare number is unclear: 12 what?
  ["r0", "r1", "r2"].forEach((id) => (t.props[id].show = false));
  t.setBoard([T("Visitors · Round · Place", "آنے والے · راؤنڈ · جگہ")]);
  const twelve = numCard(t, "tw1", "12", 580);
  const clock = t.icon("clk", "clock", 680, CARD_Y, T("minutes", "منٹ"));
  void clock;
  const speech2 = t.say(robo, L("c2.2"));
  await t.sleep(2500);
  await t.point(robo, 580, CARD_Y, 1400);
  t.hud("question", T("12 … what?", "۱۲ … کیا؟"), 0, "bad");
  await t.shake(rabia);
  await speech2;
  twelve.show = false;
  t.hud(
    "check",
    T("12 visitors · Round 3 · Gate", "۱۲ آنے والے · راؤنڈ ۳ · گیٹ"),
    0,
    "good",
  );
}

/** 3. A model uses the records to guess the next round. */
async function chapter3(t: Theatre) {
  t.scene("fair");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const cards = ["4", "8", "12"].map((v, i) =>
    numCard(t, "m" + i, v, 520 + i * 70),
  );
  await t.say(sana, L("c3.1"));
  const model = t.icon("model", "gear", 740, CARD_Y, T("Model", "ماڈل"));
  const speech = t.say(robo, L("c3.2"));
  await t.sleep(2800);
  t.hud("gear", T("4 + 8 + 12 = 24", "۴ + ۸ + ۱۲ = ۲۴"), 0);
  for (const c of cards) await t.shrink(c, 740, CARD_Y, 520);
  await t.sleep(1200);
  t.hud("gear", T("24 ÷ 3 = 8", "۲۴ ÷ ۳ = ۸"), 0);
  void model;
  const guess = numCard(t, "g8", "8", 740, CARD_Y - 6, "#fff4cf");
  guess.sc = 0.01;
  await t.tween(420, (k) => (guess.sc = k), false);
  await t.flash("good", 740, CARD_Y - 40);
  t.hud(
    "sparkle",
    T("Guess for next round: 8", "اگلے راؤنڈ کا اندازہ: ۸"),
    0,
    "good",
  );
  await speech;
}

/** 4. The real count differs; record what was observed. */
async function chapter4(t: Theatre) {
  t.scene("fair");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const guess = numCard(t, "g8", "8", 600, CARD_Y - 6, "#fff4cf");
  t.hud("sparkle", T("Guess: 8", "اندازہ: ۸"), 0);
  const speech = t.say(sana, L("c4.1"));
  await t.sleep(1200);
  const people = Array.from({ length: 10 }, (_, i) => {
    const p = visitor(t, "w" + i, i, 990, 1.5);
    p.show = false;
    return p;
  });
  for (let i = 0; i < 10; i++) {
    const p = people[i];
    const x1 = 560 + i * 26,
      x0 = 990;
    p.show = true;
    await t.tween(360, (k) => (p.x = x0 + (x1 - x0) * k), true);
    p.x = x1;
    t.hud("search", T(`Real count: ${i + 1}`, `اصل گنتی: ${i + 1}`), 0);
  }
  await speech;
  await t.flash("bad", 600, CARD_Y - 40);
  t.hud("cross", T("Guess 8 · Real 10", "اندازہ ۸ · اصل ۱۰"), 0, "bad");
  await t.shake(sana);
  guess.show = false;
  const ten = numCard(t, "ten", "10", 600);
  ten.sc = 0.01;
  await t.tween(380, (k) => (ten.sc = k), false);
  t.setBoard([T("Round 4 → 10 visitors", "راؤنڈ ۴ ← ۱۰ آنے والے")]);
  await t.flash("good", 600, CARD_Y - 40);
  t.hud(
    "check",
    T("Record what we observe: 10", "جو دیکھا وہ درج کریں: ۱۰"),
    0,
    "good",
  );
  await t.say(rabia, L("c4.2"));
  await t.nod(robo);
}

export const lesson20 = {
  chapters: [
    {
      id: "c1",
      title: T("Count and write down", "گنیں اور لکھیں"),
      run: chapter1,
    },
    {
      id: "c2",
      title: T("Records and meaning", "ریکارڈ اور مطلب"),
      run: chapter2,
    },
    {
      id: "c3",
      title: T("A guess from data", "ڈیٹا سے اندازہ"),
      run: chapter3,
    },
    { id: "c4", title: T("Check the guess", "اندازہ جانچیں"), run: chapter4 },
  ],
};
