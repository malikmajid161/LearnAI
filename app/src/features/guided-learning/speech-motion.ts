// Resolves mouth activity from measured recording energy, without invented speech. Owner: Majid.
import type { MouthPose } from "@learnai/stage/classroom";

/** Quiet, absent or muted audio closes the mouth; this is activity timing, not phoneme alignment. */
export function speechPose(
  energy: readonly number[] | undefined,
  clock: number,
  active: boolean,
  step = 80,
): MouthPose {
  if (!active || !energy || !Number.isFinite(clock) || clock < 0) return "rest";
  const level = energy[Math.floor(clock / step)] ?? 0;
  return level < 0.06
    ? "rest"
    : level < 0.2
      ? "closed"
      : level < 0.45
        ? "open"
        : level < 0.7
          ? "round"
          : "wide";
}
