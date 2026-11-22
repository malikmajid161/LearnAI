import { expect, test } from "vitest";
import { LessonLab } from "../src/features/chapter-01/visual-learning/lab";
test("scripted and student actions use the same recognizer; replay restores evidence", () => {
  const lab = new LessonLab();
  for (const example of ["metal", "plastic", "swivel"])
    lab.action("teach", { example }, 0);
  const before = lab.snapshot();
  lab.action("test", { index: 2 }, 0);
  expect(lab.snapshot().model.prediction?.label).toBe("unknown");
  lab.modelAction({
    type: "teach",
    example: { id: "mouse", label: "mouse", features: [0.24, 0.1] },
  });
  lab.modelAction({ type: "test" });
  expect(lab.snapshot().model.prediction?.label).toBe("mouse");
  lab.restore(before);
  expect(lab.snapshot()).toEqual(before);
});
test("recorded demo timers stop on the actual simulation tick", () => {
  const lab = new LessonLab();
  lab.action("calculate", { kind: "small" }, 100);
  lab.tick(1000);
  expect(lab.snapshot().calculation?.robotStopped).toBeNull();
  lab.tick(1350);
  expect(lab.snapshot().calculation?.robotStopped).toBe(1250);
  lab.tick(2550);
  expect(lab.snapshot().history[0].childStopped).toBe(2450);
  lab.tick(9000);
  expect(lab.snapshot().history).toHaveLength(1);
});
