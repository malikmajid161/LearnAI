// Checks mouth activity against the packaged audio envelope. Owner: Majid.
import { expect, test } from "vitest";
import { speechPose } from "../src/features/guided-learning/speech-motion";

test("quiet, missing, muted and ended narration do not animate speech", () => {
  expect(speechPose(undefined, 80, true)).toBe("rest");
  expect(speechPose([0], 0, true)).toBe("rest");
  expect(speechPose([1], 0, false)).toBe("rest");
  expect(speechPose([1], 8000, true)).toBe("rest");
  expect(speechPose([1], NaN, true)).toBe("rest");
});
test("measured speech activity follows audio time instead of an unrelated mouth loop", () => {
  const energy = [0, 0.1, 0.3, 0.6, 0.9];
  expect(energy.map((_, i) => speechPose(energy, i * 80, true))).toEqual([
    "rest",
    "closed",
    "open",
    "round",
    "wide",
  ]);
  expect(speechPose(energy, 240, true)).toBe(speechPose(energy, 240, true));
});
