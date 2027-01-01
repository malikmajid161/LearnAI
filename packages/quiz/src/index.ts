// Preserves this module public exports and scaffold entry point. Owner: Majid.
import constants from "../../../contracts/constants.json";
export * from "./assessment-policy";
export * from "./practical-rubric";
export interface Question {
  id: string;
  lesson: string;
  type: string;
  level: string;
  concepts: string[];
  stem: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanation: string;
}
export interface QuizBank {
  schema_version: number;
  chapter: number;
  scope: string;
  questions: Question[];
}
export interface Attempt {
  questions: Question[];
  answers: Record<string, string>;
  chapter: number;
  number: number;
}
function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
/** Create Attempt at this module boundary. */
export function createAttempt(
  bank: QuizBank,
  seed: number,
  number = 1,
): Attempt {
  let value = seed >>> 0;
  const random = () => {
    value = (Math.imul(1664525, value) + 1013904223) >>> 0;
    return value / 4294967296;
  };
  return {
    chapter: bank.chapter,
    number,
    answers: {},
    questions: shuffle(bank.questions, random).map((q) => ({
      ...q,
      options: shuffle(q.options, random),
    })),
  };
}
/** Answer Question at this module boundary. */
export function answerQuestion(
  attempt: Attempt,
  id: string,
  option: string,
): Attempt {
  if (
    !attempt.questions
      .find((q) => q.id === id)
      ?.options.some((o) => o.id === option)
  )
    return attempt;
  return { ...attempt, answers: { ...attempt.answers, [id]: option } };
}
/** Grade Attempt at this module boundary. */
export function gradeAttempt(attempt: Attempt) {
  const total = attempt.questions.length;
  const answered = attempt.questions.filter((q) =>
    q.options.some((o) => o.id === attempt.answers[q.id]),
  ).length;
  const correct = attempt.questions.filter(
    (q) => attempt.answers[q.id] === q.correctOptionId,
  ).length;
  return {
    total,
    answered,
    correct,
    score: total ? correct / total : 0,
    passed:
      total > 0 &&
      answered === total &&
      correct * 100 >= total * (constants.PASS_THRESHOLD * 100),
  };
}
/** Submit Attempt at this module boundary. */
export function submitAttempt(
  attempt: Attempt,
  scope: "lesson" | "chapter" = "chapter",
) {
  const result = gradeAttempt(attempt);
  if (result.answered !== result.total || !result.total) return null;
  const data = {
    chapter: attempt.chapter,
    scope,
    score: result.score,
    attempts: attempt.number,
    ...(scope === "lesson" ? { lesson: attempt.questions[0].lesson } : {}),
  };
  return [
    { type: "quiz_submitted" as const, data },
    ...(scope === "chapter" && result.passed
      ? [
          {
            type: "chapter_passed" as const,
            data: { chapter: attempt.chapter },
          },
        ]
      : []),
  ];
}
export * from "./retake-policy";
export * from "./attempt-selection";
export * from "./response-log";
