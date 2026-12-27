// Checks the Chapter 8 text maths, retrieval rules and registration. Owner: Majid.
import { expect, test } from "vitest";
import { guidedLessons } from "../../../app/src/features/guided-learning/catalog";
import { readPage } from "../../../app/src/navigation";
import { decide, nextProbabilities, notices, retrieve, toIds, tokenize, unsupportedWords, vocabulary } from "../../../app/src/features/guided-learning/language";

test("the numbers quoted in the 8.1 narration are computed", () => {
  expect(tokenize("The library opens at nine")).toHaveLength(5);
  expect(toIds("the library opens at nine")).toEqual([0, 1, 2, 3, 4]);
  expect(vocabulary().get("nine")).toBe(4);
  const library = nextProbabilities("library");
  expect(library.map((p) => [p.next, p.count])).toEqual([["opens", 3], ["closes", 2], ["is", 1]]);
  expect(Math.round(library[0].probability * 100)).toBe(50);
  expect(Math.round(library[1].probability * 100)).toBe(33);
  expect(Math.round(library[2].probability * 100)).toBe(17);
  const at = nextProbabilities("at");
  expect(at[0].next).toBe("nine");
  expect(Math.round(at[0].probability * 100)).toBe(43);
  expect(() => toIds("the zebra")).toThrow("unknown_token");
  expect(() => nextProbabilities("zebra")).toThrow("no_examples");
});

test("the retrieval scores and decisions quoted in 8.2 are computed", () => {
  const scores = Object.fromEntries(retrieve("when does the library open on friday").map((s) => [s.id, s.score]));
  expect(scores).toEqual({ hours: 2, canteen: 1, rules: 1, lost: 0 });
  expect(decide("when does the library open on friday")).toEqual({ action: "answer", source: "hours" });
  expect(retrieve("when does it open")[0]).toEqual({ id: "canteen", score: 1 });
  expect(decide("when does it open").action).toBe("clarify");
  expect(unsupportedWords("friday 8 to 12", notices[0].text)).toEqual([]);
  expect(unsupportedWords("open until 5 on friday", notices[0].text)).toContain("5");
});

test("lessons 8.1 and 8.2 are registered and locked by default", () => {
  const eight = guidedLessons.filter((lesson) => lesson.chapter === 8);
  expect(eight.map((lesson) => lesson.id)).toEqual(["8.1", "8.2"]);
  for (const lesson of eight) expect(lesson.sections).toHaveLength(8);
  expect(readPage("#/lesson/8.1")).toBe("locked-lesson");
  expect(readPage("#/lesson/8.2", [8])).toBe("guided-course");
  expect(readPage("#/lesson/8.2", [5, 6])).toBe("locked-lesson");
});
