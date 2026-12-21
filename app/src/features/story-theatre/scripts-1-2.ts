// Lesson 1.2: a timer light against an AI light, told as five automatic stories. Owner: Majid.
import { el } from "./svg";
import type { Theatre, Text } from "./engine";
import { looks, CARD_Y } from "./cast";
import { Crossroad } from "./traffic";

const T = (en: string, ur: string): Text => ({ en, ur });
const L = (id: string) => "l12." + id;

/** A small picture of a road with n cars, used as a training example. */
function photo(t: Theatre, id: string, n: number, x: number, y = CARD_Y) {
  return t.prop(
    id,
    (g) => {
      el(
        "rect",
        {
          x: -32,
          y: -27,
          width: 64,
          height: 54,
          rx: 8,
          fill: "#fff",
          stroke: "#cdb89a",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "rect",
        { x: -27, y: -22, width: 54, height: 30, rx: 4, fill: "#a7d08b" },
        g,
      );
      el("rect", { x: -27, y: -14, width: 54, height: 14, fill: "#5e6872" }, g);
      const colors = [
        "#e45b4e",
        "#f0b43c",
        "#4a8fd8",
        "#7bb661",
        "#9a6fc9",
        "#f2f2f2",
        "#2f3f4f",
      ];
      for (let i = 0; i < n; i++)
        el(
          "rect",
          {
            x: -26 + (i % 7) * 7.5,
            y: -12 + (i > 6 ? 0 : 0),
            width: 6.5,
            height: 10,
            rx: 2,
            fill: colors[i % 7],
          },
          g,
        );
      el(
        "text",
        {
          y: 21,
          "text-anchor": "middle",
          "font-size": 10,
          "font-weight": 800,
          fill: "#22404f",
        },
        g,
      ).textContent = n === 0 ? "0" : String(n);
    },
    x,
    y,
    1,
  );
}

const waitingHud = (
  t: Theatre,
  sim: Crossroad,
  who: "timer" | "ai" | "wrong" | "blind",
) => {
  const a = sim.waiting("A"),
    b = sim.waiting("B");
  const title: Record<string, Text> = {
    timer: T("Timer light", "ٹائمر بتی"),
    ai: T("AI light", "اے آئی بتی"),
    wrong: T("AI (wrong labels)", "اے آئی (غلط لیبل)"),
    blind: T("AI (camera B blocked)", "اے آئی (کیمرہ بی بند)"),
  };
  t.hud(
    "clock",
    T(
      `${title[who].en}: waiting A ${a}, B ${b}`,
      `${title[who].ur}: انتظار اے ${a}، بی ${b}`,
    ),
    0,
    "",
  );
};

/** 1. Timer light or AI light? */
async function chapter1(t: Theatre) {
  t.scene("road");
  const sana = t.cast("sana", looks.sana, 110, 1.5, 1);
  const robo = t.cast("robo", looks.robo, 250, 1.45, 1);
  const rabia = t.cast("rabia", looks.rabia, 420, 1.55, -1);
  const sim = new Crossroad(t);
  sim.queue("A", 1);
  sim.queue("B", 5);
  waitingHud(t, sim, "timer");
  await t.sleep(600);
  await t.say(robo, L("c1.1"));
  await t.say(sana, L("c1.2"));
  const timerRun = sim.run(12000, "timer", {
    greenMs: 7000,
    first: "A",
    onTick: () => waitingHud(t, sim, "timer"),
  });
  await t.sleep(2300);
  await t.say(robo, L("c1.3"));
  await t.say(sana, L("c1.4"));
  await timerRun;
  sim.reset();
  sim.queue("A", 1);
  sim.queue("B", 5);
  waitingHud(t, sim, "ai");
  const cam = t.icon("cam", "camera", 560, 120, T("Camera", "کیمرہ"));
  void cam;
  await t.think(sana, ["camera", "search"], 900);
  await t.say(sana, L("c1.5"));
  const aiRun = sim.run(9000, "ai", { onTick: () => waitingHud(t, sim, "ai") });
  await t.say(robo, L("c1.6"));
  await aiRun;
  await t.say(rabia, L("c1.7"));
}

/** 2. How the camera learns. */
async function chapter2(t: Theatre) {
  const rabia = t.cast("rabia", looks.rabia, 895, 1.6, -1);
  const ali = t.cast("ali", looks.ali, 815, 1.45, -1);
  const sana = t.cast("sana", looks.sana, 330, 1.55, 1);
  const robo = t.cast("robo", looks.robo, 150, 1.5, 1);
  t.bin("quiet", 405, T("Quiet", "خاموش"));
  t.bin("busy", 475, T("Busy", "مصروف"));
  const xs = [522, 588, 654, 720];
  const cards = [
    { id: "p1", n: 1, bin: 405, line: "c2.2" },
    { id: "p2", n: 0, bin: 405, line: "c2.3" },
    { id: "p3", n: 7, bin: 475, line: "c2.4" },
    { id: "p4", n: 6, bin: 475, line: "c2.5" },
  ].map((c, i) => ({ ...c, prop: photo(t, c.id, c.n, xs[i]) }));
  await t.sleep(500);
  await t.say(sana, L("c2.1"));
  for (const c of cards) {
    await t.walk(sana, c.prop.x - 70);
    await t.grab(sana, c.prop);
    await t.walk(sana, 335);
    sana.flip = 1;
    const speech = t.say(sana, L(c.line));
    await t.sleep(1400);
    await t.toss(sana, c.prop, c.bin, 418);
    c.prop.show = false;
    await t.flash("good", c.bin, 380);
    await speech;
  }
  t.setBoard([T("Picture + label = example", "تصویر + لیبل = مثال")]);
  await t.say(rabia, L("c2.6"));
  // A new picture is shown to Robo, who plays the camera AI.
  const fresh = photo(t, "fresh", 4, 760);
  await t.walk(ali, 760 + 60);
  await t.say(ali, L("c2.7"));
  await t.grab(ali, fresh);
  await t.walk(ali, 236, 200);
  ali.flip = -1;
  const h = robo.hand(1);
  await t.reach(ali, 1, h.x + 44, h.y - 8, 400);
  t.ribbon(2);
  await t.think(robo, ["search", "brain"], 1500);
  t.hud("check", T("Busy, 91% sure", "مصروف، ۹۱٪ یقین"), 0, "good");
  t.ribbon(3);
  await t.say(robo, L("c2.8"));
  await t.rest(ali, 1, 300);
  await t.say(rabia, L("c2.9"));
}

/** 3. The AI decides, a rule keeps everyone safe. */
async function chapter3(t: Theatre) {
  t.scene("road");
  const sana = t.cast("sana", looks.sana, 110, 1.5, 1);
  const robo = t.cast("robo", looks.robo, 250, 1.45, 1);
  const ali = t.cast("ali", looks.ali, 340, 1.4, 1);
  const rabia = t.cast("rabia", looks.rabia, 430, 1.55, -1);
  const sim = new Crossroad(t);
  sim.queue("A", 2);
  sim.queue("B", 4);
  waitingHud(t, sim, "ai");
  const run = sim.run(7000, "ai", { onTick: () => waitingHud(t, sim, "ai") });
  await t.say(sana, L("c3.1"));
  await run;
  sim.reset();
  sim.queue("A", 3);
  sim.queue("B", 3);
  waitingHud(t, sim, "ai");
  ali.face = "smile";
  await t.say(ali, L("c3.2"));
  sim.both();
  t.hud("unlock", T("Both roads green?", "دونوں سڑکوں پر ہرا؟"), 0, "bad");
  await t.hop(ali, 1);
  robo.face = "surprised";
  await t.shake(robo);
  await t.say(robo, L("c3.3"));
  robo.face = "smile";
  sim.setGreen("B");
  await t.flash("bad", 685, 240);
  t.hud(
    "lock",
    T("Safety rule: one road at a time", "حفاظتی اصول: ایک وقت میں ایک سڑک"),
    0,
    "good",
  );
  const run2 = sim.run(6000, "ai", { onTick: () => waitingHud(t, sim, "ai") });
  await t.say(sana, L("c3.4"));
  await run2;
  await t.say(rabia, L("c3.5"));
}

/** 4. When the AI gets it wrong. */
async function chapter4(t: Theatre) {
  t.scene("road");
  const sana = t.cast("sana", looks.sana, 70, 1.5, 1);
  const robo = t.cast("robo", looks.robo, 170, 1.45, 1);
  const ali = t.cast("ali", looks.ali, 262, 1.4, 1);
  const rabia = t.cast("rabia", looks.rabia, 448, 1.55, -1);
  t.bin("quiet", 340, T("Quiet", "خاموش"));
  t.bin("busy", 392, T("Busy", "مصروف"));
  const card = photo(t, "mix", 7, 0, 0);
  t.attach(card, ali, 1, -6);
  await t.carryPose(ali, 1, 350);
  ali.face = "surprised";
  const first = t.say(ali, L("c4.1"));
  await t.sleep(1500);
  await t.toss(ali, card, 340, 418);
  card.show = false;
  await t.flash("bad", 340, 380);
  await first;
  ali.face = "smile";
  const sim = new Crossroad(t);
  sim.queue("A", 1);
  sim.queue("B", 5);
  waitingHud(t, sim, "wrong");
  const wrong = sim.run(9000, "wrong", {
    onTick: () => waitingHud(t, sim, "wrong"),
  });
  await t.say(robo, L("c4.2"));
  await t.say(sana, L("c4.3"));
  await wrong;
  // Second problem: the camera is blocked.
  sim.reset();
  sim.queue("A", 1);
  sim.queue("B", 4);
  const cam = t.icon("camB", "camera", 800, 90, T("Camera B", "کیمرہ بی"));
  const leaf = t.prop(
    "leaf",
    (g) => {
      el(
        "path",
        {
          d: "M-26 8 C-26 -20 6 -30 28 -22 C26 6 2 24 -26 8 Z",
          fill: "#4f9d4a",
          stroke: "#2d6a30",
          "stroke-width": 2,
        },
        g,
      );
      el(
        "path",
        {
          d: "M-22 6 C-6 -2 6 -8 22 -18",
          fill: "none",
          stroke: "#2d6a30",
          "stroke-width": 2,
        },
        g,
      );
    },
    800,
    -40,
    1,
  );
  void cam;
  const fall = t.tween(1400, (k) => {
    leaf.y = -40 + 130 * k;
    leaf.rot = Math.sin(k * 9) * 16;
  });
  const say4 = t.say(robo, L("c4.4"));
  await fall;
  sim.block("B", true);
  t.hud(
    "search",
    T(
      "Camera B sees 0 cars (4 are waiting!)",
      "کیمرہ بی کو ۰ گاڑیاں نظر آتی ہیں (۴ انتظار میں ہیں!)",
    ),
    0,
    "bad",
  );
  const blind = sim.run(7000, "blind");
  await say4;
  await t.say(sana, L("c4.5"));
  await blind;
  await t.say(rabia, L("c4.6"));
}

/** 5. How to check any tool. */
async function chapter5(t: Theatre) {
  t.scene("road");
  const sana = t.cast("sana", looks.sana, 110, 1.5, 1);
  const robo = t.cast("robo", looks.robo, 250, 1.45, 1);
  const rabia = t.cast("rabia", looks.rabia, 430, 1.55, -1);
  const sim = new Crossroad(t);
  const counts = (who: string) => (s: Crossroad) =>
    t.hud(
      "check",
      T(
        `${who === "timer" ? "Timer light" : "AI light"}: ${s.passed} crossed`,
        `${who === "timer" ? "ٹائمر بتی" : "اے آئی بتی"}: ${s.passed} گزریں`,
      ),
      0,
      "",
    );
  sim.queue("A", 1);
  sim.queue("B", 5);
  await t.say(robo, L("c5.1"));
  const timerRun = sim.run(6000, "timer", {
    greenMs: 7000,
    first: "A",
    onTick: counts("timer"),
  });
  await t.say(sana, L("c5.2"));
  await timerRun;
  const timerCount = sim.passed;
  sim.reset();
  sim.queue("A", 1);
  sim.queue("B", 5);
  const aiRun = sim.run(6000, "ai", { onTick: counts("ai") });
  await t.say(sana, L("c5.3"));
  await aiRun;
  const aiCount = sim.passed;
  t.hud(
    "check",
    T(
      `Same 6 seconds: timer ${timerCount}, AI ${aiCount}`,
      `وہی ۶ سیکنڈ: ٹائمر ${timerCount}، اے آئی ${aiCount}`,
    ),
    0,
    aiCount > timerCount ? "good" : "bad",
  );
  await t.say(robo, L("c5.4"));
  // Sort three everyday tools into rule or guess.
  sim.reset();
  t.remove("lightA");
  t.remove("lightB");
  t.scene("class");
  t.hud(null, null);
  await Promise.all([t.walk(sana, 330), t.walk(robo, 190), t.walk(rabia, 895)]);
  rabia.flip = -1;
  t.bin("rule", 405, T("Rule", "اصول"));
  t.bin("guess", 475, T("Guess", "اندازہ"));
  const tools = [
    {
      id: "calc",
      icon: "calc" as const,
      x: 560,
      label: T("Calculator", "کیلکولیٹر"),
      bin: 405,
      line: "c5.5",
    },
    {
      id: "keys",
      icon: "keyboard" as const,
      x: 640,
      label: T("Keyboard", "کی بورڈ"),
      bin: 475,
      line: "c5.6",
    },
    {
      id: "clock",
      icon: "clock" as const,
      x: 720,
      label: T("Timer light", "ٹائمر بتی"),
      bin: 405,
      line: "c5.7",
    },
  ].map((c) => ({ ...c, prop: t.icon(c.id, c.icon, c.x, CARD_Y, c.label) }));
  for (const c of tools) {
    await t.walk(sana, c.x - 70);
    await t.grab(sana, c.prop);
    await t.walk(sana, 335);
    sana.flip = 1;
    const speech = t.say(sana, L(c.line));
    await t.sleep(1200);
    await t.toss(sana, c.prop, c.bin, 418);
    c.prop.show = false;
    await t.flash("good", c.bin, 380);
    await speech;
  }
  await t.say(rabia, L("c5.8"));
}

export const lesson12 = {
  chapters: [
    {
      id: "c1",
      title: T("Timer light or AI light?", "ٹائمر بتی یا اے آئی بتی؟"),
      run: chapter1,
    },
    {
      id: "c2",
      title: T("How the camera learns", "کیمرہ کیسے سیکھتا ہے"),
      run: chapter2,
    },
    {
      id: "c3",
      title: T("A rule keeps it safe", "اصول حفاظت کرتا ہے"),
      run: chapter3,
    },
    {
      id: "c4",
      title: T("When the AI is wrong", "جب اے آئی غلط ہو"),
      run: chapter4,
    },
    { id: "c5", title: T("How to check", "جانچنے کا طریقہ"), run: chapter5 },
  ],
};
