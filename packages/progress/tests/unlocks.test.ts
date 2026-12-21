import { expect, test } from "vitest";
import {
  blockingChapter,
  hasRecordedPass,
  passedChaptersIn,
  recordChapterPass,
  type UnlockSession,
} from "../src/unlocks";

const passed = (...ids: number[]) => (n: number) => ids.includes(n);

test("a new student has only chapter 1 open", () => {
  expect(blockingChapter(1, "student", passed())).toBeNull();
  for (const n of [2, 3, 4])
    expect(blockingChapter(n, "student", passed())).toBe(1);
});

test("chapters open strictly in order", () => {
  expect(blockingChapter(2, "student", passed(1))).toBeNull();
  expect(blockingChapter(3, "student", passed(1))).toBe(2);
  expect(blockingChapter(4, "student", passed(1, 3))).toBe(2);
  expect(blockingChapter(4, "student", passed(1, 2, 3))).toBeNull();
});

test("teachers are never gated", () => {
  expect(blockingChapter(4, "teacher", passed())).toBeNull();
});

test("only chapter_passed events count", () => {
  expect(
    passedChaptersIn([
      { type: "quiz_submitted", data: { chapter: 2, score: 1 } },
      { type: "chapter_passed", data: { chapter: 3 } },
      null,
    ]),
  ).toEqual([3]);
  expect(passedChaptersIn("nonsense")).toEqual([]);
});

test("a pass belongs to one student only", () => {
  const data = new Map<string, string>();
  const store = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
  const a: UnlockSession = { role: "student", id: "a", classId: "c" };
  const b: UnlockSession = { role: "student", id: "b", classId: "c" };
  expect(recordChapterPass(store, a, 1)).toBe(true);
  expect(hasRecordedPass(store, a, 1)).toBe(true);
  expect(hasRecordedPass(store, b, 1)).toBe(false);
});


test("lesson practice cannot unlock a chapter even if incorrectly labelled as a pass", () => {
  expect(passedChaptersIn([
    { type: "chapter_passed", data: { chapter: 1, scope: "lesson", score: 1 } },
    { type: "chapter_passed", data: { chapter: 2, scope: "practice", score: 1 } },
    { type: "chapter_passed", data: { chapter: 3, scope: "chapter", score: .8 } },
  ])).toEqual([3]);
});
