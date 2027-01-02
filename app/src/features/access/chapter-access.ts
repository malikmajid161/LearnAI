// Connects stored quiz results to the Progress unlock rules.
import constants from "../../../../contracts/constants.json";
import {
  blockingChapter,
  hasRecordedPass,
  passedChaptersIn,
  recordChapterPass,
} from "@learnai/progress/unlocks";
import { chapterIsGranted, readGrants } from "@learnai/progress/grants";
import { readPreviewResults } from "../../../../chapters/ch01_what_is_ai/ui/quiz/preview-results";
import { readProgress } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/progress/store";
import { readAccessSession } from "./preview-access";
import { courseProgressScore } from "./course-progress";

/** Earned marks only: completion credit saved by older builds does not count as a pass. */
export function chapterPassed(chapter: number, session = readAccessSession()) {
  if (hasRecordedPass(localStorage, session, chapter)) return true;
  const pass = constants.PASS_THRESHOLD;
  if (chapter === 1) {
    const best = readPreviewResults(session)?.best;
    return Boolean(best && best.correct / best.total >= pass);
  }
  if (chapter === 2)
    return readProgress(session).attempts.some(
      (a) => a.scope === "chapter" && a.raw >= pass,
    );
  return (courseProgressScore("quiz." + chapter, session) ?? 0) >= pass;
}

export function chapterBlocker(chapter: number) {
  const session = readAccessSession();
  // A teacher grant (FR-ACC-007) opens that chapter without the earlier passes.
  if (session?.role === "student" && chapterIsGranted(readGrants(localStorage, session), chapter)) return null;
  return blockingChapter(chapter, session?.role ?? null, chapterPassed);
}

/** Persist passes as they happen, so a later failed retake cannot relock a chapter. */
export function watchChapterPasses() {
  const listen = (event: Event) => {
    for (const chapter of passedChaptersIn((event as CustomEvent).detail))
      recordChapterPass(localStorage, readAccessSession(), chapter);
  };
  window.addEventListener("learnai:quiz-outcomes", listen);
  return () => window.removeEventListener("learnai:quiz-outcomes", listen);
}
