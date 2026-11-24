export type Page = "home" | "chapter" | "lesson" | "activity" | "quiz";
export function pageHash(page: Page): string {
  return {
    home: "#/home",
    chapter: "#/chapter/1",
    lesson: "#/lesson/1.1",
    activity: "#/chapter/1/activity",
    quiz: "#/chapter/1/quiz",
  }[page];
}
export function readPage(hash: string): Page {
  if (hash === "#/chapter/1") return "chapter";
  if (hash === "#/lesson/1.1") return "lesson";
  if (hash === "#/chapter/1/quiz") return "quiz";
  if (hash === "#/chapter/1/activity") return "activity";
  return "home";
}
