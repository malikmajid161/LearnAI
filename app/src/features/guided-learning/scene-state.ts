// Derives visual state from guided inputs using the same functions for every action. Owner: Majid.
import {
  ballSamples,
  bookPoints,
  fitPerceptron,
  seededSplit,
  nearestClass,
  clusterPoints,
  classificationMetrics,
  fruitReference,
  damageProbability,
  wateringTrain,
  wateringValidation,
  wateringTest,
  nearestRegression,
  meanSquaredError,
  type XY,
} from "./computation";
import { forward, wateringNetwork } from "./neural";
import { nextProbabilities, tokenize } from "./language";
import { factProblems, generate, promptScore, promptSteps } from "./generative";
import { checked, confidencePoints, groupGap, leafBefore } from "./responsible";
import { badge, convolve, gridSize, verticalEdge } from "./vision";

export interface SceneSettings {
  steps: number;
  x: number;
  y: number;
  share: number;
  groups: number;
  iterations: number;
  threshold: number;
  balanced: boolean;
  neighbours: number;
  showTest: boolean;
}
export const initialSettings: SceneSettings = {
  steps: 80,
  x: 0.52,
  y: 0.5,
  share: 0.65,
  groups: 3,
  iterations: 5,
  threshold: 0.6,
  balanced: false,
  neighbours: 3,
  showTest: false,
};

/** Guided actions choose inputs only; predictions and errors are calculated afterwards. */
export function guidedSettings(kind: string, part: number): SceneSettings {
  if (kind === "matrix")
    return {
      ...initialSettings,
      balanced: true,
      threshold: part === 3 ? 0.2 : part === 4 ? 1 : 0.6,
    };
  if (kind === "accuracy") return { ...initialSettings, balanced: true };
  if (kind === "complexity")
    return {
      ...initialSettings,
      neighbours: part === 3 ? 1 : part === 4 ? 17 : 3,
    };
  if (kind === "clusters")
    return { ...initialSettings, groups: part === 5 ? 4 : 3 };
  return { ...initialSettings };
}
export interface PlotPoint extends XY {
  id: string;
  group: number;
  test?: boolean;
  prediction?: number;
}
export interface CalculatedScene {
  points: PlotPoint[];
  centres?: XY[];
  line?: XY[];
  query?: XY & { prediction: number };
  metrics: { key: string; value: string | number }[];
  matrix?: number[][];
  records?: { id: string; reference: number; prediction: number }[];
  garden?: {
    role: "training" | "validation" | "testing";
    rows: { x: number; y: number; prediction: number }[];
  }[];
}

/** Narration and What-if controls call this exact pure scene calculation. */
export function calculateScene(
  kind: string,
  settings: SceneSettings,
  phase = 1,
): CalculatedScene {
  if (kind === "generative") {
    return {
      points: [],
      metrics: [
        { key: "factProblems", value: String(new Set(factProblems(generate(8))).size) },
        { key: "promptScore", value: String(promptScore(promptSteps[promptSteps.length - 1])) },
      ],
    };
  }
  if (kind === "responsible") {
    return {
      points: [],
      metrics: [
        { key: "groupGap", value: `${Math.round(groupGap(leafBefore) * 100)}` },
        { key: "evidencePoints", value: String(confidencePoints(checked)) },
      ],
    };
  }
  if (kind === "language") {
    return {
      points: [],
      metrics: [
        { key: "tokenCount", value: String(tokenize("the library opens at nine").length) },
        { key: "topChoice", value: nextProbabilities("at")[0].next },
      ],
    };
  }
  if (kind === "vision") {
    const grid = badge();
    return {
      points: [],
      metrics: [
        { key: "gridValues", value: String(gridSize(grid)) },
        { key: "edgeStrength", value: String(Math.max(...convolve(grid, verticalEdge).flat())) },
      ],
    };
  }
  if (kind === "neural") {
    const pass = forward(wateringNetwork(), [0.8, 0.5]);
    return {
      points: [],
      metrics: [
        { key: "networkOutput", value: pass.outputs[2][0].toFixed(2) },
        { key: "hiddenUnit", value: pass.outputs[1][0].toFixed(2) },
      ],
    };
  }
  if (kind === "perceptron") {
    const steps = Math.round(settings.steps * phase),
      model = fitPerceptron(ballSamples, steps);
    const predictions = ballSamples.map(model.predict),
      metrics = classificationMetrics(
        ballSamples.map((p) => p.label),
        predictions,
      );
    const line =
      Math.abs(model.weights[1]) > 1e-8
        ? [0, 1].map((x) => ({
            x,
            y: -(model.weights[0] * x + model.bias) / model.weights[1],
          }))
        : [];
    return {
      points: ballSamples.map((p) => ({
        ...p,
        group: p.label,
        prediction: model.predict(p),
      })),
      line,
      query: {
        x: settings.x,
        y: settings.y,
        prediction: model.predict(settings),
      },
      metrics: [
        { key: "trainingSteps", value: steps },
        { key: "correct", value: `${metrics.correct} / ${metrics.total}` },
      ],
    };
  }
  if (kind === "split") {
    const { train, test } = seededSplit(ballSamples, settings.share),
      predictions = test.map((p) => nearestClass(train, p));
    const metric = classificationMetrics(
      test.map((p) => p.label),
      predictions,
    );
    return {
      points: [
        ...train.map((p) => ({ ...p, group: p.label })),
        ...test.map((p) => ({
          ...p,
          group: p.label,
          test: true,
          prediction: nearestClass(train, p),
        })),
      ],
      metrics: [
        { key: "training", value: train.length },
        { key: "testing", value: test.length },
        { key: "correct", value: `${metric.correct} / ${metric.total}` },
      ],
    };
  }
  if (kind === "clusters") {
    const clusters = clusterPoints(
      bookPoints,
      settings.groups,
      Math.round(settings.iterations * phase),
    );
    return {
      points: bookPoints.map((p, i) => ({
        ...p,
        id: `book-${i}`,
        group: clusters.assignments[i],
      })),
      centres: clusters.centres,
      metrics: clusters.centres.map((_, i) => ({
        key: "members",
        value: `${i + 1}: ${clusters.assignments.filter((group) => group === i).length}`,
      })),
    };
  }
  if (kind === "accuracy" || kind === "matrix") {
    const records = fruitReference.filter(
      (p, i) => settings.balanced || p.label === 0 || i % 3 === 0,
    );
    const predictions = records.map((p) =>
        damageProbability(p) >= settings.threshold ? 1 : 0,
      ),
      metric = classificationMetrics(
        records.map((p) => p.label),
        predictions,
      );
    return {
      points: records.map((p, i) => ({
        ...p,
        group: p.label,
        prediction: predictions[i],
      })),
      matrix: metric.matrix,
      records: records.map((p, i) => ({
        id: p.id,
        reference: p.label,
        prediction: predictions[i],
      })),
      metrics: [
        { key: "correct", value: metric.correct },
        { key: "tested", value: metric.total },
        { key: "accuracy", value: `${(metric.accuracy * 100).toFixed(1)}%` },
        { key: "falsePositive", value: metric.matrix[0][1] },
        { key: "falseNegative", value: metric.matrix[1][0] },
      ],
    };
  }
  const predict = (x: number) =>
    nearestRegression(wateringTrain, x, settings.neighbours);
  return {
    garden: [
      {
        role: "training",
        rows: wateringTrain.map((p) => ({ ...p, prediction: predict(p.x) })),
      },
      {
        role: "validation",
        rows: wateringValidation.map((p) => ({
          ...p,
          prediction: predict(p.x),
        })),
      },
      ...(settings.showTest
        ? [
            {
              role: "testing" as const,
              rows: wateringTest.map((p) => ({
                ...p,
                prediction: predict(p.x),
              })),
            },
          ]
        : []),
    ],
    points: [
      ...wateringTrain.map((p, i) => ({ ...p, id: `train-${i}`, group: 0 })),
      ...wateringValidation.map((p, i) => ({
        ...p,
        id: `validation-${i}`,
        group: 1,
        test: true,
      })),
    ],
    line: Array.from({ length: 101 }, (_, i) => ({
      x: i / 100,
      y: predict(i / 100),
    })),
    metrics: [
      {
        key: "trainingError",
        value: meanSquaredError(wateringTrain, predict).toFixed(5),
      },
      {
        key: "validationError",
        value: meanSquaredError(wateringValidation, predict).toFixed(5),
      },
      ...(settings.showTest
        ? [
            {
              key: "testError",
              value: meanSquaredError(wateringTest, predict).toFixed(5),
            },
          ]
        : []),
    ],
  };
}
