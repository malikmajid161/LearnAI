import { isTeacherPreview } from "../../../../app/src/features/access/teacher-preview";
// Maintains the existing module state and persistence boundary. Owner: Majid.
import { readAccessSession } from "../../../../app/src/features/access/preview-access";
export interface Attempt {
  id: string;
  scope: string;
  startedAt: string;
  submittedAt: string;
  seconds: number;
  points: number;
  available: number;
  raw: number;
  awarded: number;
  completion: boolean;
  answers: Record<string, string[]>;
  concepts: Record<string, { correct: number; total: number }>;
}
export interface ChapterProgress {
  attempts: Attempt[];
  sections: Record<string, number[]>;
  activities: Record<string, boolean>;
}
const blank = (): ChapterProgress => ({
  attempts: [],
  sections: {},
  activities: {},
});
/** Progress Key at this module boundary. */
export function progressKey(s = readAccessSession()) {
  return `learnai.chapter2.${s?.classId ?? "local"}.${s?.id ?? "guest"}.v1`;
}
/** Read Progress at this module boundary. */
export function readProgress(session = readAccessSession()): ChapterProgress {
  if (isTeacherPreview(session)) return blank();
  try {
    const p = JSON.parse(localStorage.getItem(progressKey(session)) ?? "null");
    return p && Array.isArray(p.attempts) && p.sections && p.activities
      ? p
      : blank();
  } catch {
    return blank();
  }
}
/** Save Progress at this module boundary. */
export function saveProgress(p: ChapterProgress) {
  if (isTeacherPreview()) return true;
  try {
    localStorage.setItem(progressKey(), JSON.stringify(p));
    window.dispatchEvent(new Event("learnai:chapter2-progress"));
    return true;
  } catch {
    return false;
  }
}
/** Record Attempt at this module boundary. */
export function recordAttempt(a: Attempt) {
  const p = readProgress();
  if (!p.attempts.some((x) => x.id === a.id)) p.attempts.push(a);
  return saveProgress(p);
}
/** Mark Section at this module boundary. */
export function markSection(lesson: string, index: number) {
  const p = readProgress();
  p.sections[lesson] = [...new Set([...(p.sections[lesson] ?? []), index])];
  return saveProgress(p);
}
/** Mark Activity at this module boundary. */
export function markActivity(lesson: string) {
  const p = readProgress();
  p.activities[lesson] = true;
  return saveProgress(p);
}
/** Chapter Passed at this module boundary. */
export function chapterPassed(p = readProgress()) {
  return p.attempts.some((a) => a.scope === "chapter" && a.awarded >= 0.7);
}

export interface AssessmentDraft {
  id: string;
  scope: string;
  began: number;
  index: number;
  answers: Record<string, string[]>;
}
/** Read Draft at this module boundary. */
export function readDraft(scope: string): AssessmentDraft | null {
  if (isTeacherPreview()) return null;
  try {
    const d = JSON.parse(
      localStorage.getItem(progressKey() + ".draft." + scope) ?? "null",
    );
    return d && d.scope === scope && Number.isFinite(d.began) && d.answers
      ? d
      : null;
  } catch {
    return null;
  }
}
/** Save Draft at this module boundary. */
export function saveDraft(d: AssessmentDraft) {
  if (isTeacherPreview()) return true;
  try {
    localStorage.setItem(
      progressKey() + ".draft." + d.scope,
      JSON.stringify(d),
    );
    return true;
  } catch {
    return false;
  }
}
/** Clear Draft at this module boundary. */
export function clearDraft(scope: string) {
  if (isTeacherPreview()) return;
  try {
    localStorage.removeItem(progressKey() + ".draft." + scope);
  } catch {
    /* The completed attempt remains independently saved. */
  }
}
