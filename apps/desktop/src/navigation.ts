export type Page = "home" | "chapter" | "lesson";
export function readPage(hash: string): Page {
  if (hash === "#/chapter/1") return "chapter";
  if (hash === "#/lesson/1.1") return "lesson";
  return "home";
}
