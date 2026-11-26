// Generates generic bounded presentation gestures from one deterministic clock. Owner: Majid.
import type { Actor } from "./world";

const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};

/** A presenter enters, raises a prop, shows it and places it back without floating. */
export function presenterAt(clock: number): {
  actor: Actor;
  holding: boolean;
  prop: { x: number; y: number };
} {
  const time = Math.max(0, clock),
    entry = ease(time / 1100),
    cycle = time % 10000;
  const raise = ease((cycle - 1700) / 1100) * (1 - ease((cycle - 6500) / 1200));
  const x = 5.5 + 2.5 * entry;
  const hand = { x: x + 6.5 + 1.2 * raise, y: 78 - 15.5 * raise };
  const holding = cycle >= 1700 && cycle < 7700;
  const move =
    time < 1100
      ? "walk"
      : cycle < 1700
        ? "listen"
        : cycle < 2800
          ? "pick up"
          : cycle < 6500
            ? "carry"
            : cycle < 7700
              ? "place"
              : "idle";
  return {
    actor: {
      id: "teacher",
      rig: "teacher",
      at: { x, y: 91 },
      move,
      since: 0,
      hand,
      ...(time < 1100
        ? {
            tween: {
              from: { x: 5.5, y: 91 },
              to: { x: 8, y: 91 },
              start: 0,
              duration: 1100,
            },
          }
        : {}),
    },
    holding,
    prop: holding
      ? { x: hand.x * 10 - 12, y: hand.y * 6 - 23 }
      : { x: 133, y: 445 },
  };
}

/** The assistant remains in its own lane and turns its attention toward the lesson. */
export function assistantAt(clock: number): Actor {
  const time = Math.max(0, clock),
    cycle = time % 10000;
  return {
    id: "robot",
    rig: "robot",
    at: { x: 92 - ease(time / 1000), y: 91 },
    move: cycle > 6500 && cycle < 7800 ? "react" : "listen",
    since: 0,
    hand: { x: 87.5, y: 76.5 + Math.sin(time / 1500) * 0.5 },
  };
}

/** Bounded jointed gait from the same world clock; a stopped actor has planted feet. */
export function walkingPose(actor: Actor, clock: number) {
  if (!actor.tween) return { swing: 0, leftLift: 0, rightLift: 0, bob: 0 };
  const phase = Math.max(
    0,
    Math.min(
      1,
      (clock - actor.tween.start) / Math.max(1, actor.tween.duration),
    ),
  );
  if (phase === 0 || phase === 1)
    return { swing: 0, leftLift: 0, rightLift: 0, bob: 0 };
  const distance = Math.hypot(
    (actor.at.x - actor.tween.from.x) * 10,
    (actor.at.y - actor.tween.from.y) * 6,
  );
  const envelope = Math.sin(Math.PI * phase);
  const step = Math.sin((distance * Math.PI) / 28);
  return {
    swing: step * 18 * envelope,
    leftLift: Math.max(0, step) * 9 * envelope,
    rightLift: Math.max(0, -step) * 9 * envelope,
    bob: Math.abs(step) * 2 * envelope,
  };
}
/** A bend point for articulated limbs, using two rigid segment lengths. */
export function bendJoint(
  from: [number, number],
  to: [number, number],
  upper: number,
  lower: number,
  side = 1,
): [number, number] {
  const dx = to[0] - from[0],
    dy = to[1] - from[1],
    distance = Math.max(0.001, Math.hypot(dx, dy));
  const reach = Math.max(
    Math.abs(upper - lower) + 0.001,
    Math.min(upper + lower - 0.001, distance),
  );
  const along = (upper * upper - lower * lower + reach * reach) / (2 * reach);
  const perpendicular =
    Math.sqrt(Math.max(0, upper * upper - along * along)) * side;
  return [
    from[0] + (dx / distance) * along - (dy / distance) * perpendicular,
    from[1] + (dy / distance) * along + (dx / distance) * perpendicular,
  ];
}
