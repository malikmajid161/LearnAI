import "./data-type-explorer.css";

export const DATA_TYPES = [
  "number",
  "text",
  "image",
  "sound",
  "table",
] as const;
export type DataType = (typeof DATA_TYPES)[number];
export type ExplorerLanguage = "en" | "ur";
export type ExplorerStrings = Record<string, { en: string; ur: string }>;

export interface DataTypeExample {
  id: string;
  type: DataType;
  titleId: string;
  sampleId: string;
  guideId: string;
  hintId: string;
  explanationId: string;
  /** Localized string ids for the cells of a small table sample. */
  sampleRows?: string[][];
}

export interface DataTypeExplorerConfig {
  titleId: string;
  introId: string;
  guideTitleId: string;
  stepLabelId: string;
  sampleLabelId: string;
  chooseLabelId: string;
  checkButtonId: string;
  hintButtonId: string;
  hintLabelId: string;
  correctFeedbackId: string;
  incorrectFeedbackId: string;
  completionTitleId: string;
  completionBodyId: string;
  progressLabelId: string;
  keyboardHelpId: string;
  types: Record<DataType, string>;
  examples: DataTypeExample[];
}

export interface DataTypeExplorerState {
  currentIndex: number;
  attempts: number;
  correctOnFirstTry: number;
  triesForCurrent: number;
  answers: Record<string, DataType>;
  selectedType: DataType | null;
  feedback: "correct" | "try-again" | null;
  feedbackExplanationId: string | null;
  hintVisible: boolean;
}

export interface DataTypeExplorerResult {
  score: number;
  attempts: number;
  details: {
    correctOnFirstTry: number;
    total: number;
    wrongAttempts: number;
    answers: Record<string, DataType>;
  };
  outcomeId: "explorer_complete";
}

export interface DataTypeExplorerProps {
  lang: ExplorerLanguage;
  config: DataTypeExplorerConfig;
  strings: ExplorerStrings;
  initialState?: Partial<DataTypeExplorerState>;
  onChange?: (state: DataTypeExplorerState) => void;
  onComplete?: (result: DataTypeExplorerResult) => void;
}

export interface DataTypeExplorerHandle {
  setLang: (lang: ExplorerLanguage) => void;
  getState: () => DataTypeExplorerState;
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

function cloneState(state: DataTypeExplorerState): DataTypeExplorerState {
  return { ...state, answers: { ...state.answers } };
}

export function createDataTypeExplorerState(
  initial?: Partial<DataTypeExplorerState>,
): DataTypeExplorerState {
  return {
    currentIndex: initial?.currentIndex ?? 0,
    attempts: initial?.attempts ?? 0,
    correctOnFirstTry: initial?.correctOnFirstTry ?? 0,
    triesForCurrent: initial?.triesForCurrent ?? 0,
    answers: { ...(initial?.answers ?? {}) },
    selectedType: initial?.selectedType ?? null,
    feedback: initial?.feedback ?? null,
    feedbackExplanationId: initial?.feedbackExplanationId ?? null,
    hintVisible: initial?.hintVisible ?? false,
  };
}

export function answerDataTypeExample(
  state: DataTypeExplorerState,
  example: DataTypeExample,
  selectedType: DataType,
): DataTypeExplorerState {
  const next = cloneState(state);
  next.attempts += 1;
  next.selectedType = selectedType;

  if (selectedType === example.type) {
    next.correctOnFirstTry += next.triesForCurrent === 0 ? 1 : 0;
    next.answers[example.id] = selectedType;
    next.currentIndex += 1;
    next.triesForCurrent = 0;
    next.selectedType = null;
    next.feedback = "correct";
    next.feedbackExplanationId = example.explanationId;
    next.hintVisible = false;
  } else {
    next.triesForCurrent += 1;
    next.feedback = "try-again";
    next.feedbackExplanationId = example.explanationId;
  }

  return next;
}

export function createDataTypeExplorerResult(
  state: DataTypeExplorerState,
  total: number,
): DataTypeExplorerResult {
  const correctOnFirstTry = Math.min(state.correctOnFirstTry, total);
  return {
    score: total > 0 ? correctOnFirstTry / total : 0,
    attempts: Math.max(1, state.attempts),
    details: {
      correctOnFirstTry,
      total,
      wrongAttempts: Math.max(0, state.attempts - state.currentIndex),
      answers: { ...state.answers },
    },
    outcomeId: "explorer_complete",
  };
}

export function validateDataTypeExplorerConfig(
  config: DataTypeExplorerConfig,
  strings: ExplorerStrings,
): void {
  if (!config.examples.length)
    throw new Error("data-type-explorer needs at least one example");

  const exampleIds = new Set<string>();
  const referencedIds = [
    config.titleId,
    config.introId,
    config.guideTitleId,
    config.stepLabelId,
    config.sampleLabelId,
    config.chooseLabelId,
    config.checkButtonId,
    config.hintButtonId,
    config.hintLabelId,
    config.correctFeedbackId,
    config.incorrectFeedbackId,
    config.completionTitleId,
    config.completionBodyId,
    config.progressLabelId,
    config.keyboardHelpId,
    ...DATA_TYPES.map((type) => config.types[type]),
  ];

  for (const example of config.examples) {
    if (exampleIds.has(example.id))
      throw new Error(`duplicate data example "${example.id}"`);
    exampleIds.add(example.id);
    if (!DATA_TYPES.includes(example.type))
      throw new Error(`unknown data type for "${example.id}"`);
    referencedIds.push(
      example.titleId,
      example.sampleId,
      example.guideId,
      example.hintId,
      example.explanationId,
    );
    if (
      example.type === "table" &&
      (!example.sampleRows?.length ||
        example.sampleRows.some((row) => row.length < 2))
    ) {
      throw new Error(
        `table example "${example.id}" needs at least two cells per row`,
      );
    }
    if (example.type !== "table" && example.sampleRows) {
      throw new Error(
        `non-table example "${example.id}" cannot include table rows`,
      );
    }
  }

  const presentTypes = new Set(config.examples.map((example) => example.type));
  for (const type of DATA_TYPES) {
    if (!presentTypes.has(type))
      throw new Error(`data-type-explorer is missing a ${type} example`);
  }

  for (const id of referencedIds) {
    if (!strings[id]?.en?.trim() || !strings[id]?.ur?.trim()) {
      throw new Error(
        `data-type-explorer string "${id}" needs English and Roman Urdu`,
      );
    }
  }
}

function renderSample(
  example: DataTypeExample,
  t: (id: string) => string,
): string {
  if (example.type === "table") {
    const rows = example.sampleRows ?? [];
    return `<div class="la-data-sample__table-wrap"><table class="la-data-sample__table" aria-label="${escapeHtml(t(example.titleId))}"><tbody>${rows
      .map(
        (row) =>
          `<tr>${row.map((cell) => `<td>${escapeHtml(t(cell))}</td>`).join("")}</tr>`,
      )
      .join("")}</tbody></table></div>`;
  }

  if (example.type === "image") {
    return `<div class="la-data-sample__visual la-data-sample__visual--image" aria-hidden="true"><span class="la-data-sample__sun"></span><span class="la-data-sample__cloud"></span><span class="la-data-sample__hill"></span></div>`;
  }

  if (example.type === "sound") {
    return `<div class="la-data-sample__visual la-data-sample__visual--sound" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>`;
  }

  return `<div class="la-data-sample__visual la-data-sample__visual--${example.type}" aria-hidden="true"><span>${escapeHtml(t(example.sampleId))}</span></div>`;
}

export function mountDataTypeExplorer(
  root: HTMLElement,
  props: DataTypeExplorerProps,
): DataTypeExplorerHandle {
  validateDataTypeExplorerConfig(props.config, props.strings);
  let lang = props.lang;
  let state = createDataTypeExplorerState(props.initialState);
  let completed = state.currentIndex >= props.config.examples.length;
  let destroyed = false;

  const t = (id: string) =>
    props.strings[id]?.[lang] ?? props.strings[id]?.en ?? id;
  const publish = () => props.onChange?.(cloneState(state));

  function complete(): void {
    if (completed || state.currentIndex < props.config.examples.length) return;
    completed = true;
    props.onComplete?.(
      createDataTypeExplorerResult(state, props.config.examples.length),
    );
  }

  function render(): void {
    if (destroyed) return;
    const total = props.config.examples.length;
    const current = props.config.examples[state.currentIndex];
    const progress = Math.min(state.currentIndex, total);

    if (!current) {
      root.innerHTML = `<section class="la-data-explorer" aria-labelledby="la-data-title"><p class="la-data-explorer__eyebrow">${escapeHtml(t(props.config.guideTitleId))}</p><h2 id="la-data-title">${escapeHtml(t(props.config.completionTitleId))}</h2><p>${escapeHtml(t(props.config.completionBodyId))}</p><div class="la-data-explorer__completion" role="status"><strong>${progress} / ${total}</strong><span>${escapeHtml(t(props.config.progressLabelId))}</span></div></section>`;
      complete();
      return;
    }

    const choices = DATA_TYPES.map((type) => {
      const selected = state.selectedType === type;
      return `<button class="la-data-explorer__choice${selected ? " is-selected" : ""}" type="button" data-type="${type}" aria-pressed="${selected}"><span class="la-data-explorer__choice-icon" aria-hidden="true">${type === "number" ? "#" : type === "text" ? "T" : type === "image" ? "▧" : type === "sound" ? "♫" : "▦"}</span><span>${escapeHtml(t(props.config.types[type]))}</span></button>`;
    }).join("");
    const feedback =
      state.feedback === "correct"
        ? `<p class="la-data-explorer__feedback is-correct" role="status" aria-live="polite">${escapeHtml(t(props.config.correctFeedbackId))} ${escapeHtml(t(state.feedbackExplanationId ?? current.explanationId))}</p>`
        : state.feedback === "try-again"
          ? `<p class="la-data-explorer__feedback is-retry" role="status" aria-live="polite">${escapeHtml(t(props.config.incorrectFeedbackId))} ${escapeHtml(t(state.feedbackExplanationId ?? current.explanationId))}</p>`
          : "";
    const hint = state.hintVisible
      ? `<p class="la-data-explorer__hint" role="status"><strong>${escapeHtml(t(props.config.hintLabelId))}</strong> ${escapeHtml(t(current.hintId))}</p>`
      : "";
    const stepNumber = String(progress + 1).padStart(2, "0");
    const progressPercent = (progress / total) * 100;

    root.innerHTML = `<section class="la-data-explorer" aria-labelledby="la-data-title">
      <header class="la-data-explorer__header"><div><p class="la-data-explorer__eyebrow">${escapeHtml(t(props.config.guideTitleId))}</p><h2 id="la-data-title">${escapeHtml(t(props.config.titleId))}</h2><p class="la-data-explorer__intro">${escapeHtml(t(props.config.introId))}</p></div><div class="la-data-explorer__step" aria-label="${escapeHtml(t(props.config.stepLabelId))} ${progress + 1} ${escapeHtml(t(props.config.progressLabelId))}"><strong>${stepNumber}</strong><span>/ ${String(total).padStart(2, "0")}</span></div></header>
      <div class="la-data-explorer__progress" role="progressbar" aria-label="${escapeHtml(t(props.config.progressLabelId))}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${progress}"><span style="width:${progressPercent}%"></span></div>
      <div class="la-data-explorer__layout">
        <article class="la-data-sample" aria-labelledby="la-data-sample-title">
          <div class="la-data-sample__top"><span>${escapeHtml(t(props.config.sampleLabelId))}</span><span class="la-data-sample__index">${stepNumber} / ${String(total).padStart(2, "0")}</span></div>
          <h3 id="la-data-sample-title">${escapeHtml(t(current.titleId))}</h3>
          ${renderSample(current, t)}
          <div class="la-data-sample__caption"><span>${escapeHtml(t(props.config.sampleLabelId))}</span><strong>${escapeHtml(t(current.sampleId))}</strong></div>
          ${hint}
          ${feedback}
        </article>
        <div class="la-data-explorer__task">
          <div class="la-data-explorer__guide"><span class="la-data-explorer__guide-icon" aria-hidden="true">✦</span><div><strong>${escapeHtml(t(props.config.guideTitleId))}</strong><p>${escapeHtml(t(current.guideId))}</p></div></div>
          <h3>${escapeHtml(t(props.config.chooseLabelId))}</h3>
          <div class="la-data-explorer__choices" role="group" aria-label="${escapeHtml(t(props.config.chooseLabelId))}">${choices}</div>
          <div class="la-data-explorer__actions"><button class="la-data-explorer__primary" type="button" data-action="check" ${state.selectedType ? "" : "disabled"}>${escapeHtml(t(props.config.checkButtonId))}</button><button class="la-data-explorer__secondary" type="button" data-action="hint">${escapeHtml(t(props.config.hintButtonId))}</button></div>
          <p class="la-data-explorer__keyboard">${escapeHtml(t(props.config.keyboardHelpId))}</p>
        </div>
      </div>
    </section>`;
  }

  function handleClick(event: Event): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("button");
    if (!button || !root.contains(button)) return;
    const current = props.config.examples[state.currentIndex];
    if (!current) return;

    const selected = button.dataset.type;
    if (selected && DATA_TYPES.includes(selected as DataType)) {
      state = { ...state, selectedType: selected as DataType, feedback: null };
      publish();
      render();
      root
        .querySelector<HTMLButtonElement>(`button[data-type="${selected}"]`)
        ?.focus();
      return;
    }

    if (button.dataset.action === "hint") {
      state = { ...state, hintVisible: true };
      publish();
      render();
    } else if (button.dataset.action === "check" && state.selectedType) {
      state = answerDataTypeExample(state, current, state.selectedType);
      publish();
      render();
      if (state.feedback === "correct") {
        complete();
        root.querySelector<HTMLButtonElement>("button[data-type]")?.focus();
      } else {
        root
          .querySelector<HTMLButtonElement>(
            `button[data-type="${state.selectedType}"]`,
          )
          ?.focus();
      }
    }
  }

  root.addEventListener("click", handleClick);
  render();

  return {
    setLang(nextLang) {
      lang = nextLang;
      render();
    },
    getState: () => cloneState(state),
    destroy() {
      destroyed = true;
      root.removeEventListener("click", handleClick);
      root.replaceChildren();
    },
  };
}
