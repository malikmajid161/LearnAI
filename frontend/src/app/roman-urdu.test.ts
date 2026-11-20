import { describe, expect, it } from "vitest";
import { Perceptron } from "../ai/perceptron";
import { explainRomanStep, romanLesson } from "./roman-urdu";
describe("Roman Urdu explanations reflect real training", () => {
  it("reports the actual error and exact deltas from a real failed prediction", () => {
    const model = new Perceptron(42, [
      { id: "a", color: 0.2, size: 0.3, label: 0 },
    ]);
    model.setWeights({ w1: 1, w2: 1, b: 1 });
    const step = model.trainStep(0),
      explanation = explainRomanStep(step);
    expect(step.prediction).toBe(1);
    expect(step.target).toBe(0);
    expect(explanation.text).toContain("Error 0 − 1 = -1");
    expect(explanation.delta!.w1).toBeCloseTo(-0.036);
    expect(explanation.delta!.w2).toBeCloseTo(-0.054);
    expect(explanation.delta!.b).toBeCloseTo(-0.18);
  });
  it("does not claim an update when a prediction is correct", () => {
    const model = new Perceptron(42, [
      { id: "a", color: 0.2, size: 0.3, label: 0 },
    ]);
    model.setWeights({ w1: 0, w2: 0, b: -1 });
    const step = model.trainStep(0),
      explanation = explainRomanStep(step);
    expect(explanation.text).toContain("weights aur bias nahin badle");
    expect(explanation.delta).toEqual({ w1: 0, w2: 0, b: 0 });
  });
  it("covers the complete prototype topic in seven short sections", () => {
    expect(romanLesson.map((l) => l.id)).toEqual([
      "intro",
      "features",
      "score",
      "line",
      "error",
      "epochs",
      "test",
    ]);
  });
});
