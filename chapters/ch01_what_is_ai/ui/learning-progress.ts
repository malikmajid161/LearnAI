import { readAccessSession } from "../../../app/src/features/access/preview-access";

const lessons = ["1.1", "1.2"] as const;
const completedInMemory = new Set<string>();

function completionKey(lesson: (typeof lessons)[number]) {
  const session = readAccessSession();
  const student = session
    ? [session.classId, session.role, session.id]
    : ["preview"];
  return (
    "learnai.chapter-one.learning.v1." + JSON.stringify([...student, lesson])
  );
}

export function markChapterOneLessonComplete(lesson: (typeof lessons)[number]) {
  const key = completionKey(lesson);
  completedInMemory.add(key);
  try {
    localStorage.setItem(key, "complete");
  } catch {
    // Keep completion available in the current app session.
  }
}

export function pendingChapterOneLessons() {
  return lessons.filter((lesson) => {
    const key = completionKey(lesson);
    if (completedInMemory.has(key)) return false;
    try {
      return localStorage.getItem(key) !== "complete";
    } catch {
      return true;
    }
  });
}
