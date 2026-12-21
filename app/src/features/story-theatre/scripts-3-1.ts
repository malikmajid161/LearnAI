// Lesson 3.1: learning from examples, told as eight automatic stories. Owner: Majid.
import type { Theatre } from "./engine";
import { looks, CARD_Y } from "./cast";
import story from "../../../../chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/story.json";
import {
  T,
  ball,
  card,
  tag,
  mark,
  arrow,
  slider,
  answerKey,
  pop,
  fly,
} from "./scripts-common";

const SANA = { ...looks.sana, top: "#e45b4e", topShade: "#b8402f" };
const L = (id: string) => "l31." + id;
const TRAY_A = T("Tray A", "ٹرے الف");
const TRAY_B = T("Tray B", "ٹرے ب");

function cast(t: Theatre) {
  return {
    sana: t.cast("sana", SANA, 330, 1.55, 1),
    robo: t.cast("robo", looks.robo, 150, 1.5, 1),
  };
}
function trays(t: Theatre) {
  t.bin("binA", 830, TRAY_A);
  t.bin("binB", 910, TRAY_B);
}

/** 1. A box of balls nobody has seen. */
async function c1(t: Theatre) {
  t.scene("sports");
  const { sana } = cast(t);
  trays(t);
  const kinds = ["small", "big", "small", "big", "small", "big"] as const;
  const balls = kinds.map((k, i) =>
    ball(t, "b" + i, 515 + i * 50, CARD_Y - 8, k),
  );
  balls.forEach((b) => (b.show = false));
  const say = t.say(sana, L("c1.1"));
  for (const b of balls) {
    b.show = true;
    await pop(t, b);
    await t.sleep(450);
  }
  t.setBoard([
    T("Two kinds of ball", "گیندوں کی دو قسمیں"),
    T("How do we sort them?", "انہیں کیسے الگ کریں؟"),
  ]);
  t.hud("question", T("Never seen before", "پہلے کبھی نہیں دیکھیں"), 0);
  await t.sleep(1200);
  await say;
}

/** 2. Measure width and weight; colour can fool the model. */
async function c2(t: Theatre) {
  t.scene("sports");
  const { robo } = cast(t);
  const a = ball(t, "a", 540, CARD_Y - 8, "small");
  const b = ball(t, "b", 620, CARD_Y - 8, "big");
  const c = ball(t, "c", 700, CARD_Y - 8, "small", "#4f8fd8");
  tag(t, "ta", TRAY_A, 540, CARD_Y - 54);
  tag(t, "tb", TRAY_B, 620, CARD_Y - 54);
  tag(t, "tc", TRAY_A, 700, CARD_Y - 54);
  const say = t.say(robo, L("c2.1"));
  await t.sleep(1500);
  t.setBoard([T("I look at two things", "میں دو چیزیں دیکھتا ہوں")]);
  t.hud("search", T("Width", "چوڑائی"), 1);
  await t.hop(robo, 1);
  card(t, "w1", T("Width 6", "چوڑائی ۶"), 540, CARD_Y + 40, 78);
  card(t, "w2", T("Width 10", "چوڑائی ۱۰"), 620, CARD_Y + 40, 78);
  await t.sleep(2200);
  t.hud("search", T("Weight", "وزن"), 2);
  card(t, "g1", T("Weight 40", "وزن ۴۰"), 540, CARD_Y + 78, 78);
  card(t, "g2", T("Weight 90", "وزن ۹۰"), 620, CARD_Y + 78, 78);
  await t.sleep(2000);
  t.hud("cross", T("Colour can fool me", "رنگ دھوکا دے سکتا ہے"), 0, "bad");
  await t.flash("bad", 700, CARD_Y - 80);
  void a;
  void b;
  void c;
  await say;
}

/** 3. Width and weight go in, a tray name comes out. */
async function c3(t: Theatre) {
  t.scene("sports");
  const { sana } = cast(t);
  const say = t.say(sana, L("c3.1"));
  await t.sleep(900);
  card(t, "in1", T("Width", "چوڑائی"), 540, CARD_Y - 50, 74);
  card(t, "in2", T("Weight", "وزن"), 540, CARD_Y + 10, 74);
  arrow(t, "ar1", 580, CARD_Y - 50, 628, CARD_Y - 26);
  arrow(t, "ar2", 580, CARD_Y + 10, 628, CARD_Y - 14);
  await t.sleep(1200);
  const m = t.icon("model", "gear", 668, CARD_Y - 18, T("Model", "ماڈل"));
  await pop(t, m);
  arrow(t, "ar3", 706, CARD_Y - 22, 748, CARD_Y - 50);
  arrow(t, "ar4", 706, CARD_Y - 14, 748, CARD_Y + 10);
  card(t, "o1", TRAY_A, 790, CARD_Y - 50, 66);
  card(t, "o2", TRAY_B, 790, CARD_Y + 10, 66);
  t.setBoard([T("Width + weight → model → tray", "چوڑائی + وزن ← ماڈل ← ٹرے")]);
  await t.sleep(2800);
  t.hud("question", T("Day one: which tray?", "پہلا دن: کون سی ٹرے؟"), 0);
  await t.hop(sana, 1);
  await say;
}

/** 4. Guess, check, adjust the weights a little. */
async function c4(t: Theatre) {
  t.scene("sports");
  const { robo } = cast(t);
  const w = slider(
    t,
    "sw",
    T("Width weight", "چوڑائی کا وزن"),
    590,
    CARD_Y - 30,
    0.3,
  );
  const g = slider(
    t,
    "sg",
    T("Weight weight", "وزن کا وزن"),
    710,
    CARD_Y - 30,
    0.7,
  );
  const say = t.say(robo, L("c4.1"));
  await t.sleep(1000);
  t.hud("search", T("Guess", "اندازہ"), 0);
  await t.sleep(1800);
  mark(t, "m1", false, 650, CARD_Y - 74);
  t.hud("cross", T("Wrong. Check the answer", "غلط۔ جواب دیکھیں"), 0, "bad");
  await t.shake(robo);
  await t.sleep(1000);
  t.hud("gear", T("Adjust a little", "تھوڑا بدلیں"), 0);
  await t.tween(1300, (k) => {
    w.set(0.3 + 0.35 * k);
    g.set(0.7 - 0.2 * k);
  });
  t.remove("m1");
  await t.sleep(1000);
  t.hud("search", T("Guess again", "پھر اندازہ"), 0);
  await t.sleep(1500);
  mark(t, "m2", true, 650, CARD_Y - 74);
  t.hud(
    "check",
    T("Weights = how much each matters", "وزن = ہر چیز کتنی اہم"),
    0,
    "good",
  );
  t.setBoard([
    T("These amounts are weights", "یہ مقداریں وزن ہیں"),
    T("Small model = perceptron", "چھوٹا ماڈل = پرسیپٹرون"),
  ]);
  await say;
}

/** 5. A new ball rolls to a tray. */
async function c5(t: Theatre) {
  t.scene("sports");
  const { sana } = cast(t);
  trays(t);
  const m = t.icon("model", "gear", 640, CARD_Y - 30, T("Model", "ماڈل"));
  void m;
  const fresh = ball(t, "new", 520, CARD_Y - 8, "big");
  const say = t.say(sana, L("c5.1"));
  await t.sleep(1000);
  t.hud("question", T("A new ball", "نئی گیند"), 0);
  await fly(t, fresh, 640, CARD_Y - 30, 900, 40);
  fresh.show = false;
  t.hud("gear", T("The model decides", "ماڈل فیصلہ کرتا ہے"), 0);
  await t.sleep(1400);
  fresh.show = true;
  await fly(t, fresh, 910, 440, 1100, 90);
  await t.flash("good", 910, 380);
  t.hud("check", T("Tray B", "ٹرے ب"), 0, "good");
  await t.sleep(1000);
  t.setBoard([T("Wrong tray? More practice", "غلط ٹرے؟ مزید مشق")]);
  await say;
}

/** 6. Learning from examples that have answers. */
async function c6(t: Theatre) {
  t.scene("sports");
  const { robo } = cast(t);
  [0, 1, 2, 3].forEach((i) =>
    ball(t, "p" + i, 540 + i * 50, CARD_Y - 8, i % 2 ? "big" : "small"),
  );
  const key = answerKey(t, "key", [], 720, CARD_Y - 10);
  void key;
  const say = t.say(robo, L("c6.1"));
  await t.sleep(1200);
  t.setBoard([
    T("Examples with answers", "جواب والی مثالیں"),
    T("= supervised learning", "= نگرانی والی سیکھائی"),
  ]);
  t.hud("check", T("Answer key", "جوابات کی کنجی"), 0, "good");
  await t.sleep(3800);
  t.remove("key");
  answerKey(t, "key2", [1], 720, CARD_Y - 10);
  await t.flash("bad", 720, CARD_Y - 70);
  t.hud("cross", T("Wrong key, wrong lesson", "غلط کنجی، غلط سبق"), 0, "bad");
  await t.shake(robo);
  await say;
}

/** 7. A perfect score on practice balls proves little. */
async function c7(t: Theatre) {
  t.scene("sports");
  const { sana } = cast(t);
  [0, 1, 2, 3].forEach((i) => {
    ball(t, "p" + i, 520 + i * 52, CARD_Y - 8, i % 2 ? "big" : "small");
    mark(t, "k" + i, true, 540 + i * 52, CARD_Y - 44);
  });
  const say = t.say(sana, L("c7.1"));
  await t.sleep(1500);
  t.hud(
    "check",
    T("All practice balls right", "مشق کی سب گیندیں درست"),
    0,
    "good",
  );
  await t.sleep(2200);
  t.hud(
    "question",
    T("Learned, or just remembered?", "سیکھا یا بس یاد رکھا؟"),
    0,
    "bad",
  );
  const fresh = ball(t, "new", 760, CARD_Y - 8, "big");
  await pop(t, fresh);
  t.setBoard([
    T("Test with balls never seen", "ایسی گیندوں سے جانچیں جو نہیں دیکھیں"),
  ]);
  await t.shake(sana);
  await say;
}

/** 8. Training and prediction. */
async function c8(t: Theatre) {
  t.scene("sports");
  const { robo } = cast(t);
  const say = t.say(robo, L("c8.1"));
  await t.sleep(1000);
  t.setBoard([T("Training", "تربیت")]);
  t.hud(
    "gear",
    T("Sees answers, fixes mistakes", "جواب دیکھتا ہے، غلطی سدھارتا ہے"),
    0,
  );
  [0, 1, 2].forEach((i) =>
    ball(t, "p" + i, 560 + i * 55, CARD_Y - 8, i % 2 ? "big" : "small"),
  );
  await t.sleep(3800);
  t.setBoard([T("Training", "تربیت"), T("Prediction", "پیش گوئی")]);
  t.hud(
    "bulb",
    T("Sees something new, answers", "نئی چیز دیکھ کر اپنا جواب دیتا ہے"),
    0,
    "good",
  );
  const fresh = ball(t, "new", 740, CARD_Y - 8, "big");
  await pop(t, fresh);
  await t.hop(robo, 1);
  await t.sleep(1500);
  t.hud("check", T("Next: test the model", "اگلا: ماڈل کو آزمائیں"), 0, "good");
  await say;
}

const runs = [c1, c2, c3, c4, c5, c6, c7, c8];
export const lesson31 = {
  chapters: story.chapters.map((title, i) => ({
    id: "c" + (i + 1),
    title,
    run: runs[i],
  })),
};
