/** One place for lesson transport settings and the "where was I" position, shared by both lesson players. */
import { isTeacherPreview } from "../access/teacher-preview";

/** The same speed choices in every lesson player. */
export const LESSON_SPEEDS = [0.75, 1, 1.25, 1.5, 2] as const;

const PREFIX = "learnai.position.";

/** Reads the saved section number, or 0 when nothing valid is saved. */
export function readLessonPosition(lessonId: string, sectionCount: number) {
  try {
    const saved = Number(localStorage.getItem(PREFIX + lessonId));
    return Number.isInteger(saved) && saved > 0 && saved < sectionCount
      ? saved
      : 0;
  } catch {
    return 0;
  }
}

/** Remembers the section so the learner can return to it; never throws. */
export function saveLessonPosition(lessonId: string, section: number) {
  if (isTeacherPreview()) return;
  try {
    if (section > 0) localStorage.setItem(PREFIX + lessonId, String(section));
    else localStorage.removeItem(PREFIX + lessonId);
  } catch {
    // Storage can be unavailable in restricted browser sessions.
  }
}
