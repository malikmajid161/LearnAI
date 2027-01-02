// Every lab has a bridge from the previous lesson, in English and Urdu, and no bridge is left without a lab.
import { expect, it } from "vitest";
import { bridges } from "../../../app/src/features/story-theatre/bridges";
import { experiments } from "../../../app/src/features/story-theatre/experiments";

it("every lesson with a lab has a non-empty bridge in both languages", () => {
  for (const id of Object.keys(experiments)) {
    const pair = bridges[id];
    expect(pair, id).toBeDefined();
    expect(pair[0].trim().length, id).toBeGreaterThan(20);
    expect(pair[1]).toMatch(/[\u0600-\u06FF]/);
  }
});

// 4.1 and 4.2 are taught by their own scripted scenes (scripts-4-1 and its siblings), not by a lab.
const SCRIPTED = new Set(["l41", "l42"]);
it("every bridge belongs to a lesson that has a lab or a scripted scene", () => {
  for (const id of Object.keys(bridges)) if (!SCRIPTED.has(id)) expect(experiments[id], id).toBeDefined();
});
