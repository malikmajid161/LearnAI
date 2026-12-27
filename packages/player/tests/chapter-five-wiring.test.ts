// Checks that Chapter 5 is registered and stays locked until it is opened. Owner: Majid.
import { expect, test } from "vitest";
import { guidedLessons } from "../../../app/src/features/guided-learning/catalog";
import { readPage } from "../../../app/src/navigation";
import { forward, wateringNetwork } from "../../../app/src/features/guided-learning/neural";
import { calculateScene, initialSettings } from "../../../app/src/features/guided-learning/scene-state";

test("lessons 5.1 and 5.2 are registered with matching strings and durations", () => {
  const five = guidedLessons.filter((lesson) => lesson.chapter === 5);
  expect(five.map((lesson) => lesson.id)).toEqual(["5.1", "5.2"]);
  for (const lesson of five) {
    expect(lesson.sections).toHaveLength(8);
    expect(lesson.durations).toHaveLength(8);
    for (const section of lesson.sections) {
      expect(lesson.strings[section.title].en).toBeTruthy();
      expect(lesson.strings[section.narration].ur).toBeTruthy();
    }
  }
});

test("Chapter 5 stays locked by default and opens on request", () => {
  expect(readPage("#/lesson/5.1")).toBe("locked-lesson");
  expect(readPage("#/chapter/5")).toBe("locked-chapter");
  expect(readPage("#/lesson/5.1", true)).toBe("guided-course");
  expect(readPage("#/chapter/5/quiz", true)).toBe("guided-course");
  expect(readPage("#/lesson/5.3", true)).toBe("locked-lesson");
});

test("the narrated numbers match the computed network", () => {
  const pass = forward(wateringNetwork(), [0.8, 0.5]);
  expect(pass.sums[0][0].toFixed(2)).toBe("0.30");
  expect(pass.outputs[1][0].toFixed(2)).toBe("0.57");
  expect(pass.outputs[2][0].toFixed(2)).toBe("0.55");
  const changed = wateringNetwork();
  changed.layers[1].weights[0][0] = 1.6;
  expect(forward(changed, [0.8, 0.5]).outputs[2][0].toFixed(2)).toBe("0.69");
  expect(calculateScene("neural", initialSettings).metrics[0].value).toBe("0.55");
});
