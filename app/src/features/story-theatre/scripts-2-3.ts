// Lesson 2.3: missing values, duplicates, wrong labels and missing groups, told as six automatic stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";
import { extra } from "./scripts-common";

const T = (en: string, ur: string): Text => ({ en, ur });
const SANA = { ...looks.sana, top: "#5fa86a", topShade: "#3f8450" };
const L = (id: string) => "l23." + id;
const HEALTHY = T("healthy", "صحت مند");
const DAMAGED = T("damaged", "خراب");

type Spot = "sun" | "shade" | null;

/** A garden leaf. A small badge shows whether it grew in the sun or the shade. */
function leaf(
  t: Theatre,
  id: string,
  x: number,
  y = CARD_Y,
  spot: Spot = null,
  fill = "#5fb36a",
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
          rx: 9,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "path",
        {
          d: "M0 -26 C20 -14 20 14 0 26 C-20 14 -20 -14 0 -26 Z",
          fill,
          stroke: "#3d7f48",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "path",
        {
          d: "M0 -22 L0 24 M0 -4 L9 -12 M0 8 L-9 0",
          stroke: "#3d7f48",
          "stroke-width": 1.8,
          fill: "none",
        },
        g,
      );
      if (spot === "sun") {
        el(
          "circle",
          {
            cx: 18,
            cy: -26,
            r: 9,
            fill: "#f6c445",
            stroke: "#fff",
            "stroke-width": 2,
          },
          g,
        );
      } else if (spot === "shade") {
        el(
          "circle",
          {
            cx: 18,
            cy: -26,
            r: 9,
            fill: "#6f7f8c",
            stroke: "#fff",
            "stroke-width": 2,
          },
          g,
        );
        el(
          "path",
          { d: "M13 -25 q2 -6 6 -2 q4 -1 3 3 h-9 Z", fill: "#dfe6ec" },
          g,
        );
      }
    },
    x,
    y,
    sc,
  );
}

/** One data row: three cells. A blank cell is drawn as a dashed box. */
function dataRow(
  t: Theatre,
  id: string,
  cells: string[],
  x: number,
  y: number,
  tone: "" | "good" | "bad" = "",
) {
  const stroke =
    tone === "bad" ? "#e45b4e" : tone === "good" ? "#3c9a5f" : "#cdb89a";
  const fill =
    tone === "bad" ? "#fde4e1" : tone === "good" ? "#e6f6ea" : "#fff";
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -108,
          y: -17,
          width: 216,
          height: 34,
          rx: 8,
          fill,
          stroke,
          "stroke-width": 2,
        },
        g,
      );
      cells.forEach((c, i) => {
        const cx = -72 + i * 72;
        if (c === "") {
          el(
            "rect",
            {
              x: cx - 22,
              y: -10,
              width: 44,
              height: 20,
              rx: 5,
              fill: "none",
              stroke: "#e45b4e",
              "stroke-width": 2,
              "stroke-dasharray": "5 4",
            },
            g,
          );
        } else {
          el(
            "text",
            {
              x: cx,
              y: 6,
              "text-anchor": "middle",
              "font-size": 17,
              "font-weight": 800,
              fill: "#22404f",
            },
            g,
          ).textContent = c;
        }
      });
    },
    x,
    y,
  );
}

/** A tick or a cross for one test result. */
function mark(t: Theatre, id: string, ok: boolean, x: number, y: number) {
  return t.prop(
    id,
    (g) => {
      el(
        "circle",
        {
          r: 11,
          fill: ok ? "#3c9a5f" : "#e45b4e",
          stroke: "#fff",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "path",
        {
          d: ok ? "M-5 0 L-1 4 L6 -4" : "M-4 -4 L4 4 M4 -4 L-4 4",
          stroke: "#fff",
          "stroke-width": 3,
          fill: "none",
          "stroke-linecap": "round",
        },
        g,
      );
    },
    x,
    y,
  );
}

/** A label tag over a leaf. */
function tag(
  t: Theatre,
  id: string,
  text: Text,
  x: number,
  y: number,
  bad = false,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -32,
          y: -12,
          width: 64,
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
        "font-size": 12.5,
        "font-weight": 800,
        fill: bad ? "#b3362b" : "#1f6a3e",
      });
    },
    x,
    y,
  );
}

async function pop(t: Theatre, p: { sc: number }) {
  p.sc = 0.01;
  await t.tween(340, (k) => (p.sc = k), false);
}

const SUN_X = [520, 580, 640, 700];

/** 1. A model trained only on sunny leaves meets a shaded leaf. */
async function chapter1(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const leaves = SUN_X.map((x, i) => leaf(t, "s" + i, x, CARD_Y, "sun"));
  leaves.forEach((p) => (p.show = false));
  const first = t.say(sana, L("c1.1"));
  for (const p of leaves) {
    p.show = true;
    await pop(t, p);
    await t.sleep(350);
  }
  t.hud("check", T("Sunny leaves: good", "دھوپ کے پتے: ٹھیک"), 0, "good");
  await t.sleep(1000);
  const shade = leaf(t, "sh", 780, CARD_Y, "shade");
  await pop(t, shade);
  t.hud("question", T("A leaf from the shade?", "سائے کا پتا؟"), 0);
  await first;
  const second = t.say(robo, L("c1.2"));
  await t.sleep(1200);
  t.setBoard([
    T("Teaching examples", "سکھانے کی مثالیں"),
    T("came from the sun only", "صرف دھوپ سے آئیں"),
  ]);
  await t.flash("bad", 780, CARD_Y - 60);
  t.hud(
    "search",
    T("Inspect, then test both", "پہلے جانچیں، پھر دونوں آزمائیں"),
    0,
  );
  await t.hop(robo, 1);
  await second;
}

/** 2. A blank is not zero. */
async function chapter2(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  dataRow(t, "r1", ["L1", "12", "sun"], 650, CARD_Y - 56);
  let blank = dataRow(t, "r2", ["L2", "", "sun"], 650, CARD_Y - 14);
  dataRow(t, "r3", ["L3", "14", "sun"], 650, CARD_Y + 28);
  const first = t.say(sana, L("c2.1"));
  await t.sleep(1000);
  await t.walk(sana, 520);
  await t.point(sana, 570, CARD_Y - 14, 1200);
  t.hud("question", T("A blank measurement", "خالی پیمائش"), 0);
  t.remove("r2");
  blank = dataRow(t, "r2", ["L2", "0", "sun"], 650, CARD_Y - 14, "bad");
  await t.flash("bad", 700, CARD_Y - 44);
  t.hud(
    "cross",
    T("0 means measured zero", "۰ کا مطلب ناپا ہوا صفر"),
    0,
    "bad",
  );
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c2.2"));
  t.setBoard([T("Absent ≠ zero", "غیر حاضر ≠ صفر")]);
  await t.sleep(3800);
  t.remove("r2");
  blank = dataRow(t, "r2", ["L2", "", "sun"], 650, CARD_Y - 14);
  await t.sleep(900);
  t.hud("search", T("Option 1: measure again", "پہلا راستہ: دوبارہ ناپیں"), 0);
  await t.sleep(1500);
  t.remove("r2");
  dataRow(t, "r2", ["L2", "13", "sun"], 650, CARD_Y - 14, "good");
  await t.flash("good", 700, CARD_Y - 44);
  await t.sleep(900);
  t.hud(
    "check",
    T("Option 2: leave the row out", "دوسرا راستہ: قطار نکال دیں"),
    0,
  );
  void blank;
  await second;
}

/** 3. A copied row is not a new example. */
async function chapter3(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  dataRow(t, "r1", ["L1", "12", "sun"], 650, CARD_Y - 56);
  dataRow(t, "r2", ["L2", "14", "sun"], 650, CARD_Y - 14);
  const first = t.say(sana, L("c3.1"));
  await t.sleep(1200);
  const copy = dataRow(t, "r3", ["L2", "14", "sun"], 650, CARD_Y + 28);
  await pop(t, copy);
  t.hud("question", T("The same row twice", "ایک ہی قطار دو بار"), 0);
  await t.walk(sana, 520);
  await t.point(sana, 570, CARD_Y + 28, 1200);
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c3.2"));
  await t.sleep(1500);
  t.hud("search", T("1 duplicate found", "۱ نقل ملی"), 0, "bad");
  await t.flash("bad", 760, CARD_Y + 28);
  await t.sleep(1800);
  await t.shrink(copy, 700, CARD_Y + 28, 600);
  t.hud("check", T("Keep one copy", "ایک نقل رکھیں"), 0, "good");
  await t.sleep(1200);
  const fresh = dataRow(
    t,
    "r4",
    ["L5", "15", "shade"],
    650,
    CARD_Y + 28,
    "good",
  );
  await pop(t, fresh);
  t.setBoard([
    T("New leaf = new information", "نیا پتا = نئی معلومات"),
    T("Copy = nothing new", "نقل = کچھ نیا نہیں"),
  ]);
  await t.flash("good", 760, CARD_Y + 28);
  await second;
}

/** 4. A wrong label, and what good data needs. */
async function chapter4(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  leaf(t, "a", 560);
  leaf(t, "b", 640);
  leaf(t, "c", 720, CARD_Y, null, "#c9a55a");
  tag(t, "ta", HEALTHY, 560, CARD_Y - 58);
  tag(t, "tb", HEALTHY, 640, CARD_Y - 58);
  tag(t, "tc", DAMAGED, 720, CARD_Y - 58);
  const first = t.say(sana, L("c4.1"));
  await t.sleep(1800);
  t.remove("tb");
  await t.walk(sana, 590);
  tag(t, "tb", DAMAGED, 640, CARD_Y - 58, true);
  await t.point(sana, 640, CARD_Y - 58, 700);
  await t.flash("bad", 640, CARD_Y - 92);
  t.hud(
    "cross",
    T("Healthy leaf, damaged label", "صحت مند پتا، خراب لیبل"),
    0,
    "bad",
  );
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c4.2"));
  await t.sleep(1000);
  t.setBoard([T("Useful measurements", "کارآمد پیمائشیں")]);
  await t.sleep(2400);
  t.setBoard([
    T("Useful measurements", "کارآمد پیمائشیں"),
    T("Checked labels", "جانچے ہوئے لیبل"),
  ]);
  await t.sleep(2200);
  t.setBoard([
    T("Useful measurements", "کارآمد پیمائشیں"),
    T("Checked labels", "جانچے ہوئے لیبل"),
    T("Examples that fit the task", "کام سے ملتی مثالیں"),
  ]);
  await t.sleep(2200);
  t.hud(
    "question",
    T("Clean data can miss a group", "صاف ڈیٹا بھی گروہ چھوڑ سکتا ہے"),
    0,
    "bad",
  );
  await t.shake(robo);
  await second;
}

/** Sun row above, shade row below, as a small test. */
function testRows(t: Theatre, shadeOk: boolean[]) {
  const sunY = CARD_Y - 64,
    shadeY = CARD_Y + 6;
  SUN_X.forEach((x, i) => {
    leaf(t, "ts" + i, x, sunY, "sun", "#5fb36a", 0.78);
    mark(t, "ms" + i, true, x + 18, sunY + 24);
  });
  SUN_X.forEach((x, i) => {
    leaf(t, "th" + i, x, shadeY, "shade", "#5fb36a", 0.78);
    mark(t, "mh" + i, shadeOk[i], x + 18, shadeY + 24);
  });
}

/** 5. One overall score hides the shaded group. */
async function chapter5(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const first = t.say(robo, L("c5.1"));
  testRows(t, [true, false, false, false]);
  await t.sleep(2500);
  t.hud("gear", T("Overall: 5 of 8 right", "کل: ۸ میں سے ۵ درست"), 0);
  await t.sleep(2800);
  t.hud("check", T("Sun: 4 of 4", "دھوپ: ۴ میں سے ۴"), 0, "good");
  await t.sleep(2200);
  t.hud("cross", T("Shade: 1 of 4", "سایہ: ۴ میں سے ۱"), 0, "bad");
  await t.hop(robo, 1);
  await first;
  const second = t.say(sana, L("c5.2"));
  t.setBoard([T("One score hides a group", "ایک اسکور گروہ چھپا دیتا ہے")]);
  await t.sleep(2500);
  t.setBoard([
    T("Shade was missing", "سایہ شامل نہیں تھا"),
    T("Uneven examples", "ناہموار مثالیں"),
  ]);
  await t.hop(sana, 1);
  await second;
}

/** 6. Fix the data, test again, then remember the checks. */
async function chapter6(t: Theatre) {
  t.scene("garden");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const first = t.say(robo, L("c6.1"));
  testRows(t, [true, false, false, false]);
  t.hud("cross", T("Shade: 1 of 4", "سایہ: ۴ میں سے ۱"), 0, "bad");
  await t.sleep(1800);
  t.setBoard([T("Add checked shade leaves", "جانچے ہوئے سائے کے پتے ملائیں")]);
  const added = [0, 1, 2].map((i) =>
    leaf(
      t,
      "add" + i,
      800 + i * 0,
      CARD_Y - 140 + i * 0,
      "shade",
      "#5fb36a",
      0.01,
    ),
  );
  for (let i = 0; i < 3; i++) {
    added[i].x = 520 + i * 60;
    added[i].y = CARD_Y - 128;
    await pop(t, added[i]);
    added[i].sc = 0.7;
    await t.sleep(300);
  }
  t.hud("gear", T("Same test, again", "وہی آزمائش دوبارہ"), 0);
  await t.sleep(1800);
  added.forEach((p) => (p.show = false));
  for (const id of ["mh1", "mh2"]) {
    t.remove(id);
  }
  mark(t, "mh1", true, SUN_X[1] + 18, CARD_Y + 30);
  mark(t, "mh2", true, SUN_X[2] + 18, CARD_Y + 30);
  await t.flash("good", 610, CARD_Y + 6);
  t.hud(
    "check",
    T("Shade: 3 of 4 · better", "سایہ: ۴ میں سے ۳ · بہتر"),
    0,
    "good",
  );
  await first;
  const second = t.say(sana, L("c6.2"));
  t.setBoard([
    T("Missing values", "خالی قدریں"),
    T("Duplicates", "نقلیں"),
    T("Wrong labels", "غلط لیبل"),
    T("Missing groups", "غائب گروہ"),
  ]);
  await t.hop(sana, 1);
  await second;
  t.hud(
    "check",
    T("Whose examples are missing?", "کن کی مثالیں غائب ہیں؟"),
    0,
    "good",
  );
}

export const lesson23 = {
  chapters: [
    { id: "c1", title: T("Sun and shade", "دھوپ اور سایہ"), run: chapter1 },
    { id: "c2", title: T("Missing values", "خالی قدریں"), run: chapter2 },
    { id: "c3", title: T("Duplicates", "نقلیں"), run: chapter3 },
    { id: "c4", title: T("Wrong labels", "غلط لیبل"), run: chapter4 },
    {
      id: "c5",
      title: T("Test each group", "ہر گروہ کو آزمائیں"),
      run: chapter5,
    },
    { id: "c6", title: T("Fix the data", "ڈیٹا درست کریں"), run: chapter6 },
  ],
};
