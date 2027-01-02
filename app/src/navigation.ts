// Navigation implementation. Owner: Majid.
export const lessonTwoPracticeHash = "#/lesson/1.2/practice";

export type Page =
  | "lesson-practice"
  | "locked-lesson"
  | "locked-chapter"
  | "model-lab"
  | "training-lab"
  | "dataset-builder"
  | "image-training"
  | "tools-guide"
  | "final-project"
  | "revision"
  | "my-marks"
  | "guided-course"
  | "chapter-two"
  | "lesson-two"
  | "lesson-three"
  | "lesson-two-activity"
  | "home"
  | "chapter"
  | "lesson"
  | "activity"
  | "quiz";
/** Page Hash at this module boundary. */
export function pageHash(page: Page): string {
  return {
    "lesson-practice": "#/lesson/1.1/quiz",
    "locked-lesson": "#/lesson/5.1",
    "locked-chapter": "#/chapter/5",
    "model-lab": "#/model-lab",
    "training-lab": "#/training-lab",
    "dataset-builder": "#/dataset-builder",
    "image-training": "#/image-training",
    "tools-guide": "#/ai-tools",
    "final-project": "#/final-project",
    revision: "#/revision",
    "my-marks": "#/my-marks",
    "guided-course": "#/chapter/3",
    "lesson-two": "#/lesson/1.2",
    "lesson-three": "#/lesson/1.3",
    "lesson-two-activity": "#/lesson/1.2/activity",
    "chapter-two": "#/chapter/2",
    home: "#/home",
    chapter: "#/chapter/1",
    lesson: "#/lesson/1.1",
    activity: "#/chapter/1/activity",
    quiz: "#/chapter/1/quiz",
  }[page];
}
/** Lessons that are built; a chapter listed here still needs narration recorded and Urdu reviewed before it opens. */
export const BUILT_LESSONS: Readonly<Record<number, number>> = { 5: 2, 6: 2, 8: 2, 9: 3, 10: 3 };
/** Built chapters that are currently open to learners. Keep empty until a chapter passes review. */
export const OPEN_BUILT_CHAPTERS: readonly number[] = [];
/** Read Page at this module boundary. */
export function readPage(hash: string, open: readonly number[] = OPEN_BUILT_CHAPTERS): Page {
  hash = hash.replace(/(\/activity)\/[a-z0-9-]+$/, "$1");
  for (const chapter of open) {
    const lessons = BUILT_LESSONS[chapter] ?? 0;
    if (
      lessons &&
      new RegExp(
        `^#/(?:chapter/${chapter}(?:/quiz)?|lesson/${chapter}\\.[1-${lessons}](?:/(?:practice|activity|quiz))?)$`,
      ).test(hash)
    )
      return "guided-course";
  }
  if (/^#\/lesson\/1\.3(?:\/(?:activity|quiz|practice))?$/.test(hash)) return "lesson-three";
  if (/^#\/lesson\/(?:[5-9]|10)\.[123](?:\/(?:activity|quiz|practice))?$/.test(hash)) return "locked-lesson";
  if (hash === "#/lesson/1.1/quiz") return "lesson-practice";
  if (/^#\/(?:chapter\/(?:[5-9]|10)(?:\/.*)?|lesson\/(?:[5-9]|10)\..*)$/.test(hash)) return "locked-chapter";
  if (hash === pageHash("model-lab")) return "model-lab";
  if (hash === pageHash("training-lab")) return "training-lab";
  if (hash === pageHash("dataset-builder")) return "dataset-builder";
  if (hash === pageHash("image-training")) return "image-training";
  if (hash === pageHash("tools-guide")) return "tools-guide";
  if (hash === pageHash("final-project")) return "final-project";
  if (hash === pageHash("revision")) return "revision";
  if (hash === pageHash("my-marks")) return "my-marks";
  if (
    /^#\/(?:chapter\/[34](?:\/quiz)?|lesson\/[34]\.[123](?:\/(?:practice|activity|quiz))?)$/.test(
      hash,
    )
  )
    return "guided-course";
  if (
    /^#\/(?:chapter\/2(?:\/quiz)?|lesson\/2\.(?:0|[123])(?:\/(?:activity|quiz))?)$/.test(
      hash,
    )
  )
    return "chapter-two";
  if (hash === pageHash("lesson-two-activity")) return "lesson-two-activity";
  if (hash === pageHash("lesson-two") || hash === lessonTwoPracticeHash)
    return "lesson-two";
  if (hash === "#/lesson/1.1/practice" || hash === "#/lesson/1.1/activity") return "activity";
  if (hash === "#/chapter/1") return "chapter";
  if (
    hash === "#/lesson/1.1" ||
    (import.meta.env.DEV && hash === "#/lesson/1.1/preview")
  )
    return "lesson";
  if (hash === "#/chapter/1/quiz") return "quiz";
  if (hash === "#/chapter/1/activity") return "activity";
  return "home";
}
