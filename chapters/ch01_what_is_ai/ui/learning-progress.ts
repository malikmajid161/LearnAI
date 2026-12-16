import { readAccessSession, type AccessSession } from "../../../app/src/features/access/preview-access";

const lessons = ["1.1", "1.2"] as const;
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
  const key = completionKey(lesson, readAccessSession());
  completedInMemory.add(key);
  try {
    localStorage.setItem(key, "complete");
  } catch {
    // Keep completion available in the current app session.
  }
}

export function pendingChapterOneLessons(session = readAccessSession()) {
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
  for (const lesson of lessons) {
    const key = completionKey(lesson, session);
    localStorage.removeItem(key);
    completedInMemory.delete(key);
  }
}
