import {jawAt} from "../narrated-learning/jaw";
// The story theatre engine: a virtual clock, jointed 2D actors, props and a few
// camera-free actions (walk, reach, carry, give, toss, catch, think, speak).
// A lesson is an async script that calls these actions in order. Owner: Majid.
import { el, gradient } from "./svg";
import { drawIcon, type IconName } from "./icons";
import { drawPlace, type PlaceKind } from "./scenes";
import {
  buildCharacter,
  type Arm,
  type Face,
  type Look,
  type Rig,
} from "./characters";

export type Lang = "en" | "ur";
export type Text = { en: string; ur: string };
export type Line = Text & { id: string; who: string };
export type HudState = {
  icon: IconName | null;
  text: Text | null;
  dots: number;
  tone: "" | "good" | "bad";
} | null;
export interface Hooks {
  afterLine?(id:string):void;
  caption(line: Line | null): void;
  hud(state: HudState): void;
  ribbon(count: number): void;
  audioFor(lineId: string, lang: Lang): string | undefined;
  names: Record<string, Text>;
}
export type SceneKind = "class" | "road" | PlaceKind;
export class Cancelled extends Error {}

const PI = Math.PI;
const ease = {
  io: (t: number) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  sine: (t: number) => -(Math.cos(PI * t) - 1) / 2,
  out: (t: number) => 1 - Math.pow(1 - t, 3),
  inn: (t: number) => t * t,
  lin: (t: number) => t,
};
type Ease = (t: number) => number;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export class Actor {
  x: number;
  y = 470;
  flip: 1 | -1;
  sc: number;
  phase = 0;
  walkAmt = 0;
  talk = false;
  jaw = 0;
  headRot = 0;
  blink = 1;
  face: Face = "smile";
  jump = 0;
  t = Math.random() * 5;
  blinkT = 0;
  constructor(
    public id: string,
    public rig: Rig,
    public robot: boolean,
    x: number,
    sc: number,
    flip: 1 | -1,
  ) {
    this.x = x;
    this.sc = sc;
    this.flip = flip;
  }
  hand(i: number) {
    const A = this.rig.arms[i];
    const lx = A.sx + A.U * -Math.sin(A.a1) + A.F * -Math.sin(A.a1 + A.a2);
    const ly = A.sy + A.U * Math.cos(A.a1) + A.F * Math.cos(A.a1 + A.a2);
    return {
      x: this.x + this.flip * this.sc * lx,
      y: this.y - this.jump + this.sc * ly,
    };
  }
  render() {
    const { rig } = this,
      d = rig.dims;
    const bob =
      Math.abs(Math.sin(this.phase)) * this.walkAmt * 4 +
      Math.sin(this.t * 2.2) * 0.8;
    rig.root.setAttribute(
      "transform",
      `translate(${this.x},${this.y - bob - this.jump}) scale(${this.flip * this.sc},${this.sc})`,
    );
    const sw = Math.sin(this.phase) * this.walkAmt * 0.62;
    rig.legs[0].setAttribute(
      "transform",
      `translate(${-d.legX},${d.hipY}) rotate(${sw * 50})`,
    );
    rig.legs[1].setAttribute(
      "transform",
      `translate(${d.legX},${d.hipY}) rotate(${-sw * 50})`,
    );
    rig.arms.forEach((A: Arm, i) => {
      const w = sw * (i ? -1 : 1) * 0.9 * A.swing;
      A.g.setAttribute(
        "transform",
        `translate(${A.sx},${A.sy}) rotate(${((A.a1 + w) * 180) / PI})`,
      );
      A.fg.setAttribute(
        "transform",
        `translate(0,${A.U}) rotate(${((A.a2 + Math.abs(w) * 0.2) * 180) / PI})`,
      );
    });
    rig.head.setAttribute(
      "transform",
      `translate(0,${d.headY}) rotate(${this.headRot})`,
    );
    if (rig.extra)
      rig.extra.setAttribute(
        "transform",
        `translate(-18,${d.headY - 6}) rotate(${Math.sin(this.t * 2) * 2 - this.walkAmt * Math.sin(this.phase * 2) * 6})`,
      );
    const open = this.talk ? this.jaw : 0;
    if (this.robot) {
      rig.mouth.setAttribute("height", String(3 + open * 7));
      rig.mouth.setAttribute("opacity", open > 0.05 ? "1" : "0");
      rig.smile.setAttribute("opacity", open > 0.05 ? "0" : "1");
      const ball = rig.head.querySelector("[data-antenna]");
      ball?.setAttribute("r", String(5.5 + Math.sin(this.t * 5)));
    } else {
      rig.mouth.setAttribute("ry", String(open > 0.05 ? open * 4.6 : 0.1));
      rig.smile.setAttribute("opacity", open > 0.05 ? "0" : "1");
    }
    const flipSad = this.face === "sad" ? "translate(0,11) scale(1,-1)" : "";
    rig.smile.setAttribute("transform", flipSad);
    rig.brows.setAttribute(
      "transform",
      this.face === "surprised"
        ? "translate(0,-2.5)"
        : this.face === "sad"
          ? "translate(0,1.2)"
          : "",
    );
    rig.eyes.setAttribute(
      "transform",
      `translate(0,-13) scale(1,${this.face === "surprised" ? 1.15 * this.blink : this.blink}) translate(0,13)`,
    );
  }
}

export class Prop {
  x = 0;
  y = 0;
  rot = 0;
  sc = 1;
  show = true;
  holder:
    | { actor: Actor; arm: number; dy: number }
    | { actor: Actor; head: true; ox: number; oy: number }
    | null = null;
  constructor(
    public g: SVGGElement,
    public inner: SVGGElement,
  ) {}
  place() {
    this.g.setAttribute(
      "transform",
      `translate(${this.x},${this.y}) rotate(${this.rot}) scale(${this.sc})`,
    );
    this.g.style.display = this.show ? "" : "none";
  }
}

export class Theatre {
  svg: SVGSVGElement;
  actors: Record<string, Actor> = {};
  props: Record<string, Prop> = {};
  lang: Lang = "en";
  audioLanguage: Lang = "en";
  paused = true;
  muted = false;
  speed = 1;
  lines: Record<string, Line> = {};
  private layer = {
    bg: null as unknown as SVGGElement,
    actors: null as unknown as SVGGElement,
    props: null as unknown as SVGGElement,
    fx: null as unknown as SVGGElement,
  };
  private labels: { node: SVGTextElement; text: Text }[] = [];
  private tasks = new Set<{
    t0: number;
    ms: number;
    fn?: (k: number) => void;
    ease: Ease;
    res: () => void;
    rej: (e: Error) => void;
  }>();
  private vt = 0;
  private raf = 0;
  private last = 0;
  private models?:ReturnType<typeof import("./stage-actors").stageActors>;
  private track = "";
  private audio: HTMLAudioElement | null = null;
  private audioDone: (() => void) | null = null;
  private speaker: Actor | null = null;
  private tag: SVGGElement;
  private tagText: SVGTextElement;
  private tagBg: SVGRectElement;
  private thought: { g: SVGGElement; actor: Actor; alpha: number } | null =
    null;
  private board: SVGGElement;

  constructor(
    host: HTMLElement,
    private hooks: Hooks,
    lines: Line[],
  ) {
    for (const l of lines) this.lines[l.id] = l;
    this.svg = el("svg", {
      viewBox: "0 0 960 540",
      role: "img",
      preserveAspectRatio: "xMidYMid meet",
    });
    this.svg.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block";
    host.appendChild(this.svg);
    this.layer.bg = el("g", {}, this.svg);
    this.board = el("g", {}, this.svg);
    this.layer.actors = el("g", {}, this.svg);
    this.layer.props = el("g", {}, this.svg);
    this.layer.fx = el("g", {}, this.svg);
    this.drawBackground();
    if(lines[0]?.id.startsWith("l11.") && typeof window!=="undefined" && window.WebGL2RenderingContext){
      void import("./stage-actors").then(({stageActors})=>{
        if(this.svg.isConnected)this.models=stageActors(this.layer.actors);
      }).catch(()=>{/* Keep the vector actors when WebGL is unavailable. */});
    }
    this.tag = el("g", { opacity: 0 }, this.layer.fx);
    this.tagBg = el(
      "rect",
      { rx: 11, height: 22, fill: "#ffffff", opacity: 0.96 },
      this.tag,
    );
    this.tagText = el(
      "text",
      {
        "font-size": 14,
        "font-weight": 800,
        fill: "#24566b",
        "text-anchor": "middle",
        y: 16,
      },
      this.tag,
    );
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      this.frame(Math.min(0.05, (now - this.last) / 1000));
      this.last = now;
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    this.abort();
    this.models?.dispose();
    this.svg.remove();
  }

  /* ---------- clock ---------- */
  private frame(dt: number) {
    if (!this.paused) {
      this.vt += dt * 1000 * this.speed;
      for (const task of [...this.tasks]) {
        const k = task.ms <= 0 ? 1 : Math.min(1, (this.vt - task.t0) / task.ms);
        task.fn?.(task.ease(k));
        if (k >= 1) {
          this.tasks.delete(task);
          task.res();
        }
      }
    }
    for (const a of Object.values(this.actors)) {
      if (!this.paused) {
        a.t += dt;
        a.blinkT -= dt;
        if (a.blinkT < -0.14) a.blinkT = 2.4 + Math.random() * 2.6;
        a.blink = a.blinkT < 0 ? 0.1 : 1;
      }
      a.jaw=a.talk && !this.paused && this.audio && !this.audio.paused
        ? jawAt(this.track,this.audio.currentTime) : 0;
      a.render();
    }
    this.models?.paint(this.actors,this.vt,this.paused);
    for (const p of Object.values(this.props)) {
      const h = p.holder;
      if (h) {
        if ("head" in h) {
          p.x = h.actor.x + h.actor.flip * h.actor.sc * h.ox;
          p.y = h.actor.y - h.actor.jump + h.actor.sc * h.oy;
          p.rot = h.actor.headRot * h.actor.flip;
        } else {
          const pos = h.actor.hand(h.arm);
          p.x = pos.x;
          p.y = pos.y + h.dy;
        }
      }
      p.place();
    }
    const s = this.speaker;
    if (s) {
      const w = Math.max(40, (this.tagText.textContent?.length ?? 4) * 9 + 20);
      this.tagBg.setAttribute("width", String(w));
      this.tagBg.setAttribute("x", String(-w / 2));
      this.tag.setAttribute(
        "transform",
        `translate(${Math.max(60, Math.min(900, s.x))},${s.y - s.jump + s.rig.dims.headTop * s.sc - 34})`,
      );
    }
    if (this.thought) {
      const t = this.thought,
        a = t.actor;
      t.g.setAttribute(
        "transform",
        `translate(${Math.max(80, Math.min(880, a.x + a.flip * 70))},${a.y + a.rig.dims.headTop * a.sc - 90})`,
      );
      t.g.setAttribute("opacity", String(t.alpha));
    }
  }
  private wait(ms: number, fn?: (k: number) => void, e: Ease = ease.io) {
    return new Promise<void>((res, rej) =>
      this.tasks.add({ t0: this.vt, ms, fn, ease: e, res, rej }),
    );
  }
  /** Runs fn(k) every frame for ms of story time (k goes 0 to 1). */
  tween(ms: number, fn?: (k: number) => void, linear = true) {
    return this.wait(ms, fn, linear ? ease.lin : ease.io);
  }
  /** Swaps the backdrop: the classroom or the crossroad model. */
  scene(kind: SceneKind) {
    this.layer.bg.replaceChildren();
    if (kind === "road") this.drawRoad();
    else if (kind === "class") this.drawBackground();
    else drawPlace(kind, this.layer.bg, this.svg);
    this.sceneKind = kind;
  }
  sceneKind: SceneKind = "class";
  private drawRoad() {
    const g = this.layer.bg,
      svg = this.svg;
    el(
      "rect",
      { width: 960, height: 470, fill: gradient(svg, "#cfe8f6", "#eaf5df") },
      g,
    );
    el(
      "rect",
      {
        y: 470,
        width: 960,
        height: 70,
        fill: gradient(svg, "#bccfae", "#9db28d"),
      },
      g,
    );
    el("rect", { y: 452, width: 960, height: 18, fill: "#d3d0c8" }, g);
    el("rect", { y: 466, width: 960, height: 4, fill: "#aaa69c" }, g);
    // school building and tree behind the characters
    el(
      "rect",
      { x: 30, y: 250, width: 330, height: 202, rx: 6, fill: "#e9c9a3" },
      g,
    );
    el(
      "rect",
      { x: 20, y: 236, width: 350, height: 22, rx: 5, fill: "#c0624d" },
      g,
    );
    for (let i = 0; i < 4; i++)
      el(
        "rect",
        {
          x: 56 + i * 76,
          y: 288,
          width: 46,
          height: 52,
          rx: 4,
          fill: "#bfe3f5",
          stroke: "#8fb3c7",
          "stroke-width": 3,
        },
        g,
      );
    el(
      "rect",
      { x: 178, y: 376, width: 44, height: 76, rx: 4, fill: "#8d6a4a" },
      g,
    );
    el("rect", { x: 408, y: 330, width: 14, height: 124, fill: "#8a6a4d" }, g);
    el("circle", { cx: 415, cy: 300, r: 52, fill: "#5aa05b" }, g);
    el("circle", { cx: 388, cy: 330, r: 34, fill: "#6bb26a" }, g);
    // crossroad model: grass square, two roads, dashed lane lines, zebra crossings
    el(
      "rect",
      {
        x: 470,
        y: 6,
        width: 440,
        height: 432,
        rx: 16,
        fill: "#a7d08b",
        stroke: "#86ad6c",
        "stroke-width": 4,
      },
      g,
    );
    el("rect", { x: 470, y: 195, width: 440, height: 90, fill: "#5e6872" }, g);
    el("rect", { x: 640, y: 6, width: 90, height: 432, fill: "#5e6872" }, g);
    el("rect", { x: 640, y: 195, width: 90, height: 90, fill: "#69737d" }, g);
    const dash = {
      stroke: "#f4f1e1",
      "stroke-width": 3,
      "stroke-dasharray": "14 12",
    };
    el("path", { d: "M470 240 H632 M738 240 H910", fill: "none", ...dash }, g);
    el("path", { d: "M685 6 V187 M685 293 V438", fill: "none", ...dash }, g);
    for (let i = 0; i < 6; i++) {
      el(
        "rect",
        { x: 618, y: 199 + i * 14, width: 16, height: 8, fill: "#f4f1e1" },
        g,
      );
      el(
        "rect",
        { x: 644 + i * 14, y: 171, width: 8, height: 16, fill: "#f4f1e1" },
        g,
      );
    }
    el(
      "text",
      { x: 478, y: 190, "font-size": 15, "font-weight": 800, fill: "#27425a" },
      g,
    ).textContent = "A";
    el(
      "text",
      { x: 748, y: 52, "font-size": 15, "font-weight": 800, fill: "#27425a" },
      g,
    ).textContent = "B";
  }
  sleep(ms: number) {
    return this.wait(ms, undefined, ease.lin);
  }
  abort() {
    for (const task of this.tasks) task.rej(new Cancelled());
    this.tasks.clear();
    this.audioDone?.();
    this.audio?.pause();
    this.audio = null;
    this.audioDone = null;
  }
  setPaused(value: boolean) {
    this.paused = value;
    if (value) this.audio?.pause();
    else if (this.audio) void this.audio.play().catch(() => this.audioDone?.());
  }
  setSpeed(value: number) {
    this.speed = value;
    if (this.audio) this.audio.playbackRate = value;
  }
  setMuted(value: boolean) {
    this.muted = value;
    if (this.audio) this.audio.muted = value;
  }
  setLang(lang: Lang) {
    this.lang = lang;
    for (const l of this.labels) l.node.textContent = l.text[lang];
  }

  /* ---------- world ---------- */
  private drawBackground() {
    const g = this.layer.bg,
      svg = this.svg;
    el(
      "rect",
      { width: 960, height: 470, fill: gradient(svg, "#f6e9d8", "#ecd5bb") },
      g,
    );
    el(
      "rect",
      {
        y: 470,
        width: 960,
        height: 70,
        fill: gradient(svg, "#bccfae", "#9db28d"),
      },
      g,
    );
    el("rect", { y: 452, width: 960, height: 18, fill: "#c9a77c" }, g);
    el("rect", { y: 466, width: 960, height: 4, fill: "#a98a64" }, g);
    // window with sun and tree
    el(
      "rect",
      { x: 58, y: 58, width: 194, height: 194, rx: 10, fill: "#ffffff" },
      g,
    );
    el(
      "rect",
      {
        x: 68,
        y: 68,
        width: 174,
        height: 174,
        fill: gradient(svg, "#8fd0ee", "#dcf3fa"),
      },
      g,
    );
    el("circle", { cx: 205, cy: 105, r: 20, fill: "#ffe38a" }, g);
    el("ellipse", { cx: 120, cy: 112, rx: 28, ry: 11, fill: "#ffffffcc" }, g);
    el("circle", { cx: 150, cy: 200, r: 46, fill: "#67b86f" }, g);
    el("circle", { cx: 196, cy: 214, r: 34, fill: "#58a862" }, g);
    el("rect", { x: 146, y: 216, width: 9, height: 32, fill: "#8a5a3a" }, g);
    el("rect", { x: 152, y: 68, width: 6, height: 174, fill: "#fff" }, g);
    el("rect", { x: 68, y: 150, width: 174, height: 6, fill: "#fff" }, g);
    // board frame
    el(
      "rect",
      { x: 320, y: 62, width: 350, height: 186, rx: 10, fill: "#d2b189" },
      g,
    );
    el(
      "rect",
      {
        x: 331,
        y: 73,
        width: 328,
        height: 164,
        rx: 5,
        fill: gradient(svg, "#33604f", "#2a5244"),
      },
      g,
    );
    el(
      "rect",
      { x: 380, y: 240, width: 230, height: 7, rx: 3, fill: "#b5946b" },
      g,
    );
    // clock and poster
    el(
      "circle",
      {
        cx: 765,
        cy: 112,
        r: 34,
        fill: "#fff",
        stroke: "#c9a77c",
        "stroke-width": 6,
      },
      g,
    );
    el(
      "path",
      {
        d: "M765 112 v-21 M765 112 l15 9",
        stroke: "#1d3340",
        "stroke-width": 4,
        "stroke-linecap": "round",
      },
      g,
    );
    el(
      "rect",
      {
        x: 830,
        y: 70,
        width: 82,
        height: 100,
        rx: 6,
        fill: "#fff7e8",
        stroke: "#c9a77c",
        "stroke-width": 4,
      },
      g,
    );
    el("circle", { cx: 871, cy: 105, r: 16, fill: "#8fd0ee" }, g);
    el("path", { d: "M844 150 q27 -34 54 0 z", fill: "#7cc47f" }, g);
    // counter
    el(
      "rect",
      { x: 490, y: 392, width: 300, height: 70, rx: 6, fill: "#b98a5e" },
      g,
    );
    el(
      "rect",
      { x: 482, y: 382, width: 316, height: 14, rx: 6, fill: "#dcae77" },
      g,
    );
    el(
      "rect",
      { x: 500, y: 402, width: 130, height: 50, rx: 4, fill: "#a67748" },
      g,
    );
    el(
      "rect",
      { x: 650, y: 402, width: 130, height: 50, rx: 4, fill: "#a67748" },
      g,
    );
  }
  /** Writes text on a prop that follows the language switch. */
  write(parent: Element, text: Text, attrs: Record<string, string | number>) {
    const node = el("text", attrs, parent);
    node.textContent = text[this.lang];
    this.labels.push({ node, text });
    return node;
  }
  /** Replaces what is written on the board. */
  setBoard(items: Text[]) {
    this.board.replaceChildren();
    this.labels = this.labels.filter((l) => l.node.isConnected);
    items.forEach((text, i) => {
      const node = el(
        "text",
        {
          x: 495,
          y: 118 + i * 38,
          "text-anchor": "middle",
          "font-size": 24,
          "font-weight": 800,
          fill: "#eef7f1",
        },
        this.board,
      );
      node.textContent = text[this.lang];
      this.labels.push({ node, text });
    });
  }
  cast(id: string, look: Look, x: number, sc: number, flip: 1 | -1 = 1) {
    const rig = buildCharacter(this.svg, this.layer.actors, look);
    const a = new Actor(id, rig, !!look.robot, x, sc, flip);
    this.actors[id] = a;
    return a;
  }
  prop(
    id: string,
    draw: (g: SVGGElement) => void,
    x: number,
    y: number,
    sc = 1,
  ) {
    const g = el("g", {}, this.layer.props),
      inner = el("g", {}, g);
    draw(inner);
    const p = new Prop(g, inner);
    p.x = x;
    p.y = y;
    p.sc = sc;
    this.props[id] = p;
    return p;
  }
  icon(id: string, name: IconName, x: number, y: number, label?: Text, sc = 1) {
    const p = this.prop(
      id,
      (g) => {
        const h = label ? 68 : 58;
        el(
          "rect",
          {
            x: -31,
            y: -h / 2,
            width: 62,
            height: h,
            rx: 10,
            fill: "#ffffff",
            stroke: "#cdb89a",
            "stroke-width": 2,
          },
          g,
        );
        const i = el(
          "g",
          {
            transform: `translate(0,${label ? -8 : 0}) scale(${label ? 0.82 : 0.95})`,
          },
          g,
        );
        drawIcon(name, i);
        if (label) {
          const t = el(
            "text",
            {
              y: 27,
              "text-anchor": "middle",
              "font-size": 10.5,
              "font-weight": 800,
              fill: "#22404f",
            },
            g,
          );
          t.textContent = label[this.lang];
          this.labels.push({ node: t, text: label });
        }
      },
      x,
      y,
      sc,
    );
    return p;
  }
  /** Shrinks a prop into a point, as when a photo is saved inside a phone. */
  async shrink(p: Prop, tx: number, ty: number, ms = 520) {
    p.holder = null;
    const x0 = p.x,
      y0 = p.y,
      s0 = p.sc;
    await this.wait(
      ms,
      (k) => {
        p.x = lerp(x0, tx, k);
        p.y = lerp(y0, ty, k);
        p.sc = lerp(s0, 0.08, k);
      },
      ease.inn,
    );
    p.show = false;
  }
  bin(id: string, x: number, label?: Text) {
    return this.prop(
      id,
      (g) => {
        el(
          "path",
          { d: "M-26 -52 L26 -52 L20 0 L-20 0 Z", fill: "#5d7fa0" },
          g,
        );
        el(
          "rect",
          { x: -31, y: -61, width: 62, height: 11, rx: 5, fill: "#496885" },
          g,
        );
        if (label) {
          const t = el(
            "text",
            {
              y: -22,
              "text-anchor": "middle",
              "font-size": 12,
              "font-weight": 800,
              fill: "#fff",
            },
            g,
          );
          t.textContent = label[this.lang];
          this.labels.push({ node: t, text: label });
        }
      },
      x,
      470,
    );
  }
  remove(id: string) {
    const p = this.props[id];
    if (p) {
      p.g.remove();
      delete this.props[id];
    }
  }
  clearWorld() {
    this.abort();
    if (this.sceneKind !== "class") this.scene("class");
    for (const id of Object.keys(this.props)) this.remove(id);
    for (const a of Object.values(this.actors)) a.rig.root.remove();
    this.actors = {};
    this.labels = [];
    this.setBoard([]);
    this.speaker = null;
    this.tag.setAttribute("opacity", "0");
    this.clearThought();
    this.hooks.caption(null);
    this.hooks.hud(null);
    this.hooks.ribbon(0);
  }

  /* ---------- actions ---------- */
  hud(
    icon: IconName | null,
    text: Text | null,
    dots = 0,
    tone: "" | "good" | "bad" = "",
  ) {
    this.hooks.hud(icon || text ? { icon, text, dots, tone } : null);
  }
  ribbon(n: number) {
    this.hooks.ribbon(n);
  }
  say(actor: Actor, lineId: string) {
    // A line may be started and awaited later; a cancelled line must not surface as an unhandled rejection.
    const run = this.speak(actor, lineId);
    run.catch(() => undefined);
    return run;
  }
  private async speak(actor: Actor, lineId: string) {
    const line = this.lines[lineId];
    if (!line) throw new Error("Missing story line " + lineId);
    this.hooks.caption(line);
    this.speaker = actor;
    this.tagText.textContent =
      this.hooks.names[actor.id]?.[this.lang] ?? actor.id;
    this.tag.setAttribute("opacity", "1");
    this.track=lineId+"."+this.audioLanguage;
    actor.talk = true;
    const others = Object.values(this.actors).filter((a) => a !== actor);
    others.forEach(
      (o) => (o.headRot = Math.sign((actor.x - o.x) * o.flip) * 4),
    );
    const url = this.hooks.audioFor(lineId, this.audioLanguage);
    const fallback = 1400 + line[this.audioLanguage].length * 55;
    try {
      if (url) await this.play(url, fallback);
      else await this.sleep(fallback);
    } finally {
      actor.talk = false;
      others.forEach((o) => (o.headRot = 0));
      this.tag.setAttribute("opacity", "0");
      this.speaker = null;
    }
    this.hooks.afterLine?.(lineId);
    await this.sleep(/[?؟]$/.test(line[this.audioLanguage].trim()) ? 650 : 280);
  }
  private play(url: string, fallbackMs: number) {
    return new Promise<void>((res, rej) => {
      const audio = new Audio(url);
      audio.playbackRate = this.speed;
      audio.muted = this.muted;
      this.audio = audio;
      let finished = false;
      const done = () => {
        if (finished) return;
        finished = true;
        this.audio = null;
        this.audioDone = null;
        res();
      };
      this.audioDone = () => {
        if (!finished) {
          finished = true;
          this.audio = null;
          this.audioDone = null;
          rej(new Cancelled());
        }
      };
      audio.onended = done;
      audio.onerror = () => {
        finished = true;
        this.audio = null;
        this.audioDone = null;
        void this.sleep(fallbackMs).then(res, rej);
      };
      if (!this.paused)
        void audio.play().catch(() => audio.onerror?.(new Event("error")));
    });
  }
  async think(actor: Actor, icons: IconName[], ms = 1800) {
    this.clearThought();
    const g = el("g", { opacity: 0 }, this.layer.fx);
    el(
      "circle",
      {
        cx: -42,
        cy: 60,
        r: 5,
        fill: "#fff",
        stroke: "#bcd0da",
        "stroke-width": 2,
      },
      g,
    );
    el(
      "circle",
      {
        cx: -30,
        cy: 44,
        r: 8,
        fill: "#fff",
        stroke: "#bcd0da",
        "stroke-width": 2,
      },
      g,
    );
    const w = 40 + icons.length * 56;
    el(
      "rect",
      {
        x: -w / 2 - 20,
        y: -34,
        width: w,
        height: 80,
        rx: 40,
        fill: "#ffffff",
        stroke: "#bcd0da",
        "stroke-width": 2.5,
      },
      g,
    );
    icons.forEach((name, i) => {
      const slot = el(
        "g",
        {
          transform: `translate(${-w / 2 + 8 + 28 + i * 56},${6}) scale(0.95)`,
        },
        g,
      );
      drawIcon(name, slot);
    });
    this.thought = { g, actor, alpha: 0 };
    const t = this.thought;
    await this.wait(260, (k) => (t.alpha = k), ease.out);
    await this.sleep(ms);
    await this.wait(220, (k) => (t.alpha = 1 - k), ease.lin);
    this.clearThought();
  }
  private clearThought() {
    this.thought?.g.remove();
    this.thought = null;
  }
  async walk(a: Actor, x: number, speed = 190) {
    const dx = x - a.x;
    if (Math.abs(dx) < 3) return;
    a.flip = dx > 0 ? 1 : -1;
    const x0 = a.x,
      ms = (Math.abs(dx) / speed) * 1000;
    try {
      await this.wait(
        ms,
        (e) => {
          const k = Math.min(1, Math.max(0, (this.vt - 0) * 0));
          void k;
          const nx = x0 + dx * e;
          a.phase += Math.abs(nx - a.x) * 0.1;
          a.x = nx;
          a.walkAmt = Math.min(1, Math.abs(e) * 9, (1 - e) * 9);
        },
        ease.sine,
      );
    } finally {
      a.walkAmt = 0;
    }
  }
  face(a: Actor, dir: 1 | -1) {
    a.flip = dir;
  }
  armTo(
    a: Actor,
    i: number,
    pose: { a1: number; a2: number },
    ms: number,
    e: Ease = ease.io,
  ) {
    const A = a.rig.arms[i],
      f1 = A.a1,
      f2 = A.a2;
    return this.wait(
      ms,
      (k) => {
        A.a1 = lerp(f1, pose.a1, k);
        A.a2 = lerp(f2, pose.a2, k);
      },
      e,
    );
  }
  private ik(A: Arm, tx: number, ty: number) {
    let D = Math.hypot(tx, ty);
    const { U, F } = A;
    D = Math.max(Math.abs(U - F) + 2, Math.min(U + F - 1, D));
    const phi = Math.atan2(-tx, ty);
    const al = Math.acos(
      Math.max(-1, Math.min(1, (U * U + D * D - F * F) / (2 * U * D))),
    );
    const be = Math.acos(
      Math.max(-1, Math.min(1, (F * F + D * D - U * U) / (2 * F * D))),
    );
    const sg = Math.abs(tx) < 10 ? A.s : tx >= 0 ? 1 : -1;
    return { a1: phi + sg * al, a2: -sg * (al + be) };
  }
  reach(a: Actor, i: number, wx: number, wy: number, ms = 420) {
    const A = a.rig.arms[i];
    const lx = (wx - a.x) / (a.sc * a.flip),
      ly = (wy - (a.y - a.jump)) / a.sc;
    A.swing = 0;
    return this.armTo(a, i, this.ik(A, lx - A.sx, ly - A.sy), ms);
  }
  rest(a: Actor, i: number, ms = 350) {
    const A = a.rig.arms[i];
    A.swing = 1;
    return this.armTo(a, i, { a1: -A.s * 0.1, a2: 0.1 }, ms);
  }
  carryPose(a: Actor, i: number, ms = 350) {
    const A = a.rig.arms[i];
    A.swing = 0;
    return this.armTo(a, i, this.ik(A, 34 - A.sx, -88 - A.sy), ms);
  }
  async grab(a: Actor, p: Prop, arm = 1) {
    const dir = p.x >= a.x ? 1 : -1;
    await this.walk(a, p.x - dir * 34);
    a.flip = dir;
    await this.reach(a, arm, p.x, p.y);
    p.holder = { actor: a, arm, dy: -2 };
    p.sc = 1;
    await this.sleep(110);
    await this.carryPose(a, arm, 380);
  }
  attach(p: Prop, a: Actor, arm: number, dy = -2) {
    p.holder = { actor: a, arm, dy };
  }
  async give(from: Actor, to: Actor, p: Prop, fromArm = 1, toArm = 1) {
    const mx = (from.x + to.x) / 2;
    const y = from.hand(fromArm).y - 6;
    await Promise.all([
      this.reach(from, fromArm, mx, y, 420),
      this.reach(to, toArm, mx + (to.x > from.x ? 8 : -8), y, 420),
    ]);
    p.holder = { actor: to, arm: toArm, dy: -2 };
    await this.sleep(120);
    await Promise.all([
      this.rest(from, fromArm, 300),
      this.carryPose(to, toArm, 350),
    ]);
  }
  async toss(a: Actor, p: Prop, tx: number, ty: number, arm = 1, arc = 90) {
    const A = a.rig.arms[arm];
    a.flip = tx >= a.x ? 1 : -1;
    A.swing = 0;
    await this.armTo(a, arm, { a1: 2.3, a2: -0.25 }, 260, ease.out);
    let released = false;
    let flight: Promise<void> | null = null;
    await this.wait(
      230,
      (k) => {
        A.a1 = lerp(2.3, -1.25, k);
        A.a2 = lerp(-0.25, 0.12, k);
        if (!released && k > 0.7) {
          released = true;
          const pos = a.hand(arm);
          p.holder = null;
          p.x = pos.x;
          p.y = pos.y;
          flight = this.fly(p, tx, ty, 620, arc);
        }
      },
      ease.inn,
    );
    if (flight) await flight;
    await this.rest(a, arm, 300);
  }
  fly(p: Prop, tx: number, ty: number, ms: number, arc: number) {
    const x0 = p.x,
      y0 = p.y,
      r0 = p.rot;
    return this.wait(
      ms,
      (k) => {
        p.x = lerp(x0, tx, k);
        p.y = lerp(y0, ty, k) - Math.sin(PI * k) * arc;
        p.rot = r0 + k * 540;
      },
      ease.lin,
    );
  }
  /** Throws a prop to another actor, who reaches out and catches it. */
  async throwCatch(from: Actor, to: Actor, p: Prop, fromArm = 1, toArm = 1) {
    const A = from.rig.arms[fromArm];
    from.flip = to.x >= from.x ? 1 : -1;
    to.flip = from.flip === 1 ? -1 : 1;
    A.swing = 0;
    await this.armTo(from, fromArm, { a1: 2.0, a2: -0.3 }, 300, ease.out);
    const cx = to.x - to.flip * -0 + (from.x < to.x ? -62 : 62),
      cy = to.hand(toArm).y - 26;
    let released = false;
    let flight: Promise<void> | null = null;
    await Promise.all([
      this.reach(to, toArm, cx, cy, 520),
      this.wait(
        240,
        (k) => {
          A.a1 = lerp(2.0, -1.1, k);
          A.a2 = lerp(-0.3, 0.1, k);
          if (!released && k > 0.55) {
            released = true;
            const pos = from.hand(fromArm);
            p.holder = null;
            p.x = pos.x;
            p.y = pos.y;
            flight = this.fly(p, cx, cy, 480, 60);
          }
        },
        ease.inn,
      ),
    ]);
    if (flight) await flight;
    p.holder = { actor: to, arm: toArm, dy: -4 };
    await this.rest(from, fromArm, 300);
  }
  async hop(a: Actor, n = 2) {
    for (let i = 0; i < n; i++)
      await this.wait(260, (k) => (a.jump = Math.sin(PI * k) * 36), ease.lin);
    a.jump = 0;
  }
  async nod(a: Actor) {
    await this.wait(220, (k) => (a.headRot = Math.sin(PI * k) * 9), ease.lin);
    await this.wait(220, (k) => (a.headRot = Math.sin(PI * k) * 9), ease.lin);
    a.headRot = 0;
  }
  async shake(a: Actor) {
    for (let i = 0; i < 2; i++)
      await this.wait(
        240,
        (k) => (a.headRot = Math.sin(2 * PI * k) * 8),
        ease.lin,
      );
    a.headRot = 0;
  }
  async point(a: Actor, x: number, y: number, ms = 1200, arm = 1) {
    await this.reach(a, arm, x, y, 380);
    await this.sleep(ms);
    await this.rest(a, arm, 320);
  }
  async celebrate(a: Actor) {
    await Promise.all([
      this.armTo(a, 0, { a1: 2.5, a2: 0.2 }, 250),
      this.armTo(a, 1, { a1: -2.5, a2: -0.2 }, 250),
      this.hop(a, 2),
    ]);
    await Promise.all([this.rest(a, 0), this.rest(a, 1)]);
  }
  /** Quick one-shot effects. */
  async flash(kind: "good" | "bad", x: number, y: number) {
    const g = el("g", { transform: `translate(${x},${y})` }, this.layer.fx);
    drawIcon(kind === "good" ? "check" : "cross", g);
    await this.wait(
      500,
      (k) => {
        g.setAttribute(
          "transform",
          `translate(${x},${y - k * 24}) scale(${0.6 + 0.5 * Math.sin(Math.min(1, k * 1.4) * PI * 0.5)})`,
        );
        g.setAttribute("opacity", String(1 - Math.max(0, k - 0.6) / 0.4));
      },
      ease.lin,
    );
    g.remove();
  }
}
export { ease };
