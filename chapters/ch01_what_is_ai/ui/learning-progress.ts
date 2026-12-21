import { isTeacherPreview } from "../../../app/src/features/access/teacher-preview";
import { readAccessSession, type AccessSession } from "../../../app/src/features/access/preview-access";

const lessons = ["1.1", "1.2", "1.3"] as const;
const completedInMemory = new Set<string>();

function completionKey(lesson: (typeof lessons)[number], session: AccessSession | null) {
  const student = session
    ? [session.classId, session.role, session.id]
    : ["preview"];
  return (
    "learnai.chapter-one.learning.v1." + JSON.stringify([...student, lesson])
  );
}

export function markChapterOneLessonComplete(lesson: (typeof lessons)[number]) {
  if (isTeacherPreview()) return true;
  const key = completionKey(lesson, readAccessSession());
  try {
    localStorage.setItem(key, "complete");
    completedInMemory.add(key);
    return true;
  } catch {
    // Existing lessons keep their session fallback; new lessons can report failed saves.
    if (lesson !== "1.3") completedInMemory.add(key);
    return false;
  }
}

export function pendingChapterOneLessons(session = readAccessSession()) {
  if (isTeacherPreview(session)) return [];
  return lessons.filter((lesson) => {
    const key = completionKey(lesson, session);
    if (completedInMemory.has(key)) return false;
    try {
      return localStorage.getItem(key) !== "complete";
    } catch {
      return true;
    }
  });
}

export function clearChapterOneLearning(session = readAccessSession()) {
  if (isTeacherPreview(session)) return;
  for (const lesson of lessons) {
    const key = completionKey(lesson, session);
    localStorage.removeItem(key);
    completedInMemory.delete(key);
  }
}
