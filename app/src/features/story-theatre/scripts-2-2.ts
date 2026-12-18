// Lesson 2.2: examples, rows, features and labels, told as six automatic stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";
import { extra } from "./scripts-common";

const T = (en: string, ur: string): Text => ({ en, ur });
const SANA = { ...looks.sana, top: "#f0b43c", topShade: "#c98f1c" };
const L = (id: string) => "l22." + id;
const BOTTLE = T("bottle", "بوتل");
const CAN = T("can", "کین");

type Kind = "bottle" | "can";

/** A drawing of a bottle or a can. */
function thing(
  t: Theatre,
  id: string,
  kind: Kind,
  x: number,
  y = CARD_Y,
  sc = 1,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -26,
          y: -34,
          width: 52,
          height: 68,
          rx: 8,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      if (kind === "bottle") {
        el(
          "rect",
          { x: -7, y: -28, width: 14, height: 12, rx: 3, fill: "#5bb8d9" },
          g,
        );
        el(
          "rect",
          {
            x: -13,
            y: -17,
            width: 26,
            height: 40,
            rx: 9,
            fill: "#7fd0ea",
            stroke: "#3b9cc0",
            "stroke-width": 2,
          },
          g,
        );
        el(
          "rect",
          { x: -13, y: -2, width: 26, height: 10, fill: "#fff", opacity: 0.8 },
          g,
        );
      } else {
        el(
          "rect",
          {
            x: -15,
            y: -22,
            width: 30,
            height: 44,
            rx: 4,
            fill: "#cfd5db",
            stroke: "#8b96a0",
            "stroke-width": 2,
          },
          g,
        );
        el(
          "rect",
          { x: -15, y: -6, width: 30, height: 12, fill: "#e45b4e" },
          g,
        );
        el(
          "ellipse",
          {
            cx: 0,
            cy: -22,
            rx: 15,
            ry: 4,
            fill: "#e6eaee",
            stroke: "#8b96a0",
            "stroke-width": 1.5,
          },
          g,
        );
      }
    },
    x,
    y,
    sc,
  );
}

/** The new drawing whose answer is hidden. */
function unknown(t: Theatre, id: string, x: number, y = CARD_Y) {
  const p = thing(t, id, "bottle", x, y);
  const q = el("g", {}, p.g);
  el(
    "circle",
    {
      cx: 22,
      cy: -30,
      r: 11,
      fill: "#f0b43c",
      stroke: "#fff",
      "stroke-width": 2,
    },
    q,
  );
  el(
    "text",
    {
      x: 22,
      y: -25,
      "text-anchor": "middle",
      "font-size": 15,
      "font-weight": 900,
      fill: "#fff",
    },
    q,
  ).textContent = "?";
  return p;
}

/** A small name tag sitting above an example. */
function tag(t: Theatre, id: string, text: Text, x: number, bad = false) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -28,
          y: -12,
          width: 56,
          height: 24,
          rx: 7,
          fill: bad ? "#fde4e1" : "#e6f6ea",
          stroke: bad ? "#e45b4e" : "#3c9a5f",
          "stroke-width": 2,
        },
        g,
      );
      t.write(g, text, {
        y: 5,
        "text-anchor": "middle",
        "font-size": 13,
        "font-weight": 800,
        fill: bad ? "#b3362b" : "#1f6a3e",
      });
    },
    x,
    CARD_Y - 58,
  );
}

/** One row of a dataset: a code, two measurements and the drawing. */
function rowCard(
  t: Theatre,
  id: string,
  code: string,
  w: number,
  h: number,
  x: number,
  y = CARD_Y,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -150,
          y: -24,
          width: 300,
          height: 48,
          rx: 9,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "rect",
        { x: -150, y: -24, width: 60, height: 48, rx: 9, fill: "#f3e9d6" },
        g,
      );
      el(
        "text",
        {
          x: -120,
          y: 6,
          "text-anchor": "middle",
          "font-size": 15,
          "font-weight": 800,
          fill: "#5b4a30",
        },
        g,
      ).textContent = code;
      t.write(g, T("width", "چوڑائی"), {
        x: -45,
        y: -6,
        "text-anchor": "middle",
        "font-size": 10,
        fill: "#6b7b86",
      });
      el(
        "text",
        {
          x: -45,
          y: 14,
          "text-anchor": "middle",
          "font-size": 17,
          "font-weight": 800,
          fill: "#22404f",
        },
        g,
      ).textContent = String(w);
      t.write(g, T("height", "اونچائی"), {
        x: 30,
        y: -6,
        "text-anchor": "middle",
        "font-size": 10,
        fill: "#6b7b86",
      });
      el(
        "text",
        {
          x: 30,
          y: 14,
          "text-anchor": "middle",
          "font-size": 17,
          "font-weight": 800,
          fill: "#22404f",
        },
        g,
      ).textContent = String(h);
      el(
        "rect",
        { x: 80, y: -16, width: 10, height: 32, rx: 5, fill: "#7fd0ea" },
        g,
      );
    },
    x,
    y,
  );
}

async function pop(t: Theatre, p: { sc: number }) {
  p.sc = 0.01;
  await t.tween(340, (k) => (p.sc = k), false);
}

const KINDS: Kind[] = ["can", "can", "bottle", "bottle"];
const XS = [520, 580, 640, 700];

/** The four checked examples, each with its tag. */
function examples(t: Theatre, tags = true) {
  const items = KINDS.map((k, i) => thing(t, "ex" + i, k, XS[i]));
  const tagged = tags
    ? KINDS.map((k, i) =>
        tag(t, "tag" + i, k === "bottle" ? BOTTLE : CAN, XS[i]),
      )
    : [];
  return { items, tagged };
}

/** Dashed lines from the new drawing to every known example. */
function links(t: Theatre, from: number, near: number) {
  const p = t.prop(
    "links",
    (g) => {
      XS.forEach((x, i) => {
        el(
          "path",
          {
            d: `M0 -40 Q${(x - from) / 2} ${-92 - i * 8} ${x - from} -40`,
            fill: "none",
            stroke: i === near ? "#3c9a5f" : "#9aa8b4",
            "stroke-width": i === near ? 4 : 2,
            "stroke-dasharray": i === near ? "0" : "6 5",
          },
          g,
        );
      });
    },
    from,
    CARD_Y,
  );
  return p;
}

/** 1. A pile of checked examples becomes a dataset. */
async function chapter1(t: Theatre) {
  t.scene("fair");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  t.bin("binB", 820, BOTTLE);
  t.bin("binC", 900, CAN);
  const b = thing(t, "b", "bottle", 560);
  const c = thing(t, "c", "can", 640);
  b.show = false;
  c.show = false;
  await t.sleep(400);
  const first = t.say(sana, L("c1.1"));
  b.show = true;
  await pop(t, b);
  c.show = true;
  await pop(t, c);
  await t.sleep(900);
  t.hud("question", T("Which bin?", "کون سا ڈبہ؟"), 0);
  await t.grab(sana, b);
  await t.toss(sana, b, 820, 410);
  b.show = false;
  await t.flash("good", 820, 380);
  await t.grab(sana, c);
  await t.toss(sana, c, 900, 410);
  c.show = false;
  await t.flash("good", 900, 380);
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c1.2"));
  const { items } = examples(t, false);
  items.forEach((p) => (p.show = false));
  for (let i = 0; i < 4; i++) {
    items[i].show = true;
    await pop(t, items[i]);
    t.hud("check", T(`Example ${i + 1}`, `مثال ${i + 1}`), i + 1, "good");
    await t.sleep(500);
  }
  t.setBoard([T("Dataset = 4 examples", "ڈیٹا سیٹ = ۴ مثالیں")]);
  await t.flash("good", 610, CARD_Y - 70);
  await second;
}

/** 2. One example sits in one row; width and height are the features. */
async function chapter2(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const row = rowCard(t, "row", "B-01", 4, 12, 640);
  row.show = false;
  const first = t.say(sana, L("c2.1"));
  await t.sleep(500);
  row.show = true;
  await pop(t, row);
  await t.walk(sana, 500);
  await t.point(sana, 560, CARD_Y, 1500);
  t.setBoard([T("One row = one example", "ایک قطار = ایک مثال")]);
  await first;
  const second = t.say(robo, L("c2.2"));
  await t.sleep(1500);
  t.hud("search", T("Width = 4", "چوڑائی = ۴"), 1);
  await t.flash("good", 600, CARD_Y - 40);
  await t.sleep(1700);
  t.hud("search", T("Height = 12", "اونچائی = ۱۲"), 2);
  await t.flash("good", 665, CARD_Y - 40);
  await t.sleep(1700);
  t.setBoard([T("Width, height = features", "چوڑائی، اونچائی = خصوصیات")]);
  t.hud("question", T("Code is only a name", "کوڈ صرف نام ہے"), 0, "bad");
  await t.shake(robo);
  await second;
  t.hud("check", T("Features describe", "خصوصیات بیان کرتی ہیں"), 0, "good");
}

/** 3. The label is the answer we want the model to learn. */
async function chapter3(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const row = rowCard(t, "row", "B-01", 4, 12, 640);
  const first = t.say(sana, L("c3.1"));
  await t.sleep(1800);
  const lab = tag(t, "lab", BOTTLE, 780);
  lab.y = CARD_Y;
  await pop(t, lab);
  t.hud("idcard", T("Label = the answer", "لیبل = جواب"), 0, "good");
  await t.flash("good", 780, CARD_Y - 34);
  t.setBoard([
    T("Features describe it", "خصوصیات بیان کرتی ہیں"),
    T("The label names its group", "لیبل گروہ کا نام ہے"),
  ]);
  await first;
  void row;
  const second = t.say(robo, L("c3.2"));
  await t.sleep(1200);
  t.setBoard([
    T("Task: sort containers", "کام: ڈبے الگ کرنا"),
    T("Label: bottle or can", "لیبل: بوتل یا کین"),
  ]);
  t.hud("gear", T("Task 1", "کام ۱"), 0);
  await t.sleep(3800);
  lab.show = false;
  const rec = tag(t, "rec", T("recyclable", "قابل بازیافت"), 780);
  rec.y = CARD_Y;
  rec.sc = 1.4;
  t.setBoard([
    T("Task: check recycling rules", "کام: ری سائیکلنگ کی جانچ"),
    T("Label: recyclable", "لیبل: قابل بازیافت"),
  ]);
  t.hud("gear", T("Task 2", "کام ۲"), 0);
  await t.hop(robo, 1);
  await t.sleep(2200);
  t.hud("check", T("Decide the task first", "پہلے کام طے کریں"), 0, "good");
  await second;
}

/** 4. A tiny model guesses by borrowing the label of the nearest known example. */
async function chapter4(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const { items } = examples(t);
  void items;
  const fresh = unknown(t, "fresh", 780);
  fresh.show = false;
  const first = t.say(sana, L("c4.1"));
  await t.sleep(800);
  fresh.show = true;
  await pop(t, fresh);
  await t.walk(sana, 560);
  await t.point(sana, 780, CARD_Y, 1400);
  t.hud("question", T("Answer is hidden", "جواب چھپا ہے"), 0);
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c4.2"));
  await t.sleep(1200);
  const ln = links(t, 780, 3);
  void ln;
  t.hud("search", T("Compare with every row", "ہر قطار سے ملائیں"), 0);
  await t.sleep(3000);
  t.hud("check", T("Closest: bottle", "سب سے قریب: بوتل"), 0, "good");
  await t.flash("good", 700, CARD_Y - 80);
  t.setBoard([
    T("Closest is a bottle", "سب سے قریبی بوتل ہے"),
    T("Answer: bottle", "جواب: بوتل"),
  ]);
  await t.hop(robo, 1);
  await second;
}

/** 5. One wrong label can change the answer. */
async function chapter5(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  examples(t);
  unknown(t, "fresh", 780);
  const first = t.say(sana, L("c5.1"));
  await t.sleep(1500);
  await t.walk(sana, 640);
  t.remove("tag3");
  await t.point(sana, 700, CARD_Y - 58, 700);
  tag(t, "tag3", CAN, 700, true);
  await t.flash("bad", 700, CARD_Y - 90);
  t.hud("cross", T("Wrong label", "غلط لیبل"), 0, "bad");
  t.setBoard([T("A bottle named a can", "بوتل کو کین کہہ دیا")]);
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c5.2"));
  await t.sleep(1200);
  links(t, 780, 3);
  await t.sleep(2600);
  t.hud("cross", T("Answer: can ✗", "جواب: کین ✗"), 0, "bad");
  await t.shake(robo);
  t.setBoard([
    T("Same measurements", "پیمائشیں وہی ہیں"),
    T("Wrong teaching answer", "سکھانے کا جواب غلط"),
  ]);
  await t.sleep(2600);
  t.hud(
    "search",
    T("Check labels with real items", "لیبل اصل چیز سے ملائیں"),
    0,
  );
  await second;
}

/** 6. Repair the label, test a new example, and see the whole chain. */
async function chapter6(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  examples(t);
  t.remove("tag3");
  tag(t, "tag3", CAN, 700, true);
  const first = t.say(sana, L("c6.1"));
  await t.sleep(1200);
  await t.walk(sana, 640);
  await t.point(sana, 700, CARD_Y - 58, 600);
  t.remove("tag3");
  tag(t, "tag3", BOTTLE, 700);
  await t.flash("good", 700, CARD_Y - 90);
  t.hud("check", T("Label fixed", "لیبل درست"), 0, "good");
  await t.sleep(900);
  t.hud("gear", T("One row per example", "ہر مثال کی ایک قطار"), 0);
  await t.sleep(1400);
  const test = unknown(t, "test", 780);
  test.show = false;
  test.show = true;
  await pop(t, test);
  t.hud("search", T("Test on a NEW example", "نئی مثال پر جانچیں"), 0, "good");
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c6.2"));
  t.setBoard([
    T("Examples → dataset", "مثالیں ← ڈیٹا سیٹ"),
    T("Features describe", "خصوصیات بیان کرتی ہیں"),
    T("Labels = answers", "لیبل = جواب"),
  ]);
  await t.hop(robo, 1);
  await t.sleep(2800);
  t.setBoard([
    T("Examples → dataset", "مثالیں ← ڈیٹا سیٹ"),
    T("Features describe", "خصوصیات بیان کرتی ہیں"),
    T("Labels = answers", "لیبل = جواب"),
    T("Next: data quality", "اگلا: ڈیٹا کا معیار"),
  ]);
  await second;
  t.hud(
    "check",
    T("Dataset • Features • Labels", "ڈیٹا سیٹ • خصوصیات • لیبل"),
    0,
    "good",
  );
}

export const lesson22 = {
  chapters: [
    {
      id: "c1",
      title: T("Examples make a dataset", "مثالوں سے ڈیٹا سیٹ"),
      run: chapter1,
    },
    {
      id: "c2",
      title: T("Rows and features", "قطاریں اور خصوصیات"),
      run: chapter2,
    },
    { id: "c3", title: T("Labels", "لیبل"), run: chapter3 },
    {
      id: "c4",
      title: T("A guess from the nearest", "قریب ترین سے اندازہ"),
      run: chapter4,
    },
    { id: "c5", title: T("A wrong label", "غلط لیبل"), run: chapter5 },
    {
      id: "c6",
      title: T("Repair and test", "درست کریں اور جانچیں"),
      run: chapter6,
    },
  ],
};
