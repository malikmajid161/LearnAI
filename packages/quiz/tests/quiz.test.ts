import { expect, test } from "vitest";
import {
  createAttempt,
  answerQuestion,
  gradeAttempt,
  submitAttempt,
  type QuizBank,
} from "../src/index";
const bank: QuizBank = {
  schema_version: 1,
  chapter: 1,
  scope: "chapter",
  questions: Array.from({ length: 20 }, (_, i) => ({
    id: `1.Q.${i + 1}`,
    lesson: "1.1",
    type: "mcq",
    level: "chapter",
    concepts: ["ai"],
    stem: `q${i}`,
    options: [
      { id: "a", text: "yes" },
      { id: "b", text: "no" },
    ],
    correctOptionId: "a",
    explanation: "why",
  })),
};
function answered(n: number) {
  let s = createAttempt(bank, 1);
  for (const [i, q] of s.questions.entries())
    s = answerQuestion(s, q.id, i < n ? "a" : "b");
  return s;
}
test("exact chapter threshold, complete submission and no unlock storage", () => {
  expect(gradeAttempt(answered(13)).passed).toBe(false);
  expect(gradeAttempt(answered(14))).toMatchObject({
    passed: true,
    correct: 14,
    total: 20,
    score: 0.7,
  });
  expect(submitAttempt(createAttempt(bank, 2))).toBeNull();
  expect(submitAttempt(answered(14))?.map((e) => e.type)).toEqual([
    "quiz_submitted",
    "chapter_passed",
  ]);
  expect(submitAttempt(answered(13))?.map((e) => e.type)).toEqual([
    "quiz_submitted",
  ]);
  expect(submitAttempt(answered(20), "lesson")?.map((e) => e.type)).toEqual([
    "quiz_submitted",
  ]);
});
test("shuffle is seeded without changing source, all questions retained and answers editable", () => {
  const original = JSON.stringify(bank);
  const a = createAttempt(bank, 11),
    b = createAttempt(bank, 12);
  expect(a.questions.map((q) => q.id)).not.toEqual(
    b.questions.map((q) => q.id),
  );
  expect(a.questions.map((q) => q.id).sort()).toEqual(
    bank.questions.map((q) => q.id).sort(),
  );
  expect(createAttempt(bank, 11)).toEqual(a);
  const q = a.questions[0];
  const selected = answerQuestion(a, q.id, "a");
  expect(a.answers[q.id]).toBeUndefined();
  expect(answerQuestion(selected, q.id, "b").answers[q.id]).toBe("b");
  expect(answerQuestion(a, q.id, "bad")).toBe(a);
  expect(JSON.stringify(bank)).toBe(original);
});
