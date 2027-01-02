// FR-ACT-002/004/005/009 evidence for the Chapter 3-4 activity maths: results come from the inputs and change with them. Owner: Majid.
import { expect, test } from "vitest";
import {
  ballSamples, classificationMetrics, clusterPoints, fitPerceptron, meanSquaredError,
  nearestClass, nearestRegression, seededSplit, type Sample,
} from "../../../app/src/features/guided-learning/computation";

const row = (id: string, x: number, y: number, label: number): Sample => ({ id, x, y, label });

test("accuracy and the confusion matrix are counted from the supplied answers, by hand-checkable numbers", () => {
  const m = classificationMetrics([1, 1, 0, 0, 0, 1], [1, 0, 0, 0, 1, 1]);
  expect(m.matrix).toEqual([[2, 1], [1, 2]]);
  expect(m.correct).toBe(4);
  expect(m.accuracy).toBeCloseTo(4 / 6, 10);
  expect(classificationMetrics([], []).accuracy).toBe(0);
});

test("accuracy changes when a prediction changes, and bad input is refused with a message-able error", () => {
  const ref = [1, 0, 1, 0];
  expect(classificationMetrics(ref, [1, 0, 1, 0]).accuracy).toBe(1);
  expect(classificationMetrics(ref, [0, 0, 1, 0]).accuracy).toBe(0.75);
  expect(() => classificationMetrics([1], [1, 0])).toThrow("prediction_count_mismatch");
  expect(() => classificationMetrics([2], [1])).toThrow("invalid_class_label");
});

test("the 95 percent model that never finds the bad item is visible in the matrix, not hidden by accuracy", () => {
  const reference = [...Array(95).fill(0), ...Array(5).fill(1)];
  const predictions = Array(100).fill(0);
  const m = classificationMetrics(reference, predictions);
  expect(m.accuracy).toBe(0.95);
  expect(m.matrix[1]).toEqual([5, 0]);
});

test("nearest-example classification uses only the training rows and answers differently when they change", () => {
  const train = [row("a", 0, 0, 0), row("b", 10, 10, 1)];
  expect(nearestClass(train, { x: 1, y: 1 })).toBe(0);
  expect(nearestClass(train, { x: 9, y: 9 })).toBe(1);
  expect(nearestClass([row("a", 0, 0, 1), row("b", 10, 10, 0)], { x: 1, y: 1 })).toBe(1);
  expect(() => nearestClass([], { x: 0, y: 0 })).toThrow("empty_training_data");
});

test("the perceptron learns from mistakes: more steps fit a separable set, zero steps predict from zero weights", () => {
  const rows = [row("a", 0, 0, 0), row("b", 1, 1, 1), row("c", 0, 1, 0), row("d", 1, 0, 0), row("e", 2, 2, 1), row("f", 3, 3, 1)];
  const untrained = fitPerceptron(rows, 0);
  expect(untrained.trace).toHaveLength(0);
  expect(untrained.weights).toEqual([0, 0]);
  const trained = fitPerceptron(rows, 200);
  const correct = rows.filter((r) => trained.predict(r) === r.label).length;
  const beforeLearning = rows.filter((r) => untrained.predict(r) === r.label).length;
  expect(correct).toBeGreaterThan(beforeLearning);
  expect(trained.trace.some((t) => t.mistake)).toBe(true);
  expect(trained.trace.length).toBe(200);
});

test("the perceptron updates every weight: a rule that depends only on x is learned through the x weight", () => {
  const rows = [row("a", 0, 0, 0), row("b", 1, 0, 1), row("c", 2, 0, 1), row("d", 0, 0, 0)];
  const model = fitPerceptron(rows, 100);
  expect(model.weights[0]).toBeGreaterThan(0);
  expect(model.predict({ x: 3, y: 0 })).toBe(1);
  expect(model.predict({ x: 0, y: 0 })).toBe(0);
});

test("clustering returns centres and an assignment for every point, and more clusters give different centres", () => {
  const pts = [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 10, y: 10 }, { x: 11, y: 10 }];
  const two = clusterPoints(pts, 2, 10);
  expect(two.assignments).toHaveLength(4);
  expect(two.assignments[0]).toBe(two.assignments[1]);
  expect(two.assignments[2]).toBe(two.assignments[3]);
  expect(two.assignments[0]).not.toBe(two.assignments[2]);
  expect(clusterPoints(pts, 1, 10).centres).toEqual([{ x: 5.5, y: 5 }]);
  expect(() => clusterPoints(pts, 5, 3)).toThrow("invalid_clusters");
});

test("regression averages the k nearest training readings and the error follows the answer", () => {
  const train = [{ x: 0, y: 0 }, { x: 1, y: 2 }, { x: 2, y: 4 }, { x: 10, y: 100 }];
  expect(nearestRegression(train, 1, 1)).toBe(2);
  expect(nearestRegression(train, 1, 3)).toBe(2);
  expect(nearestRegression(train, 1, 4)).toBe(26.5);
  const test2 = [{ x: 1, y: 2 }];
  expect(meanSquaredError(test2, (x) => nearestRegression(train, x, 1))).toBe(0);
  expect(meanSquaredError(test2, () => 5)).toBe(9);
  expect(meanSquaredError([], () => 1)).toBe(0);
});

test("the train/test split is disjoint, complete and repeatable, and refuses a split that would leave a side empty", () => {
  const all = Array.from({ length: 10 }, (_, i) => i);
  const a = seededSplit(all, 0.7);
  expect(a.train.length + a.test.length).toBe(10);
  expect(a.train.filter((v) => a.test.includes(v))).toEqual([]);
  expect(seededSplit(all, 0.7)).toEqual(a);
  expect(seededSplit(all, 0.7, 5)).not.toEqual(a);
  expect(() => seededSplit(all, 0.95)).toThrow("invalid_split");
  expect(() => seededSplit([1, 2, 3], 0.5)).toThrow("invalid_split");
});

test("the shipped example data is consistent: every sample has a 0/1 label and a unique id", () => {
  expect(new Set(ballSamples.map((s) => s.id)).size).toBe(ballSamples.length);
  expect(ballSamples.every((s) => s.label === 0 || s.label === 1)).toBe(true);
});
