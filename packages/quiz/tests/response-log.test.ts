// FR-QUZ-008 evidence: responses, response changes, timings, concepts and submission reason are all recorded. Owner: Majid.
import { expect, test } from "vitest";
import { createResponseLog } from "../src/response-log";

test("the record holds concepts, the final response, each change, time per item and the reason", () => {
  let t = 1000;
  const log = createResponseLog(() => t);
  const questions = [
    { id: "q1", concepts: ["ai"] },
    { id: "q2", concepts: ["data", "model"] },
  ];
  log.view("q1"); t += 4000;
  log.answer("q1", "a"); t += 1000;
  log.answer("q1", "c");
  log.view("q2"); t += 2500;
  log.answer("q2", "b");
  const record = log.build({ chapter: 1, attempt: 2, reason: "focus-limit", questions, answers: { q1: "c", q2: "b" } });
  expect(record.reason).toBe("focus-limit");
  expect(record.attempt).toBe(2);
  const [q1, q2] = record.items;
  expect(q1.changes.map((c) => [c.from, c.to])).toEqual([[null, "a"], ["a", "c"]]);
  expect(q1.finalResponse).toBe("c");
  expect(q1.msSpent).toBe(5000);
  expect(q2.concepts).toEqual(["data", "model"]);
  expect(q2.msSpent).toBe(2500);
});

test("repeating the same response is not a change, and an unanswered item is recorded as null", () => {
  const log = createResponseLog(() => 0);
  log.answer("q1", "a");
  log.answer("q1", "a");
  const record = log.build({ chapter: 1, attempt: 1, reason: "student", questions: [{ id: "q1", concepts: [] }, { id: "q2", concepts: [] }], answers: { q1: "a" } });
  expect(record.items[0].changes).toHaveLength(1);
  expect(record.items[1].finalResponse).toBeNull();
});
