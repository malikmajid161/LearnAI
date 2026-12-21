// Lesson 4.2: reading errors (false alarms and misses), told as eight automatic stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";
import story from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_02_reading_errors/story.json";
import { T, card, mark, pop, fly, extra } from "./scripts-common";

const SANA = { ...looks.sana, top: "#3c9a5f", topShade: "#2d7a49" };
const L = (id: string) => "l42." + id;

function cast(t: Theatre) {
  return {
    sana: t.cast("sana", SANA, 330, 1.55, 1),
    robo: t.cast("robo", looks.robo, 150, 1.5, 1),
  };
}

function mango(
  t: Theatre,
  id: string,
  x: number,
  y: number,
  bad = false,
  sc = 1,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "ellipse",
        { cx: 0, cy: 20, rx: 15, ry: 4, fill: "#000", opacity: 0.12 },
        g,
      );
      el(
        "ellipse",
        {
          rx: 18,
          ry: 16,
          fill: bad ? "#d8923a" : "#f6b93b",
          stroke: "#22404f",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "path",
        {
          d: "M2 -15 q8 -8 14 -4",
          stroke: "#3c9a5f",
          "stroke-width": 3,
          fill: "none",
          "stroke-linecap": "round",
        },
        g,
      );
      if (bad) {
        el("circle", { cx: -5, cy: 3, r: 6, fill: "#5a3a22" }, g);
        el("circle", { cx: 6, cy: -3, r: 3.5, fill: "#5a3a22" }, g);
      }
    },
    x,
    y,
    sc,
  );
}

/** A red alarm flag. */
function flag(t: Theatre, id: string, x: number, y: number) {
  return t.prop(
    id,
    (g) => {
      el("path", { d: "M0 20 V-22", stroke: "#22404f", "stroke-width": 3 }, g);
      el(
        "path",
        {
          d: "M0 -22 L26 -14 L0 -6 Z",
          fill: "#e45b4e",
          stroke: "#22404f",
          "stroke-width": 2,
        },
        g,
      );
    },
    x,
    y,
  );
}

/** A basket with a title below. */
function basket(
  t: Theatre,
  id: string,
  title: Text,
  x: number,
  y: number,
  tone: string,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -58,
          y: -22,
          width: 116,
          height: 44,
          rx: 8,
          fill: tone,
          stroke: "#22404f",
          "stroke-width": 2,
          opacity: 0.9,
        },
        g,
      );
      t.write(g, title, {
        y: 38,
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 800,
        fill: "#22404f",
      });
    },
    x,
    y,
  );
}

/** The confusion matrix: two rows, two columns, a number in each. */
function matrix(t: Theatre, nums: [number, number, number, number]) {
  return t.prop(
    "mx",
    (g) => {
      const cells = [
        [0, 0, "#cfe9d3"],
        [1, 0, "#f9d5cf"],
        [0, 1, "#f9d5cf"],
        [1, 1, "#cfe9d3"],
      ] as const;
      el(
        "rect",
        {
          x: -8,
          y: -30,
          width: 250,
          height: 156,
          rx: 10,
          fill: "#fff7e8",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      t.write(g, T("Said flag", "نشان لگایا"), {
        x: 110,
        y: -12,
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 800,
        fill: "#22404f",
      });
      t.write(g, T("Said pass", "گزرنے دیا"), {
        x: 195,
        y: -12,
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 800,
        fill: "#22404f",
      });
      t.write(g, T("Bad", "خراب"), {
        x: 24,
        y: 40,
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 800,
        fill: "#22404f",
      });
      t.write(g, T("Good", "اچھا"), {
        x: 24,
        y: 96,
        "text-anchor": "middle",
        "font-size": 11,
        "font-weight": 800,
        fill: "#22404f",
      });
      cells.forEach(([cx, cy, f], i) => {
        const x = 60 + cx * 85,
          y = 0 + cy * 56;
        el(
          "rect",
          {
            x,
            y,
            width: 76,
            height: 48,
            rx: 6,
            fill: f,
            stroke: "#22404f",
            "stroke-width": 1.5,
          },
          g,
        );
        el(
          "text",
          {
            x: x + 38,
            y: y + 31,
            "text-anchor": "middle",
            "font-size": 22,
            "font-weight": 900,
            fill: "#22404f",
          },
          g,
        ).textContent = String(nums[i]);
      });
    },
    525,
    275,
  );
}

/** 1. Two machines, same 90 percent, very different faults. */
async function c1(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c1.1"));
  await t.sleep(900);
  card(t, "a", T("Machine A: 90%", "مشین A: ۹۰٪"), 585, CARD_Y - 44, 110);
  card(t, "b", T("Machine B: 90%", "مشین B: ۹۰٪"), 725, CARD_Y - 44, 110);
  await t.sleep(1600);
  for (let i = 0; i < 3; i++)
    await pop(t, mango(t, "ga" + i, 555 + i * 28, CARD_Y + 2, false, 0.7));
  t.hud(
    "cross",
    T("A throws good mangoes away", "A اچھے آم پھینکتی ہے"),
    0,
    "bad",
  );
  await t.sleep(2200);
  for (let i = 0; i < 3; i++)
    await pop(t, mango(t, "gb" + i, 695 + i * 28, CARD_Y + 2, true, 0.7));
  t.hud("cross", T("B sells rotten mangoes", "B سڑے آم بیچتی ہے"), 0, "bad");
  t.setBoard([T("Same score, different harm", "اسکور وہی، نقصان مختلف")]);
  await t.shake(sana);
  await say;
}

/** 2. Positive means "found what we search for". */
async function c2(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c2.1"));
  await t.sleep(900);
  mango(t, "m", 560, CARD_Y - 4, true);
  await t.sleep(1400);
  flag(t, "fl", 610, CARD_Y - 6);
  card(
    t,
    "pos",
    T("Raise flag = Positive", "نشان = مثبت"),
    690,
    CARD_Y - 50,
    140,
    "bad",
  );
  t.hud("search", T("We search for: damage", "ہم ڈھونڈ رہے ہیں: خرابی"), 0);
  await t.sleep(2600);
  mango(t, "m2", 560, CARD_Y + 30, false, 0.8);
  card(
    t,
    "neg",
    T("Let it pass = Negative", "گزرنے دو = منفی"),
    690,
    CARD_Y - 6,
    140,
    "good",
  );
  t.setBoard([T("Positive is not 'good'", "مثبت کا مطلب اچھا نہیں")]);
  t.hud(
    "question",
    T("Positive = found what we search", "مثبت = جو ڈھونڈا وہ ملا"),
    0,
  );
  await say;
}

/** 3. Four things can happen. */
async function c3(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c3.1"));
  await t.sleep(900);
  const items: [string, Text, number, number, string][] = [
    ["b1", T("Good passes", "اچھا گزرا"), 570, CARD_Y - 34, "#cfe9d3"],
    ["b2", T("Bad caught", "خراب پکڑا"), 710, CARD_Y - 34, "#cfe9d3"],
    ["b3", T("Good caught", "اچھا پکڑا"), 570, CARD_Y + 38, "#f9d5cf"],
    ["b4", T("Bad passes", "خراب گزرا"), 710, CARD_Y + 38, "#f9d5cf"],
  ];
  for (const [id, title, x, y, c] of items) {
    await pop(t, basket(t, id, title, x, y, c));
    await t.sleep(1700);
  }
  t.setBoard([T("Four outcomes", "چار نتائج")]);
  t.hud("gear", T("Each case gets one basket", "ہر صورت کی ایک ٹوکری"), 0);
  await say;
}

/** 4. A false positive: a false alarm. */
async function c4(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c4.1"));
  await t.sleep(900);
  const m = mango(t, "m", 560, CARD_Y - 4, false);
  await t.sleep(1200);
  flag(t, "fl", 610, CARD_Y - 6);
  await t.flash("bad", 585, CARD_Y - 50);
  t.hud(
    "cross",
    T("Mango fine, flag raised", "آم ٹھیک، نشان لگ گیا"),
    0,
    "bad",
  );
  await t.sleep(2400);
  await fly(t, m, 720, CARD_Y + 20, 900, 40);
  card(
    t,
    "fp",
    T("False positive = false alarm", "جھوٹا الارم"),
    700,
    CARD_Y - 56,
    160,
    "bad",
  );
  t.setBoard([T("Cost: wasted time", "قیمت: وقت ضائع")]);
  await say;
}

/** 5. A false negative: a miss. */
async function c5(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c5.1"));
  await t.sleep(900);
  const m = mango(t, "m", 560, CARD_Y - 4, true);
  t.hud(
    "search",
    T("Rotten inside. Machine: pass", "اندر سے سڑا۔ مشین: گزرو"),
    0,
  );
  await t.sleep(2200);
  await fly(t, m, 760, CARD_Y - 4, 1200, 30);
  mark(t, "x", false, 760, CARD_Y - 44);
  card(
    t,
    "fn",
    T("False negative = a miss", "چوک گئی"),
    700,
    CARD_Y - 84,
    150,
    "bad",
  );
  t.hud("cross", T("Someone takes it home", "کوئی گھر لے گیا"), 0, "bad");
  t.setBoard([T("Cost: someone gets hurt", "قیمت: کوئی نقصان اٹھاتا ہے")]);
  await t.shake(sana);
  await say;
}

/** 6. Strict versus relaxed. */
async function c6(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c6.1"));
  await t.sleep(900);
  card(t, "s", T("Strict", "سخت"), 570, CARD_Y - 60, 80, "bad");
  card(t, "s1", T("more caught", "زیادہ پکڑے"), 570, CARD_Y - 20, 100, "good");
  card(
    t,
    "s2",
    T("more false alarms", "زیادہ جھوٹے الارم"),
    570,
    CARD_Y + 20,
    120,
    "bad",
  );
  t.hud(
    "gear",
    T("Strict: catch more, more alarms", "سخت: زیادہ پکڑ، زیادہ الارم"),
    0,
  );
  await t.sleep(3200);
  card(t, "r", T("Relaxed", "نرم"), 740, CARD_Y - 60, 80, "good");
  card(t, "r1", T("quiet alarms", "کم الارم"), 740, CARD_Y - 20, 100, "good");
  card(
    t,
    "r2",
    T("more bad slip through", "زیادہ خراب نکل گئے"),
    740,
    CARD_Y + 20,
    130,
    "bad",
  );
  t.hud(
    "gear",
    T("Relaxed: fewer alarms, more misses", "نرم: کم الارم، زیادہ چوک"),
    0,
  );
  t.setBoard([T("You must choose", "آپ کو چننا ہے")]);
  await t.hop(robo, 1);
  await say;
}

/** 7. The confusion matrix. */
async function c7(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c7.1"));
  await t.sleep(900);
  const mx = matrix(t, [5, 1, 8, 86]);
  await pop(t, mx);
  t.hud("gear", T("Confusion matrix", "کنفیوژن میٹرکس"), 0);
  await t.sleep(3500);
  t.hud("check", T("5 + 1 + 8 + 86 = 100", "۵ + ۱ + ۸ + ۸۶ = ۱۰۰"), 0, "good");
  t.setBoard([T("All four = every mango tested", "چاروں = ہر آزمایا آم")]);
  await t.hop(sana, 1);
  await say;
}

/** 8. Ask which mistakes. */
async function c8(t: Theatre) {
  t.scene("fair");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c8.1"));
  await t.sleep(1000);
  t.setBoard([
    T("Not 'how many mistakes'", "'کتنی غلطیاں' نہیں"),
    T("but 'which mistakes'", "'کون سی غلطیاں'"),
  ]);
  card(
    t,
    "q1",
    T("False alarm?", "جھوٹا الارم؟"),
    590,
    CARD_Y - 30,
    110,
    "bad",
  );
  card(t, "q2", T("A miss?", "چوک؟"), 730, CARD_Y - 30, 110, "bad");
  await t.hop(robo, 1);
  await t.sleep(3500);
  t.hud(
    "question",
    T("Next: memorising vs not reading", "اگلا: رٹنا یا نہ پڑھنا"),
    0,
  );
  await say;
}

const runs = [c1, c2, c3, c4, c5, c6, c7, c8];
export const lesson42 = {
  chapters: story.chapters.map((title, i) => ({
    id: "c" + (i + 1),
    title,
    run: runs[i],
  })),
};
