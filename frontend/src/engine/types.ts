export type Language = "en" | "ur";
export type Label = 0 | 1;
export interface Mango {
  id: string;
  color: number;
  size: number;
  label: Label;
}
export interface Weights {
  w1: number;
  w2: number;
  b: number;
}
export interface ModelState extends Weights {
  accuracy: number;
  mistakes: number;
  examples: number;
  epoch: number;
}
export interface WeightUpdate extends ModelState {
  before?: Weights;
  target?: Label;
  scoreBefore?: number;
  features?: { color: number; size: number };
  error: number;
  sampleId: string;
  prediction: Label;
}
export interface Prediction {
  weights?: Weights;
  sampleId: string;
  label: Label;
  score: number;
  margin: number;
  color: number;
  size: number;
}
export interface WorldSnapshot {
  positions: Record<string, { x: number; y: number }>;
  graphVisible: boolean;
  reaction: "normal" | "happy" | "confused";
}
export type Events = {
  weights_updated: WeightUpdate;
  prediction: Prediction;
  epoch_end: {
    epoch: number;
    updates: number;
    mistakes: number;
    accuracy: number;
  };
  training_done: {
    converged: boolean;
    epochs: number;
    reason: "converged" | "limit";
  };
  model_state: ModelState;
  dataset_changed: Mango[];
  dialogue: { key: string; character: string };
  director_state: {
    status: "idle" | "running" | "paused" | "finished" | "error";
    step: number;
    total: number;
    speed: number;
    error?: string;
  };
  controls: { enabled: boolean; snapshot?: WorldSnapshot };
  highlight: { target: string };
  label: { target: string; key: string };
  answer: { choice: string };
  progress: { chapter: string; step: number; total: number };
  language: Language;
  visual_ready: { graph: boolean };
};
export type Command =
  | {
      type: "say";
      character: string;
      key: string;
      durationMs: number;
      audio?: { en: string; ur: string };
    }
  | { type: "walk"; target: string; x: number; y: number; durationMs: number }
  | { type: "spawn"; target: "mangoes" | "characters" }
  | { type: "toGraph"; ids: string[]; durationMs: number }
  | { type: "train"; maxEpochs: number }
  | { type: "predict"; sample: { id: string; color: number; size: number } }
  | {
      type: "react";
      target: "robo";
      source: "lastPrediction" | "lastTrainingStep";
    }
  | { type: "highlight"; target: string; durationMs: number }
  | { type: "showLabel"; target: string; key: string }
  | { type: "enableControls"; enabled: boolean }
  | { type: "waitFor"; event: "answer" }
  | {
      type: "branch";
      when: "hasErrors";
      then: Command[];
      otherwise: Command[];
    };
export interface SceneScript {
  chapter: string;
  seed: number;
  assets: Record<string, string>;
  dataset: Mango[];
  scenes: { id: string; titleKey: string; commands: Command[] }[];
}
export interface ModelPort {
  reset(seed: number, dataset: Mango[]): Promise<ModelState>;
  trainStep(index: number): Promise<WeightUpdate>;
  predict(sample: {
    id: string;
    color: number;
    size: number;
  }): Promise<Prediction>;
  setWeights(weights: Weights): Promise<ModelState>;
  setDataset(dataset: Mango[]): Promise<ModelState>;
  endEpoch(epoch: number, updates: number): Promise<ModelState>;
  state(): Promise<ModelState>;
  done(converged: boolean, epochs: number): Promise<void>;
}
export interface WorldPort {
  spawn(target: "mangoes" | "characters", signal: AbortSignal): Promise<void>;
  walk(
    target: string,
    x: number,
    y: number,
    durationMs: number,
    signal: AbortSignal,
  ): Promise<void>;
  toGraph(
    ids: string[],
    durationMs: number,
    signal: AbortSignal,
  ): Promise<void>;
  react(source: "lastPrediction" | "lastTrainingStep"): Promise<void>;
  highlight(
    target: string,
    durationMs: number,
    signal: AbortSignal,
  ): Promise<void>;
  showLabel(target: string, key: string): Promise<void>;
  snapshot(): WorldSnapshot;
  setPaused(paused: boolean): void;
  setSpeed(speed: number): void;
  reset(): void;
}
