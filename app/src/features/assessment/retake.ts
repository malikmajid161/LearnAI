// Reads the current student's attempts and lesson practice for the retake policy.
import { retakeState, TEACHER_AFTER, type ScoredAt } from "../../../../packages/quiz/src/retake-policy";
import { readProgress } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/progress/store";
import { chapterPassed } from "../access/chapter-access";
import { chapterLessons, courseAttempts, courseProgressEntry } from "../access/course-progress";
import { readAccessSession } from "../access/preview-access";

export function chapterAttempts(chapter: number, session = readAccessSession()): ScoredAt[] {
  if (chapter === 2)
    return readProgress(session).attempts
      .filter((a) => a.scope === "chapter")
      .map((a) => ({ score: a.raw, at: Date.parse(a.submittedAt) }))
      .filter((a) => Number.isFinite(a.at));
  return courseAttempts(chapter, session);
}

export function chapterRetake(chapter: number, session = readAccessSession()) {
  const student = session?.role === "student";
  return retakeState({
    attempts: student ? chapterAttempts(chapter, session) : [],
    lessons: chapterLessons[chapter - 1] ?? [],
    practice: (lesson) => courseProgressEntry("practice." + lesson, session),
    passed: chapterPassed(chapter, session),
  });
}

/** Chapters where this student has failed often enough that the teacher should step in. */
export function chaptersNeedingHelp(session = readAccessSession()) {
  return [1, 2, 3, 4].filter(
    (chapter) => !chapterPassed(chapter, session) && chapterAttempts(chapter, session).length >= TEACHER_AFTER,
  );
}
