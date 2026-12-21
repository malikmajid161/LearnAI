// Verifies automatic demonstration ordering and narration-duration synchronisation. Owner: Majid.
import { expect, test } from "vitest";
import { directionAt } from "../src/features/guided-learning/direction";

test("action sequence follows the same recording position at different narration lengths", () => {
  for (const fraction of [0, 0.2, 0.4, 0.6, 0.8, 1]) {
    expect(directionAt(fraction * 20000, 20000)).toEqual(
      directionAt(fraction * 40000, 40000),
    );
  }
  expect(
    [0, 3000, 6000, 9000].map((clock) => directionAt(clock, 12000).key),
  ).toEqual([
    "observeAction",
    "prepareAction",
    "performAction",
    "inspectAction",
  ]);
});
test("guided demonstration holds its final result instead of looping back", () => {
  expect(directionAt(24000, 12000)).toEqual(directionAt(12000, 12000));
  expect(directionAt(12000, 12000).key).toBe("inspectAction");
  expect(directionAt(12000, 12000, true).key).toBe("observeAction");
  expect(directionAt(-100, 12000).progress).toBe(0);
});
