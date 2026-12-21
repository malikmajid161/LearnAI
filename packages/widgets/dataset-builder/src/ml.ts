import { trainExtra } from "./extra-classifiers";
// Image classifiers that train inside the app (no Python, nothing to install): logistic regression,
// nearest neighbours and a one-hidden-layer neural network. All numbers reported are measured
// on the vectors given. Vectors are flat arrays of values in 0..1. Owner: Majid.

export type ModelKind = "logistic_regression" | "knn" | "neural_network" | "decision_tree" | "random_forest" | "svm" | "naive_bayes";
export type MlSettings = { model: ModelKind; epochs: number; hidden_units: number; neighbours: number; seed: number; engine?: "browser" | "python" | "pytorch" };
export type Sample = { id: string; label: number; x: Float32Array };
export type Parts = { train: Sample[]; validation: Sample[]; test: Sample[] };
export type NetworkDiagram = {
  inputs: number;
  hidden: number;
  outputs: number;
  inputWeights: number[][];
  outputWeights: number[][];
};

export type Trained = {
  kind: ModelKind;
  classes: number;
  network?: NetworkDiagram;
  graph?: import("./model-graph").ModelGraph;
  nearest?: (x: Float32Array) => { d: number; label: number }[];
  predict: (x: Float32Array) => number[]; // probabilities per class
};
export type Report = {
  accuracy: { train: number; validation: number | null; test: number };
  confusion: number[][];
  mistakes: { id: string; label: number; predicted: number; confidence: number }[];
  loss: number[];
};

function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);
}
const softmax = (z: Float64Array) => {
  let max = -Infinity;
  for (const v of z) if (v > max) max = v;
  let sum = 0;
  const out = new Float64Array(z.length);
  for (let i = 0; i < z.length; i++) sum += out[i] = Math.exp(z[i] - max);
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
};
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

export const argmax = (values: ArrayLike<number>) => {
  let best = 0;
  for (let i = 1; i < values.length; i++) if (values[i] > values[best]) best = i;
  return best;
};

/** Trains one model. `progress` is called after each pass with the measured loss. */
export async function train(
  samples: Sample[], classes: number, settings: MlSettings,
  progress: (pass: number, total: number, loss?: number) => void = () => {},
): Promise<{ model: Trained; loss: number[] }> {
  if (samples.length === 0) throw new Error("no-training-data");
  if (["decision_tree","random_forest","svm","naive_bayes"].includes(settings.model)) { const model = trainExtra(samples, classes, settings, (step,total) => progress(step,total)); return { model, loss: [] }; }
  const dim = samples[0].x.length;
  const loss: number[] = [];
  if (settings.model === "knn") {
    const k = Math.min(settings.neighbours, samples.length);
    const nearest = (x: Float32Array) => samples
          .map((s) => { let d = 0; for (let i = 0; i < dim; i++) { const e = s.x[i] - x[i]; d += e * e; } return { d, label: s.label }; })
          .sort((a, b) => a.d - b.d).slice(0, k);
    const model: Trained = {
      kind: "knn", classes, nearest,
      predict: (x) => {
        const near = nearest(x);
        const votes = new Array(classes).fill(0);
        for (const n of near) votes[n.label] += 1 / k;
        return votes;
      },
    };
    progress(1, 1);
    return { model, loss };
  }

  const random = rng(settings.seed);
  const hidden = settings.model === "neural_network" ? settings.hidden_units : 0;
  const inputs = hidden || dim;
  const w1 = new Float64Array(hidden ? dim * hidden : 0).map(() => (random() - 0.5) * 2 * Math.sqrt(2 / dim));
  const b1 = new Float64Array(hidden);
  const w2 = new Float64Array(inputs * classes).map(() => (random() - 0.5) * 2 * Math.sqrt(2 / inputs));
  const b2 = new Float64Array(classes);
  const rate = (hidden ? 0.05 : 0.2) * Math.min(1, 192 / dim);
  const passes = hidden ? settings.epochs : Math.max(settings.epochs, 40);

  // Centre the pixels (-0.5..0.5) so a white background does not dominate the first step.
  const centre = (x: Float32Array) => Float32Array.from(x, (v) => v - 0.5);
  const forward = (x: Float32Array) => {
    let h: Float64Array | Float32Array = x;
    if (hidden) {
      const a = b1.slice();
      for (let i = 0; i < dim; i++) {
        const offset = i * hidden;
        for (let j = 0; j < hidden; j++) a[j] += x[i] * w1[offset + j];
      }
      for (let j = 0; j < hidden; j++) a[j] = Math.max(0, a[j]);
      h = a;
    }
    const z = new Float64Array(classes);
    for (let c = 0; c < classes; c++) {
      let s = b2[c];
      for (let i = 0; i < inputs; i++) s += h[i] * w2[i * classes + c];
      z[c] = s;
    }
    return { h, p: softmax(z) };
  };

  const order = samples.map((_, i) => i);
  const centred = samples.map(sample => centre(sample.x));
  for (let pass = 0; pass < passes; pass++) {
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    let total = 0;
    for (const index of order) {
      const s = samples[index];
      const x = centred[index];
      const { h, p } = forward(x);
      total += -Math.log(Math.max(p[s.label], 1e-12));
      const dz = Float64Array.from(p); dz[s.label] -= 1;
      const dh = hidden ? new Float64Array(hidden) : null;
      for (let i = 0; i < inputs; i++) for (let c = 0; c < classes; c++) {
        if (dh) dh[i] += dz[c] * w2[i * classes + c];
        w2[i * classes + c] -= rate * dz[c] * h[i];
      }
      for (let c = 0; c < classes; c++) b2[c] -= rate * dz[c];
      if (dh) {
        for (let j = 0; j < hidden; j++) {
          dh[j] = h[j] > 0 ? dh[j] * rate : 0;
          b1[j] -= dh[j];
        }
        for (let i = 0; i < dim; i++) {
          const offset = i * hidden;
          for (let j = 0; j < hidden; j++) w1[offset + j] -= dh[j] * x[i];
        }
      }
    }
    loss.push(total / samples.length);
    progress(pass + 1, passes, loss[loss.length - 1]);
    if (pass % 2 === 1) await pause(); // let the screen update
  }
  const network = hidden ? {
    inputs: dim, hidden, outputs: classes,
    inputWeights: Array.from({ length: Math.min(dim, 5) }, (_, i) =>
      Array.from(w1.subarray(i * hidden, i * hidden + Math.min(hidden, 8)))),
    outputWeights: Array.from({ length: Math.min(hidden, 8) }, (_, i) =>
      Array.from(w2.subarray(i * classes, i * classes + Math.min(classes, 6)))),
  } : undefined;
  return { model: { kind: settings.model, classes, network, predict: (x) => Array.from(forward(centre(x)).p) }, loss };
}

export function score(model: Trained, samples: Sample[]) {
  const confusion = Array.from({ length: model.classes }, () => new Array(model.classes).fill(0));
  const mistakes: Report["mistakes"] = [];
  let right = 0;
  for (const s of samples) {
    const p = model.predict(s.x);
    const guess = argmax(p);
    confusion[s.label][guess] += 1;
    if (guess === s.label) right += 1; else mistakes.push({ id: s.id, label: s.label, predicted: guess, confidence: p[guess] });
  }
  return { accuracy: samples.length ? right / samples.length : null, confusion, mistakes };
}

export async function trainAndReport(
  parts: Parts, classes: number, settings: MlSettings,
  progress?: (pass: number, total: number, loss?: number) => void,
): Promise<{ model: Trained; report: Report }> {
  const { model, loss } = await train(parts.train, classes, settings, progress);
  const test = score(model, parts.test);
  return {
    model,
    report: {
      accuracy: { train: score(model, parts.train).accuracy ?? 0, validation: score(model, parts.validation).accuracy, test: test.accuracy ?? 0 },
      confusion: test.confusion, mistakes: test.mistakes, loss,
    },
  };
}
