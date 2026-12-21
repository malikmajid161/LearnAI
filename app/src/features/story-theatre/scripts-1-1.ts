// Lesson 1.1: five short stories. The characters do everything themselves and explain as they go. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";

const T = (en: string, ur: string): Text => ({ en, ur });
const L = (id: string) => "l11." + id;
function phoneProp(t: Theatre) {
  return t.prop(
    "phone",
    (g) => {
      el(
        "rect",
        { x: -9, y: -16, width: 18, height: 32, rx: 4, fill: "#222c33" },
        g,
      );
      el(
        "rect",
        { x: -7, y: -13, width: 14, height: 24, rx: 2.5, fill: "#58f0e3" },
        g,
      );
    },
    0,
    0,
  );
}
const LOCKED = T("Locked", "بند ہے");
const cardX = [522, 588, 654, 720];

/** 1. Rule or guess? */
async function chapter1(t: Theatre) {
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const rule = t.bin("rule", 405, T("Rule", "اصول"));
  void rule;
  t.bin("guess", 475, T("Guess", "اندازہ"));
  const calc = t.icon(
    "calc",
    "calc",
    cardX[0],
    CARD_Y,
    T("Calculator", "کیلکولیٹر"),
  );
  const id = t.icon(
    "id",
    "idcard",
    cardX[1],
    CARD_Y,
    T("School card", "اسکول کارڈ"),
  );
  const face = t.icon(
    "face",
    "face",
    cardX[2],
    CARD_Y,
    T("Face unlock", "چہرے سے کھلنا"),
  );
  const cat = t.icon(
    "cat",
    "cat",
    cardX[3],
    CARD_Y,
    T("Is it a cat?", "کیا یہ بلی ہے؟"),
  );
  await t.sleep(500);
  await t.say(rabia, L("c1.1"));
  // A calculator is a rule.
  await t.grab(sana, calc);
  await t.walk(sana, 335);
  sana.flip = -1;
  await t.think(sana, ["calc", "check"], 700);
  await t.say(sana, L("c1.2"));
  sana.flip = 1;
  await t.toss(sana, calc, 405, 418);
  calc.show = false;
  await t.flash("good", 405, 380);
  // A school card is a rule.
  await t.grab(robo, id);
  await t.walk(robo, 340);
  await t.say(robo, L("c1.3"));
  robo.flip = 1;
  await t.toss(robo, id, 405, 418);
  id.show = false;
  await t.flash("good", 405, 380);
  await t.walk(robo, 150);
  robo.flip = 1;
  // Face unlock is a guess.
  await t.walk(sana, 520);
  await t.grab(sana, face);
  await t.walk(sana, 345);
  sana.flip = -1;
  robo.face = "sad";
  await t.say(robo, L("c1.4"));
  robo.face = "smile";
  await t.think(sana, ["face", "face", "face"], 1100);
  await t.say(sana, L("c1.5"));
  sana.flip = 1;
  await t.toss(sana, face, 475, 418);
  face.show = false;
  await t.flash("good", 475, 380);
  // A cat photo: first tries the rule bin, then thinks again.
  await t.grab(sana, cat);
  await t.walk(sana, 345);
  sana.flip = 1;
  await t.reach(sana, 1, 400, 380);
  sana.face = "surprised";
  await t.think(sana, ["question"], 800);
  await t.say(sana, L("c1.6"));
  sana.face = "smile";
  await t.carryPose(sana, 1, 300);
  await t.walk(sana, 400);
  sana.flip = 1;
  await t.say(sana, L("c1.7"));
  await t.toss(sana, cat, 475, 418);
  cat.show = false;
  await t.flash("good", 475, 380);
  t.setBoard([
    T("Rule: always same", "اصول: ہمیشہ یکساں"),
    T("Guess: from examples", "اندازہ: مثالوں سے"),
  ]);
  await t.say(rabia, L("c1.8"));
}

/** 2. Teaching Robo's phone. */
async function chapter2(t: Theatre) {
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const ali = t.cast("ali", looks.ali, 815, 1.45, -1);
  const sana = t.cast("sana", looks.sana, 300, 1.55, -1);
  const robo = t.cast("robo", looks.robo, -90, 1.5, 1);
  t.bin("bin", 405);
  const front = t.icon("front", "robotFront", 522, CARD_Y, T("Robo", "روبو"));
  const cat = t.icon("cat", "cat", 588, CARD_Y, T("Cat", "بلی"));
  const side = t.icon(
    "side",
    "robotSide",
    650,
    CARD_Y,
    T("Side view", "ایک طرف سے"),
  );
  const smile = t.icon(
    "smile",
    "robotSmile",
    710,
    CARD_Y,
    T("Smiling", "مسکراتا"),
  );
  const phone = phoneProp(t);
  const cap = t.prop(
    "cap",
    (g) => {
      el(
        "path",
        { d: "M-15 0 Q-14 -17 0 -17 Q14 -17 15 0 Z", fill: "#e45b4e" },
        g,
      );
      el(
        "rect",
        { x: -4, y: -1, width: 25, height: 5, rx: 2.5, fill: "#c44537" },
        g,
      );
      el("circle", { cx: 0, cy: -18, r: 3, fill: "#fff" }, g);
    },
    790,
    372,
    1.3,
  );
  t.hud("lock", LOCKED, 0);
  t.attach(phone, robo, 1, -6);
  await t.walk(robo, 130, 150);
  robo.flip = 1;
  await t.carryPose(robo, 1, 400);
  robo.face = "sad";
  await t.say(robo, L("c2.1"));
  await t.walk(sana, 262, 170);
  sana.flip = -1;
  await t.say(sana, L("c2.2"));
  await t.say(rabia, L("c2.3"));
  const showToPhone = async (p: typeof front) => {
    await t.grab(sana, p);
    await t.walk(sana, 262, 200);
    sana.flip = -1;
    const h = robo.hand(1);
    await t.reach(sana, 1, h.x + 44, h.y - 8, 380);
  };
  // 1: a good example.
  await t.say(sana, L("c2.4"));
  await showToPhone(front);
  robo.face = "smile";
  t.hud("camera", T("Learned 1 of 3", "۳ میں سے ۱ سیکھا"), 1, "good");
  await t.shrink(front, robo.hand(1).x + 6, robo.hand(1).y - 6);
  await t.rest(sana, 1, 300);
  t.hud("lock", LOCKED, 1);
  // A bad example is thrown away.
  await t.say(sana, L("c2.5"));
  await showToPhone(cat);
  t.hud("cross", T("Not Robo. Skip it.", "روبو نہیں ہے۔ چھوڑ دو۔"), 1, "bad");
  await t.shake(robo);
  sana.flip = 1;
  await t.toss(sana, cat, 405, 418);
  cat.show = false;
  t.hud("lock", LOCKED, 1);
  await t.say(robo, L("c2.6"));
  // 2 and 3.
  await t.say(sana, L("c2.7"));
  await showToPhone(side);
  t.hud("camera", T("Learned 2 of 3", "۳ میں سے ۲ سیکھا"), 2, "good");
  await t.shrink(side, robo.hand(1).x + 6, robo.hand(1).y - 6);
  await t.rest(sana, 1, 250);
  await showToPhone(smile);
  t.hud("camera", T("Learned 3 of 3", "۳ میں سے ۳ سیکھا"), 3, "good");
  await t.shrink(smile, robo.hand(1).x + 6, robo.hand(1).y - 6);
  await t.rest(sana, 1, 300);
  t.ribbon(1);
  t.hud("brain", T("Learned 3 of 3", "۳ میں سے ۳ سیکھا"), 3, "good");
  await t.say(sana, L("c2.8"));
  t.ribbon(2);
  // A new look: the cap.
  await t.grab(sana, cap);
  await t.walk(sana, 262, 200);
  sana.flip = -1;
  t.attach(phone, robo, 0, -6);
  await Promise.all([t.carryPose(robo, 0, 350), t.rest(robo, 1, 250)]);
  const say9 = t.say(sana, L("c2.9"));
  await t.sleep(1500);
  await t.throwCatch(sana, robo, cap);
  await say9;
  await t.hop(robo, 1);
  const top = robo.y - robo.sc * 152;
  await t.reach(robo, 1, robo.x + 6, top, 420);
  cap.holder = { actor: robo, head: true, ox: 0, oy: -150 };
  cap.sc = 1.15;
  await t.rest(robo, 1, 350);
  t.ribbon(3);
  t.hud("search", T("Looking for a match...", "ملاپ ڈھونڈ رہا ہے..."), 3, "");
  await t.sleep(1700);
  t.hud("unlock", T("Robo, 94% sure", "روبو، ۹۴٪ یقین"), 3, "good");
  await Promise.all([t.say(robo, L("c2.10")), t.hop(robo, 2)]);
  // Ali has no examples in the phone.
  await t.walk(sana, 345);
  sana.flip = -1;
  await t.say(ali, L("c2.11"));
  await t.walk(ali, 236, 200);
  ali.flip = -1;
  const ph = robo.hand(0);
  await t.reach(ali, 1, ph.x, ph.y, 420);
  t.attach(phone, ali, 1, -6);
  await Promise.all([t.rest(robo, 0, 300), t.carryPose(ali, 1, 350)]);
  t.hud("search", T("Looking for a match...", "ملاپ ڈھونڈ رہا ہے..."), 0, "");
  await t.sleep(1400);
  t.hud("cross", T("No match, 12%", "ملاپ نہیں، ۱۲٪"), 0, "bad");
  await t.say(ali, L("c2.12"));
  await t.say(sana, L("c2.13"));
  await t.say(rabia, L("c2.14"));
  t.hud("lock", LOCKED, 3);
}

/** 3. AI on a phone. */
async function chapter3(t: Theatre) {
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const ali = t.cast("ali", looks.ali, 455, 1.45, -1);
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const items = [
    {
      id: "camera",
      icon: "camera" as const,
      x: 520,
      label: T("Camera focus", "کیمرے کا فوکس"),
      ai: true,
      line: "c3.2",
    },
    {
      id: "keys",
      icon: "keyboard" as const,
      x: 580,
      label: T("Next word", "اگلا لفظ"),
      ai: true,
      line: "c3.3",
    },
    {
      id: "torch",
      icon: "torch" as const,
      x: 640,
      label: T("Torch", "ٹارچ"),
      ai: false,
      line: "c3.4",
    },
    {
      id: "mic",
      icon: "mic" as const,
      x: 700,
      label: T("Voice helper", "آواز مددگار"),
      ai: true,
      line: "c3.5",
    },
    {
      id: "calc",
      icon: "calc" as const,
      x: 760,
      label: T("Calculator", "کیلکولیٹر"),
      ai: false,
      line: "c3.6",
    },
  ].map((it) => ({
    ...it,
    prop: t.icon(it.id, it.icon, it.x, CARD_Y, it.label),
  }));
  const slots = [385, 455, 525];
  let placed = 0;
  await t.say(sana, L("c3.1"));
  for (const it of items) {
    await t.grab(sana, it.prop);
    await t.walk(sana, 335);
    sana.flip = 1;
    if (it.ai) {
      await t.think(sana, [it.icon, "sparkle"], 700);
      const s = t.say(sana, L(it.line));
      await t.sleep(900);
      await t.throwCatch(sana, ali, it.prop);
      await s;
      const x = slots[placed++];
      await t.walk(ali, x + 35, 170);
      ali.flip = -1;
      await t.reach(ali, 1, x, 175, 380);
      it.prop.holder = null;
      it.prop.x = x;
      it.prop.y = 178;
      it.prop.sc = 0.8;
      it.prop.rot = 0;
      t.flash("good", x, 120);
      await t.rest(ali, 1, 320);
      await t.walk(ali, 455);
    } else {
      await t.think(sana, [it.icon, "gear"], 700);
      await t.say(sana, L(it.line));
      await t.walk(sana, it.x - 34);
      await t.reach(sana, 1, it.x, CARD_Y, 380);
      it.prop.holder = null;
      it.prop.x = it.x;
      it.prop.y = CARD_Y;
      it.prop.sc = 1;
      it.prop.rot = 0;
      await t.flash("bad", it.x, CARD_Y - 60);
      await t.rest(sana, 1, 300);
      await t.walk(sana, 335);
    }
  }
  ali.flip = -1;
  await t.say(ali, L("c3.7"));
  await t.say(rabia, L("c3.8"));
}

/** 4. Can AI be wrong? */
async function chapter4(t: Theatre) {
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const ali = t.cast("ali", looks.ali, 790, 1.45, -1);
  const sana = t.cast("sana", looks.sana, 300, 1.55, -1);
  const robo = t.cast("robo", looks.robo, 130, 1.5, 1);
  const photo = t.icon("photo", "fox", 650, CARD_Y, T("Photo", "تصویر"));
  const phone = phoneProp(t);
  t.attach(phone, robo, 1, -6);
  await t.carryPose(robo, 1, 300);
  t.hud("lock", LOCKED, 0);
  await t.grab(sana, photo);
  await t.walk(sana, 262, 200);
  sana.flip = -1;
  const h = robo.hand(1);
  await t.reach(sana, 1, h.x + 44, h.y - 8, 380);
  await t.say(sana, L("c4.1"));
  t.hud("search", T("Looking...", "دیکھ رہا ہے..."), 0, "");
  await t.sleep(1200);
  t.hud("cat", T("Cat, 80% sure", "بلی، ۸۰٪ یقین"), 0, "");
  await t.say(robo, L("c4.2"));
  await t.carryPose(sana, 1, 300);
  await t.say(sana, L("c4.3"));
  await t.walk(sana, 735, 210);
  sana.flip = 1;
  ali.flip = -1;
  await t.say(ali, L("c4.4"));
  t.hud("cross", T("Wrong! It is a fox.", "غلط! یہ لومڑی ہے۔"), 0, "bad");
  robo.face = "sad";
  await t.say(robo, L("c4.5"));
  robo.face = "smile";
  t.setBoard([
    T("AI: a fast guess", "اے آئی: تیز اندازہ"),
    T("People: check it", "انسان: جانچتے ہیں"),
  ]);
  await t.say(rabia, L("c4.6"));
}

/** 5. Three steps. */
async function chapter5(t: Theatre) {
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const ali = t.cast("ali", looks.ali, 815, 1.45, -1);
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  const front = t.icon("front", "robotFront", 560, CARD_Y, T("Robo", "روبو"));
  const smile = t.icon(
    "smile",
    "robotSmile",
    640,
    CARD_Y,
    T("New photo", "نئی تصویر"),
  );
  const phone = phoneProp(t);
  t.attach(phone, robo, 1, -6);
  await t.carryPose(robo, 1, 300);
  t.hud(null, null);
  await t.say(rabia, L("c5.1"));
  t.setBoard([T("1  Examples", "۱  مثالیں")]);
  t.ribbon(1);
  await t.grab(sana, front);
  await t.walk(sana, 262, 200);
  sana.flip = -1;
  const h = robo.hand(1);
  await t.reach(sana, 1, h.x + 44, h.y - 8, 380);
  await t.say(sana, L("c5.2"));
  await t.shrink(front, h.x + 6, h.y - 6);
  await t.rest(sana, 1, 300);
  t.setBoard([T("1  Examples", "۱  مثالیں"), T("2  Pattern", "۲  نمونہ")]);
  t.ribbon(2);
  const think = t.think(robo, ["brain", "sparkle"], 1800);
  await t.say(sana, L("c5.3"));
  await think;
  await t.grab(ali, smile);
  await t.walk(ali, 236, 200);
  ali.flip = -1;
  const g = robo.hand(1);
  await t.reach(ali, 1, g.x + 44, g.y - 8, 380);
  t.setBoard([
    T("1  Examples", "۱  مثالیں"),
    T("2  Pattern", "۲  نمونہ"),
    T("3  Guess", "۳  اندازہ"),
  ]);
  t.ribbon(3);
  t.hud("unlock", T("Robo, 94% sure", "روبو، ۹۴٪ یقین"), 3, "good");
  await t.say(sana, L("c5.4"));
  await t.rest(ali, 1, 300);
  await t.say(robo, L("c5.5"));
  await t.say(rabia, L("c5.6"));
}

export const lesson11 = {
  chapters: [
    { id: "c1", title: T("Rule or guess?", "اصول یا اندازہ؟"), run: chapter1 },
    {
      id: "c2",
      title: T("Teaching Robo's phone", "روبو کے فون کو سکھانا"),
      run: chapter2,
    },
    {
      id: "c3",
      title: T("AI on your phone", "آپ کے فون میں اے آئی"),
      run: chapter3,
    },
    {
      id: "c4",
      title: T("Can AI be wrong?", "کیا اے آئی غلط ہو سکتی ہے؟"),
      run: chapter4,
    },
    { id: "c5", title: T("Three steps", "تین مراحل"), run: chapter5 },
  ],
};
