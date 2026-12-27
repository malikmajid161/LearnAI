// Checks the Chapter 5 network against hand-worked numbers. Owner: Majid.
import { expect, test } from "vitest";
import {
  accuracy,
  forward,
  loss,
  predict,
  sigmoid,
  train,
  wateringNetwork,
  wateringRows,
} from "../../../app/src/features/guided-learning/neural";

test("one unit sums weight times input plus bias before the sigmoid", () => {
  const pass = forward(wateringNetwork(), [0.8, 0.5]);
  // hidden 1: 0.5*0.8 + -0.4*0.5 + 0.1 = 0.3; hidden 2: 0.3*0.8 + 0.8*0.5 - 0.2 = 0.44
  expect(pass.sums[0][0]).toBeCloseTo(0.3, 10);
  expect(pass.sums[0][1]).toBeCloseTo(0.44, 10);
  expect(pass.outputs[1][0]).toBeCloseTo(sigmoid(0.3), 10);
  const hidden = pass.outputs[1];
  expect(pass.sums[1][0]).toBeCloseTo(0.6 * hidden[0] - 0.3 * hidden[1] + 0.05, 10);
});

test("changing one weight changes the output in the expected direction", () => {
  const base = wateringNetwork();
  const before = predict(base, [0.8, 0.5]);
  base.layers[1].weights[0][0] += 1;
  expect(predict(base, [0.8, 0.5])).toBeGreaterThan(before);
});

test("training lowers the measured loss and is repeatable", () => {
  const a = train(wateringNetwork(), wateringRows, 0.8, 300);
  const b = train(wateringNetwork(), wateringRows, 0.8, 300);
  expect(a.records).toEqual(b.records);
  expect(a.records).toHaveLength(301);
  expect(a.records.at(-1)!.loss).toBeLessThan(a.records[0].loss);
  expect(loss(a.network, wateringRows)).toBeCloseTo(a.records.at(-1)!.loss, 12);
  expect(accuracy(a.network, wateringRows)).toBeGreaterThanOrEqual(0.75);
});

test("invalid shapes and settings are rejected", () => {
  expect(() => forward(wateringNetwork(), [0.5])).toThrow("shape_mismatch");
  expect(() => train(wateringNetwork(), wateringRows, 0, 5)).toThrow();
  expect(() => train(wateringNetwork(), wateringRows, 0.5, 5000)).toThrow();
});
