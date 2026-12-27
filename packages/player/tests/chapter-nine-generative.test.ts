// Checks the Chapter 9 generator, prompt checklist and draft checks, and registration. Owner: Majid.
import { expect, test } from "vitest";
import { guidedLessons } from "../../../app/src/features/guided-learning/catalog";
import { readPage } from "../../../app/src/navigation";
import { brief, draftProblems, factProblems, generate, privateDetails, promptScore, promptSteps } from "../../../app/src/features/guided-learning/generative";

test("the lines and fact checks quoted in 9.1 are computed", () => {
  expect(generate(7)).toBe("the science fair is in the main hall");
  expect(factProblems(generate(7))).toEqual([]);
  expect(generate(4)).toBe("the book fair starts on thursday at ten");
  expect(factProblems(generate(4))).toContain("event");
  expect(generate(8)).toBe("the science fair starts on friday at nine");
  expect(new Set(factProblems(generate(8)))).toEqual(new Set(["day", "time"]));
  expect(generate(4)).toBe(generate(4));
});

test("the prompt scores quoted in 9.2 rise one part at a time", () => {
  expect(promptSteps.map(promptScore)).toEqual([0, 1, 2, 3, 4]);
  expect(privateDetails("call me on 0300-1234567")).toHaveLength(1);
  expect(privateDetails("make a poster for the science fair")).toHaveLength(0);
});

test("the draft check quoted in 9.3 finds only the unsupported claim", () => {
  expect(brief.day).toBe("thursday");
  expect(draftProblems("Science Fair, Thursday, 10 am, Main Hall. Free entry for all!")).toEqual(["unsupported claim"]);
  expect(draftProblems("Science Fair, Thursday, 10 am, Main Hall.")).toEqual([]);
});

test("lessons 9.1 to 9.3 are registered and locked by default", () => {
  const nine = guidedLessons.filter((lesson) => lesson.chapter === 9);
  expect(nine.map((lesson) => lesson.id)).toEqual(["9.1", "9.2", "9.3"]);
  for (const lesson of nine) expect(lesson.sections).toHaveLength(8);
  expect(readPage("#/lesson/9.1")).toBe("locked-lesson");
  expect(readPage("#/lesson/9.3", [9])).toBe("guided-course");
  expect(readPage("#/lesson/9.3", [5, 6])).toBe("locked-lesson");
});
