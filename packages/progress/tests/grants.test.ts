// FR-ACC-007 / FR-PRG-011 evidence: a teacher grant opens a chapter or lesson; malformed server data opens nothing. Owner: Majid.
import { expect, test } from "vitest";
import { chapterIsGranted, lessonIsGranted, parseGrants, readGrants, saveGrants } from "../src/grants";

const memory = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
const who = { classId: "c1", id: "s1" };

test("a chapter grant opens that chapter and its lessons, and nothing else", () => {
  const g = parseGrants([["chapter", "5"]]);
  expect(chapterIsGranted(g, 5)).toBe(true);
  expect(chapterIsGranted(g, 6)).toBe(false);
  expect(lessonIsGranted(g, "5.2")).toBe(true);
  expect(lessonIsGranted(g, "15.2")).toBe(false);
});

test("a lesson grant opens only that lesson, not its chapter", () => {
  const g = parseGrants([["lesson", "6.2"]]);
  expect(lessonIsGranted(g, "6.2")).toBe(true);
  expect(lessonIsGranted(g, "6.3")).toBe(false);
  expect(chapterIsGranted(g, 6)).toBe(false);
});

test("malformed or mismatched entries from the network are ignored", () => {
  expect(parseGrants([["chapter", "5.1"], ["lesson", "5"], ["unit", "5"], ["chapter", "../x"], ["chapter"], "5", null, ["chapter", "7"]])).toEqual([["chapter", "7"]]);
  expect(parseGrants({ chapter: 5 })).toEqual([]);
});

test("grants are kept per student and survive offline reads", () => {
  const store = memory();
  saveGrants(store, who, [["chapter", "5"]]);
  expect(readGrants(store, who)).toEqual([["chapter", "5"]]);
  expect(readGrants(store, { classId: "c1", id: "s2" })).toEqual([]);
  expect(readGrants(store, null)).toEqual([]);
});
