import { expect, test } from "vitest";
import { act, predict, type RecognizerState } from "../src/recognizer";
import { referenceCases } from "./reference-cases";

const examples = [
  { id: "a", label: "usb" as const, features: [0.88, 0.94] as const },
  { id: "b", label: "usb" as const, features: [0.72, 0.86] as const },
  { id: "c", label: "usb" as const, features: [0.79, 0.96] as const },
];
test("matches scikit-learn nearest-neighbour labels and distances", () => {
  for (const reference of referenceCases) {
    const result = predict(examples, reference.query);
    expect(result.label).toBe(reference.label);
    expect(result.distance).toBeCloseTo(reference.distance, 12);
  }
});
test("unseen USB designs generalise; distant object is rejected", () => {
  expect(predict(examples, [0.82, 0.94]).label).toBe("usb");
  expect(predict(examples, [0.7, 0.89]).label).toBe("usb");
  expect(predict(examples, [0.24, 0.1]).label).toBe("unknown");
  expect(predict([], [0.82, 0.94])).toEqual({
    label: "unknown",
    distance: null,
    nearestId: null,
  });
});
test("the actual nearest label and rejection boundary decide the result", () => {
  expect(
    predict([{ id: "x", label: "mouse", features: [0.82, 0.94] }], [0.82, 0.94])
      .label,
  ).toBe("mouse");
  expect(predict(examples, [0.82, 0.94], 0).label).toBe("unknown");
});
test("shared actions teach, change input and remove evidence without stale results", () => {
  let state: RecognizerState = {
    examples,
    query: [0.24, 0.1],
    prediction: null,
    tests: 0,
  };
  state = act(state, { type: "test" });
  expect(state.prediction?.label).toBe("unknown");
  state = act(state, {
    type: "teach",
    example: { id: "mouse", label: "mouse", features: [0.24, 0.1] },
  });
  expect(state.prediction).toBeNull();
  state = act(state, { type: "test" });
  expect(state.prediction?.label).toBe("mouse");
  state = act(state, { type: "query", features: [0.82, 0.94] });
  state = act(state, { type: "test" });
  expect(state.prediction?.label).toBe("usb");
  state = act(state, { type: "relabel", id: "c", label: "mouse" });
  state = act(state, { type: "test" });
  expect(state.prediction?.label).toBe("mouse");
  state = act(state, { type: "remove", id: "c" });
  expect(state.prediction).toBeNull();
  expect(examples[2].label).toBe("usb");
});
test("rejects invalid model measurements", () => {
  expect(() => predict(examples, [NaN, 0])).toThrow();
  expect(() => predict(examples, [0, 2])).toThrow();
});
