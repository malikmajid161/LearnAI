import { CHAPTER_FIVE_OPEN, CHAPTER_SIX_OPEN } from "../../navigation";
import { isTeacherPreview } from "./teacher-preview";
import { readAccessSession, type AccessSession } from "./preview-access";
import { pendingChapterOneLessons, clearChapterOneLearning } from "../../../../chapters/ch01_what_is_ai/ui/learning-progress";
import { chapterOneQuizKey, readPreviewResults } from "../../../../chapters/ch01_what_is_ai/ui/quiz/preview-results";
import { progressKey, readProgress } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/progress/store";
import { lessons } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/content";
import { guidedLessons } from "../guided-learning/catalog";
import { practiceActivities } from "../chapter-practice/catalog";

export const chapterLessons = [
  ["1.1", "1.2", "1.3"],
  ["2.0", ...lessons.map(({ id }) => id)],
  guidedLessons.filter(({ chapter }) => chapter === 3).map(({ id }) => id),
  guidedLessons.filter(({ chapter }) => chapter === 4).map(({ id }) => id),
  // Chapter 5 counts toward progress only once it is opened (see navigation.ts).
  ...(CHAPTER_FIVE_OPEN
    ? [guidedLessons.filter(({ chapter }) => chapter === 5).map(({ id }) => id)]
    : []),
  ...(CHAPTER_SIX_OPEN
    ? [guidedLessons.filter(({ chapter }) => chapter === 6).map(({ id }) => id)]
    : []),
];
export const lessonCount = chapterLessons.flat().length;
type Entry = { score?: number; at: number };

function entryPrefix(session: AccessSession | null) {
  return "learnai.dashboard.v1." + JSON.stringify(
    session ? [session.classId, session.role, session.id] : ["preview"],
  ) + ".";
}

const quizResultPrefix = "learnai.mixed-quiz.result.v1.";
function quizResultOwner(session: AccessSession | null) {
  return quizResultPrefix + JSON.stringify(
    session ? [session.classId, session.role, session.id] : ["preview"],
  ) + ".";
}
/** Where one student's last submitted lesson quiz is kept for review. */
export function quizResultKey(session: AccessSession | null, lesson: string, bankVersion: string) {
  return quizResultOwner(session) + lesson + "." + bankVersion;
}

export function recordCourseProgress(scope: string, score?: number) {
  if (isTeacherPreview()) return true;
  try {
    const key = entryPrefix(readAccessSession()) + scope;
    if (score === undefined && localStorage.getItem(key)) return true;
    localStorage.setItem(key, JSON.stringify({ score, at: Date.now() }));
    return true;
  } catch {
    // Storage can be unavailable in restricted browser sessions.
    return false;
  }
}

/** Keep each chapter-quiz attempt as its own entry, so history survives retakes and device merges. */
export function recordCourseAttempt(chapter: number, score: number) {
  return recordCourseProgress(`attempt.${chapter}.${crypto.randomUUID()}`, score);
}

export function courseAttempts(chapter: number, session = readAccessSession()) {
  if (isTeacherPreview(session)) return [];
  const prefix = entryPrefix(session) + `attempt.${chapter}.`;
  const attempts: { score: number; at: number }[] = [];
  const add = (raw: string | null) => {
    try {
      const value: Entry | null = JSON.parse(raw ?? "null");
      if (typeof value?.score === "number") attempts.push({ score: value.score, at: value.at });
    } catch {
      /* Skip a damaged entry. */
    }
  };
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(prefix)) add(localStorage.getItem(key));
    }
    // Older builds kept only the latest score for chapters 3 and 4.
    if (!attempts.length && chapter > 2) add(localStorage.getItem(entryPrefix(session) + "quiz." + chapter));
  } catch {
    // Storage can be unavailable in restricted browser sessions.
  }
  return attempts;
}

export function courseProgressScore(scope: string, session = readAccessSession()): number | undefined {
  if (isTeacherPreview(session)) return undefined;
  try {
    const value: Entry | null = JSON.parse(localStorage.getItem(entryPrefix(session) + scope) ?? "null");
    return typeof value?.score === "number" ? value.score : undefined;
  } catch {
    return undefined;
  }
}

export function courseProgressEntry(scope: string, session = readAccessSession()) {
  if (isTeacherPreview(session)) return undefined;
  try {
    const value: Entry | null = JSON.parse(localStorage.getItem(entryPrefix(session) + scope) ?? "null");
    return typeof value?.score === "number" && typeof value.at === "number" ? { score: value.score, at: value.at } : undefined;
  } catch {
    return undefined;
  }
}

export function courseProgress(session = readAccessSession()) {
  if (isTeacherPreview(session)) return { completed: new Set<string>(), quizzes: [], latestQuiz: undefined, activities: 0, completedActivities: new Set<string>(), completedExtraActivities: new Set<string>() };
  const prefix = entryPrefix(session);
  function entry(scope: string): Entry | null {
    try {
      return JSON.parse(localStorage.getItem(prefix + scope) ?? "null");
    } catch {
      return null;
    }
  }
  const pending = pendingChapterOneLessons(session);
  const dataProgress = readProgress(session);
  const completed = new Set<string>(chapterLessons[0].filter(
    (id) => !pending.some((item) => item === id),
  ));
  const dataSectionCounts = [
    { id: "2.0", sections: 1 },
    ...lessons.map(({ id, sections }) => ({ id, sections: sections.length })),
  ];
  for (const { id, sections } of dataSectionCounts) {
    if (Array.from({ length: sections }, (_, index) => index)
      .every((index) => dataProgress.sections[id]?.includes(index))) completed.add(id);
  }
  for (const lesson of guidedLessons) {
    if (lesson.sections.every((section) => entry("section." + section.id))) completed.add(lesson.id);
  }
  const firstQuiz = readPreviewResults(session)?.last;
  const secondQuiz = dataProgress.attempts.filter(({ scope }) => scope === "chapter").at(-1);
  const quizzes = [
    firstQuiz && { score: firstQuiz.correct / firstQuiz.total, at: Date.parse(firstQuiz.at) },
    secondQuiz && { score: secondQuiz.raw, at: Date.parse(secondQuiz.submittedAt) },
    entry("quiz.3"),
    entry("quiz.4"),
  ].flatMap((quiz) => quiz?.score === undefined ? [] : [{ score: quiz.score, at: quiz.at }]);
  const latestQuiz = [...quizzes].sort((a, b) => b.at - a.at)[0];
  const completedActivities = new Set(guidedLessons.filter(({ id }) => entry("activity." + id)).map(({ id }) => id));
  if (entry("activity.1.3")) completedActivities.add("1.3");
  const activities = Object.values(dataProgress.activities).filter(Boolean).length
    + Number(Boolean(entry("activity.1")))
    + Number(Boolean(entry("activity.1.3")))
    + guidedLessons.filter(({ id }) => completedActivities.has(id) || entry("practice." + id)).length;
  const completedExtraActivities = new Set(practiceActivities.filter(activity => entry("extra-activity." + activity.id)).map(activity => activity.id));
  return { completed, quizzes, latestQuiz, activities: activities + completedExtraActivities.size, completedActivities, completedExtraActivities };
}

export function resetCourseProgress(session = readAccessSession()) {
  if (isTeacherPreview(session)) return;
  const dataKey = progressKey(session);
  const prefix = entryPrefix(session);
  const keys = Array.from({ length: localStorage.length }, (_, index) => localStorage.key(index));
  for (const key of keys) {
    if (key && (key === dataKey || key.startsWith(dataKey + ".draft.") || key.startsWith(prefix) || key.startsWith(quizResultOwner(session)))) {
      localStorage.removeItem(key);
    }
  }
  clearChapterOneLearning(session);
  localStorage.removeItem(chapterOneQuizKey(session));
}
