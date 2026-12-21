// Lesson 1.3: how a phone app suggests a video, told as five automatic stories. Owner: Majid.
import { el } from "./svg";
import { drawIcon, type IconName } from "./icons";
import type { Theatre, Text } from "./engine";
import { extra } from "./scripts-common";
import { looks, CARD_Y } from "./cast";

const T = (en: string, ur: string): Text => ({ en, ur });
const L = (id: string) => "l13." + id;

type Kind = "cricket" | "football" | "moon" | "art";

/** A video thumbnail with a picture of its topic and a small play mark. */
function video(t: Theatre, id: string, kind: Kind, x: number, y = CARD_Y) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -34,
          y: -28,
          width: 68,
          height: 56,
          rx: 8,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      const bg = {
        cricket: "#bfe3a4",
        football: "#bfe3a4",
        moon: "#27325a",
        art: "#fbe3b0",
      }[kind];
      el("rect", { x: -29, y: -23, width: 58, height: 38, rx: 5, fill: bg }, g);
      const pic = el("g", { transform: "translate(0,-4)" }, g);
      if (kind === "cricket") {
        el(
          "rect",
          {
            x: -3,
            y: -14,
            width: 7,
            height: 26,
            rx: 3,
            fill: "#d9a45b",
            transform: "rotate(25)",
          },
          pic,
        );
        el("circle", { cx: 14, cy: 8, r: 5, fill: "#c93a35" }, pic);
      } else if (kind === "football") {
        el(
          "circle",
          { r: 13, fill: "#fff", stroke: "#1d3340", "stroke-width": 2 },
          pic,
        );
        el(
          "path",
          { d: "M0 -6 L6 -2 L4 5 L-4 5 L-6 -2 Z", fill: "#1d3340" },
          pic,
        );
      } else if (kind === "moon") {
        el("circle", { r: 12, fill: "#f5e9a8" }, pic);
        el("circle", { cx: 6, cy: -3, r: 10, fill: "#27325a" }, pic);
        el("circle", { cx: -16, cy: -8, r: 1.5, fill: "#fff" }, pic);
        el("circle", { cx: 16, cy: 8, r: 1.5, fill: "#fff" }, pic);
      } else {
        el(
          "path",
          {
            d: "M-14 4 q0 -16 14 -16 q14 0 14 12 q0 8 -9 6 q-6 -1 -6 4 q0 6 -9 5 q-10 -2 -10 -11 z",
            fill: "#fff",
            stroke: "#1d3340",
            "stroke-width": 2,
          },
          pic,
        );
        el("circle", { cx: -6, cy: -3, r: 3, fill: "#e45b4e" }, pic);
        el("circle", { cx: 3, cy: -6, r: 3, fill: "#4a8fd8" }, pic);
        el("circle", { cx: 9, cy: 1, r: 3, fill: "#7bb661" }, pic);
      }
      el("path", { d: "M-5 19 L-5 27 L3 23 Z", fill: "#e45b4e" }, g);
    },
    x,
    y,
    1,
  );
}

/** A photo result for the picture-search story. */
function pic(
  t: Theatre,
  id: string,
  icon: IconName,
  x: number,
  blurry = false,
) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -33,
          y: -28,
          width: 66,
          height: 56,
          rx: 8,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "rect",
        { x: -28, y: -23, width: 56, height: 46, rx: 5, fill: "#dfeef7" },
        g,
      );
      const i = el("g", { transform: "scale(0.9)" }, g);
      if (blurry) i.setAttribute("opacity", "0.55");
      drawIcon(icon, i);
      if (blurry)
        el(
          "rect",
          {
            x: -28,
            y: -23,
            width: 56,
            height: 46,
            rx: 5,
            fill: "#e8eef2",
            opacity: 0.55,
          },
          g,
        );
    },
    x,
    CARD_Y,
    1,
  );
}
const counts = (t: Theatre, sport: number, other: number, otherName: Text) =>
  t.hud(
    "brain",
    T(
      `Sport ${sport} · ${otherName.en} ${other}`,
      `کھیل ${sport} · ${otherName.ur} ${other}`,
    ),
    0,
  );

/** 1. Why did the phone choose football? */
async function chapter1(t: Theatre) {
  t.scene("home");
  extra(t, "ali");
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const phone = t.icon("phone", "phone", 560, CARD_Y, T("Phone", "فون"));
  await t.sleep(500);
  await t.walk(sana, 490);
  await t.grab(sana, phone);
  await t.walk(sana, 335);
  sana.flip = 1;
  t.hud("sparkle", T("Suggested: football", "تجویز: فٹ بال"), 0);
  await t.say(sana, L("c1.1"));
  await t.think(robo, ["bulb", "brain"], 1200);
  await t.say(robo, L("c1.2"));
  // Three example views arrive.
  t.hud(null, null);
  const views: [string, Kind, number][] = [
    ["v1", "cricket", 540],
    ["v2", "cricket", 616],
    ["v3", "moon", 692],
  ];
  for (const [id, kind, x] of views) {
    const v = video(t, id, kind, x, 250);
    v.show = true;
    await t.tween(380, (k) => (v.y = 250 + (CARD_Y - 250) * k), false);
  }
  await t.say(robo, L("c1.3"));
  await t.point(robo, 616, CARD_Y, 900);
}

/** 2. The app counts topics, then ranks a new video first. */
async function chapter2(t: Theatre) {
  t.scene("home");
  extra(t, "ali");
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  t.bin("sport", 405, T("Sport", "کھیل"));
  t.bin("science", 475, T("Science", "سائنس"));
  const views: [string, Kind, number, number][] = [
    ["v1", "cricket", 540, 405],
    ["v2", "cricket", 616, 405],
    ["v3", "moon", 692, 475],
  ];
  const cards = views.map(([id, kind, x, bin]) => ({
    prop: video(t, id, kind, x),
    bin,
  }));
  await t.sleep(400);
  await t.say(sana, L("c2.1"));
  let sport = 0,
    sci = 0;
  for (const c of cards) {
    await t.walk(sana, c.prop.x - 70);
    await t.grab(sana, c.prop);
    await t.walk(sana, 335);
    sana.flip = 1;
    await t.toss(sana, c.prop, c.bin, 418);
    c.prop.show = false;
    if (c.bin === 405) sport++;
    else sci++;
    counts(t, sport, sci, T("Science", "سائنس"));
    await t.flash("good", c.bin, 380);
  }
  t.ribbon(2);
  const fresh = [video(t, "n1", "football", 590), video(t, "n2", "moon", 676)];
  const speech = t.say(robo, L("c2.2"));
  await t.sleep(1200);
  await t.walk(robo, 520);
  await t.point(robo, 590, CARD_Y, 1500);
  fresh[0].y = CARD_Y - 12;
  await t.flash("good", 590, CARD_Y - 30);
  t.ribbon(3);
  t.hud(
    "sparkle",
    T("Suggested first: football", "پہلے تجویز: فٹ بال"),
    0,
    "good",
  );
  await speech;
  await t.say(sana, L("c2.3"));
}

/** 3. New choices, new suggestion. */
async function chapter3(t: Theatre) {
  t.scene("home");
  extra(t, "ali");
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  t.bin("sport", 405, T("Sport", "کھیل"));
  t.bin("art", 475, T("Art", "آرٹ"));
  await t.say(sana, L("c3.1"));
  const views: [string, Kind, number, number][] = [
    ["a1", "art", 540, 475],
    ["a2", "art", 616, 475],
    ["a3", "cricket", 692, 405],
  ];
  const cards = views.map(([id, kind, x, bin]) => ({
    prop: video(t, id, kind, x),
    bin,
  }));
  const speech = t.say(robo, L("c3.2"));
  let art = 0,
    sport = 0;
  for (const c of cards) {
    await t.walk(sana, c.prop.x - 70);
    await t.grab(sana, c.prop);
    await t.walk(sana, 335);
    sana.flip = 1;
    await t.toss(sana, c.prop, c.bin, 418);
    c.prop.show = false;
    if (c.bin === 475) art++;
    else sport++;
    counts(t, sport, art, T("Art", "آرٹ"));
    await t.flash("good", c.bin, 380);
  }
  const nv = [video(t, "n1", "art", 590), video(t, "n2", "football", 676)];
  await t.walk(robo, 520);
  await t.point(robo, 590, CARD_Y, 1500);
  nv[0].y = CARD_Y - 12;
  await t.flash("good", 590, CARD_Y - 30);
  t.hud(
    "sparkle",
    T("Suggested first: drawing", "پہلے تجویز: ڈرائنگ"),
    0,
    "good",
  );
  await speech;
  await t.hop(sana, 1);
}

/** 4. Other AI jobs: picture search and voice typing. */
async function chapter4(t: Theatre) {
  t.scene("home");
  extra(t, "ali");
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  await t.say(sana, L("c4.1"));
  const speech = t.say(robo, L("c4.2"));
  const cat = pic(t, "cat", "cat", 560);
  const dog = pic(t, "dog", "dog", 636);
  const fox = pic(t, "fox", "fox", 712, true);
  t.hud("search", T('Searching: "cat"', "تلاش: «بلی»"), 0);
  await t.sleep(1300);
  await t.think(robo, ["search", "brain"], 1400);
  await t.flash("good", 560, CARD_Y - 30);
  cat.y = CARD_Y - 12;
  await t.sleep(500);
  await t.flash("bad", 712, CARD_Y - 30);
  t.hud(
    "cross",
    T("Blurry picture: a mistake", "دھندلی تصویر: غلطی"),
    0,
    "bad",
  );
  await speech;
  [cat, dog, fox].forEach((p) => (p.show = false));
  const mic = t.icon("mic", "mic", 600, CARD_Y, T("Voice", "آواز"));
  const speech2 = t.say(robo, L("c4.3"));
  t.hud("mic", T('You say: "cat"', "آپ کہتے ہیں: «بلی»"), 0);
  await t.sleep(2600);
  void mic;
  await t.shake(robo);
  t.hud("cross", T('Noise: heard "hat"', "شور: «ہاتھ» سنا"), 0, "bad");
  await speech2;
  mic.show = false;
  t.hud(null, null);
  await t.say(sana, L("c4.4"));
  await t.shake(rabia);
  const speech3 = t.say(robo, L("c4.5"));
  const jobs: [string, IconName, number, Text][] = [
    ["j1", "phone", 540, T("Suggest", "تجویز")],
    ["j2", "camera", 616, T("Photos", "تصویریں")],
    ["j3", "mic", 692, T("Speech", "آواز")],
  ];
  for (const [id, icon, x, label] of jobs) {
    const p = t.icon(id, icon, x, CARD_Y, label);
    p.sc = 0.01;
    await t.tween(380, (k) => (p.sc = k), false);
    await t.sleep(900);
  }
  await speech3;
}

/** 5. A suggestion is a guess, not an order. */
async function chapter5(t: Theatre) {
  t.scene("home");
  extra(t, "ali");
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const sug = video(t, "sug", "football", 590);
  const mine = video(t, "mine", "art", 680);
  t.hud("sparkle", T("Suggested: football", "تجویز: فٹ بال"), 0);
  await t.sleep(500);
  const first = t.say(sana, L("c5.1"));
  await t.sleep(2500);
  await t.shake(sana);
  await first;
  await t.say(robo, L("c5.2"));
  await t.walk(sana, 590 - 70);
  await t.flash("bad", 590, CARD_Y - 30);
  t.hud("cross", T("I can say no", "میں انکار کر سکتی ہوں"), 0, "bad");
  sug.show = false;
  await t.walk(sana, 680 - 70);
  await t.grab(sana, mine);
  await t.walk(sana, 335);
  sana.flip = 1;
  await t.flash("good", 335, 330);
  t.hud("check", T("My choice: painting", "میری پسند: پینٹنگ"), 0, "good");
  t.ribbon(1);
  await t.say(sana, L("c5.3"));
  t.ribbon(3);
  await t.say(rabia, L("c5.4"));
  await t.celebrate(sana);
}

export const lesson13 = {
  chapters: [
    {
      id: "c1",
      title: T("Why football?", "فٹ بال کیوں؟"),
      run: chapter1,
    },
    {
      id: "c2",
      title: T("The app counts", "ایپ گنتی کرتی ہے"),
      run: chapter2,
    },
    {
      id: "c3",
      title: T("New choices, new idea", "نئی پسند، نئی تجویز"),
      run: chapter3,
    },
    {
      id: "c4",
      title: T("Other AI jobs", "اے آئی کے دوسرے کام"),
      run: chapter4,
    },
    {
      id: "c5",
      title: T("A guess, not an order", "اندازہ، حکم نہیں"),
      run: chapter5,
    },
  ],
};
