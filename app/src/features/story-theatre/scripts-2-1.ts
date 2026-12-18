// Lesson 2.1: text, images, audio and numbers are all data, told as six automatic stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";
import { extra } from "./scripts-common";
import { numCard } from "./scripts-2-0";

const T = (en: string, ur: string): Text => ({ en, ur });
const SANA = { ...looks.sana, top: "#f0b43c", topShade: "#c98f1c" };
const L = (id: string) => "l21." + id;

/** A poster with a few lines of text. */
function poster(t: Theatre, id: string, x: number, y = CARD_Y) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -34,
          y: -34,
          width: 68,
          height: 68,
          rx: 6,
          fill: "#fff7e0",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "rect",
        { x: -24, y: -25, width: 48, height: 9, rx: 3, fill: "#e45b4e" },
        g,
      );
      for (let i = 0; i < 4; i++)
        el(
          "rect",
          {
            x: -24,
            y: -8 + i * 11,
            width: i === 3 ? 28 : 48,
            height: 5,
            rx: 2,
            fill: "#6b7b86",
          },
          g,
        );
    },
    x,
    y,
    1,
  );
}

/** A photo of the stall: sky, a striped tent and grass. */
function photo(t: Theatre, id: string, x: number, y = CARD_Y) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -36,
          y: -30,
          width: 72,
          height: 60,
          rx: 7,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "rect",
        { x: -31, y: -25, width: 62, height: 50, rx: 4, fill: "#8fd0ee" },
        g,
      );
      el("rect", { x: -31, y: 8, width: 62, height: 17, fill: "#7bb661" }, g);
      el("path", { d: "M-22 8 L0 -16 L22 8 Z", fill: "#e45b4e" }, g);
      el("path", { d: "M-8 8 L0 -16 L8 8 Z", fill: "#f0b43c" }, g);
    },
    x,
    y,
    1,
  );
}

/** A grid of coloured squares standing for a picture. */
function pixels(
  t: Theatre,
  id: string,
  cols: number,
  rows: number,
  size: number,
  x: number,
  y: number,
) {
  return t.prop(
    id,
    (g) => {
      const w = cols * size,
        h = rows * size;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < cols; c++) {
          const fx = c / (cols - 1) - 0.5,
            fy = r / (rows - 1);
          let fill = "#8fd0ee";
          if (fy > 0.68) fill = "#7bb661";
          else if (fy > 0.3 && Math.abs(fx) < 0.45 - (fy - 0.3) * 0)
            fill = Math.abs(fx) < 0.14 ? "#f0b43c" : "#e45b4e";
          el(
            "rect",
            {
              x: -w / 2 + c * size,
              y: -h / 2 + r * size,
              width: size,
              height: size,
              fill,
              stroke: "#ffffff66",
              "stroke-width": 0.5,
            },
            g,
          );
        }
      el(
        "rect",
        {
          x: -w / 2,
          y: -h / 2,
          width: w,
          height: h,
          fill: "none",
          stroke: "#1d3340",
          "stroke-width": 2.5,
        },
        g,
      );
    },
    x,
    y,
    1,
  );
}

/** A sound wave whose bars can move. */
function wave(t: Theatre, id: string, x: number, y = CARD_Y - 10) {
  const bars: Element[] = [];
  const p = t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -62,
          y: -34,
          width: 124,
          height: 68,
          rx: 10,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      for (let i = 0; i < 14; i++)
        bars.push(
          el(
            "rect",
            {
              x: -52 + i * 7.6,
              y: -4,
              width: 5,
              height: 8,
              rx: 2,
              fill: "#4a8fd8",
            },
            g,
          ),
        );
    },
    x,
    y,
    1,
  );
  const play = (ms: number) =>
    t.tween(
      ms,
      (k) =>
        bars.forEach((b, i) => {
          const h = 8 + Math.abs(Math.sin(k * 16 + i * 0.9)) * 38;
          b.setAttribute("height", String(h));
          b.setAttribute("y", String(-h / 2));
        }),
      true,
    );
  return { p, play };
}

/** A ruler, used to show a measurement with a unit. */
function ruler(t: Theatre, id: string, x: number, y = CARD_Y) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -46,
          y: -14,
          width: 92,
          height: 28,
          rx: 5,
          fill: "#f4d58a",
          stroke: "#b38b2f",
          "stroke-width": 2,
        },
        g,
      );
      for (let i = 0; i < 10; i++)
        el(
          "rect",
          {
            x: -40 + i * 9,
            y: -14,
            width: 2,
            height: i % 5 === 0 ? 14 : 8,
            fill: "#6b5420",
          },
          g,
        );
    },
    x,
    y,
    1,
  );
}

async function pop(t: Theatre, p: { sc: number }) {
  p.sc = 0.01;
  await t.tween(360, (k) => (p.sc = k), false);
}

/** 1. Four things, four kinds of information. */
async function chapter1(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const items = [
    poster(t, "poster", 530),
    photo(t, "photo", 610),
    t.icon("mic", "mic", 690, CARD_Y, T("Voice", "آواز")),
    numCard(t, "count", "12", 770),
  ];
  items.forEach((p) => (p.show = false));
  await t.sleep(400);
  const first = t.say(sana, L("c1.1"));
  for (const p of items) {
    p.show = true;
    await pop(t, p);
    await t.sleep(500);
  }
  await first;
  const second = t.say(robo, L("c1.2"));
  const labels = [
    T("Text", "متن"),
    T("Image", "تصویر"),
    T("Sound", "آواز"),
    T("Numbers", "اعداد"),
  ];
  for (let i = 0; i < 4; i++) {
    t.hud("check", labels[i], 0, "good");
    await t.flash("good", items[i].x, CARD_Y - 38);
    await t.sleep(1200);
  }
  await second;
}

/** 2. Text data. */
async function chapter2(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const post = poster(t, "poster", 640);
  const line = T("The fair opens at 9", "میلہ نو بجے کھلے گا");
  const first = t.say(sana, L("c2.1"));
  await t.sleep(600);
  await t.walk(sana, 640 - 80);
  await t.point(sana, 640, CARD_Y, 1400);
  t.setBoard([line]);
  await first;
  const second = t.say(robo, L("c2.2"));
  await t.sleep(2200);
  t.hud(
    "search",
    T(
      `${line.en.replace(/ /g, "").length} letters counted`,
      `${line.ur.replace(/ /g, "").length} حروف گنے`,
    ),
    0,
  );
  await t.sleep(2400);
  t.hud("question", T("Counting ≠ meaning", "گننا ≠ مطلب"), 0, "bad");
  await t.shake(robo);
  await second;
  post.show = true;
  t.hud("check", T("Text data", "متن کا ڈیٹا"), 0, "good");
  await t.flash("good", 640, CARD_Y - 40);
}

/** 3. Image data and pixels. */
async function chapter3(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const ph = photo(t, "photo", 600);
  const first = t.say(sana, L("c3.1"));
  await t.sleep(1500);
  await t.flash("good", 600, CARD_Y - 40);
  await first;
  const second = t.say(robo, L("c3.2"));
  await t.sleep(900);
  ph.show = false;
  const coarse = pixels(t, "px1", 8, 6, 15, 600, CARD_Y - 8);
  coarse.sc = 0.01;
  await t.tween(500, (k) => (coarse.sc = k), false);
  t.hud("gear", T("8 × 6 = 48 pixels", "۸ × ۶ = ۴۸ پکسل"), 0);
  await t.sleep(2600);
  coarse.show = false;
  const fine = pixels(t, "px2", 16, 12, 8, 600, CARD_Y - 8);
  fine.sc = 0.01;
  await t.tween(500, (k) => (fine.sc = k), false);
  t.hud("gear", T("16 × 12 = 192 pixels", "۱۶ × ۱۲ = ۱۹۲ پکسل"), 0, "good");
  await t.sleep(1200);
  await second;
  await t.nod(robo);
}

/** 4. Audio data. */
async function chapter4(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const w = wave(t, "wave", 620);
  const first = t.say(sana, L("c4.1"));
  t.hud("mic", T("Recording…", "ریکارڈنگ…"), 0);
  await w.play(4200);
  await first;
  const second = t.say(robo, L("c4.2"));
  await t.sleep(1200);
  w.p.x = 560;
  const tr = poster(t, "transcript", 700);
  tr.sc = 0.01;
  await t.tween(420, (k) => (tr.sc = k), false);
  t.hud("search", T("Transcript: words only", "تحریر: صرف الفاظ"), 0, "bad");
  await t.flash("bad", 700, CARD_Y - 40);
  await w.play(2600);
  t.hud(
    "check",
    T("Recording: voice and tone", "ریکارڈنگ: آواز اور لہجہ"),
    0,
    "good",
  );
  await second;
}

/** 5. Numbers need a unit. */
async function chapter5(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const first = t.say(sana, L("c5.1"));
  const stalls = [
    numCard(t, "s1", "12", 540),
    numCard(t, "s2", "8", 620),
    numCard(t, "s3", "15", 700),
  ];
  for (const p of stalls) {
    await pop(t, p);
    await t.sleep(500);
  }
  t.hud("calc", T("12 + 8 + 15 = 35", "۱۲ + ۸ + ۱۵ = ۳۵"), 0);
  await first;
  const second = t.say(robo, L("c5.2"));
  await t.sleep(1000);
  stalls.forEach((p) => (p.show = false));
  const twelve = numCard(t, "a", "12", 580);
  const rule = ruler(t, "rule", 690);
  const kids = numCard(t, "b", "12", 580);
  kids.show = false;
  void rule;
  t.setBoard([T("12 visitors = a count", "۱۲ آنے والے = گنتی")]);
  await t.sleep(2200);
  await t.flash("good", 580, CARD_Y - 40);
  t.setBoard([
    T("12 visitors = a count", "۱۲ آنے والے = گنتی"),
    T("12 cm = a length", "۱۲ سینٹی میٹر = لمبائی"),
  ]);
  await t.flash("good", 690, CARD_Y - 30);
  t.hud("question", T("12 … which one?", "۱۲ … کون سا؟"), 0, "bad");
  void twelve;
  await second;
  t.hud("check", T("Write the unit", "اکائی لکھیں"), 0, "good");
}

/** 6. Choose the data that answers the question. */
async function chapter6(t: Theatre) {
  t.scene("fair");
  extra(t, "ali");
  const sana = t.cast("sana", SANA, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const items = [
    poster(t, "poster", 520),
    photo(t, "photo", 590),
    t.icon("mic", "mic", 660, CARD_Y, T("Voice", "آواز")),
    numCard(t, "count", "35", 730),
  ];
  const first = t.say(sana, L("c6.1"));
  await t.sleep(1800);
  t.setBoard([T("Hear the announcement?", "اعلان سنیں؟")]);
  await t.walk(sana, 660 - 70);
  await t.grab(sana, items[2]);
  await t.flash("good", 660, CARD_Y - 40);
  await t.walk(sana, 335);
  sana.flip = 1;
  t.setBoard([T("Compare visitor totals?", "آنے والوں کا موازنہ؟")]);
  await t.toss(sana, items[2], 660, CARD_Y);
  items[2].rot = 0;
  await t.walk(sana, 730 - 70);
  await t.grab(sana, items[3]);
  await t.flash("good", 730, CARD_Y - 40);
  await t.toss(sana, items[3], 730, CARD_Y);
  items[3].rot = 0;
  await t.walk(sana, 335);
  sana.flip = 1;
  await first;
  const second = t.say(robo, L("c6.2"));
  const labels = [
    T("Text", "متن"),
    T("Image", "تصویر"),
    T("Sound", "آواز"),
    T("Numbers", "اعداد"),
  ];
  for (let i = 0; i < 4; i++) {
    t.hud("check", labels[i], 0, "good");
    await t.hop(robo, 1);
    await t.sleep(900);
  }
  await second;
}

export const lesson21 = {
  chapters: [
    {
      id: "c1",
      title: T("Four kinds of data", "ڈیٹا کی چار قسمیں"),
      run: chapter1,
    },
    { id: "c2", title: T("Text", "متن"), run: chapter2 },
    {
      id: "c3",
      title: T("Images and pixels", "تصویر اور پکسل"),
      run: chapter3,
    },
    { id: "c4", title: T("Audio", "آواز"), run: chapter4 },
    {
      id: "c5",
      title: T("Numbers and units", "اعداد اور اکائی"),
      run: chapter5,
    },
    {
      id: "c6",
      title: T("Choose the right data", "درست ڈیٹا چنیں"),
      run: chapter6,
    },
  ],
};
