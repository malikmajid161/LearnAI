import "./recognizer-lab.css";
import { recognizeNearestExample, type LabeledExample, type RecognitionResult } from "./recognizer";
import type { WidgetLanguage, WidgetStrings } from "./guided-sort";

export interface RecognizerFeature {
  id: string;
  labelId: string;
}

export interface RecognizerLabel {
  id: string;
  labelId: string;
  symbol: string;
}

export interface RecognizerExample extends LabeledExample {
  symbol: string;
}

export interface RecognizerTestCase {
  id: string;
  label: string;
  labelId: string;
  descriptionId: string;
  features: number[];
  symbol: string;
  promptId: string;
  whyId: string;
}

export interface RecognizerLabConfig {
  titleId: string;
  subtitleId: string;
  guideTitleId: string;
  progressId: string;
  progressLabelId: string;
  featuresTitleId: string;
  examplesTitleId: string;
  resultTitleId: string;
  thresholdId: string;
  guessPromptId: string;
  runButtonId: string;
  addExampleId: string;
  nextButtonId: string;
  replayId: string;
  feedbackCorrectId: string;
  feedbackIncorrectId: string;
  feedbackUnknownId: string;
  resultGuessId: string;
  resultModelId: string;
  resultClosestId: string;
  resultDistanceId: string;
  resultExpectedId: string;
  completeTitleId: string;
  completeBodyId: string;
  finishButtonId: string;
  objectLabelId: string;
  experimentHintId: string;
  offlineId: string;
  labels: RecognizerLabel[];
  features: RecognizerFeature[];
  examples: RecognizerExample[];
  testCases: RecognizerTestCase[];
  unknownLabelId: string;
  threshold: number;
}

export interface RecognizerPredictionRecord {
  caseId: string;
  guessedLabel: string;
  predictedLabel: string;
  expectedLabel: string;
  closestExampleId: string;
  distance: number;
}

export interface RecognizerLabState {
  stepIndex: number;
  attempts: number;
  correct: number;
  examples: RecognizerExample[];
  features: number[];
  guess: string | null;
  prediction: RecognitionResult | null;
  taughtExample: boolean;
  outcomes: string[];
  predictions: RecognizerPredictionRecord[];
}

export interface RecognizerLabResult {
  score: number;
  attempts: number;
  details: {
    correct: number;
    total: number;
    predictions: RecognizerPredictionRecord[];
    outcomes: string[];
  };
  outcomeId: "recognition_complete";
}

export interface RecognizerLabProps {
  lang: WidgetLanguage;
  config: RecognizerLabConfig;
  strings: WidgetStrings;
  initialState?: Partial<RecognizerLabState>;
  onChange?: (state: RecognizerLabState) => void;
  onComplete?: (result: RecognizerLabResult) => void;
}

export interface RecognizerLabHandle {
  setLang: (lang: WidgetLanguage) => void;
  getState: () => RecognizerLabState;
  destroy: () => void;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character] ?? character;
  });
}

function initialState(config: RecognizerLabConfig, saved?: Partial<RecognizerLabState>): RecognizerLabState {
  const index = Math.max(0, Math.min(saved?.stepIndex ?? 0, config.testCases.length - 1));
  return {
    stepIndex: index,
    attempts: saved?.attempts ?? 0,
    correct: saved?.correct ?? 0,
    examples: (saved?.examples ?? config.examples).map((example) => ({ ...example, features: [...example.features] })),
    features: [...(saved?.features ?? config.testCases[index]?.features ?? [])],
    guess: saved?.guess ?? null,
    prediction: saved?.prediction ?? null,
    taughtExample: saved?.taughtExample ?? false,
    outcomes: [...(saved?.outcomes ?? [])],
    predictions: (saved?.predictions ?? []).map((prediction) => ({ ...prediction })),
  };
}

export function validateRecognizerLabConfig(config: RecognizerLabConfig): void {
  if (config.labels.length < 2 || config.features.length === 0 || config.examples.length === 0 || config.testCases.length === 0) {
    throw new Error("recognizer-lab requires labels, features, examples, and test cases");
  }
  if (!Number.isFinite(config.threshold) || config.threshold < 0) {
    throw new Error("recognizer-lab threshold must be finite and non-negative");
  }

  const labelIds = new Set(config.labels.map((label) => label.id));
  const featureCount = config.features.length;
  for (const example of config.examples) {
    if (!labelIds.has(example.label) || example.features.length !== featureCount) {
      throw new Error(`recognizer-lab example "${example.id}" has an unknown label or wrong feature count`);
    }
  }
  for (const testCase of config.testCases) {
    if (testCase.features.length !== featureCount || (testCase.label !== "Unknown" && !labelIds.has(testCase.label))) {
      throw new Error(`recognizer-lab test case "${testCase.id}" has an unknown label or wrong feature count`);
    }
  }
}

export function mountRecognizerLab(root: HTMLElement, props: RecognizerLabProps): RecognizerLabHandle {
  validateRecognizerLabConfig(props.config);
  let lang = props.lang;
  const state = initialState(props.config, props.initialState);
  let completed = false;
  let destroyed = false;

  const t = (id: string) => props.strings[id]?.[lang] ?? props.strings[id]?.en ?? id;
  const currentCase = () => props.config.testCases[state.stepIndex];
  const cloneState = (): RecognizerLabState => ({
    ...state,
    features: [...state.features],
    examples: state.examples.map((example) => ({ ...example, features: [...example.features] })),
    prediction: state.prediction ? { ...state.prediction } : null,
    outcomes: [...state.outcomes],
    predictions: state.predictions.map((prediction) => ({ ...prediction })),
  });

  function publish(): void {
    props.onChange?.(cloneState());
  }

  function score(): number {
    return props.config.testCases.length === 0 ? 0 : state.correct / props.config.testCases.length;
  }

  function complete(): void {
    if (completed) return;
    completed = true;
    state.outcomes.push("round_complete");
    publish();
    props.onComplete?.({
      score: score(),
      attempts: Math.max(1, state.attempts),
      details: {
        correct: state.correct,
        total: props.config.testCases.length,
        predictions: state.predictions.map((prediction) => ({ ...prediction })),
        outcomes: [...state.outcomes],
      },
      outcomeId: "recognition_complete",
    });
    render();
  }

  function runPrediction(countAttempt = true): void {
    const testCase = currentCase();
    if (!testCase || !state.guess) return;

    const prediction = recognizeNearestExample(state.features, state.examples, props.config.threshold);
    state.prediction = prediction;
    if (countAttempt) state.attempts += 1;
    const isMatch = state.guess === prediction.label;
    if (countAttempt) state.outcomes.push(isMatch ? "prediction_match" : "prediction_different");

    const record: RecognizerPredictionRecord = {
      caseId: testCase.id,
      guessedLabel: state.guess,
      predictedLabel: prediction.label,
      expectedLabel: testCase.label,
      closestExampleId: prediction.closestExampleId,
      distance: prediction.distance,
    };
    const previousIndex = state.predictions.findIndex((item) => item.caseId === testCase.id);
    if (previousIndex >= 0) state.predictions[previousIndex] = record;
    else state.predictions.push(record);
    state.correct = state.predictions.filter((item) => item.guessedLabel === item.predictedLabel).length;
    publish();
    render();
  }

  function addCurrentExample(): void {
    const testCase = currentCase();
    if (!testCase || !state.prediction || testCase.label === "Unknown" || state.taughtExample) return;

    state.examples.push({
      id: `${testCase.id}-added-example`,
      label: testCase.label,
      features: [...state.features],
      symbol: testCase.symbol,
    });
    state.taughtExample = true;
    state.outcomes.push("example_added");
    runPrediction(false);
  }

  function goToNext(): void {
    if (!state.prediction) return;
    if (state.stepIndex >= props.config.testCases.length - 1) {
      complete();
      return;
    }

    state.stepIndex += 1;
    state.features = [...currentCase().features];
    state.guess = null;
    state.prediction = null;
    state.taughtExample = false;
    state.outcomes.push("next_object");
    publish();
    render();
  }

  function render(): void {
    if (destroyed) return;
    const testCase = currentCase();
    const total = props.config.testCases.length;
    const current = Math.min(state.stepIndex + 1, total);
    const percent = completed ? 100 : Math.round(((current - 1) / total) * 100);

    if (completed) {
      root.innerHTML = `<section class="la-recognizer la-recognizer--complete" aria-label="${escapeHtml(t(props.config.titleId))}">
        <div class="la-recognizer-complete__icon" aria-hidden="true">&#10003;</div>
        <p class="la-recognizer-eyebrow">${escapeHtml(t(props.config.guideTitleId))}</p>
        <h2>${escapeHtml(t(props.config.completeTitleId))}</h2>
        <p>${escapeHtml(t(props.config.completeBodyId).replace("{correct}", String(state.correct)).replace("{total}", String(total)))}</p>
        <div class="la-recognizer-score"><strong>${Math.round(score() * 100)}%</strong><span>${escapeHtml(t(props.config.progressId).replace("{current}", String(total)).replace("{total}", String(total)))}</span></div>
      </section>`;
      return;
    }

    const testCaseNow = testCase;
    const nearest = state.prediction ? state.examples.find((example) => example.id === state.prediction?.closestExampleId) : undefined;
    const labelsMarkup = [
      ...props.config.labels.map((label) => ({ id: label.id, labelId: label.labelId, symbol: label.symbol })),
      { id: "Unknown", labelId: props.config.unknownLabelId, symbol: "?" },
    ]
      .map((label) => `<button type="button" class="la-recognizer-choice${state.guess === label.id ? " is-selected" : ""}" data-label="${escapeHtml(label.id)}" aria-pressed="${state.guess === label.id}"><span aria-hidden="true">${escapeHtml(label.symbol)}</span>${escapeHtml(t(label.labelId))}</button>`)
      .join("");

    const featuresMarkup = props.config.features
      .map((feature, index) => {
        const value = state.features[index] ?? 0;
        return `<label class="la-recognizer-feature"><span class="la-recognizer-feature__top"><strong>${escapeHtml(t(feature.labelId))}</strong><output data-feature-value="${index}">${Math.round(value * 100)}%</output></span><input type="range" min="0" max="1" step="0.05" value="${value}" data-feature-index="${index}" aria-label="${escapeHtml(t(feature.labelId))}"/><span class="la-recognizer-feature__track" aria-hidden="true"><i style="width:${Math.round(value * 100)}%"></i></span></label>`;
      })
      .join("");

    const examplesMarkup = state.examples
      .map((example) => {
        const label = props.config.labels.find((candidate) => candidate.id === example.label);
        return `<span class="la-recognizer-example"><span aria-hidden="true">${escapeHtml(example.symbol)}</span><span>${escapeHtml(label ? t(label.labelId) : example.label)}</span></span>`;
      })
      .join("");

    const predictionMarkup = state.prediction && nearest
      ? `<section class="la-recognizer-result" aria-live="polite">
          <h3>${escapeHtml(t(props.config.resultTitleId))}</h3>
          <div class="la-recognizer-result__comparison"><p><span>${escapeHtml(t(props.config.resultGuessId))}</span><strong>${escapeHtml(t(props.config.labels.find((label) => label.id === state.guess)?.labelId ?? props.config.unknownLabelId))}</strong></p><p><span>${escapeHtml(t(props.config.resultModelId))}</span><strong>${escapeHtml(t(props.config.labels.find((label) => label.id === state.prediction?.label)?.labelId ?? props.config.unknownLabelId))}</strong></p></div>
          <p class="la-recognizer-result__trace"><span aria-hidden="true">${escapeHtml(nearest.symbol)}</span>${escapeHtml(t(props.config.resultClosestId).replace("{example}", t(props.config.labels.find((label) => label.id === nearest.label)?.labelId ?? props.config.unknownLabelId)))}</p>
          <p class="la-recognizer-result__distance">${escapeHtml(t(props.config.resultDistanceId).replace("{distance}", state.prediction.distance.toFixed(2)).replace("{threshold}", props.config.threshold.toFixed(2)))}</p>
          <p class="la-recognizer-result__feedback ${state.guess === state.prediction.label ? "is-correct" : "is-different"}">${escapeHtml(t(state.prediction.label === "Unknown" ? props.config.feedbackUnknownId : state.guess === state.prediction.label ? props.config.feedbackCorrectId : props.config.feedbackIncorrectId))}</p>
          <p class="la-recognizer-result__expected">${escapeHtml(t(props.config.resultExpectedId).replace("{label}", t(props.config.labels.find((label) => label.id === testCaseNow.label)?.labelId ?? props.config.unknownLabelId)))}</p>
        </section>`
      : "";

    const canTeach = Boolean(state.prediction && testCaseNow.label !== "Unknown" && state.prediction.label !== testCaseNow.label && !state.taughtExample);
    const nextLabel = state.stepIndex === total - 1 ? t(props.config.finishButtonId) : t(props.config.nextButtonId);

    root.innerHTML = `<section class="la-recognizer" aria-label="${escapeHtml(t(props.config.titleId))}">
      <header class="la-recognizer-header"><div><p class="la-recognizer-eyebrow">${escapeHtml(t(props.config.guideTitleId))}</p><h2>${escapeHtml(t(props.config.titleId))}</h2><p>${escapeHtml(t(props.config.subtitleId))}</p></div><span class="la-recognizer-progress-label">${escapeHtml(t(props.config.progressId).replace("{current}", String(current)).replace("{total}", String(total)))}</span></header>
      <div class="la-recognizer-progress" role="progressbar" aria-label="${escapeHtml(t(props.config.progressLabelId))}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${current - 1}"><span style="width:${percent}%"></span></div>
      <div class="la-recognizer-grid">
        <aside class="la-recognizer-guide"><span class="la-recognizer-guide__icon" aria-hidden="true">&#128161;</span><h3>${escapeHtml(t(testCaseNow.promptId))}</h3><p>${escapeHtml(t(testCaseNow.whyId))}</p><button type="button" class="la-recognizer-replay" data-action="replay">${escapeHtml(t(props.config.replayId))}</button></aside>
        <div class="la-recognizer-workspace">
          <div class="la-recognizer-object"><span class="la-recognizer-object__symbol" aria-hidden="true">${escapeHtml(testCaseNow.symbol)}</span><div><p>${escapeHtml(t(props.config.objectLabelId))}</p><strong>${escapeHtml(t(testCaseNow.descriptionId))}</strong></div></div>
          <div class="la-recognizer-columns">
            <section class="la-recognizer-features"><h3>${escapeHtml(t(props.config.featuresTitleId))}</h3>${featuresMarkup}<p class="la-recognizer-experiment-note">${escapeHtml(t(props.config.experimentHintId))}</p></section>
            <section class="la-recognizer-dataset"><h3>${escapeHtml(t(props.config.examplesTitleId))}<span>${state.examples.length}</span></h3><div class="la-recognizer-examples">${examplesMarkup}</div></section>
          </div>
          <section class="la-recognizer-guess"><h3>${escapeHtml(t(props.config.guessPromptId))}</h3><div class="la-recognizer-choices">${labelsMarkup}</div><button type="button" class="la-recognizer-run" data-action="run" ${!state.guess || state.prediction ? "disabled" : ""}>${escapeHtml(t(props.config.runButtonId))}</button></section>
          ${predictionMarkup}
          <div class="la-recognizer-next-row">${canTeach ? `<button type="button" class="la-recognizer-teach" data-action="teach">${escapeHtml(t(props.config.addExampleId).replace("{label}", t(props.config.labels.find((label) => label.id === testCaseNow.label)?.labelId ?? "")))}</button>` : ""}${state.prediction ? `<button type="button" class="la-recognizer-next" data-action="next">${escapeHtml(nextLabel)}</button>` : ""}</div>
        </div>
      </div>
      <footer class="la-recognizer-footer"><span>${escapeHtml(t(props.config.thresholdId).replace("{threshold}", props.config.threshold.toFixed(2)))}</span><span>${escapeHtml(t(props.config.offlineId))}</span></footer>
    </section>`;

    bindEvents();
  }

  function bindEvents(): void {
    root.querySelectorAll<HTMLButtonElement>("[data-label]").forEach((button) => {
      button.addEventListener("click", () => {
        if (state.prediction) return;
        state.guess = button.dataset.label ?? null;
        render();
        Array.from(root.querySelectorAll<HTMLButtonElement>("[data-label]")).find((item) => item.dataset.label === state.guess)?.focus();
      });
    });

    root.querySelectorAll<HTMLInputElement>("[data-feature-index]").forEach((slider) => {
      slider.addEventListener("input", () => {
        const index = Number(slider.dataset.featureIndex);
        state.features[index] = Number(slider.value);
        state.prediction = null;
        state.guess = null;
        const output = root.querySelector<HTMLOutputElement>(`[data-feature-value="${index}"]`);
        if (output) output.value = `${Math.round(state.features[index] * 100)}%`;
        const bar = slider.parentElement?.querySelector<HTMLElement>(".la-recognizer-feature__track i");
        if (bar) bar.style.width = `${Math.round(state.features[index] * 100)}%`;
        const runButton = root.querySelector<HTMLButtonElement>('[data-action="run"]');
        if (runButton) runButton.disabled = true;
        const choiceButtons = root.querySelectorAll<HTMLButtonElement>("[data-label]");
        choiceButtons.forEach((button) => {
          button.classList.remove("is-selected");
          button.setAttribute("aria-pressed", "false");
        });
        root.querySelector(".la-recognizer-result")?.remove();
        root.querySelector(".la-recognizer-next-row")?.replaceChildren();
      });
      slider.addEventListener("change", () => {
        publish();
      });
    });

    root.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.action;
        if (action === "run") runPrediction();
        if (action === "teach") addCurrentExample();
        if (action === "next") goToNext();
        if (action === "replay") {
          state.features = [...currentCase().features];
          state.guess = null;
          state.prediction = null;
          state.taughtExample = state.examples.some((example) => example.id === `${currentCase().id}-added-example`);
          render();
        }
      });
    });
  }

  render();

  return {
    setLang: (nextLanguage) => {
      lang = nextLanguage;
      render();
    },
    getState: cloneState,
    destroy: () => {
      destroyed = true;
      root.replaceChildren();
    },
  };
}
