// Coordinates the existing Chapter 1 practice mission state. Owner: Majid.
import {
  act,
  predict,
  type Example,
  type Label,
  type RecognizerState,
} from "@learnai/widgets-sim/recognizer";
import { trainingExamples } from "../ui/shared/lesson-examples";
export type Answer = Label | "unknown";
export interface Picture {
  id: string;
  art: string;
  title: string;
  features: readonly [number, number];
  label: Label;
}
export const teachingPictures: Picture[] = [
  ...trainingExamples.map((e) => ({
    ...e,
    art: "usb-" + e.id,
    title: "stage." + e.id,
  })),
  {
    id: "mouse-example",
    art: "mouse",
    title: "stage.mouse",
    features: [0.22, 0.12],
    label: "mouse",
  },
  {
    id: "compact-example",
    art: "usb-compact",
    title: "challenge.compact",
    features: [0.46, 0.86],
    label: "usb",
  },
];
/** Ground truth is used only for assessment; the model receives numeric features. */
export const testPictures: Picture[] = [
  {
    id: "test-metal",
    art: "usb-new-a",
    title: "challenge.object.a",
    features: [0.84, 0.92],
    label: "usb",
  },
  {
    id: "test-plastic",
    art: "usb-new-b",
    title: "challenge.object.b",
    features: [0.7, 0.89],
    label: "usb",
  },
  {
    id: "test-mouse",
    art: "mouse",
    title: "challenge.object.c",
    features: [0.24, 0.1],
    label: "mouse",
  },
  {
    id: "test-mouse-two",
    art: "mouse-alt",
    title: "challenge.object.d",
    features: [0.19, 0.16],
    label: "mouse",
  },
  {
    id: "test-compact",
    art: "usb-compact",
    title: "challenge.object.e",
    features: [0.43, 0.83],
    label: "usb",
  },
];
export interface Trial {
  object: string;
  predicted: Answer;
  guess: Answer;
  truth: Label;
  version: number;
}
export interface Round {
  version: number;
  correct: number;
  agreement: number;
  total: number;
}
export interface Practice {
  mission: number;
  completed: number[];
  model: RecognizerState;
  version: number;
  chosen: string;
  guess: Answer | "";
  trials: Trial[];
  rounds: Round[];
  mistake: Trial | null;
  corruptId: string | null;
  coverage: number;
}
const baseline = () =>
  teachingPictures
    .filter((p) => p.id !== "compact-example")
    .map(({ id, features, label }): Example => ({ id, features, label }));
/** Create Practice at this module boundary. */
export function createPractice(
  mission = 0,
  completed: number[] = [],
): Practice {
  let model: RecognizerState = {
    examples: [],
    query: [...testPictures[0].features],
    prediction: null,
    tests: 0,
  };
  if (mission > 0)
    for (const example of baseline())
      model = act(model, { type: "teach", example });
  let corruptId: string | null = null;
  if (mission === 1) {
    corruptId = predict(model.examples, testPictures[0].features).nearestId;
    model = act(model, { type: "relabel", id: corruptId!, label: "mouse" });
  }
  const chosen = mission === 2 ? testPictures[2] : testPictures[0];
  model = act(model, { type: "query", features: chosen.features });
  return {
    mission,
    completed: [...completed],
    model,
    version: 0,
    chosen: chosen.id,
    guess: "",
    trials: [],
    rounds: [],
    mistake: null,
    corruptId,
    coverage: 0,
  };
}
/** Current Trials at this module boundary. */
export function currentTrials(state: Practice) {
  const trials = new Map<string, Trial>();
  for (const trial of state.trials)
    if (trial.version === state.version) trials.set(trial.object, trial);
  return [...trials.values()];
}
/** Round Score at this module boundary. */
export function roundScore(state: Practice): Round {
  const trials = currentTrials(state);
  return {
    version: state.version,
    correct: trials.filter((t) => t.predicted === t.truth).length,
    agreement: trials.filter((t) => t.guess === t.predicted).length,
    total: trials.length,
  };
}
/** Can Edit at this module boundary. */
export function canEdit(state: Practice) {
  return (
    state.mission === 0 ||
    state.mission === 3 ||
    (state.mission === 1 && state.mistake !== null)
  );
}
export type PracticeAction =
  | { type: "next-object" }
  | { type: "choose"; id: string }
  | { type: "guess"; answer: Answer }
  | { type: "run" }
  | { type: "teach"; id: string; label: Label }
  | { type: "relabel"; id: string; label: Label }
  | { type: "remove"; id: string }
  | { type: "coverage-remove" }
  | { type: "coverage-restore" }
  | { type: "mission"; number: number }
  | { type: "restart" };
/** Practice Action at this module boundary. */
export function practiceAction(
  previous: Practice,
  action: PracticeAction,
): Practice {
  if (action.type === "restart")
    return createPractice(previous.mission, previous.completed);
  if (action.type === "mission") {
    if (
      action.number < 0 ||
      action.number > 3 ||
      (action.number > 0 && !previous.completed.includes(action.number - 1))
    )
      return previous;
    return createPractice(action.number, previous.completed);
  }
  if (action.type === "next-object") {
    if (previous.mission !== 0 && previous.mission !== 3) return previous;
    const trials = currentTrials(previous);
    if (!trials.some((t) => t.object === previous.chosen)) return previous;
    const objects =
      previous.mission === 0
        ? [testPictures[0], testPictures[2]]
        : testPictures;
    const next = objects.find((p) => !trials.some((t) => t.object === p.id));
    return next
      ? practiceAction(previous, { type: "choose", id: next.id })
      : previous;
  }
  const state = structuredClone(previous);
  const edit = (model: RecognizerState) => {
    state.model = model;
    state.version++;
    state.guess = "";
  };
  switch (action.type) {
    case "choose": {
      if (state.mission === 1 || state.mission === 2) return previous;
      const picture = testPictures.find((p) => p.id === action.id);
      if (!picture) return previous;
      if (
        state.mission === 0 &&
        ![testPictures[0].id, testPictures[2].id].includes(picture.id)
      )
        return previous;
      state.chosen = picture.id;
      state.guess = "";
      state.model = act(state.model, {
        type: "query",
        features: picture.features,
      });
      break;
    }
    case "guess":
      state.guess = action.answer;
      break;
    case "teach": {
      if (!canEdit(state) || state.mission === 1) return previous;
      const picture = teachingPictures.find((p) => p.id === action.id);
      if (!picture) return previous;
      edit(
        act(state.model, {
          type: "teach",
          example: {
            id: picture.id,
            features: picture.features,
            label: action.label,
          },
        }),
      );
      break;
    }
    case "relabel":
      if (!canEdit(state)) return previous;
      edit(
        act(state.model, {
          type: "relabel",
          id: action.id,
          label: action.label,
        }),
      );
      break;
    case "remove":
      if (!canEdit(state) || state.mission === 1) return previous;
      edit(act(state.model, { type: "remove", id: action.id }));
      break;
    case "coverage-remove":
      if (state.mission !== 2 || state.coverage !== 1) return previous;
      edit(act(state.model, { type: "remove", id: "mouse-example" }));
      state.coverage = 2;
      break;
    case "coverage-restore": {
      if (state.mission !== 2 || state.coverage !== 3) return previous;
      const p = teachingPictures.find((p) => p.id === "mouse-example")!;
      edit(
        act(state.model, {
          type: "teach",
          example: { id: p.id, features: p.features, label: p.label },
        }),
      );
      state.coverage = 4;
      break;
    }
    case "run": {
      if (!state.guess) return previous;
      const picture = testPictures.find((p) => p.id === state.chosen)!;
      state.model = act(state.model, { type: "test" });
      const trial: Trial = {
        object: picture.id,
        predicted: state.model.prediction!.label,
        truth: picture.label,
        guess: state.guess,
        version: state.version,
      };
      state.trials.push(trial);
      if (
        state.mission === 1 &&
        !state.mistake &&
        trial.predicted !== trial.truth
      )
        state.mistake = trial;
      if (state.mission === 2) {
        if (state.coverage === 0 && trial.predicted === "mouse")
          state.coverage = 1;
        else if (state.coverage === 2 && trial.predicted === "unknown")
          state.coverage = 3;
        else if (state.coverage === 4 && trial.predicted === "mouse")
          state.coverage = 5;
      }
      break;
    }
  }
  const trials = currentTrials(state);
  let done: boolean;
  if (state.mission === 0) {
    const named = state.model.examples.filter(
      (e) => teachingPictures.find((p) => p.id === e.id)?.label === e.label,
    );
    done =
      named.filter((e) => e.label === "usb").length >= 2 &&
      named.some((e) => e.label === "mouse") &&
      [testPictures[0].id, testPictures[2].id].every((id) =>
        trials.some((t) => t.object === id && t.predicted === t.truth),
      );
  } else if (state.mission === 1) {
    done =
      Boolean(state.mistake) &&
      state.model.examples.find((e) => e.id === state.corruptId)?.label ===
        "usb" &&
      trials.some(
        (t) => t.object === testPictures[0].id && t.predicted === t.truth,
      );
  } else if (state.mission === 2) done = state.coverage === 5;
  else {
    const tested = trials.length === testPictures.length;
    done = tested && roundScore(state).correct === testPictures.length;
    if (tested && !state.rounds.some((r) => r.version === state.version))
      state.rounds.push(roundScore(state));
  }
  if (done && !state.completed.includes(state.mission))
    state.completed.push(state.mission);
  return state;
}
