import { isTeacherPreview } from "../../../../app/src/features/access/teacher-preview";
import { readAccessSession, type AccessSession } from "../../../../app/src/features/access/preview-access";
/** Anonymous browser-preview summary; the Progress module owns student records. */
export interface PreviewResult {
  correct: number;
  total: number;
  at: string;
}
export interface PreviewSummary {
  last: PreviewResult;
  best: PreviewResult;
  attempts: number;
}
const key = "learnai.preview.chapter-1.quiz.v2";
export function chapterOneQuizKey(session: AccessSession | null) {
  return session ? key + "." + JSON.stringify([session.classId, session.role, session.id]) : key;
}
/** Read Preview Results at this module boundary. */
export function readPreviewResults(session = readAccessSession()): PreviewSummary | null {
  if (isTeacherPreview(session)) return null;
  try {
    const value = JSON.parse(localStorage.getItem(chapterOneQuizKey(session)) ?? "null");
    if (!value || !Number.isInteger(value.attempts) || value.attempts < 1)
      return null;
    for (const item of [value.last, value.best]) {
      if (
        !item ||
        !Number.isInteger(item.total) ||
        item.total < 1 ||
        item.total > 20 ||
        !Number.isInteger(item.correct) ||
        item.correct < 0 ||
        item.correct > item.total ||
        typeof item.at !== "string" ||
        !Number.isFinite(Date.parse(item.at))
      )
        return null;
    }
    if (value.best.correct / value.best.total < value.last.correct / value.last.total) return null;
    return value as PreviewSummary;
  } catch {
    return null;
  }
}
/** Record Preview Result at this module boundary. */
export function recordPreviewResult(
  previous: PreviewSummary | null,
  result: { correct: number; total: number },
): PreviewSummary {
  const last = {
    correct: result.correct,
    total: result.total,
    at: new Date().toISOString(),
  };
  const best =
    previous &&
    previous.best.correct / previous.best.total >= last.correct / last.total
      ? previous.best
      : last;
  return { last, best, attempts: (previous?.attempts ?? 0) + 1 };
}
/** Save Preview Results at this module boundary. */
export function savePreviewResults(summary: PreviewSummary) {
  if (isTeacherPreview()) return;
  try {
    localStorage.setItem(chapterOneQuizKey(readAccessSession()), JSON.stringify(summary));
  } catch {
    /* Keep the in-memory result when browser storage is unavailable. */
  }
}
