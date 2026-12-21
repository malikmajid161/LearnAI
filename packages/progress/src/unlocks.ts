// Owns chapter unlock state. Quiz surfaces only report outcomes; this module decides what is open.
export interface UnlockSession {
  role: "student" | "teacher";
  id: string;
  classId: string;
}
type Store = Pick<Storage, "getItem" | "setItem">;

/** Chapters with playable content. Later chapters keep their existing placeholder. */
export const GATED_CHAPTERS = 4;

function passKey(session: UnlockSession | null, chapter: number) {
  return (
    "learnai.dashboard.v1." +
    JSON.stringify(
      session ? [session.classId, session.role, session.id] : ["preview"],
    ) +
    ".passed." +
    chapter
  );
}

export function recordChapterPass(
  store: Store,
  session: UnlockSession | null,
  chapter: number,
) {
  if (session?.role === "teacher") return true;
  if (!Number.isInteger(chapter) || chapter < 1) return false;
  try {
    store.setItem(passKey(session, chapter), "1");
    return true;
  } catch {
    return false;
  }
}

/** Extract passes from a quiz outcome batch. Lesson practice never unlocks anything. */
export function passedChaptersIn(events: unknown): number[] {
  if (!Array.isArray(events)) return [];
  return events.flatMap((event) =>
    event?.type === "chapter_passed" && event.data?.scope !== "lesson" && event.data?.scope !== "practice" && Number.isInteger(event.data?.chapter)
      ? [event.data.chapter as number]
      : [],
  );
}

export function hasRecordedPass(
  store: Store,
  session: UnlockSession | null,
  chapter: number,
) {
  try {
    return store.getItem(passKey(session, chapter)) === "1";
  } catch {
    return false;
  }
}

/** The first unpassed chapter before `chapter`, or null when `chapter` is open. */
export function blockingChapter(
  chapter: number,
  role: UnlockSession["role"] | null,
  passed: (chapter: number) => boolean,
): number | null {
  if (role !== "student" || chapter < 2 || chapter > GATED_CHAPTERS)
    return null;
  for (let previous = 1; previous < chapter; previous++)
    if (!passed(previous)) return previous;
  return null;
}
