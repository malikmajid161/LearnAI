// Lesson lab explanations must agree with the number on screen, at both ends and at a tie, in English and Urdu.
import { expect, it } from "vitest";
import { experiments } from "../../../app/src/features/story-theatre/experiments";

const en = (k: string, n: number) => experiments[k](n, (e) => e);
const ur = (k: string, n: number) => experiments[k](n, (_e, u) => u);

it("2.3 explanation follows the shade level and says why the detector misses the leaf", () => {
  expect(en("l23", 1).why).toContain("Brightness 150");
  expect(en("l23", 1).why).toContain("leaf is detected");
  expect(en("l23", 3).why).toContain("Brightness 90 is below 100");
  expect(en("l23", 3).why).toContain("misses a leaf that is still there");
  expect(en("l23", 5).why).toContain("Brightness 30");
  expect(ur("l23", 3).why).toContain("90");
  expect(ur("l23", 1).why).not.toBe(ur("l23", 3).why);
  expect(en("l23", 2).result).toBe("Leaf detected");
  expect(en("l23", 3).result).toBe("Leaf missed");
});

it("a tie is named as a tie and needs a rule (1.3, 3.1, 3.3)", () => {
  expect(en("l13", 4).why).toContain("needs a stated rule");
  expect(en("l13", 3).why).not.toContain("needs a stated rule");
  expect(en("l31", 6).result).toContain("Tie");
  expect(en("l33", 4).why).toContain("tie-break");
  expect(en("l33", 3).why).not.toContain("tie-break");
  expect(ur("l33", 4).why).not.toBe(ur("l33", 3).why);
});

it("6.1 sentence ends with a full stop in both languages and shows the real difference", () => {
  expect(en("l61", 40).why).toMatch(/by 40\.$/);
  expect(en("l61", 255).why).toMatch(/by 175\.$/);
  expect(ur("l61", 0).why).toMatch(/80۔$/);
  expect(en("l61", 80).why).toContain("blends in");
});
