import { expect, test } from "vitest";
import { mergeProgress } from "../src/merge";

const json = JSON.stringify;

test("work done on either device is kept", () => {
  expect(mergeProgress({ a: "complete" }, { b: "complete" })).toEqual({
    a: "complete",
    b: "complete",
  });
});

test("chapter 1 keeps the best score and the newest attempt", () => {
  const good = { correct: 18, total: 20, at: "2026-12-01T00:00:00Z" };
  const bad = { correct: 5, total: 20, at: "2026-12-10T00:00:00Z" };
  const merged = mergeProgress(
    { "ch1.quiz": json({ best: good, last: good, attempts: 1 }) },
    { "ch1.quiz": json({ best: bad, last: bad, attempts: 3 }) },
  );
  expect(JSON.parse(merged["ch1.quiz"])).toEqual({ best: good, last: bad, attempts: 3 });
});

test("chapter 2 unions attempts, sections and activities", () => {
  const one = { id: "one", submittedAt: "2026-12-01T00:00:00Z" },
    two = { id: "two", submittedAt: "2026-12-02T00:00:00Z" };
  const merged = mergeProgress(
    { ch2: json({ attempts: [two], sections: { "2.1": [1] }, activities: { "2.1": true } }) },
    { ch2: json({ attempts: [one, two], sections: { "2.1": [0] }, activities: { "2.1": false } }) },
  );
  expect(JSON.parse(merged.ch2)).toEqual({
    attempts: [one, two],
    sections: { "2.1": [0, 1] },
    activities: { "2.1": true },
  });
});

test("timestamped entries keep the newer one in either direction", () => {
  const old = json({ score: 0.4, at: 1 }),
    fresh = json({ score: 0.9, at: 2 });
  expect(mergeProgress({ q: old }, { q: fresh }).q).toBe(fresh);
  expect(mergeProgress({ q: fresh }, { q: old }).q).toBe(fresh);
});

test("merging twice changes nothing", () => {
  const local = { q: json({ at: 5 }), a: "complete" },
    remote = { q: json({ at: 3 }) };
  const once = mergeProgress(local, remote);
  expect(mergeProgress(once, once)).toEqual(once);
});
