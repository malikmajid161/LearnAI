// Navigation implementation. Owner: Majid.
export type Page =
  | "guided-course"
  | "chapter-two"
  | "lesson-two"
  | "lesson-practice"
  | "home"
  | "chapter"
  | "lesson"
  | "activity"
  | "quiz";
/** Page Hash at this module boundary. */
export function pageHash(page: Page): string {
  return {
    "guided-course": "#/chapter/3",
    "lesson-two": "#/lesson/1.2",
    "lesson-practice": "#/lesson/1.1/practice",
    "chapter-two": "#/chapter/2",
    home: "#/home",
    chapter: "#/chapter/1",
    lesson: "#/lesson/1.1",
    activity: "#/chapter/1/activity",
    quiz: "#/chapter/1/quiz",
  }[page];
}
/** Read Page at this module boundary. */
export function readPage(hash: string): Page {
  if (
    /^#\/(?:chapter\/[34](?:\/quiz)?|lesson\/[34]\.[123](?:\/practice)?)$/.test(
      hash,
    )
  )
    return "guided-course";
  if (
    /^#\/(?:chapter\/2(?:\/quiz)?|lesson\/2\.[123](?:\/(?:activity|quiz))?)$/.test(
      hash,
    )
  )
    return "chapter-two";
  if (hash === "#/lesson/1.2") return "lesson-two";
  if (hash === "#/lesson/1.1/practice") return "lesson-practice";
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

let playLessonTwoOnArrival = false;

export function advanceToLessonTwo() {
  playLessonTwoOnArrival = true;
  window.location.hash = pageHash("lesson-two");
}

export function consumeLessonTwoAutoplay() {
  const autoplay = playLessonTwoOnArrival;
  playLessonTwoOnArrival = false;
  return autoplay;
}
