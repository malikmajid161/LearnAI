import { create } from "zustand";
import type {
  Events,
  ModelState,
  Prediction,
  Mango,
  WorldSnapshot,
  WeightUpdate,
} from "../engine/types";
interface LessonStore {
  model: ModelState | null;
  lastStep: WeightUpdate | null;
  prediction: Prediction | null;
  director: Events["director_state"];
  dialogue: Events["dialogue"];
  dataset: Mango[];
  inspecting: boolean;
  graphReady: boolean;
  snapshot?: WorldSnapshot;
  updates: number;
  activeSample: string;
  trainingResult: Events["training_done"] | null;
  labelKey: string;
  set: (values: Partial<LessonStore>) => void;
}
export const useLesson = create<LessonStore>((set) => ({
  model: null,
  lastStep: null,
  prediction: null,
  director: { status: "idle", step: 0, total: 0, speed: 1 },
  dialogue: { key: "welcome", character: "Narrator" },
  dataset: [],
  inspecting: false,
  graphReady: false,
  updates: 0,
  activeSample: "",
  trainingResult: null,
  labelKey: "",
  set: (values) => set(values),
}));
