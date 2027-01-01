// Checks lesson position recovery and the shared speed list (FR-LES-003/005/007). Owner: Majid.
import { beforeEach, expect, test } from "vitest";
import { LESSON_SPEEDS, readLessonPosition, saveLessonPosition } from "../../../app/src/features/narrated-learning/lesson-position";

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  } as Storage;
});

test("a saved section is restored when it is still inside the lesson", () => {
  saveLessonPosition("5.1", 3);
  expect(readLessonPosition("5.1", 6)).toBe(3);
});

test("no saved section, a bad value or an out-of-range value start at the beginning", () => {
  expect(readLessonPosition("5.1", 6)).toBe(0);
  store.set("learnai.position.5.1", "abc");
  expect(readLessonPosition("5.1", 6)).toBe(0);
  store.set("learnai.position.5.1", "9");
  expect(readLessonPosition("5.1", 6)).toBe(0);
});

test("returning to the first section clears the saved position", () => {
  saveLessonPosition("5.1", 2);
  saveLessonPosition("5.1", 0);
  expect(readLessonPosition("5.1", 6)).toBe(0);
});

test("unavailable storage never throws", () => {
  (globalThis as unknown as { localStorage: unknown }).localStorage = {
    getItem: () => { throw new Error("blocked"); },
    setItem: () => { throw new Error("blocked"); },
    removeItem: () => { throw new Error("blocked"); },
  };
  expect(readLessonPosition("5.1", 6)).toBe(0);
  expect(() => saveLessonPosition("5.1", 2)).not.toThrow();
});

test("both players offer the same speeds, including normal speed", () => {
  expect(LESSON_SPEEDS).toContain(1);
  expect([...LESSON_SPEEDS]).toEqual([0.75, 1, 1.25, 1.5, 2]);
});
