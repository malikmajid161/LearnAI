// World implementation. Owner: Majid.
export interface Point {
  x: number;
  y: number;
}
export interface Actor {
  hidden?: boolean;
  handMotion?: { base: Point; start: number; duration: number };
  id: string;
  rig: string;
  at: Point;
  move: string;
  since: number;
  tween?: { from: Point; to: Point; start: number; duration: number };
  hand?: Point;
}
export interface Prop {
  id: string;
  asset: string;
  at: Point;
  heldBy?: string;
  hidden?: boolean;
}
export interface WorldState {
  clock: number;
  actors: Actor[];
  props: Prop[];
}
export interface Start {
  characters?: { id: string; rig: string; at: Point }[];
  objects?: { id: string; asset: string; at: Point }[];
}
export interface Action {
  target: string;
  name: string;
  args: Record<string, unknown>;
}
const clone = <T>(value: T): T => structuredClone(value);
const point = (value: unknown): Point | undefined => {
  const p = value as Point | undefined;
  return p && Number.isFinite(p.x) && Number.isFinite(p.y)
    ? { x: p.x, y: p.y }
    : undefined;
};
/** Actor Hand at this module boundary. */
export function actorHand(actor: Actor): Point {
  return actor.hand ?? { x: actor.at.x + 4.6, y: actor.at.y - 13 };
}
/** Generic deterministic motion. No lesson, language, arithmetic or AI logic. */
export class World {
  private state: WorldState = { clock: 0, actors: [], props: [] };
  private scale = 1;
  snapshot(): WorldState {
    return clone(this.state);
  }
  restore(snapshot: unknown) {
    this.state = clone(snapshot as WorldState);
  }
  setup(start: Start) {
    if (start.objects) this.state.props = clone(start.objects);
    for (const char of start.characters ?? []) {
      const old = this.state.actors.find((a) => a.id === char.id);
      if (old)
        Object.assign(old, clone(char), {
          move: "idle",
          since: this.state.clock,
          tween: undefined,
          hand: undefined,
        });
      else
        this.state.actors.push({
          ...clone(char),
          move: "idle",
          since: this.state.clock,
        });
    }
    for (const object of start.objects ?? []) {
      const old = this.state.props.find((p) => p.id === object.id);
      if (old)
        Object.assign(old, clone(object), { heldBy: undefined, hidden: false });
      else this.state.props.push(clone(object));
    }
  }
  setTimeScale(scale: number) {
    this.scale = scale;
  }
  tick(delta: number) {
    if (!Number.isFinite(delta) || delta <= 0 || this.scale === 0) return;
    this.state.clock += delta * this.scale;
    for (const actor of this.state.actors) {
      if (actor.handMotion) {
        const elapsed = this.state.clock - actor.handMotion.start;
        const base = actor.handMotion.base;
        actor.hand =
          elapsed < actor.handMotion.duration
            ? {
                x: base.x + Math.sin(elapsed / 110) * 0.22,
                y: base.y + Math.cos(elapsed / 135) * 0.2,
              }
            : { ...base };
        if (elapsed >= actor.handMotion.duration) actor.handMotion = undefined;
      }
      if (!actor.tween) continue;
      const t = Math.min(
        1,
        (this.state.clock - actor.tween.start) / actor.tween.duration,
      );
      const eased = t * t * (3 - 2 * t);
      actor.at = {
        x: actor.tween.from.x + (actor.tween.to.x - actor.tween.from.x) * eased,
        y: actor.tween.from.y + (actor.tween.to.y - actor.tween.from.y) * eased,
      };
      if (t === 1) {
        actor.tween = undefined;
        actor.move = "idle";
      }
    }
    this.followHands();
  }
  private followHands() {
    for (const prop of this.state.props) {
      const actor = this.state.actors.find((a) => a.id === prop.heldBy);
      if (actor) prop.at = actorHand(actor);
    }
  }
  perform({ target, name, args }: Action) {
    const actor = this.state.actors.find((a) => a.id === target);
    const prop = this.state.props.find((p) => p.id === args.object);
    if (!actor) throw new Error(`Unknown actor: ${target}`);
    actor.move = name;
    actor.handMotion = undefined;
    actor.since = this.state.clock;
    const destination = point(args.to);
    switch (name) {
      case "hide":
        actor.hidden = true;
        break;
      case "show":
        actor.hidden = false;
        break;
      case "walk":
      case "carry":
        actor.hand = undefined;
        if (destination)
          actor.tween = {
            from: clone(actor.at),
            to: destination,
            start: this.state.clock,
            duration:
              typeof args.duration === "number"
                ? Math.max(1, args.duration)
                : 1200,
          };
        break;
      case "reach":
        actor.hand = destination ?? prop?.at;
        if (args.motion === "write" && actor.hand)
          actor.handMotion = {
            base: clone(actor.hand),
            start: this.state.clock,
            duration: typeof args.duration === "number" ? args.duration : 14000,
          };
        break;
      case "pick_up":
        if (!prop) throw new Error("pick_up needs an existing prop");
        actor.hand = clone(prop.at);
        prop.heldBy = actor.id;
        prop.hidden = false;
        break;
      case "place":
        if (!prop) throw new Error("place needs an existing prop");
        prop.heldBy = undefined;
        if (destination) prop.at = destination;
        actor.hand = undefined;
        break;
      case "hand_over": {
        const receiver = this.state.actors.find((a) => a.id === args.toActor);
        if (!prop || !receiver)
          throw new Error("hand_over needs prop and receiving actor");
        receiver.hand = clone(actorHand(actor));
        prop.heldBy = receiver.id;
        actor.hand = undefined;
        receiver.move = "reach";
        break;
      }
      case "idle":
      case "listen":
      case "react":
        actor.hand = undefined;
        break;
      default:
        throw new Error(`Unknown move: ${name}`);
    }
    this.followHands();
  }
}
