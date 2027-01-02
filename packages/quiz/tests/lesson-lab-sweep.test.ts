// Every lab, at every slider position, in both languages: no broken numbers, no empty text, bars inside their limits.
import { expect, it } from "vitest";
import { experiments } from "../../../app/src/features/story-theatre/experiments";

const ARABIC = /[\u0600-\u06FF]/;
const en = (e: string) => e;
const ur = (_e: string, u: string) => u;

for (const id of Object.keys(experiments)) {
  it(`${id}: every position is complete in English and Urdu`, () => {
    const first = experiments[id](0, en);
    const low = first.min ?? 0;
    const positions = first.options ? first.options.map((_, i) => i) : Array.from({ length: first.max - low + 1 }, (_, i) => low + i);
    expect(positions.length).toBeGreaterThan(1);
    expect(first.start).toBeGreaterThanOrEqual(low);
    expect(first.start).toBeLessThanOrEqual(first.max);
    for (const n of positions) {
      const a = experiments[id](n, en), b = experiments[id](n, ur);
      for (const lab of [a, b]) {
        for (const text of [lab.title, lab.lesson, lab.control, lab.result, lab.why]) {
          expect(text.trim().length).toBeGreaterThan(0);
          expect(text).not.toMatch(/NaN|undefined|Infinity|\[object/);
        }
        for (const [, value, limit] of lab.bars ?? []) {
          expect(Number.isFinite(value)).toBe(true);
          expect(value).toBeGreaterThanOrEqual(0);
          expect(value).toBeLessThanOrEqual(limit + 1e-9);
        }
      }
      for (const text of [b.title, b.lesson, b.control, b.why]) expect(text).toMatch(ARABIC);
      expect(b.result.trim().length).toBeGreaterThan(0);
    }
  });
}
