import { expect, test } from "vitest";
import {
  createPractice,
  practiceAction as act,
  roundScore,
  teachingPictures,
  testPictures,
  type Practice,
  type Answer,
} from "../src/features/chapter-01/activity/practice";
function run(state: Practice, id: string, guess: Answer) {
  state = act(state, { type: "choose", id });
  state = act(state, { type: "guess", answer: guess });
  return act(state, { type: "run" });
}
function firstChallenge() {
  let s = createPractice();
  for (const id of ["metal", "plastic", "mouse-example"])
    s = act(s, {
      type: "teach",
      id,
      label: id === "mouse-example" ? "mouse" : "usb",
    });
  s = run(s, "test-metal", "usb");
  s = run(s, "test-mouse", "mouse");
  return s;
}
test("cannot skip teaching; unseen test measurements differ from training", () => {
  const empty = createPractice();
  expect(act(empty, { type: "mission", number: 3 })).toEqual(empty);
  const unknown = run(empty, "test-metal", "unknown");
  expect(unknown.model.prediction?.label).toBe("unknown");
  expect(unknown.completed).toEqual([]);
  for (const q of testPictures)
    expect(
      teachingPictures.some((p) =>
        p.features.every((v, i) => v === q.features[i]),
      ),
    ).toBe(false);
  expect(firstChallenge().completed).toEqual([0]);
});
test("observe actual wrong answer, fix its source label, then demonstrate recovery", () => {
  let s = act(firstChallenge(), { type: "mission", number: 1 });
  const unchanged = act(s, { type: "relabel", id: s.corruptId!, label: "usb" });
  expect(unchanged).toEqual(s);
  s = run(s, "test-metal", "usb");
  expect(s.model.prediction?.label).toBe("mouse");
  expect(s.mistake?.predicted).toBe("mouse");
  s = act(s, { type: "relabel", id: s.corruptId!, label: "usb" });
  expect(s.model.prediction).toBeNull();
  s = run(s, "test-metal", "usb");
  expect(s.model.prediction?.label).toBe("usb");
  expect(s.completed).toEqual([0, 1]);
});
test("removing/restoring actual evidence changes output through three observed runs", () => {
  let s = createPractice(2, [0, 1]);
  s = run(s, "test-mouse", "mouse");
  expect(s.coverage).toBe(1);
  s = act(s, { type: "coverage-remove" });
  s = run(s, "test-mouse", "unknown");
  expect(s.model.prediction?.label).toBe("unknown");
  expect(s.coverage).toBe(3);
  s = act(s, { type: "coverage-restore" });
  s = run(s, "test-mouse", "mouse");
  expect(s.coverage).toBe(5);
  expect(s.completed).toContain(2);
});
test("unseen test starts at 4/5, distinguishes student agreement, and improves to 5/5 after new evidence", () => {
  let s = createPractice(3, [0, 1, 2]);
  for (const p of testPictures)
    s = run(s, p.id, p.id === "test-compact" ? "unknown" : p.label);
  expect(roundScore(s)).toMatchObject({ correct: 4, agreement: 5, total: 5 });
  expect(s.completed).not.toContain(3);
  s = act(s, { type: "teach", id: "compact-example", label: "usb" });
  expect(roundScore(s).total).toBe(0);
  for (const p of testPictures) s = run(s, p.id, p.label);
  expect(roundScore(s)).toMatchObject({ correct: 5, agreement: 5, total: 5 });
  expect(s.rounds.map((r) => r.correct)).toEqual([4, 5]);
  expect(s.completed).toContain(3);
});
