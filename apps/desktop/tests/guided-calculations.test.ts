// Checks lesson computations against independent small worked examples. Owner: Majid.
import { expect, test } from "vitest";
import {
  classificationMetrics,
  clusterPoints,
  fitPerceptron,
  meanSquaredError,
  nearestClass,
  nearestRegression,
  seededSplit,
} from "../src/features/guided-learning/computation";
import {
  calculateScene,
  initialSettings,
} from "../src/features/guided-learning/scene-state";
import { guidedLessons } from "../src/features/guided-learning/catalog";
import { readPage } from "../src/navigation";

test("3.1 training updates change a prediction using known examples", () => {
  const rows = [
    { id: "small", x: 0, y: 0, label: 0 },
    { id: "large", x: 1, y: 1, label: 1 },
  ];
  const untrained = fitPerceptron(rows, 0),
    trained = fitPerceptron(rows, 20);
  expect(untrained.predict(rows[0])).toBe(1);
  expect(rows.map(trained.predict)).toEqual([0, 1]);
  expect(trained.trace.some((step) => step.mistake)).toBe(true);
});
test("3.2 split remains disjoint and does not change caller records", () => {
  const rows = Array.from({ length: 20 }, (_, i) => ({
    id: String(i),
    x: i,
    y: 0,
    label: i % 2,
  }));
  const split = seededSplit(rows, 0.65);
  expect(split.train).toHaveLength(13);
  expect(split.test).toHaveLength(7);
  expect(
    new Set([...split.train, ...split.test].map((row) => row.id)).size,
  ).toBe(20);
  expect(split.train.every((row) => !split.test.includes(row))).toBe(true);
  expect(rows[0].id).toBe("0");
  expect(seededSplit(rows, 0.65)).toEqual(split);
  expect(
    nearestClass(
      [
        { id: "a", x: 0, y: 0, label: 0 },
        { id: "b", x: 1, y: 1, label: 1 },
      ],
      { x: 0.9, y: 0.8 },
    ),
  ).toBe(1);
});
test("3.3 grouping recomputes centres from assigned measurements", () => {
  const points = [
    { x: 0, y: 0 },
    { x: 0.1, y: 0 },
    { x: 0.9, y: 1 },
    { x: 1, y: 1 },
  ];
  const result = clusterPoints(points, 2, 10);
  expect(result.centres[0].x).toBeCloseTo(0.05);
  expect(result.centres[1].x).toBeCloseTo(0.95);
  expect(result.assignments).toEqual([0, 0, 1, 1]);
});
test("4.1 and 4.2 accuracy and error cells use reference rows", () => {
  const result = classificationMetrics([0, 0, 1, 1, 1], [0, 1, 0, 1, 1]);
  expect(result).toEqual({
    matrix: [
      [1, 1],
      [1, 2],
    ],
    correct: 3,
    total: 5,
    accuracy: 0.6,
  });
  expect(classificationMetrics([], []).accuracy).toBe(0);
  expect(() => classificationMetrics([1], [])).toThrow(
    "prediction_count_mismatch",
  );
});
test("4.3 regression averages training neighbours and computes squared errors", () => {
  const train = [
    { x: 0, y: 0 },
    { x: 0.5, y: 0.4 },
    { x: 1, y: 1 },
  ];
  expect(nearestRegression(train, 0.6, 1)).toBe(0.4);
  expect(nearestRegression(train, 0.6, 2)).toBeCloseTo(0.7);
  expect(
    meanSquaredError(
      [
        { x: 0, y: 0 },
        { x: 1, y: 1 },
      ],
      () => 0.5,
    ),
  ).toBe(0.25);
  const before = calculateScene("complexity", initialSettings);
  const after = calculateScene("complexity", {
    ...initialSettings,
    showTest: true,
  });
  expect(before.metrics.some((item) => item.key === "testError")).toBe(false);
  expect(after.metrics.some((item) => item.key === "testError")).toBe(true);
  expect(after.line).toEqual(before.line);
});
test("six canonical lessons have complete narration keys and reachable URLs", () => {
  expect(guidedLessons.map((lesson) => lesson.id)).toEqual([
    "3.1",
    "3.2",
    "3.3",
    "4.1",
    "4.2",
    "4.3",
  ]);
  for (const lesson of guidedLessons) {
    expect(lesson.sections).toHaveLength(8);
    for (const section of lesson.sections)
      for (const language of ["en", "ur"] as const) {
        expect(
          lesson.strings[section.narration][language].length,
        ).toBeGreaterThan(80);
        expect(lesson.strings[section.title][language]).toBeTruthy();
      }
    expect(lesson.durations.every((duration) => duration > 1000)).toBe(true);
    expect(readPage(`#/lesson/${lesson.id}`)).toBe("guided-course");
    expect(readPage(`#/lesson/${lesson.id}/practice`)).toBe("guided-course");
  }
  expect(readPage("#/chapter/4/quiz")).toBe("guided-course");
});
