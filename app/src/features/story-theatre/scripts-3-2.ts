// Lesson 3.2: training data versus test data, told as eight automatic stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";
import story from "../../../../chapters/ch03_how_machines_learn/lesson03_02_training_versus_testing_data/story.json";
import { T, ball, card, mark, arrow, pop, fly, extra } from "./scripts-common";

const SANA = { ...looks.sana, top: "#e45b4e", topShade: "#b8402f" };
const L = (id: string) => "l32." + id;
const TRAIN = T("Training tray", "تربیتی ٹرے");
const TEST = T("Test tray", "آزمائشی ٹرے");

function cast(t: Theatre) {
  return {
    sana: t.cast("sana", SANA, 330, 1.55, 1),
    robo: t.cast("robo", looks.robo, 150, 1.5, 1),
  };
}

/** A tray: a flat box with a title. */
function tray(
  t: Theatre,
  id: string,
  title: Text,
  x: number,
  y: number,
  w = 150,
  hidden = false,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -w / 2,
          y: -26,
          width: w,
          height: 52,
          rx: 10,
          fill: hidden ? "#d9e2ea" : "#f3e9d6",
          stroke: hidden ? "#8b9aa8" : "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      t.write(g, title, {
        y: 44,
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 800,
        fill: "#22404f",
      });
      if (hidden)
        el(
          "text",
          {
            y: 8,
            "text-anchor": "middle",
            "font-size": 26,
            "font-weight": 900,
            fill: "#6f7f8c",
          },
          g,
        ).textContent = "?";
    },
    x,
    y,
  );
}

const kinds = [
  "small",
  "big",
  "small",
  "big",
  "small",
  "big",
  "small",
  "big",
] as const;

/** 1. An exam paper shown early. */
async function c1(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c1.1"));
  await t.sleep(900);
  const paper = t.prop(
    "paper",
    (g) => {
      el(
        "rect",
        {
          x: -34,
          y: -44,
          width: 68,
          height: 88,
          rx: 7,
          fill: "#fff7e0",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      for (let i = 0; i < 5; i++)
        el(
          "rect",
          {
            x: -24,
            y: -30 + i * 14,
            width: 48,
            height: 5,
            rx: 2,
            fill: "#9aa8b4",
          },
          g,
        );
      el(
        "text",
        {
          y: 38,
          "text-anchor": "middle",
          "font-size": 16,
          "font-weight": 900,
          fill: "#3c9a5f",
        },
        g,
      ).textContent = "10/10";
    },
    620,
    CARD_Y - 10,
  );
  await pop(t, paper);
  t.hud("check", T("Everyone gets full marks", "سب کو پورے نمبر"), 0, "good");
  await t.sleep(2200);
  t.hud(
    "question",
    T("Did we learn anything?", "کیا ہم نے کچھ سیکھا؟"),
    0,
    "bad",
  );
  t.setBoard([T("Do not show all the balls", "تمام گیندیں پہلے نہ دکھائیں")]);
  await t.shake(sana);
  await say;
}

/** 2. Two trays: training and test. */
async function c2(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c2.1"));
  await t.sleep(900);
  tray(t, "tr", TRAIN, 580, CARD_Y - 6);
  tray(t, "te", TEST, 740, CARD_Y - 6, 120, true);
  [0, 1, 2, 3, 4].forEach((i) =>
    ball(t, "a" + i, 530 + i * 26, CARD_Y - 6, kinds[i], undefined, 0.7),
  );
  await t.sleep(1800);
  t.hud("search", T("Learns from this tray", "اس ٹرے سے سیکھتا ہے"), 0);
  await t.hop(robo, 1);
  await t.sleep(2200);
  t.hud("gear", T("This tray stays hidden", "یہ ٹرے چھپی رہتی ہے"), 0);
  t.setBoard([
    T("Training data | Test data", "تربیتی ڈیٹا | آزمائشی ڈیٹا"),
    T("No ball in both", "کوئی گیند دونوں میں نہیں"),
  ]);
  await say;
}

/** 3. The split, and the seed that shuffles the same way every time. */
async function c3(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c3.1"));
  const bs = kinds.map((k, i) =>
    ball(t, "b" + i, 520 + i * 38, CARD_Y - 6, k, undefined, 0.8),
  );
  await t.sleep(1500);
  t.hud("gear", T("Split: 6 train, 2 test", "تقسیم: ۶ تربیت، ۲ آزمائش"), 0);
  for (let i = 0; i < 8; i++) {
    const p = bs[i];
    await t.tween(
      120,
      (k) => (p.y = CARD_Y - 6 + (i < 6 ? -26 : 34) * k),
      false,
    );
  }
  await t.sleep(1500);
  t.hud(
    "question",
    T("More to learn from = fewer to test", "سیکھنے کو زیادہ = آزمانے کو کم"),
    0,
  );
  await t.sleep(2200);
  card(t, "seed", T("seed 42", "seed ۴۲"), 790, CARD_Y - 60, 76);
  t.hud(
    "check",
    T("Same seed, same shuffle", "وہی seed، وہی ترتیب"),
    0,
    "good",
  );
  t.setBoard([T("Split = divide the data", "تقسیم = ڈیٹا بانٹنا")]);
  await say;
}

/** 4. Nearest-example classifier. */
async function c4(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { robo } = cast(t);
  const xs = [520, 570, 620, 670];
  const ks = ["small", "small", "big", "big"] as const;
  xs.forEach((x, i) => ball(t, "t" + i, x, CARD_Y - 6, ks[i]));
  const hid = ball(t, "h", 780, CARD_Y - 6, "big");
  const q = card(t, "q", T("hidden", "چھپی"), 780, CARD_Y - 60, 62);
  void q;
  void hid;
  const say = t.say(robo, L("c4.1"));
  await t.sleep(1200);
  t.hud("search", T("Search the training tray", "تربیتی ٹرے میں ڈھونڈیں"), 0);
  xs.forEach((x, i) =>
    arrow(
      t,
      "ln" + i,
      780,
      CARD_Y - 30,
      x,
      CARD_Y - 34,
      i === 3 ? "#3c9a5f" : "#9aa8b4",
    ),
  );
  await t.sleep(3200);
  await t.flash("good", 670, CARD_Y - 50);
  t.hud(
    "check",
    T("Most like it: big ball", "سب سے ملتی: بڑی گیند"),
    0,
    "good",
  );
  t.setBoard([T("Nearest-example classifier", "قریب ترین مثال کا درجہ بند")]);
  await say;
}

/** 5. Predict first, then open the real answer. */
async function c5(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c5.1"));
  const rows = [true, true, false, true, true];
  rows.forEach((_ok, i) => {
    const x = 520 + i * 55;
    const b = ball(
      t,
      "x" + i,
      x,
      CARD_Y - 30,
      i % 2 ? "big" : "small",
      undefined,
      0.85,
    );
    b.show = false;
  });
  await t.sleep(900);
  for (let i = 0; i < rows.length; i++) {
    const x = 520 + i * 55;
    t.props["x" + i].show = true;
    await t.sleep(500);
    t.hud("search", T("Robo answers first", "پہلے روبو جواب دیتا ہے"), i + 1);
    await t.sleep(900);
    mark(t, "m" + i, rows[i], x, CARD_Y + 20);
    await t.sleep(500);
  }
  t.hud("check", T("4 of 5 correct", "۵ میں سے ۴ درست"), 0, "good");
  t.setBoard([
    T("Same answer = correct", "وہی جواب = درست"),
    T("Different = a mistake", "مختلف = غلطی"),
  ]);
  await say;
}

/** 6. Generalisation, and a test that is too easy. */
async function c6(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c6.1"));
  const fresh = ball(t, "n", 520, CARD_Y - 6, "big");
  await t.sleep(1200);
  await fly(t, fresh, 620, CARD_Y - 6, 700, 30);
  await t.flash("good", 620, CARD_Y - 50);
  t.hud(
    "bulb",
    T("Learned the idea, not the balls", "بات سیکھی، گیندیں نہیں"),
    0,
    "good",
  );
  t.setBoard([T("Generalisation", "عمومی بنانا")]);
  await t.sleep(3200);
  [0, 1, 2].forEach((i) =>
    ball(t, "e" + i, 680 + i * 40, CARD_Y - 6, "small", undefined, 0.8),
  );
  t.hud(
    "question",
    T("A test of only easy balls", "صرف آسان گیندوں کی آزمائش"),
    0,
    "bad",
  );
  await t.sleep(2000);
  const odd = ball(t, "odd", 790, CARD_Y - 6, "big", "#e8833a");
  await pop(t, odd);
  await t.flash("bad", 790, CARD_Y - 50);
  await t.shake(robo);
  await say;
}

/** 7. Testing again and again teaches the test. */
async function c7(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c7.1"));
  tray(t, "te", TEST, 740, CARD_Y - 6, 120, true);
  await t.sleep(900);
  let n = 0;
  for (let round = 1; round <= 4; round++) {
    t.hud(
      "gear",
      T(
        `Change settings, test again · ${round * 5}`,
        `سیٹنگ بدلیں، پھر آزمائیں · ${round * 5}`,
      ),
      0,
    );
    n = round;
    await t.hop(sana, 1);
    await t.sleep(900);
  }
  void n;
  t.hud(
    "cross",
    T("20 tests: score not honest", "۲۰ آزمائشیں: اسکور ایماندار نہیں"),
    0,
    "bad",
  );
  t.setBoard([T("It stops being a surprise", "یہ حیران نہیں کرتی")]);
  await t.flash("bad", 740, CARD_Y - 50);
  await say;
}

/** 8. Four steps to remember. */
async function c8(t: Theatre) {
  t.scene("sports");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c8.1"));
  const steps: Text[] = [
    T("1. Split the data", "۱۔ ڈیٹا بانٹیں"),
    T("2. Learn from one", "۲۔ ایک سے سیکھیں"),
    T("3. Predict the rest", "۳۔ باقی کی پیش گوئی"),
    T("4. Compare answers", "۴۔ جوابات ملائیں"),
  ];
  await t.sleep(1000);
  for (let i = 0; i < 4; i++) {
    t.setBoard(steps.slice(0, i + 1));
    t.hud("check", steps[i], i + 1, "good");
    await t.hop(robo, 1);
    await t.sleep(2400);
  }
  t.hud(
    "question",
    T("Next: learning with no answers", "اگلا: بغیر جوابات کے سیکھنا"),
    0,
  );
  await say;
}

const runs = [c1, c2, c3, c4, c5, c6, c7, c8];
export const lesson32 = {
  chapters: story.chapters.map((title, i) => ({
    id: "c" + (i + 1),
    title,
    run: runs[i],
  })),
};
