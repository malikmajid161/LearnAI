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

import { calculateScene, initialSettings } from "../../../app/src/features/guided-learning/scene-state";

it("4.3 lab uses the same calculation as the Activity for every k, and explains both ends", () => {
  const metric = (k: number, key: string) =>
    calculateScene("complexity", { ...initialSettings, neighbours: k }).metrics.find((m) => m.key === key)!.value;
  for (let k = 1; k <= 17; k++) {
    const r = en("l43", k).result;
    expect(r).toContain(`Teaching ${metric(k, "trainingError")}`);
    expect(r).toContain(`Validation ${metric(k, "validationError")}`);
  }
  expect(en("l43", 1).result).toContain("Teaching 0.00000");
  expect(en("l43", 1).why).toContain("overfitting");
  expect(en("l43", 17).why).toContain("underfitting");
  const best = Array.from({ length: 17 }, (_, i) => i + 1).filter((k) => en("l43", k).why.startsWith("Of all 17"));
  expect(best.length).toBe(1);
  const lowest = Math.min(...Array.from({ length: 17 }, (_, i) => Number(metric(i + 1, "validationError"))));
  expect(Number(metric(best[0], "validationError"))).toBe(lowest);
  expect(en("l43", 3).lesson).toContain(`k = ${best[0]}`);
  expect(ur("l43", 1).why).toContain("اوور فٹنگ");
  expect(en("l43", 0).result).toContain("k = 1");
});

it("4.3 numbers are isolated in Urdu so the line reads in order", () => {
  const r = ur("l43", 3).result;
  expect(r).toContain("\u2066k = 3\u2069");
  expect(r).toContain("\u20660.00520\u2069");
  expect(en("l43", 3).result).not.toContain("\u2066");
});

it("3.1 and 3.3 labs say how their single clue relates to the story (English and Urdu)", () => {
  expect(en("l31", 5).lesson).toContain("width and weight");
  expect(en("l31", 5).lesson).toContain("use width only");
  expect(en("l33", 2).lesson).toContain("pages and pictures");
  expect(ur("l31", 5).lesson).toContain("چوڑائی اور وزن");
  expect(ur("l33", 2).lesson).toContain("صفحات اور تصویروں");
});

it("4.3 curves are the real errors for every k and the marker follows the slider", () => {
  const book = (k: number) => experiments.l43(k, (e: string) => e);
  const base = book(1).curves!;
  expect(base[0].values).toHaveLength(17);
  for (const k of [1, 3, 9, 17]) {
    const lab = book(k);
    expect(lab.at).toBe(k - 1);
    expect(lab.result).toContain(lab.curves![0].values[k - 1].toFixed(5));
    expect(lab.result).toContain(lab.curves![1].values[k - 1].toFixed(5));
  }
  expect(base[0].values[0]).toBe(0);
  expect(base[1].values[0]).toBeGreaterThan(base[1].values[5]);
});

it("3.1 and 3.3 number lines highlight the same nearest example the text reports", () => {
  for (let n = 0; n <= 12; n++) {
    const a = en("l31", n), r = a.ruler!;
    const best = Math.min(...[2, 4, 8, 10].map((m) => Math.abs(n - m)));
    const nearest = [2, 4, 8, 10].filter((m) => Math.abs(n - m) === best);
    const tray = Math.min(Math.abs(n - 2), Math.abs(n - 4)) === Math.min(Math.abs(n - 8), Math.abs(n - 10));
    if (tray) { expect(r.nearest).toEqual([]); expect(a.result).toContain("Tie"); }
    else { expect(r.nearest).toEqual([nearest[0]]); expect(a.result).toContain(nearest[0] <= 4 ? "tray A" : "tray B"); }
  }
  for (let n = 0; n <= 8; n++) {
    const a = en("l33", n), r = a.ruler!;
    if (n === 4) { expect(r.nearest).toEqual([]); expect(a.result).toContain("Equal"); }
    else { expect(r.nearest).toEqual([n < 4 ? 1 : 7]); expect(a.result).toContain(String(n < 4 ? 1 : 7)); }
  }
});

it("Urdu results keep negative and decimal numbers in one left-to-right piece", async () => {
  const { isolateNumbers } = await import("../../../app/src/features/story-theatre/experiments");
  const text = "شرح 1.1 · وزن -7.944 · نقصان 143";
  const out = isolateNumbers(text, true);
  expect(out).toContain("\u2066-7.944\u2069");
  expect(out).toContain("\u20661.1\u2069");
  expect(isolateNumbers(text, false)).toBe(text);
  const lab = experiments.l52(1, (_e: string, u: string) => u);
  expect(isolateNumbers(lab.result, true)).toMatch(/\u2066-?\d[\d.]*\u2069/);
});

it("Urdu sums stay in reading order and keep their signs", async () => {
  const { isolateNumbers } = await import("../../../app/src/features/story-theatre/experiments");
  expect(isolateNumbers("200 − 40 = 160", true)).toBe("\u2066200 − 40 = 160\u2069");
  expect(isolateNumbers("3 × 1 + 2 = 5 · بند", true)).toBe("\u20663 × 1 + 2 = 5\u2069 · بند");
  expect(isolateNumbers("(18 + 0) ÷ 30 = 60.0%", true)).toBe("\u2066(18 + 0) ÷ 30 = 60.0%\u2069");
  expect(isolateNumbers("200 − 40 = 160", false)).toBe("200 − 40 = 160");
});
