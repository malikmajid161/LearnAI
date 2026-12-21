// Coordinates automatic demonstrations with each recording's duration. Owner: Majid.
export type DemonstrationStep =
  | "observeAction"
  | "prepareAction"
  | "performAction"
  | "inspectAction";

/** Guided time ends in a held result; experiments may replay without advancing narration. */
export function directionAt(
  clock: number,
  duration: number,
  experiment = false,
) {
  const length = Math.max(1, duration);
  const elapsed = experiment
    ? Math.max(0, clock) % length
    : Math.min(length, Math.max(0, clock));
  const progress = elapsed / length;
  const step = Math.min(3, Math.floor(progress * 4));
  const keys: DemonstrationStep[] = [
    "observeAction",
    "prepareAction",
    "performAction",
    "inspectAction",
  ];
  return { progress, step, key: keys[step], motionClock: progress * 10000 };
}
