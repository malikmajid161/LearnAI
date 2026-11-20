import seedrandom from "seedrandom";
import type {
  Mango,
  Weights,
  Label,
  ModelState,
  WeightUpdate,
  Prediction,
} from "../engine/types";
/** Binary perceptron with an explicit, reproducible update order. No scripted answers. */
export class Perceptron {
  private weights: Weights;
  private dataset: Mango[];
  private epoch = 0;
  constructor(
    seed = 42,
    dataset: Mango[] = [],
    readonly learningRate = 0.18,
  ) {
    const random = seedrandom(String(seed));
    this.weights = {
      w1: random() - 0.5,
      w2: random() - 0.5,
      b: random() - 0.5,
    };
    this.dataset = this.validate(dataset);
  }
  private validate(dataset: Mango[]) {
    if (
      dataset.some(
        (m) =>
          !m.id ||
          !Number.isFinite(m.color) ||
          !Number.isFinite(m.size) ||
          m.color < 0 ||
          m.color > 1 ||
          m.size < 0 ||
          m.size > 1 ||
          ![0, 1].includes(m.label),
      )
    )
      throw new Error(
        "Mango features must be finite, within [0, 1], with binary labels.",
      );
    if (new Set(dataset.map((m) => m.id)).size !== dataset.length)
      throw new Error("Mango IDs must be unique.");
    return dataset.map((m) => ({ ...m }));
  }
  score(color: number, size: number) {
    return this.weights.w1 * color + this.weights.w2 * size + this.weights.b;
  }
  label(color: number, size: number): Label {
    return this.score(color, size) >= 0 ? 1 : 0;
  }
  state(): ModelState {
    const mistakes = this.dataset.filter(
      (m) => this.label(m.color, m.size) !== m.label,
    ).length;
    return {
      ...this.weights,
      examples: this.dataset.length,
      mistakes,
      accuracy: this.dataset.length ? 1 - mistakes / this.dataset.length : 0,
      epoch: this.epoch,
    };
  }
  trainStep(index: number): WeightUpdate {
    const m = this.dataset[index];
    if (!m) throw new Error("Training example does not exist.");
    const before = { ...this.weights },
      scoreBefore = this.score(m.color, m.size);
    const prediction = this.label(m.color, m.size),
      error = m.label - prediction;
    this.weights.w1 += this.learningRate * error * m.color;
    this.weights.w2 += this.learningRate * error * m.size;
    this.weights.b += this.learningRate * error;
    return {
      ...this.state(),
      error,
      sampleId: m.id,
      prediction,
      before,
      scoreBefore,
      target: m.label,
      features: { color: m.color, size: m.size },
    };
  }
  predict(sample: { id: string; color: number; size: number }): Prediction {
    if (
      !Number.isFinite(sample.color) ||
      !Number.isFinite(sample.size) ||
      sample.color < 0 ||
      sample.color > 1 ||
      sample.size < 0 ||
      sample.size > 1
    )
      throw new Error("Prediction features must be in [0, 1].");
    const score = this.score(sample.color, sample.size);
    return {
      sampleId: sample.id,
      label: this.label(sample.color, sample.size),
      score,
      margin:
        Math.abs(score) /
        Math.max(1e-12, Math.hypot(this.weights.w1, this.weights.w2)),
      color: sample.color,
      size: sample.size,
      weights: { ...this.weights },
    };
  }
  setWeights(weights: Weights) {
    if (Object.values(weights).some((w) => !Number.isFinite(w)))
      throw new Error("Weights must be finite.");
    this.weights = { ...weights };
    return this.state();
  }
  setDataset(dataset: Mango[]) {
    this.dataset = this.validate(dataset);
    return this.state();
  }
  endEpoch(epoch: number) {
    this.epoch = epoch;
    return this.state();
  }
}
