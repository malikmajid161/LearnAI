// Lip sync implementation. Owner: Majid.
import type { MouthPose } from "@learnai/stage/mouth";
export interface MouthCue {
  at_ms: number;
  duration_ms: number;
  viseme: number;
}
// SAPI's US-English viseme groups, reduced to six original stage poses.
export function poseForViseme(id: number): MouthPose {
  if (id === 0) return "rest";
  if (id === 21) return "closed";
  if (id === 18 || id === 17) return "teeth";
  if ([3, 5, 7, 8, 10, 13, 16].includes(id)) return "round";
  if ([4, 6, 14, 15, 19].includes(id)) return "wide";
  return "open";
}
/** Mouth At at this module boundary. */
export function mouthAt(
  cues: readonly MouthCue[],
  elapsedMs: number,
): MouthPose {
  let low = 0,
    high = cues.length - 1,
    index = -1;
  while (low <= high) {
    const mid = (low + high) >>> 1;
    if (cues[mid].at_ms <= elapsedMs) {
      index = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  if (index < 0) return "rest";
  const cue = cues[index];
  if (elapsedMs >= cue.at_ms + cue.duration_ms) return "rest";
  return poseForViseme(cue.viseme);
}
