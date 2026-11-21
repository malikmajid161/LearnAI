import {
  act,
  type Example,
  type ModelAction,
  type RecognizerState,
} from "@learnai/widgets-sim/recognizer";
import { DEMO_PACING } from "./calculations";
import {
  readDigit,
  suggestWords,
  recommend,
} from "@learnai/widgets-sim/everyday-ai";
import digitModel from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/digit-model.json";
import { sentences, books } from "./everyday-data";
export const trainingExamples: Example[] = [
  { id: "metal", features: [0.88, 0.94], label: "usb" },
  { id: "plastic", features: [0.72, 0.86], label: "usb" },
  { id: "swivel", features: [0.79, 0.96], label: "usb" },
];
export const queries = [
  [0.82, 0.94],
  [0.7, 0.89],
  [0.24, 0.1],
] as const;
export interface DemoCalculation {
  kind: keyof typeof DEMO_PACING;
  start: number;
  childStopped: number | null;
  robotStopped: number | null;
}
export interface LabState {
  digitIndex: number;
  digitAnswer: number | null;
  textContext: string;
  suggestions: { word: string; count: number }[];
  likedBooks: string[];
  recommendations: { id: string; score: number }[];
  scene: number;
  memory: string[];
  covers: number;
  humanLabels: string[];
  model: RecognizerState;
  tests: { query: number; label: string }[];
  queryIndex: number;
  calculation: DemoCalculation | null;
  history: DemoCalculation[];
  labelVisible: boolean;
}
export class LessonLab {
  private state: LabState = {
    digitIndex: 0,
    digitAnswer: null,
    textContext: "Please bring the",
    suggestions: [],
    likedBooks: [],
    recommendations: [],
    scene: 1,
    memory: [],
    covers: 3,
    humanLabels: [],
    model: { examples: [], query: [0.82, 0.94], prediction: null, tests: 0 },
    tests: [],
    queryIndex: 0,
    calculation: null,
    history: [],
    labelVisible: false,
  };
  private listeners = new Set<() => void>();
  snapshot() {
    return structuredClone(this.state);
  }
  restore(state: LabState) {
    this.state = structuredClone(state);
    this.notify();
  }
  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
  private notify() {
    for (const fn of this.listeners) fn();
  }
  modelAction(action: ModelAction) {
    this.state.model = act(this.state.model, action);
    this.notify();
  }
  action(name: string, args: Record<string, unknown>, clock: number) {
    switch (name) {
      case "digit": {
        const index = Number(args.index),
          sample = digitModel.samples[index];
        if (!sample) throw new Error("Unknown digit sample");
        this.state.digitIndex = index;
        this.state.digitAnswer = readDigit(digitModel.centroids, sample.pixels);
        break;
      }
      case "suggest":
        this.state.textContext = String(args.context);
        this.state.suggestions = suggestWords(
          sentences,
          this.state.textContext,
        );
        break;
      case "recommend":
        this.state.likedBooks = (args.liked as string[]) ?? [];
        this.state.recommendations = recommend(books, this.state.likedBooks);
        break;
      case "scene":
        this.state.scene = Number(args.number);
        break;
      case "uncover":
        this.state.covers = Number(args.remaining);
        break;
      case "remember":
        if (!this.state.memory.includes(String(args.object)))
          this.state.memory.push(String(args.object));
        break;
      case "label":
        this.state.labelVisible = true;
        break;
      case "human_label":
        if (!this.state.humanLabels.includes(String(args.object)))
          this.state.humanLabels.push(String(args.object));
        break;
      case "teach": {
        const example = trainingExamples.find((e) => e.id === args.example);
        if (!example) throw new Error("Unknown training example");
        this.modelAction({ type: "teach", example });
        break;
      }
      case "test": {
        const index = Number(args.index);
        if (!queries[index]) throw new Error("Unknown test input");
        this.state.queryIndex = index;
        this.modelAction({ type: "query", features: queries[index] });
        this.modelAction({ type: "test" });
        this.state.tests.push({
          query: index,
          label: this.state.model.prediction!.label,
        });
        break;
      }
      case "calculate": {
        const kind = args.kind as keyof typeof DEMO_PACING;
        if (!DEMO_PACING[kind])
          throw new Error("Unknown calculation demonstration");
        this.state.calculation = {
          kind,
          start: clock,
          childStopped: null,
          robotStopped: null,
        };
        break;
      }
      default:
        throw new Error(`Unknown lab action: ${name}`);
    }
    this.notify();
  }
  tick(clock: number) {
    const calc = this.state.calculation;
    if (!calc) return;
    const elapsed = clock - calc.start,
      pacing = DEMO_PACING[calc.kind];
    let changed = false;
    if (calc.childStopped === null && elapsed >= pacing.child) {
      calc.childStopped = elapsed;
      changed = true;
    }
    if (calc.robotStopped === null && elapsed >= pacing.robot) {
      calc.robotStopped = elapsed;
      changed = true;
    }
    if (
      calc.childStopped !== null &&
      calc.robotStopped !== null &&
      !this.state.history.some((c) => c.kind === calc.kind)
    ) {
      this.state.history.push(structuredClone(calc));
      changed = true;
    }
    if (changed) this.notify();
  }
}
