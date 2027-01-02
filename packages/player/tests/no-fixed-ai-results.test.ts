// FR-ACT-009 guard: story scripts and narration must not state an invented confidence such as "94% sure". Owner: Majid.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

const root = join(__dirname, "../../..");
const theatre = join(root, "app/src/features/story-theatre");
const files = [
  ...readdirSync(theatre).filter((f) => /^scripts-.*\.ts$/.test(f)).map((f) => join(theatre, f)),
  ...readdirSync(join(root, "chapters")).flatMap((c) =>
    readdirSync(join(root, "chapters", c)).map((l) => join(root, "chapters", c, l, "theatre", "lines.json")).filter((p) => {
      try { readFileSync(p); return true; } catch { return false; }
    })),
];
const INVENTED_CONFIDENCE = /\d+\s?%\s?(sure|confident|certain)|(sure|confident)\D{0,12}\d+\s?%|٪\s?یقین|[۰-۹]+٪\s?یقین|percent (sure|confident)|فیصد یقین/i;

it("finds the story files it is meant to guard", () => {
  expect(files.length).toBeGreaterThan(10);
});

it("no story script or narration line states an invented model confidence", () => {
  const offenders = files.filter((f) => INVENTED_CONFIDENCE.test(readFileSync(f, "utf8")));
  expect(offenders).toEqual([]);
});
