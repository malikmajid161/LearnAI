// A small crossroad simulation for lesson 1.2. Cars queue at a light; a timer or a pretend AI decides who gets green. Owner: Majid.
import { el } from "./svg";
import type { Prop, Theatre } from "./engine";

export type Policy = "timer" | "ai" | "wrong" | "blind";
type Road = "A" | "B";
interface Car {
  id: string;
  road: Road;
  prop: Prop;
  s: number; // distance along its road, in pixels
  gone: boolean;
}

const COLORS = [
  "#e45b4e",
  "#f0b43c",
  "#4a8fd8",
  "#7bb661",
  "#9a6fc9",
  "#f2f2f2",
  "#2f3f4f",
];
// Road A runs west to east along y = 262; road B runs north to south along x = 668.
const START = { A: 470, B: 6 };
const STOP_LINE = { A: 598, B: 158 }; // where the front of the first car waits
const END = { A: 920, B: 450 };
const GAP = 34;
const SPEED = 0.16; // pixels per millisecond

export class Crossroad {
  cars: Car[] = [];
  green: Road | null = null;
  passed = 0;
  private lights: Record<Road, { red: SVGElement; green: SVGElement }>;
  private count = 0;
  private sinceSwitch = 0;
  private blocked: Record<Road, boolean> = { A: false, B: false };

  constructor(private t: Theatre) {
    const make = (road: Road, x: number, y: number) => {
      let red!: SVGElement, grn!: SVGElement;
      t.prop(
        "light" + road,
        (g) => {
          el(
            "rect",
            {
              x: -9,
              y: -22,
              width: 18,
              height: 44,
              rx: 6,
              fill: "#2b3a46",
              stroke: "#12202b",
              "stroke-width": 2,
            },
            g,
          );
          red = el("circle", { cx: 0, cy: -9, r: 6, fill: "#e0463c" }, g);
          grn = el("circle", { cx: 0, cy: 9, r: 6, fill: "#2a6a3e" }, g);
        },
        x,
        y,
        1,
      );
      return { red, green: grn };
    };
    this.lights = { A: make("A", 628, 304), B: make("B", 745, 176) };
    this.setGreen(null);
  }

  setGreen(road: Road | null) {
    this.green = road;
    for (const r of ["A", "B"] as Road[]) {
      const on = road === r;
      this.lights[r].green.setAttribute("fill", on ? "#3ddc6b" : "#2a6a3e");
      this.lights[r].red.setAttribute("fill", on ? "#6a2b27" : "#ff4a3d");
    }
  }

  /** Shows green on both lights, which the safety rule then refuses. */
  both() {
    this.green = null;
    for (const r of ["A", "B"] as Road[]) {
      this.lights[r].green.setAttribute("fill", "#3ddc6b");
      this.lights[r].red.setAttribute("fill", "#6a2b27");
    }
  }

  /** Puts n cars in a queue waiting at the light of one road. */
  queue(road: Road, n: number) {
    const existing = this.cars.filter((c) => c.road === road && !c.gone).length;
    for (let i = 0; i < n; i++)
      this.addAt(road, STOP_LINE[road] - START[road] - (existing + i) * GAP);
  }
  private addAt(road: Road, s: number) {
    const id = "car" + this.count++;
    const color = COLORS[this.count % COLORS.length];
    const prop = this.t.prop(
      id,
      (g) => {
        el(
          "rect",
          {
            x: -18,
            y: -10,
            width: 36,
            height: 20,
            rx: 6,
            fill: color,
            stroke: "#0003",
            "stroke-width": 1.5,
          },
          g,
        );
        el(
          "rect",
          { x: 1, y: -7, width: 11, height: 14, rx: 3, fill: "#bfe6f7" },
          g,
        );
        el(
          "rect",
          { x: -13, y: -7, width: 7, height: 14, rx: 2, fill: "#0002" },
          g,
        );
      },
      0,
      0,
      0.88,
    );
    prop.rot = road === "A" ? 0 : 90;
    const car: Car = { id, road, prop, s, gone: false };
    this.cars.push(car);
    this.place(car);
  }
  private place(c: Car) {
    if (c.road === "A") {
      c.prop.x = START.A + c.s;
      c.prop.y = 262;
    } else {
      c.prop.x = 668;
      c.prop.y = START.B + c.s;
    }
  }
  waiting(road: Road) {
    return this.cars.filter(
      (c) =>
        c.road === road && !c.gone && START[road] + c.s <= STOP_LINE[road] + 1,
    ).length;
  }
  /** Makes the camera on one road stop seeing cars (a leaf covers it). */
  block(road: Road, value: boolean) {
    this.blocked[road] = value;
  }
  private seen(road: Road) {
    return this.blocked[road] ? 0 : this.waiting(road);
  }

  private decide(
    policy: Policy,
    elapsed: number,
    greenMs: number,
  ): Road | null {
    if (policy === "timer")
      return Math.floor(elapsed / greenMs) % 2 === 0 ? "A" : "B";
    const a = this.seen("A"),
      b = this.seen("B");
    const cur = this.green;
    if (policy === "wrong") {
      // Learned from wrong labels: many cars means quiet, so the emptier road goes.
      if (cur && this.sinceSwitch < 2200) return cur;
      return a <= b ? "A" : "B";
    }
    // ai and blind: the busier road goes, with a short minimum green so the light does not flicker.
    if (!cur) return b > a ? "B" : "A";
    if (this.sinceSwitch < 1500) return cur;
    const other: Road = cur === "A" ? "B" : "A";
    const here = cur === "A" ? a : b,
      there = other === "A" ? a : b;
    if (here === 0 && there > 0) return other;
    if (there > here + 1 && this.sinceSwitch > 4200) return other;
    return cur;
  }

  /** Runs the traffic for ms of story time. onTick is called about every 400 ms. */
  async run(
    ms: number,
    policy: Policy,
    opts: {
      greenMs?: number;
      first?: Road;
      onTick?: (sim: Crossroad) => void;
    } = {},
  ) {
    const greenMs = opts.greenMs ?? 5000;
    let prevK = 0,
      elapsed = 0,
      sinceTick = 400;
    if (policy === "timer") this.setGreen(opts.first ?? "A");
    this.sinceSwitch = 0;
    await this.t.tween(ms, (k) => {
      const dt = (k - prevK) * ms;
      prevK = k;
      elapsed += dt;
      this.sinceSwitch += dt;
      const want =
        policy === "timer"
          ? this.decide("timer", elapsed, greenMs)
          : this.decide(policy, elapsed, greenMs);
      if (want !== this.green) {
        this.setGreen(want);
        this.sinceSwitch = 0;
      }
      this.step(dt);
      sinceTick += dt;
      if (sinceTick >= 400) {
        sinceTick = 0;
        opts.onTick?.(this);
      }
    });
    opts.onTick?.(this);
  }

  private step(dt: number) {
    for (const road of ["A", "B"] as Road[]) {
      const line = STOP_LINE[road] - START[road];
      const ahead = this.cars
        .filter((c) => c.road === road && !c.gone)
        .sort((a, b) => b.s - a.s);
      let leader: Car | null = null;
      for (const c of ahead) {
        let limit = Infinity;
        if (leader) limit = leader.s - GAP;
        const mustStop =
          (this.green !== road || this.clearing(road)) && c.s <= line + 0.5;
        if (mustStop) limit = Math.min(limit, line);
        c.s = Math.min(c.s + SPEED * dt, Math.max(limit, c.s));
        if (START[road] + c.s > END[road]) {
          c.gone = true;
          c.prop.show = false;
          this.passed++;
        }
        this.place(c);
        leader = c;
      }
    }
  }

  // True while a car of the other road is still inside the crossing.
  private clearing(road: Road) {
    return this.cars.some((c) => {
      if (c.gone || c.road === road) return false;
      const pos = START[c.road] + c.s;
      return c.road === "A" ? pos > 622 && pos < 754 : pos > 176 && pos < 310;
    });
  }

  /** Clears every car, ready for a new run. */
  reset() {
    for (const c of this.cars) this.t.remove(c.id);
    this.cars = [];
    this.passed = 0;
    this.setGreen(null);
  }
}
