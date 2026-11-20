import { Perceptron } from "./perceptron";
import type { Mango, Weights, Events, ModelPort } from "../engine/types";
export type Emit = <K extends keyof Events>(
  event: K,
  payload: Events[K],
) => void;
export class ModelService implements ModelPort {
  private model = new Perceptron();
  constructor(private emit: Emit) {}
  async reset(seed: number, data: Mango[]) {
    this.model = new Perceptron(seed, data);
    const state = this.model.state();
    this.emit("dataset_changed", data);
    this.emit("model_state", state);
    return state;
  }
  async trainStep(index: number) {
    const update = this.model.trainStep(index);
    this.emit("weights_updated", update);
    return update;
  }
  async predict(sample: { id: string; color: number; size: number }) {
    const result = this.model.predict(sample);
    this.emit("prediction", result);
    return result;
  }
  async setWeights(weights: Weights) {
    const state = this.model.setWeights(weights);
    this.emit("model_state", state);
    return state;
  }
  async setDataset(data: Mango[]) {
    const state = this.model.setDataset(data);
    this.emit("dataset_changed", data);
    this.emit("model_state", state);
    return state;
  }
  async state() {
    return this.model.state();
  }
  async endEpoch(epoch: number, updates: number) {
    const state = this.model.endEpoch(epoch);
    this.emit("epoch_end", {
      epoch,
      updates,
      mistakes: state.mistakes,
      accuracy: state.accuracy,
    });
    this.emit("model_state", state);
    return state;
  }
  async done(converged: boolean, epochs: number) {
    this.emit("training_done", {
      converged,
      epochs,
      reason: converged ? "converged" : "limit",
    });
  }
}
