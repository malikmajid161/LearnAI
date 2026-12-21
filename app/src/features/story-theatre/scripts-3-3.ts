// Lesson 3.3: learning without labels, told as eight automatic stories in a library. Owner: Majid.
import { el } from "./svg";
import type { Theatre } from "./engine";
import { looks, CARD_Y } from "./cast";
import story from "../../../../chapters/ch03_how_machines_learn/lesson03_03_learning_without_labels/story.json";
import { T, card, arrow, pop, extra } from "./scripts-common";

const SANA = { ...looks.sana, top: "#8a5aa8", topShade: "#6d4287" };
const L = (id: string) => "l33." + id;
const COLS = ["#e45b4e", "#3f8fd2", "#3c9a5f", "#f6c445", "#8a5aa8", "#e8833a"];
const GREY = "#9aa8b4";

function cast(t: Theatre) {
  return {
    sana: t.cast("sana", SANA, 330, 1.55, 1),
    robo: t.cast("robo", looks.robo, 150, 1.5, 1),
  };
}

type Pt = { x: number; y: number };
// Twelve books: pages (x) and share of pictures (y), both 0..1. Three natural piles.
const BOOKS: Pt[] = [
  { x: 0.12, y: 0.86 },
  { x: 0.2, y: 0.78 },
  { x: 0.16, y: 0.92 },
  { x: 0.26, y: 0.84 },
  { x: 0.82, y: 0.12 },
  { x: 0.9, y: 0.2 },
  { x: 0.76, y: 0.08 },
  { x: 0.88, y: 0.1 },
  { x: 0.5, y: 0.5 },
  { x: 0.58, y: 0.44 },
  { x: 0.44, y: 0.56 },
  { x: 0.54, y: 0.6 },
];
const MX = 520,
  MY = 262,
  MW = 250,
  MH = 112;
const sx = (p: Pt) => MX + p.x * MW;
const sy = (p: Pt) => MY + (1 - p.y) * MH;

/** The "book map": pages across, pictures up. */
function mapBoard(t: Theatre) {
  t.prop(
    "map",
    (g) => {
      el(
        "rect",
        {
          x: -16,
          y: -12,
          width: MW + 32,
          height: MH + 40,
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
          d: `M0 ${MH} H${MW} M0 ${MH} V0`,
          stroke: "#8b96a0",
          "stroke-width": 2,
          fill: "none",
        },
        g,
      );
      t.write(g, T("Pages", "صفحات"), {
        x: MW / 2,
        y: MH + 22,
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": 800,
        fill: "#22404f",
      });
      t.write(g, T("Pictures", "تصاویر"), {
        x: 4,
        y: -2,
        "font-size": 12,
        "font-weight": 800,
        fill: "#22404f",
      });
    },
    MX,
    MY,
  );
}

function dot(t: Theatre, i: number, fill = GREY) {
  let c: Element | undefined;
  const p = t.prop(
    "bk" + i,
    (g) => {
      el(
        "rect",
        {
          x: -8,
          y: -10,
          width: 16,
          height: 20,
          rx: 3,
          fill: "#fff",
          opacity: 0.0,
        },
        g,
      );
      c = el(
        "rect",
        {
          x: -7,
          y: -9,
          width: 14,
          height: 18,
          rx: 3,
          fill,
          stroke: "#22404f",
          "stroke-width": 2,
        },
        g,
      );
      el("path", { d: "M-7 -3 H7", stroke: "#22404f", "stroke-width": 1.5 }, g);
    },
    sx(BOOKS[i]),
    sy(BOOKS[i]),
    1.3,
  );
  return { p, paint: (f: string) => c?.setAttribute("fill", f) };
}

function centre(t: Theatre, i: number, x: number, y: number) {
  return t.prop(
    "ct" + i,
    (g) => {
      el(
        "circle",
        { r: 13, fill: COLS[i], stroke: "#fff", "stroke-width": 3 },
        g,
      );
      el(
        "path",
        {
          d: "M-6 0 H6 M0 -6 V6",
          stroke: "#fff",
          "stroke-width": 3,
          "stroke-linecap": "round",
        },
        g,
      );
    },
    x,
    y,
    1,
  );
}

const d2 = (a: Pt, b: Pt) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
function assign(cs: Pt[]) {
  return BOOKS.map((b) =>
    cs.reduce((best, c, i) => (d2(b, c) < d2(b, cs[best]) ? i : best), 0),
  );
}
function mean(a: number[], cs: Pt[]) {
  return cs.map((c, k) => {
    const m = BOOKS.filter((_, i) => a[i] === k);
    return m.length
      ? {
          x: m.reduce((s, p) => s + p.x, 0) / m.length,
          y: m.reduce((s, p) => s + p.y, 0) / m.length,
        }
      : c;
  });
}
/** Runs k-means from fixed starting books and returns each round's centres. */
function kmeans(start: number[], rounds: number) {
  let cs = start.map((i) => ({ ...BOOKS[i] }));
  const out: { cs: Pt[]; a: number[] }[] = [];
  for (let r = 0; r < rounds; r++) {
    const a = assign(cs);
    out.push({ cs, a });
    cs = mean(a, cs);
  }
  return out;
}

/** 1. A pile of books with no subject names. */
async function c1(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c1.1"));
  await t.sleep(900);
  for (let i = 0; i < 6; i++) {
    const b = t.prop(
      "pile" + i,
      (g) => {
        el(
          "rect",
          {
            x: -34,
            y: -9,
            width: 68,
            height: 18,
            rx: 4,
            fill: COLS[i],
            stroke: "#22404f",
            "stroke-width": 2,
          },
          g,
        );
        el(
          "rect",
          {
            x: -28,
            y: -5,
            width: 44,
            height: 4,
            rx: 2,
            fill: "#fff",
            opacity: 0.7,
          },
          g,
        );
      },
      610 + (i % 2) * 10,
      CARD_Y + 4,
    );
    b.y = CARD_Y + 4 - i * 19;
    await pop(t, b);
  }
  card(t, "q1", T("Science?", "سائنس؟"), 720, CARD_Y - 30, 70);
  card(t, "q2", T("History?", "تاریخ؟"), 720, CARD_Y + 4, 70);
  t.hud(
    "question",
    T("No subject on any book", "کسی کتاب پر مضمون نہیں"),
    0,
    "bad",
  );
  t.setBoard([T("Books without names", "بغیر نام کی کتابیں")]);
  await t.shake(sana);
  await say;
}

/** 2. The book map. */
async function c2(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c2.1"));
  mapBoard(t);
  await t.sleep(1200);
  t.hud("search", T("Two facts per book", "ہر کتاب کے دو حقائق"), 0);
  for (let i = 0; i < BOOKS.length; i++) {
    const d = dot(t, i);
    await pop(t, d.p);
    await t.sleep(250);
  }
  t.hud(
    "check",
    T("Similar books sit close", "ملتی جلتی کتابیں قریب"),
    0,
    "good",
  );
  t.setBoard([T("Pages and pictures", "صفحات اور تصاویر")]);
  await t.hop(robo, 1);
  await say;
}

/** 3. Groups without names. */
async function c3(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c3.1"));
  mapBoard(t);
  const ds = BOOKS.map((_, i) => dot(t, i));
  await t.sleep(1800);
  const a = assign([0, 4, 8].map((i) => BOOKS[i]));
  t.hud("gear", T("Clustering: make groups", "کلسٹرنگ: گروہ بنانا"), 0);
  ds.forEach((d, i) => d.paint(COLS[a[i]]));
  await t.sleep(2800);
  ["Group 1", "Group 2", "Group 3"].forEach((g, i) =>
    card(
      t,
      "g" + i,
      T(g, ["گروہ ۱", "گروہ ۲", "گروہ ۳"][i]),
      560 + i * 90,
      MY + MH + 62,
      74,
    ),
  );
  await t.sleep(2200);
  t.hud(
    "question",
    T("Group 1 is not Science", "گروہ ۱ کا مطلب سائنس نہیں"),
    0,
    "bad",
  );
  t.setBoard([
    T("No subject names", "مضمون کے نام نہیں"),
    T("Unsupervised learning", "بغیر نگرانی سیکھنا"),
  ]);
  await say;
}

/** 4. Begin with centres. */
async function c4(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c4.1"));
  mapBoard(t);
  const ds = BOOKS.map((_, i) => dot(t, i));
  card(t, "k", T("k = 3", "k = ۳"), 810, MY + 20, 64);
  await t.sleep(1800);
  t.hud("gear", T("Pick 3 starting centres", "۳ ابتدائی مراکز چنیں"), 0);
  const run = kmeans([0, 1, 2], 4);
  const cs = [0, 1, 2].map((i) => centre(t, i, sx(BOOKS[i]), sy(BOOKS[i])));
  for (const c of cs) await pop(t, c);
  await t.sleep(2200);
  t.hud(
    "search",
    T("Each book joins nearest centre", "ہر کتاب قریب ترین مرکز سے"),
    0,
  );
  run[0].a.forEach((k, i) => ds[i].paint(COLS[k]));
  await t.sleep(2200);
  t.hud("gear", T("Move centre to the middle", "مرکز کو بیچ میں لائیں"), 0);
  const next = run[1].cs;
  const from = cs.map((c) => ({ x: c.x, y: c.y }));
  await t.tween(
    1200,
    (k) =>
      cs.forEach((c, i) => {
        c.x = from[i].x + (sx(next[i]) - from[i].x) * k;
        c.y = from[i].y + (sy(next[i]) - from[i].y) * k;
      }),
    false,
  );
  t.setBoard([
    T("k-means", "k-means"),
    T("Centre → nearest → middle", "مرکز ← قریب ← بیچ"),
  ]);
  await say;
}

/** 5. Assign, average, repeat. */
async function c5(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c5.1"));
  mapBoard(t);
  const ds = BOOKS.map((_, i) => dot(t, i));
  const run = kmeans([0, 1, 4], 5);
  const cs = run[0].cs.map((c, i) => centre(t, i, sx(c), sy(c)));
  await t.sleep(1400);
  for (let r = 0; r < run.length; r++) {
    t.hud("gear", T(`Round ${r + 1}`, `دور ${r + 1}`), r + 1);
    run[r].a.forEach((k, i) => ds[i].paint(COLS[k]));
    await t.sleep(1300);
    if (r + 1 < run.length) {
      const to = run[r + 1].cs;
      const from = cs.map((c) => ({ x: c.x, y: c.y }));
      await t.tween(
        900,
        (k) =>
          cs.forEach((c, i) => {
            c.x = from[i].x + (sx(to[i]) - from[i].x) * k;
            c.y = from[i].y + (sy(to[i]) - from[i].y) * k;
          }),
        false,
      );
    }
  }
  t.hud("check", T("Books stopped moving", "کتابیں ٹھہر گئیں"), 0, "good");
  t.setBoard([T("One round = one iteration", "ایک دور = ایک iteration")]);
  await t.flash("good", 640, MY - 10);
  await say;
}

/** 6. Choosing k. */
async function c6(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c6.1"));
  mapBoard(t);
  const ds = BOOKS.map((_, i) => dot(t, i));
  const kk = card(t, "kk", T("k = 2", "k = ۲"), 810, MY + 20, 64);
  void kk;
  await t.sleep(1200);
  const two = kmeans([0, 4], 5).pop()!;
  two.a.forEach((k, i) => ds[i].paint(COLS[k]));
  t.hud(
    "cross",
    T("k = 2: different books squeezed", "k = ۲: مختلف کتابیں دب گئیں"),
    0,
    "bad",
  );
  await t.sleep(3200);
  t.props["kk"].show = false;
  card(t, "kk2", T("k = 10", "k = ۱۰"), 810, MY + 20, 64);
  const ten = kmeans([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 3).pop()!;
  ten.a.forEach((k, i) => ds[i].paint(COLS[k % COLS.length]));
  t.hud(
    "cross",
    T("k = 10: friends split apart", "k = ۱۰: ساتھی الگ ہو گئے"),
    0,
    "bad",
  );
  await t.sleep(3200);
  t.hud(
    "check",
    T("Pick what helps the librarian", "وہ چنیں جو لائبریرین کے کام آئے"),
    0,
    "good",
  );
  t.setBoard([T("You choose k", "k آپ چنتے ہیں")]);
  await say;
}

/** 7. No answer key, so look inside the shelf. */
async function c7(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { sana } = cast(t);
  const say = t.say(sana, L("c7.1"));
  await t.sleep(900);
  card(t, "pc", T("Accuracy 90%?", "درستی ۹۰٪؟"), 590, CARD_Y - 40, 110);
  await t.sleep(1500);
  const x = t.prop(
    "x",
    (g) => {
      el(
        "circle",
        { r: 16, fill: "#e45b4e", stroke: "#fff", "stroke-width": 3 },
        g,
      );
      el(
        "path",
        {
          d: "M-6 -6 L6 6 M6 -6 L-6 6",
          stroke: "#fff",
          "stroke-width": 3,
          "stroke-linecap": "round",
        },
        g,
      );
    },
    650,
    CARD_Y - 40,
  );
  await pop(t, x);
  t.hud(
    "cross",
    T("No answer key to mark with", "نمبر دینے کو جواب نامہ نہیں"),
    0,
    "bad",
  );
  await t.sleep(2200);
  for (let i = 0; i < 4; i++) {
    const b = t.prop(
      "sh" + i,
      (g) => {
        el(
          "rect",
          {
            x: -8,
            y: -28,
            width: 16,
            height: 56,
            rx: 3,
            fill: COLS[0],
            stroke: "#22404f",
            "stroke-width": 2,
          },
          g,
        );
      },
      700 + i * 24,
      CARD_Y - 6,
    );
    await pop(t, b);
  }
  await t.point(sana, 740, CARD_Y - 10, 800);
  t.hud("search", T("Open the shelf and look", "شیلف کھول کر دیکھیں"), 0);
  t.setBoard([T("Do they belong together?", "کیا یہ ساتھ کے ہیں؟")]);
  await say;
}

/** 8. Supervised versus unsupervised. */
async function c8(t: Theatre) {
  t.scene("library");
  extra(t, "rabia");
  const { robo } = cast(t);
  const say = t.say(robo, L("c8.1"));
  await t.sleep(1000);
  card(
    t,
    "sup",
    T("With answers: name", "جواب کے ساتھ: نام"),
    585,
    CARD_Y - 30,
    130,
    "good",
  );
  card(
    t,
    "uns",
    T("No answers: group", "جواب کے بغیر: گروہ"),
    720,
    CARD_Y - 30,
    130,
  );
  arrow(t, "a1", 585, CARD_Y + 6, 585, CARD_Y + 30, "#3c9a5f");
  arrow(t, "a2", 720, CARD_Y + 6, 720, CARD_Y + 30, "#9aa8b4");
  t.setBoard([
    T("Supervised = name things", "نگرانی کے ساتھ = نام دینا"),
    T("Unsupervised = group things", "بغیر نگرانی = گروہ بنانا"),
  ]);
  await t.hop(robo, 1);
  await t.sleep(3500);
  t.hud(
    "question",
    T("Next: how good is a model?", "اگلا: ماڈل کتنا اچھا ہے؟"),
    0,
  );
  await say;
}

const runs = [c1, c2, c3, c4, c5, c6, c7, c8];
export const lesson33 = {
  chapters: story.chapters.map((title, i) => ({
    id: "c" + (i + 1),
    title,
    run: runs[i],
  })),
};
