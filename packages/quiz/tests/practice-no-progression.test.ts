// @vitest-environment jsdom
// FR-QUZ-001 evidence: a lesson practice check is recorded but never becomes a chapter assessment result. Owner: Majid.
import { beforeEach, expect, test, vi } from "vitest";
beforeEach(() => { vi.resetModules(); localStorage.clear(); sessionStorage.clear(); });

test("a recorded lesson practice adds no assessment result and no latest quiz", async () => {
  const progress = await import("../../../app/src/features/access/course-progress");
  const before = progress.courseProgress();
  expect(before.quizzes).toEqual([]);
  progress.recordCourseProgress("practice.2.1", 1);
  const after = progress.courseProgress();
  expect(progress.courseProgressScore("practice.2.1")).toBe(1);
  expect(after.quizzes).toEqual([]);
  expect(after.latestQuiz).toBeUndefined();
  expect(after.completed.has("2.1")).toBe(false);
});

test("practice never writes a chapter attempt", async () => {
  const progress = await import("../../../app/src/features/access/course-progress");
  progress.recordCourseProgress("practice.2.1", 0.4);
  expect(progress.courseAttempts(2)).toEqual([]);
  expect(progress.courseProgress().quizzes).toEqual([]);
});
