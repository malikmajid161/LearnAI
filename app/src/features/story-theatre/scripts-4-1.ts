// Lesson 4.1: measuring accuracy, told as eight automatic stories in a fruit market. Owner: Majid.
import { el } from "./svg";
import type { Theatre } from "./engine";
import { looks, CARD_Y } from "./cast";
import story from "../../../../chapters/ch04_training_and_evaluating_models/lesson04_01_measuring_accuracy/story.json";
import { T, card, mark, pop, extra } from "./scripts-common";

const SANA = { ...looks.sana, top: "#e8833a", topShade: "#c26f22" };
const L = (id: string) => "l41." + id;

function cast(t: Theatre) {
  return {
    sana: t.cast("sana", SANA, 330, 1.55, 1),
    robo: t.cast("robo", looks.robo, 150, 1.5, 1),
  };
}

/** A mango. A bad one has a dark spot. */
function fruit(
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

/** The fruit seller's sorting machine, with blinking lights. */
function machine(t: Theatre, x: number, y: number) {
  return t.prop(
    "mach",
    (g) => {
      el(
        "rect",
        {
          x: -42,
          y: -40,
          width: 84,
          height: 70,
          rx: 10,
          fill: "#8da4b5",
          stroke: "#22404f",
          "stroke-width": 3,
        },
        g,
      );
      el(
        "rect",
        { x: -30, y: -30, width: 60, height: 22, rx: 5, fill: "#1f3140" },
        g,
      );
      [
        ["#e45b4e", -18],
        ["#f6c445", 0],
        ["#3c9a5f", 18],
      ].forEach(([c, dx]) =>
        el("circle", { cx: dx as number, cy: -19, r: 5, fill: c as string }, g),
      );
      el(
        "rect",
        { x: -26, y: 0, width: 52, height: 12, rx: 4, fill: "#5b7385" },
        g,
      );
    },
    x,
    y,
  );
}

/** A grid of squares, the first `bad` of which are red. */
function grid(
  t: Theatre,
  id: string,
  cols: number,
  rows: number,
  bad: number,
  x: number,
  y: number,
  size = 11,
  redLast = false,
) {
  return t.prop(
    id,
    (g) => {
      const n = cols * rows;
      for (let i = 0; i < n; i++) {
        const isBad = redLast ? i >= n - bad : i < bad;
        el(
          "rect",
          {
            x: (i % cols) * (size + 2),
            y: Math.floor(i / cols) * (size + 2),
            width: size,
            height: size,
            rx: 2,
            fill: isBad ? "#e45b4e" : "#3c9a5f",
          },
          g,
        );
      }
    },
    x,
    y,
  );
}

/** 1. A machine with lights. Should I believe it? */
async function c1(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c1.1"));
  await t.sleep(900);
  const m = machine(t, 640, CARD_Y - 6);
  await pop(t, m);
  [0, 1, 2].forEach((i) =>
    fruit(t, "f" + i, 540 + i * 34, CARD_Y + 4, i === 1, 0.8),
  );
  await t.sleep(1800);
  t.hud(
    "question",
    T("It beeps and blinks. Believe it?", "یہ بیپ کرتی ہے۔ مان لیں؟"),
    0,
    "bad",
  );
  t.setBoard([T("Lights are not proof", "روشنیاں ثبوت نہیں")]);
  await t.shake(sana);
  await say;
}

/** 2. A person checked first; compare the machine to that. */
async function c2(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c2.1"));
  const ans = [false, false, true, false, true];
  const guess = [false, false, false, false, true];
  await t.sleep(900);
  ans.forEach((b, i) => fruit(t, "f" + i, 520 + i * 52, CARD_Y - 38, b, 0.8));
  await t.sleep(1500);
  t.hud("check", T("Person already checked", "انسان پہلے دیکھ چکا"), 0, "good");
  await t.sleep(1800);
  t.hud(
    "search",
    T("Machine guesses blind", "مشین بغیر دیکھے اندازہ لگاتی ہے"),
    0,
  );
  for (let i = 0; i < 5; i++) {
    const ok = ans[i] === guess[i];
    mark(t, "m" + i, ok, 520 + i * 52, CARD_Y + 14);
    await t.sleep(650);
  }
  t.setBoard([
    T("Same = 1 point", "وہی = ۱ نمبر"),
    T("Different = 0", "مختلف = ۰"),
  ]);
  await say;
}

/** 3. 18 of 20 is 90 percent. */
async function c3(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c3.1"));
  await t.sleep(1000);
  const g = grid(t, "g", 10, 2, 2, 560, CARD_Y - 30, 14, true);
  await pop(t, g);
  t.hud("gear", T("20 fruits checked", "۲۰ پھل جانچے"), 0);
  await t.sleep(2400);
  t.hud("check", T("18 correct", "۱۸ درست"), 0, "good");
  await t.sleep(1800);
  t.setBoard([
    T("18 ÷ 20 = 0.90", "۱۸ ÷ ۲۰ = ۰.۹۰"),
    T("= 90% accuracy", "= ۹۰٪ درستی"),
  ]);
  t.hud("bulb", T("Accuracy = 90%", "درستی = ۹۰٪"), 0, "good");
  await t.hop(sana, 1);
  await say;
}

/** 4. How the machine decides: look at similar fruit. */
async function c4(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c4.1"));
  await t.sleep(900);
  const q = fruit(t, "q", 540, CARD_Y - 4, false, 1.05);
  card(t, "qt", T("new fruit", "نیا پھل"), 540, CARD_Y - 52, 70);
  void q;
  const nb = [true, true, false, true, false];
  nb.forEach((b, i) => fruit(t, "n" + i, 640 + i * 38, CARD_Y - 4, b, 0.7));
  await t.sleep(1800);
  t.hud("search", T("Look at 5 similar fruits", "۵ ملتے جلتے پھل دیکھیں"), 0);
  await t.sleep(2200);
  card(
    t,
    "rule",
    T("Flag if 3 are damaged", "۳ خراب ہوں تو نشان لگاؤ"),
    730,
    CARD_Y - 60,
    150,
    "good",
  );
  t.hud("gear", T("3 of 5 damaged → flag", "۵ میں ۳ خراب ← نشان"), 0);
  await t.sleep(2400);
  t.props["rule"].show = false;
  card(
    t,
    "rule2",
    T("Now flag if 4 are damaged", "اب ۴ خراب ہوں تو"),
    730,
    CARD_Y - 60,
    150,
    "bad",
  );
  t.hud(
    "gear",
    T("Change the rule, answers change", "اصول بدلو، جواب بدلیں"),
    0,
    "bad",
  );
  t.setBoard([T("A setting changes answers", "سیٹنگ سے جواب بدلتے ہیں")]);
  await say;
}

/** 5. Count comparisons, wrong ones stay. */
async function c5(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c5.1"));
  const res = [true, false, true, true, false, true];
  await t.sleep(900);
  res.forEach((_r, i) =>
    fruit(t, "f" + i, 520 + i * 44, CARD_Y - 34, i === 1 || i === 4, 0.75),
  );
  let ok = 0;
  for (let i = 0; i < res.length; i++) {
    mark(t, "m" + i, res[i], 520 + i * 44, CARD_Y + 8);
    if (res[i]) ok++;
    t.hud(
      res[i] ? "check" : "cross",
      T(`Correct so far: ${ok} of ${i + 1}`, `اب تک درست: ${i + 1} میں ${ok}`),
      0,
      res[i] ? "good" : "bad",
    );
    await t.sleep(1100);
  }
  t.setBoard([T("Wrong ones stay in the total", "غلط جوابات بھی گنتی میں")]);
  await t.shake(sana);
  await say;
}

/** 6. 95 percent that caught nothing. */
async function c6(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c6.1"));
  await t.sleep(900);
  const g = grid(t, "g", 20, 5, 5, 500, CARD_Y - 60, 9, true);
  await pop(t, g);
  t.hud("search", T("100 fruits, only 5 bad", "۱۰۰ پھل، صرف ۵ خراب"), 0);
  await t.sleep(2600);
  card(
    t,
    "say",
    T("“fine, fine, fine…”", "“ٹھیک، ٹھیک، ٹھیک…”"),
    640,
    CARD_Y - 78,
    130,
  );
  await t.hop(robo, 1);
  await t.sleep(2200);
  t.hud("check", T("Accuracy 95%", "درستی ۹۵٪"), 0, "good");
  await t.sleep(1800);
  t.hud("cross", T("Bad fruits caught: 0", "پکڑے گئے خراب پھل: ۰"), 0, "bad");
  t.setBoard([T("95% and caught nothing", "۹۵٪ اور کچھ نہیں پکڑا")]);
  await t.flash("bad", 640, CARD_Y - 50);
  await say;
}

/** 7. What was in the test? */
async function c7(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { sana } = cast(t);
  const say = t.say(sana, L("c7.1"));
  await t.sleep(900);
  card(
    t,
    "mango",
    T("Mango crate: 95%", "آموں کا کریٹ: ۹۵٪"),
    585,
    CARD_Y - 36,
    120,
    "good",
  );
  [0, 1, 2].forEach((i) =>
    fruit(t, "f" + i, 540 + i * 38, CARD_Y + 4, false, 0.75),
  );
  await t.sleep(2400);
  card(
    t,
    "apple",
    T("Apple crate: ?", "سیبوں کا کریٹ: ؟"),
    740,
    CARD_Y - 36,
    120,
    "bad",
  );
  const ap = t.prop(
    "ap",
    (g) => {
      el(
        "circle",
        { r: 15, fill: "#e45b4e", stroke: "#22404f", "stroke-width": 2 },
        g,
      );
      el(
        "path",
        {
          d: "M0 -14 q6 -8 10 -6",
          stroke: "#3c9a5f",
          "stroke-width": 3,
          fill: "none",
        },
        g,
      );
    },
    740,
    CARD_Y + 4,
  );
  await pop(t, ap);
  t.hud(
    "question",
    T("Which fruit? How many bad?", "کون سا پھل؟ کتنے خراب؟"),
    0,
    "bad",
  );
  t.setBoard([T("Ask what was tested", "پوچھو کس پر آزمایا")]);
  await t.shake(sana);
  await say;
}

/** 8. The formula, and what it does not tell. */
async function c8(t: Theatre) {
  t.scene("market");
  extra(t, "ali");
  const { robo } = cast(t);
  const say = t.say(robo, L("c8.1"));
  await t.sleep(1000);
  t.setBoard([
    T("accuracy =", "درستی ="),
    T("correct ÷ all answers", "درست ÷ کل جوابات"),
  ]);
  await t.hop(robo, 1);
  await t.sleep(3500);
  t.hud(
    "check",
    T("Tells how often it is right", "کتنی بار درست ہے"),
    0,
    "good",
  );
  await t.sleep(2500);
  t.hud(
    "question",
    T("Which mistakes? Next lesson", "کون سی غلطیاں؟ اگلا سبق"),
    0,
  );
  await say;
}

const runs = [c1, c2, c3, c4, c5, c6, c7, c8];
export const lesson41 = {
  chapters: story.chapters.map((title, i) => ({
    id: "c" + (i + 1),
    title,
    run: runs[i],
  })),
};
