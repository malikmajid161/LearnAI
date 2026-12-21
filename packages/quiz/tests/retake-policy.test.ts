import { describe, expect, it } from "vitest";
import { retakeState, rotateByGroup } from "../src/retake-policy";

const lessons = ["3.1", "3.2", "3.3"];
const fail = (at: number) => ({ score: 0.4, at });
const state = (
  attempts: { score: number; at: number }[],
  practice: Record<string, { score: number; at: number }> = {},
  passed = false,
) => retakeState({ attempts, lessons, passed, passMark: 0.7, practice: (id) => practice[id] });

describe("retakeState", () => {
  it("lets a first attempt start", () => expect(state([]).blocked).toBe(false));
  it("asks for one lesson after the first fail", () =>
    expect(state([fail(10)])).toMatchObject({ blocked: true, needed: 1, done: 0 }));
  it("opens once a practice quiz is passed after the fail", () =>
    expect(state([fail(10)], { "3.2": { score: 0.8, at: 11 } }).blocked).toBe(false));
  it("ignores practice done before the fail", () =>
    expect(state([fail(10)], { "3.2": { score: 1, at: 9 } }).blocked).toBe(true));
  it("ignores failed practice", () =>
    expect(state([fail(10)], { "3.2": { score: 0.5, at: 11 } }).blocked).toBe(true));
  it("asks for two lessons after two fails", () =>
    expect(state([fail(10), fail(20)], { "3.2": { score: 1, at: 21 } })).toMatchObject({ blocked: true, needed: 2, done: 1 }));
  it("flags the teacher after three fails, never needing more than the chapter has", () =>
    expect(state([fail(1), fail(2), fail(3), fail(4), fail(5)])).toMatchObject({ needed: 3, needsTeacher: true }));
  it("never blocks a chapter that was passed", () => {
    expect(state([fail(1), { score: 0.9, at: 2 }]).blocked).toBe(false);
    expect(state([fail(1)], {}, true).blocked).toBe(false);
  });
  it("suggests the weakest lesson first", () =>
    expect(state([fail(10)], { "3.1": { score: 0.6, at: 5 }, "3.2": { score: 0.2, at: 5 }, "3.3": { score: 0.5, at: 5 } }).suggested[0]).toBe("3.2"));
});

describe("rotateByGroup", () => {
  const bank = ["e1", "e2", "m1", "m2", "h1"];
  const pick = (n: number) => rotateByGroup(bank, n, (id) => id[0], () => 1);
  it("keeps one item per group and changes it on a retake", () => {
    expect(pick(1)).toEqual(["e1", "m1", "h1"]);
    expect(pick(2)).toEqual(["e2", "m2", "h1"]);
  });
  it("is stable for the same attempt", () => expect(pick(2)).toEqual(pick(2)));
  it("uses every item over the attempts", () => {
    const twelve = Array.from({ length: 12 }, (_, i) => i);
    const seen = new Set([1, 2, 3].flatMap((n) => rotateByGroup(twelve, n, () => "a", () => 8)));
    expect(seen.size).toBe(12);
  });
});
