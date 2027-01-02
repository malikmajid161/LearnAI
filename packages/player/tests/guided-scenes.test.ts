// FR-ACT-002/004/005 evidence: each adjustable setting changes the calculated scene, and a guided step and a student's
// practice with the same settings give the same result. Owner: Majid.
import { expect, test } from "vitest";
import { calculateScene, guidedSettings, initialSettings } from "../../../app/src/features/guided-learning/scene-state";

const metric = (kind: string, settings: typeof initialSettings, key: string) =>
  calculateScene(kind, settings).metrics.find((m) => m.key === key)?.value;

test("perceptron: more training steps change the step count and the fit; the query follows the x and y inputs", () => {
  const few = calculateScene("perceptron", { ...initialSettings, steps: 0 });
  const many = calculateScene("perceptron", { ...initialSettings, steps: 200 });
  expect(few.metrics.find((m) => m.key === "trainingSteps")?.value).toBe(0);
  expect(many.metrics.find((m) => m.key === "trainingSteps")?.value).toBe(200);
  expect(JSON.stringify(few.metrics)).not.toEqual(JSON.stringify(many.metrics));
  const corners = [[0, 0], [1, 1], [0, 1], [1, 0]].map(([x, y]) => calculateScene("perceptron", { ...initialSettings, steps: 200, x, y }).query?.prediction);
  expect(new Set(corners).size).toBeGreaterThan(1);
});

test("split: the share input sets the training and testing sizes, which always add up to the whole set", () => {
  const sizes = (share: number) => [metric("split", { ...initialSettings, share }, "training"), metric("split", { ...initialSettings, share }, "testing")].map(Number);
  const [a, b] = [sizes(0.3), sizes(0.7)];
  expect(a[0]).toBeLessThan(b[0]);
  expect(a[1]).toBeGreaterThan(b[1]);
  expect(a[0] + a[1]).toBe(b[0] + b[1]);
});

test("clusters: the number of groups input sets the number of centres and every point gets a group", () => {
  const two = calculateScene("clusters", { ...initialSettings, groups: 2 });
  const four = calculateScene("clusters", { ...initialSettings, groups: 4 });
  expect(two.centres).toHaveLength(2);
  expect(four.centres).toHaveLength(4);
  expect(two.points.every((p) => typeof p.group === "number" && p.group < 2)).toBe(true);
});

test("accuracy and matrix: the threshold moves the mistakes, and the counts always agree with each other", () => {
  const at = (threshold: number, balanced = true) => calculateScene("matrix", { ...initialSettings, threshold, balanced });
  const low = at(0.2), high = at(1);
  const fp = (s: ReturnType<typeof at>) => Number(s.metrics.find((m) => m.key === "falsePositive")?.value);
  const fn = (s: ReturnType<typeof at>) => Number(s.metrics.find((m) => m.key === "falseNegative")?.value);
  expect(fp(low)).toBeGreaterThan(fp(high));
  expect(fn(high)).toBeGreaterThan(fn(low));
  for (const s of [low, high, at(0.6, false)]) {
    const flat = (s.matrix ?? []).flat().reduce((a, b) => a + b, 0);
    expect(flat).toBe(Number(s.metrics.find((m) => m.key === "tested")?.value));
    const diagonal = (s.matrix?.[0][0] ?? 0) + (s.matrix?.[1][1] ?? 0);
    expect(diagonal).toBe(Number(s.metrics.find((m) => m.key === "correct")?.value));
  }
  expect(at(0.6, false).metrics.find((m) => m.key === "tested")?.value).toBeLessThan(Number(at(0.6, true).metrics.find((m) => m.key === "tested")?.value));
});

test("complexity: the neighbours input changes the predictions the garden shows", () => {
  const one = calculateScene("complexity", { ...initialSettings, neighbours: 1 });
  const many = calculateScene("complexity", { ...initialSettings, neighbours: 17 });
  expect(JSON.stringify(one.garden)).not.toEqual(JSON.stringify(many.garden));
});

test("a guided step and a student's practice with the same settings give exactly the same scene (FR-ACT-005)", () => {
  for (const [kind, part] of [["complexity", 3], ["complexity", 4], ["matrix", 3], ["matrix", 4], ["clusters", 5], ["accuracy", 1]] as const) {
    const guided = guidedSettings(kind, part);
    const practice = { ...initialSettings, ...guided };
    expect(JSON.stringify(calculateScene(kind, practice))).toEqual(JSON.stringify(calculateScene(kind, guided)));
  }
});
