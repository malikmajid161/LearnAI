// Checks locked-SRDS attempt rules without browser storage or unlock writes. Owner: Majid.
import { expect, test } from "vitest";
import {
  startAssessment,
  changeAssessmentResponse,
  submitAssessment,
  assessmentTimeRemaining,
  selectAssessmentItems,
  type AssessmentItem,
  type AssessmentOutcome,
} from "../src/assessment-policy";

const bank: AssessmentItem[] = Array.from({ length: 18 }, (_, i) => ({
  id: `item-${i}`,
  concept: i < 9 ? "ai" : "learned_program",
  difficulty: "easy",
  optionIds: ["a", "b"],
  correctOptionId: "a",
}));
const items = bank.slice(0, 10);
const start = (
  history: AssessmentOutcome[] = [],
  scope: "chapter" | "practice" = "chapter",
) =>
  startAssessment({
    id: "attempt",
    scope,
    items,
    history,
    now: 1000,
    durationMs: 60000,
  });
const answered = (count: number, history: AssessmentOutcome[] = []) => {
  let session = start(history);
  items.forEach((item, i) => {
    session = changeAssessmentResponse(
      session,
      item.id,
      i < count ? "a" : "b",
      2000 + i,
    );
  });
  return session;
};
const failure = submitAssessment(answered(0), 3000).outcome!;

test("coverage sampling uses unused items before repetition and preserves concept/difficulty quotas", () => {
  const quotas = [
    { concept: "ai", difficulty: "easy" as const, count: 3 },
    { concept: "learned_program", difficulty: "easy" as const, count: 3 },
  ];
  const original = JSON.stringify(bank);
  const first = selectAssessmentItems(bank, quotas, [], 7);
  const second = selectAssessmentItems(
    bank,
    quotas,
    first.items.map((item) => item.id),
    8,
  );
  const third = selectAssessmentItems(
    bank,
    quotas,
    [...first.items, ...second.items].map((item) => item.id),
    9,
  );
  expect(
    second.items.every(
      (item) => !first.items.some((prior) => prior.id === item.id),
    ),
  ).toBe(true);
  expect(third.freshCount).toBe(6);
  expect(second.items.filter((item) => item.concept === "ai")).toHaveLength(3);
  expect(second.replacementTargetMet).toBe(true);
  expect(selectAssessmentItems(bank, quotas, [], 7)).toEqual(first);
  expect(first.items.map((item) => item.id)).not.toEqual(
    second.items.map((item) => item.id),
  );
  expect(JSON.stringify(bank)).toBe(original);
  const exhausted = selectAssessmentItems(
    bank,
    quotas,
    bank.map((item) => item.id),
    10,
  );
  expect(exhausted.freshCount).toBe(0);
  expect(exhausted.replacementTargetMet).toBe(false);
});

test("invalid banks and impossible/duplicate coverage cannot start an assessment", () => {
  expect(() => selectAssessmentItems([], [], [], 1)).toThrow(
    "invalid_assessment_bank",
  );
  expect(() =>
    startAssessment({
      id: "x",
      scope: "chapter",
      items: [bank[0], bank[0]],
      history: [],
      now: 0,
      durationMs: 1,
    }),
  ).toThrow();
  expect(() =>
    selectAssessmentItems(
      bank,
      [{ concept: "ai", difficulty: "hard", count: 1 }],
      [],
      1,
    ),
  ).toThrow("insufficient_assessment_coverage");
  expect(() =>
    selectAssessmentItems(
      bank,
      [
        { concept: "ai", difficulty: "easy", count: 1 },
        { concept: "ai", difficulty: "easy", count: 1 },
      ],
      [],
      1,
    ),
  ).toThrow("invalid_assessment_coverage");
  expect(() =>
    startAssessment({
      id: "x",
      scope: "chapter",
      items,
      history: [],
      now: 0,
      durationMs: 0,
    }),
  ).toThrow("invalid_assessment_duration");
});

test("three failures offer the fourth completion attempt, with actual marks kept separate", () => {
  expect(start().number).toBe(1);
  expect(start([failure]).number).toBe(2);
  expect(start([failure, failure]).number).toBe(3);
  const fourth = answered(2, [failure, failure, failure]);
  expect(fourth).toMatchObject({ number: 4, mode: "completion" });
  const submitted = submitAssessment(fourth, 3000);
  expect(submitted.outcome).toMatchObject({
    actualScore: 0.2,
    awardedScore: 0.7,
    passed: true,
    mode: "completion",
  });
  expect(() => start([failure, failure, failure, submitted.outcome!])).toThrow(
    "chapter_already_passed",
  );
});

test("an earlier pass stays passed and practice never awards chapter credit", () => {
  const pass = submitAssessment(answered(7), 3000).outcome!;
  expect(pass.passed).toBe(true);
  expect(submitAssessment(answered(6), 3000).outcome?.passed).toBe(false);
  expect(() => start([pass, failure])).toThrow("chapter_already_passed");
  let practice = start([failure, failure, failure, pass], "practice");
  expect(practice).toMatchObject({ mode: "practice", deadline: null });
  for (const item of items)
    practice = changeAssessmentResponse(practice, item.id, "a", 2000);
  expect(submitAssessment(practice, 3000).outcome).toMatchObject({
    actualScore: 1,
    awardedScore: 0,
    passed: false,
  });
});

test("response history is immutable, records changed answers and rejects invalid choices", () => {
  const first = start();
  const one = changeAssessmentResponse(first, items[0].id, "a", 1500);
  const two = changeAssessmentResponse(one, items[0].id, "b", 2000);
  expect(first.responses).toEqual({});
  expect(two.changes).toEqual([
    { itemId: items[0].id, previous: null, response: "a", elapsedMs: 500 },
    { itemId: items[0].id, previous: "a", response: "b", elapsedMs: 1000 },
  ]);
  expect(changeAssessmentResponse(two, items[0].id, "b", 2100)).toBe(two);
  expect(() => changeAssessmentResponse(two, items[0].id, "bad", 2200)).toThrow(
    "invalid_assessment_response",
  );
  expect(() => changeAssessmentResponse(two, items[0].id, "a", 1900)).toThrow(
    "nonmonotonic_assessment_time",
  );
});

test("interruption preserves the original deadline and expiry submits recorded partial responses once", () => {
  const partial = changeAssessmentResponse(start(), items[0].id, "a", 2000);
  const restored = JSON.parse(JSON.stringify(partial));
  expect(assessmentTimeRemaining(restored, 5000)).toBe(56000);
  expect(assessmentTimeRemaining(restored, 62000)).toBe(0);
  expect(() => submitAssessment(restored, 5000)).toThrow(
    "incomplete_assessment",
  );
  expect(changeAssessmentResponse(restored, items[1].id, "a", 62000)).toBe(
    restored,
  );
  const submitted = submitAssessment(restored, 62000);
  expect(submitted.outcome).toMatchObject({
    correct: 1,
    available: 10,
    actualScore: 0.1,
    reason: "timeout",
    passed: false,
  });
  expect(submitAssessment(submitted, 63000)).toBe(submitted);
  expect(changeAssessmentResponse(submitted, items[1].id, "a", 63000)).toBe(
    submitted,
  );
});

test("an unfinished completion attempt earns no completion credit", () => {
  const fourth = changeAssessmentResponse(
    start([failure, failure, failure]),
    items[0].id,
    "a",
    2000,
  );
  expect(submitAssessment(fourth, 62000).outcome).toMatchObject({
    actualScore: 0.1,
    awardedScore: 0,
    passed: false,
  });
});
