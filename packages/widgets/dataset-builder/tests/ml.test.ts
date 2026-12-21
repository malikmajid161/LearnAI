import { modelGraph } from "../src/model-graph";
import { describe, expect, test } from "vitest";
import { argmax, trainAndReport, type MlSettings, type Parts, type Sample } from "../src/ml";

function colour(base: number[], seed: number): Float32Array {
  let s = seed;
  const r = () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32 - 0.5) * 0.2;
  return Float32Array.from({ length: 48 }, (_, i) => Math.min(1, Math.max(0, base[i % 3] + r())));
}
function parts(flip = false): Parts {
  const make = (n: number, from: number): Sample[] => [0, 1].flatMap((label) =>
    Array.from({ length: n }, (_, i) => ({
      id: `${label}-${from + i}`, label: flip && from === 900 ? 1 - label : label,
      x: colour(label ? [0.8, 0.1, 0.1] : [0.1, 0.1, 0.8], from + i * 7 + label),
    })));
  return { train: make(14, 0), validation: make(3, 500), test: make(3, 900) };
}
const base: MlSettings = { model: "logistic_regression", epochs: 20, hidden_units: 8, neighbours: 3, seed: 42 };

describe("in-app image models", () => {
  for (const model of ["logistic_regression", "knn", "neural_network", "decision_tree", "random_forest", "svm", "naive_bayes"] as const) {
    test(`${model} learns two easy colours and reports measured numbers`, async () => {
      const { report, model: trained } = await trainAndReport(parts(), 2, { ...base, model });
      const graph = modelGraph(trained, parts());
      if (model === "neural_network") expect(trained.network).toBeDefined();
      else expect(graph?.kind).toBe(model);
      if (graph && "trees" in graph) {
        expect(graph.trees).toHaveLength(model === "random_forest" ? 11 : 1);
        for (const tree of graph.trees) {
          for (const [feature,,left,right] of tree) if(feature>=0) {
            expect(tree[left]).toBeDefined();
            expect(tree[right]).toBeDefined();
          }
        }
      }
      if (graph && "near" in graph) expect(graph.near.map(n=>n[1])).toEqual([0,0,0]);
      if (graph && "scores" in graph) expect(graph.scores[0]).toEqual(trained.predict(parts().train[0].x));
      if (graph && "stats" in graph) expect(graph.stats.every(([,m,s])=>Number.isFinite(m)&&s>0)).toBe(true);
      expect(report.accuracy.test).toBe(1);
      expect(report.accuracy.train).toBe(1);
      expect(report.confusion).toEqual([[3, 0], [0, 3]]);
      expect(report.mistakes).toEqual([]);
      expect(argmax(trained.predict(colour([0.8, 0.1, 0.1], 5)))).toBe(1);
    });
  }
  for (const model of ["decision_tree", "random_forest", "svm", "naive_bayes"] as const) {
    test(`${model} measures unseen labels instead of reporting a fixed accuracy`, async () => {
      const {report, model:trained} = await trainAndReport(parts(true), 2, {...base,model});
      expect(report.accuracy.test).toBe(0);expect(report.mistakes).toHaveLength(6);
      const scores=trained.predict(colour([.8,.1,.1],5));expect(scores.every(Number.isFinite)).toBe(true);expect(scores.reduce((a,b)=>a+b,0)).toBeCloseTo(1);
    });
  }
  test("wrong test labels show up as low test accuracy but high training accuracy", async () => {
    const { report } = await trainAndReport(parts(true), 2, base);
    expect(report.accuracy.train).toBe(1);
    expect(report.accuracy.test).toBe(0);
    expect(report.mistakes.length).toBe(6);
  });
  test("neural network reports one measured loss per pass, and it goes down", async () => {
    const calls: number[] = [];
    const { report, model } = await trainAndReport(parts(), 2, { ...base, model: "neural_network", epochs: 12 }, (p) => calls.push(p));
    expect(calls.length).toBe(12);
    expect(report.loss.length).toBe(12);
    expect(report.loss[11]).toBeLessThan(report.loss[0]);
    expect(model.network).toMatchObject({ inputs: 48, hidden: 8, outputs: 2 });
    expect(model.network?.inputWeights).toHaveLength(5);
    expect(model.network?.outputWeights).toHaveLength(8);
    expect(model.network?.outputWeights.flat().every(Number.isFinite)).toBe(true);
  });
  test("the same seed gives the same result", async () => {
    const a = await trainAndReport(parts(), 2, { ...base, model: "neural_network", epochs: 5 });
    const b = await trainAndReport(parts(), 2, { ...base, model: "neural_network", epochs: 5 });
    expect(a.report.loss).toEqual(b.report.loss);
  });
  test("no training data is refused", async () => {
    await expect(trainAndReport({ train: [], validation: [], test: [] }, 2, base)).rejects.toThrow("no-training-data");
  });
});
