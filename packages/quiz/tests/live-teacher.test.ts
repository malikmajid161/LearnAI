import { describe, expect, it } from "vitest";
import { explainAt, liveLessons, predictionAnswer, sceneFor } from "../../../app/src/features/guided-learning/live-teacher";

const expected = { perceptron: "more", split: "less", clusters: "less", accuracy: "more", matrix: "more", complexity: "more", "1.1": "more", "1.2": "less", "1.3": "more", "2.0": "more", "2.1": "more", "2.2": "less", "2.3": "more" };

describe("live teacher", () => {
  it("covers all 13 lectures", () => {
    expect(Object.keys(liveLessons).length).toBe(13);
  });
  for (const [kind, lesson] of Object.entries(liveLessons)) {
    it(`${kind}: the right answer comes from the model`, () => {
      expect(predictionAnswer(kind)).toBe(expected[kind as keyof typeof expected]);
    });
    it(`${kind}: every slider position computes and is explained in both languages`, () => {
      const { min, max, step } = lesson.control;
      for (let i = 0; min + i * step <= max + 1e-9; i++) {
        const value = Number((min + i * step).toFixed(2));
        if (lesson.tiles) expect(lesson.tiles(value).length).toBeGreaterThan(0);
        else expect(() => sceneFor(kind, value)).not.toThrow();
        for (const language of ["en", "ur"] as const) {
          const text = explainAt(kind, value, language);
          expect(text.length).toBeGreaterThan(20);
          expect(text).not.toMatch(/NaN|undefined/);
        }
      }
    });
    it(`${kind}: the explanation changes when the parameter changes`, () => {
      expect(explainAt(kind, lesson.from, "en")).not.toBe(explainAt(kind, lesson.to, "en"));
    });
  }
});
