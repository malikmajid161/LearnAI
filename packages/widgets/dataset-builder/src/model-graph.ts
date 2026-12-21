import type { Parts, Trained } from "./ml";

export type TreeRow = [
  feature: number,
  threshold: number,
  left: number,
  right: number,
  label: number,
];
export type ModelGraph =
  | { kind: "decision_tree" | "random_forest"; trees: TreeRow[][] }
  | { kind: "naive_bayes"; feature: number; stats: [number, number, number][] }
  | { kind: "knn"; near: [number, number][] }
  | {
      kind: "svm" | "logistic_regression";
      ends: [number, number];
      scores: number[][];
      rbf?: boolean;
    };

export function modelGraph(
  model: Trained,
  parts: Parts,
): ModelGraph | undefined {
  if (model.graph) return model.graph;
  if (model.nearest && parts.test.length)
    return {
      kind: "knn",
      near: model
        .nearest(parts.test[0].x)
        .map((n) => [Math.sqrt(n.d), n.label]),
    };
  if (model.kind !== "svm" && model.kind !== "logistic_regression") return;
  const a = parts.train[0],
    b = parts.train.find((s) => s.label !== a.label);
  if (!b) return;
  return {
    kind: model.kind,
    ends: [a.label, b.label],
    scores: Array.from({ length: 51 }, (_, i) =>
      model.predict(a.x.map((v, j) => v + (b.x[j] - v) * (i / 50))),
    ),
  };
}
