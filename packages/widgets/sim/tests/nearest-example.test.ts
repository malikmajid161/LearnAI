import { describe, expect, test } from "vitest";
import { recognizeNearestExample, type LabeledExample } from "../src/recognizer";

const examples: LabeledExample[] = [
  { id: "round-ball", label: "ball", features: [1, 0] },
  { id: "pointed-star", label: "star", features: [0, 1] },
];

describe("recognizeNearestExample", () => {
  test("returns the closest label and measured distance", () => {
    expect(recognizeNearestExample([0.9, 0.1], examples, 0.5)).toEqual({
      label: "ball",
      closestExampleId: "round-ball",
      distance: Math.sqrt(0.02),
      withinThreshold: true,
    });
  });

  test("returns Unknown when the nearest example is beyond the threshold", () => {
    expect(recognizeNearestExample([0.5, 0.5], examples, 0.2)).toMatchObject({
      label: "Unknown",
      withinThreshold: false,
    });
  });

  test("uses the first example to resolve an exact distance tie", () => {
    expect(recognizeNearestExample([0.5, 0.5], examples, 1)).toMatchObject({
      label: "ball",
      closestExampleId: "round-ball",
    });
  });

  test("rejects empty examples, invalid thresholds and mismatched features", () => {
    expect(() => recognizeNearestExample([1], [], 1)).toThrow(/at least one/);
    expect(() => recognizeNearestExample([1], examples, -1)).toThrow(/threshold/);
    expect(() => recognizeNearestExample([1], examples, 1)).toThrow(/same length/);
  });
});
