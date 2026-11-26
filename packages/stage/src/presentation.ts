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
