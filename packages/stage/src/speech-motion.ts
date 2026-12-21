// Audio-cued mouth dimensions for the stage rig. Owner: Majid.
import type { MouthPose } from "./Mouth";

const shapes: Record<MouthPose, { width: number; height: number }> = {
  rest: { width: 0.075, height: 0.012 },
  closed: { width: 0.07, height: 0.006 },
  open: { width: 0.06, height: 0.055 },
  wide: { width: 0.09, height: 0.025 },
  round: { width: 0.035, height: 0.05 },
  teeth: { width: 0.075, height: 0.025 },
};

/** A missing audio cue returns to a resting mouth instead of inventing speech. */
export function mouthShape(pose: MouthPose = "rest") {
  return shapes[pose];
}
