import "./dataset-lab.css";

export type DatasetLabLanguage = "en" | "ur";
export type DatasetLabStrings = Record<string, { en: string; ur: string }>;
export type DatasetLabelId = string;
export type FeatureValue = number | null;

export interface DatasetFeature {
  id: string;
  labelId: string;
  min: number;
  max: number;
  step: number;
}

export interface DatasetLabel {
  id: DatasetLabelId;
  labelId: string;
  color: string;
}

export interface DatasetExample {
  id: string;
  values: Record<string, FeatureValue>;
  labelId: DatasetLabelId;
}

export interface DatasetQuery {
  values: Record<string, number>;
  expectedLabelId: DatasetLabelId;
}

export interface DatasetLabConfig {
  titleId: string;
  introId: string;
  guideTitleId: string;
  guideId: string;
  hintId: string;
  hintButtonId: string;
  rowsTitleId: string;
  exampleLabelId: string;
  featureHeadingId: string;
  labelHeadingId: string;
  addRowId: string;
  removeRowId: string;
  missingLabelId: string;
  statsTitleId: string;
  totalRowsId: string;
  usableRowsId: string;
  missingCellsId: string;
  predictionTitleId: string;
  queryTitleId: string;
  runButtonId: string;
  predictionLabelId: string;
  nearestLabelId: string;
  distanceLabelId: string;
  thresholdLabelId: string;
  expectedLabelId: string;
  correctFeedbackId: string;
  wrongFeedbackId: string;
  noUsableRowsId: string;
  countsTitleId: string;
  keyboardHelpId: string;
  features: DatasetFeature[];
  labels: DatasetLabel[];
  examples: DatasetExample[];
  query: DatasetQuery;
  unknownThreshold: number;
}

export interface DatasetPrediction {
  labelId: DatasetLabelId | null;
  nearestExampleId: string | null;
  distance: number | null;
  unknown: boolean;
  expectedLabelId: DatasetLabelId;
}

export interface DatasetLabState {
  examples: DatasetExample[];
  attempts: number;
  prediction: DatasetPrediction | null;
  hintVisible: boolean;
  addedRows: number;
}

export interface DatasetLabResult {
  score: number;
  attempts: number;
  details: {
    predictionLabelId: DatasetLabelId | null;
    expectedLabelId: DatasetLabelId;
    nearestExampleId: string | null;
    distance: number | null;
    usableExamples: number;
    missingCells: number;
  };
  outcomeId:
    | "prediction_correct"
    | "prediction_incorrect"
    | "prediction_unknown";
}

export interface DatasetLabProps {
  lang: DatasetLabLanguage;
  config: DatasetLabConfig;
  strings: DatasetLabStrings;
  initialState?: Partial<DatasetLabState>;
  onChange?: (state: DatasetLabState) => void;
  onComplete?: (result: DatasetLabResult) => void;
}

export interface DatasetLabHandle {
  setLang: (lang: DatasetLabLanguage) => void;
  getState: () => DatasetLabState;
  destroy: () => void;
}

export interface DatasetStatistics {
  totalRows: number;
  usableRows: number;
  missingCells: number;
  labelCounts: Record<string, number>;
}

export function cloneDatasetExamples(
  examples: DatasetExample[],
): DatasetExample[] {
  return examples.map((example) => ({
    ...example,
    values: { ...example.values },
  }));
}

export function getDatasetStatistics(
  examples: DatasetExample[],
  features: DatasetFeature[],
  labels: DatasetLabel[],
): DatasetStatistics {
  const labelCounts = Object.fromEntries(labels.map((label) => [label.id, 0]));
  let missingCells = 0;
  let usableRows = 0;

  for (const example of examples) {
    const hasMissingFeature = features.some((feature) => {
      const value = example.values[feature.id];
      return value === null || !Number.isFinite(value);
    });
    if (hasMissingFeature)
      missingCells += features.filter((feature) => {
        const value = example.values[feature.id];
        return value === null || !Number.isFinite(value);
      }).length;
    if (
      !hasMissingFeature &&
      labels.some((label) => label.id === example.labelId)
    ) {
      usableRows += 1;
      labelCounts[example.labelId] = (labelCounts[example.labelId] ?? 0) + 1;
    }
  }

  return { totalRows: examples.length, usableRows, missingCells, labelCounts };
}

export function predictNearestExample(
  examples: DatasetExample[],
  features: DatasetFeature[],
  query: DatasetQuery,
  labels: DatasetLabel[],
  unknownThreshold: number,
): DatasetPrediction {
  const validLabels = new Set(labels.map((label) => label.id));
  const candidates = examples.filter(
    (example) =>
      validLabels.has(example.labelId) &&
      features.every((feature) => {
        const value = example.values[feature.id];
        return value !== null && Number.isFinite(value);
      }),
  );
  let closest: DatasetExample | null = null;
  let minDistance = Number.POSITIVE_INFINITY;

  for (const example of candidates) {
    const squaredDistance = features.reduce((sum, feature) => {
      const range = feature.max - feature.min || 1;
      const value = example.values[feature.id];
      const normalizedDelta =
        ((value ?? feature.min) - query.values[feature.id]!) / range;
      return sum + normalizedDelta * normalizedDelta;
    }, 0);
    const distance = Math.sqrt(squaredDistance);
    if (distance < minDistance) {
      minDistance = distance;
      closest = example;
    }
  }

  if (!closest || minDistance > unknownThreshold) {
    return {
      labelId: null,
      nearestExampleId: closest?.id ?? null,
      distance: closest ? minDistance : null,
      unknown: true,
      expectedLabelId: query.expectedLabelId,
    };
  }

  return {
    labelId: closest.labelId,
    nearestExampleId: closest.id,
    distance: minDistance,
    unknown: false,
    expectedLabelId: query.expectedLabelId,
  };
}

export function createDatasetLabResult(
  prediction: DatasetPrediction,
  attempts: number,
  statistics: DatasetStatistics,
): DatasetLabResult {
  const isCorrect =
    prediction.labelId === prediction.expectedLabelId && !prediction.unknown;
  return {
    score: isCorrect ? 1 : 0,
    attempts: Math.max(1, attempts),
    details: {
      predictionLabelId: prediction.labelId,
      expectedLabelId: prediction.expectedLabelId,
      nearestExampleId: prediction.nearestExampleId,
      distance: prediction.distance,
      usableExamples: statistics.usableRows,
      missingCells: statistics.missingCells,
    },
    outcomeId: prediction.unknown
      ? "prediction_unknown"
      : isCorrect
        ? "prediction_correct"
        : "prediction_incorrect",
  };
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

export function validateDatasetLabConfig(
  config: DatasetLabConfig,
  strings: DatasetLabStrings,
): void {
  if (
    config.features.length < 1 ||
    config.labels.length < 2 ||
    config.examples.length < 2
  ) {
    throw new Error(
      "dataset-lab needs features, at least two labels, and two examples",
    );
  }
  if (
    config.unknownThreshold < 0 ||
    !Number.isFinite(config.unknownThreshold)
  ) {
    throw new Error(
      "dataset-lab unknown threshold must be a non-negative number",
    );
  }
  const featureIds = new Set<string>();
  for (const feature of config.features) {
    if (
      featureIds.has(feature.id) ||
      !(feature.max > feature.min) ||
      !(feature.step > 0)
    ) {
      throw new Error(`invalid dataset feature "${feature.id}"`);
    }
    featureIds.add(feature.id);
  }
  const labelIds = new Set(config.labels.map((label) => label.id));
  if (labelIds.size !== config.labels.length)
    throw new Error("dataset-lab label ids must be unique");
  const exampleIds = new Set<string>();
  for (const example of config.examples) {
    if (exampleIds.has(example.id) || !labelIds.has(example.labelId)) {
      throw new Error(`invalid dataset example "${example.id}"`);
    }
    exampleIds.add(example.id);
    for (const feature of config.features) {
      const value = example.values[feature.id];
      if (
        value !== null &&
        (!Number.isFinite(value) || value < feature.min || value > feature.max)
      ) {
        throw new Error(
          `feature value out of range in example "${example.id}"`,
        );
      }
    }
  }
  for (const feature of config.features) {
    if (!Number.isFinite(config.query.values[feature.id])) {
      throw new Error(`query is missing feature "${feature.id}"`);
    }
  }
  if (!labelIds.has(config.query.expectedLabelId))
    throw new Error("query expected label is unknown");

  const ids = [
    config.titleId,
    config.introId,
    config.guideTitleId,
    config.guideId,
    config.hintId,
    config.hintButtonId,
    config.rowsTitleId,
    config.exampleLabelId,
    config.featureHeadingId,
    config.labelHeadingId,
    config.addRowId,
    config.removeRowId,
    config.missingLabelId,
    config.statsTitleId,
    config.totalRowsId,
    config.usableRowsId,
    config.missingCellsId,
    config.predictionTitleId,
    config.queryTitleId,
    config.runButtonId,
    config.predictionLabelId,
    config.nearestLabelId,
    config.distanceLabelId,
    config.thresholdLabelId,
    config.expectedLabelId,
    config.correctFeedbackId,
    config.wrongFeedbackId,
    config.noUsableRowsId,
    config.countsTitleId,
    config.keyboardHelpId,
    ...config.features.map((feature) => feature.labelId),
    ...config.labels.map((label) => label.labelId),
  ];
  for (const id of ids) {
    if (!strings[id]?.en?.trim() || !strings[id]?.ur?.trim()) {
      throw new Error(
        `dataset-lab string "${id}" needs English and Roman Urdu`,
      );
    }
  }
}

export function mountDatasetLab(
  root: HTMLElement,
  props: DatasetLabProps,
): DatasetLabHandle {
  validateDatasetLabConfig(props.config, props.strings);
  let lang = props.lang;
  let state: DatasetLabState = {
    examples: cloneDatasetExamples(
      props.initialState?.examples ?? props.config.examples,
    ),
    attempts: props.initialState?.attempts ?? 0,
    prediction: props.initialState?.prediction ?? null,
    hintVisible: props.initialState?.hintVisible ?? false,
    addedRows: props.initialState?.addedRows ?? 0,
  };
  let destroyed = false;
  const t = (id: string) =>
    props.strings[id]?.[lang] ?? props.strings[id]?.en ?? id;
  const labelName = (labelId: string) => {
    const label = props.config.labels.find((entry) => entry.id === labelId);
    return label ? t(label.labelId) : labelId;
  };
  const publish = () =>
    props.onChange?.({
      ...state,
      examples: cloneDatasetExamples(state.examples),
    });

  function render(): void {
    if (destroyed) return;
    const config = props.config;
    const stats = getDatasetStatistics(
      state.examples,
      config.features,
      config.labels,
    );
    const rows = state.examples
      .map((example, rowIndex) => {
        const cells = config.features
          .map((feature) => {
            const value = example.values[feature.id];
            const missing = value === null;
            return `<td><label class="la-dataset-lab__cell"><span class="la-dataset-lab__sr-only">${escapeHtml(t(feature.labelId))}, ${rowIndex + 1}</span><input type="number" inputmode="decimal" data-row="${escapeHtml(example.id)}" data-feature="${escapeHtml(feature.id)}" value="${missing ? "" : String(value)}" min="${feature.min}" max="${feature.max}" step="${feature.step}" aria-label="${escapeHtml(t(feature.labelId))} ${rowIndex + 1}" /></label>${missing ? `<span class="la-dataset-lab__missing">${escapeHtml(t(config.missingLabelId))}</span>` : ""}</td>`;
          })
          .join("");
        const options = config.labels
          .map(
            (label) =>
              `<option value="${escapeHtml(label.id)}" ${example.labelId === label.id ? "selected" : ""}>${escapeHtml(t(label.labelId))}</option>`,
          )
          .join("");
        return `<tr><th scope="row">${rowIndex + 1}</th>${cells}<td><label class="la-dataset-lab__cell"><span class="la-dataset-lab__sr-only">${escapeHtml(t(config.labelHeadingId))} ${rowIndex + 1}</span><select data-row="${escapeHtml(example.id)}" data-field="label" aria-label="${escapeHtml(t(config.labelHeadingId))} ${rowIndex + 1}">${options}</select></label></td><td><button class="la-dataset-lab__remove" type="button" data-action="remove" data-row="${escapeHtml(example.id)}" aria-label="${escapeHtml(t(config.removeRowId))} ${rowIndex + 1}">−</button></td></tr>`;
      })
      .join("");
    const labelBars = config.labels
      .map((label) => {
        const count = stats.labelCounts[label.id] ?? 0;
        const width = stats.usableRows ? (count / stats.usableRows) * 100 : 0;
        return `<div class="la-dataset-lab__count"><span><i style="--label-color:${escapeHtml(label.color)}"></i>${escapeHtml(labelName(label.id))}</span><strong>${count}</strong><div class="la-dataset-lab__bar"><span style="width:${width}%;background:${escapeHtml(label.color)}"></span></div></div>`;
      })
      .join("");
    const prediction = state.prediction;
    const predictionPanel = prediction
      ? `<div class="la-dataset-lab__result ${prediction.unknown ? "is-unknown" : prediction.labelId === prediction.expectedLabelId ? "is-correct" : "is-wrong"}" role="status" aria-live="polite"><strong>${escapeHtml(t(config.predictionLabelId))}: ${escapeHtml(prediction.labelId ? labelName(prediction.labelId) : t(config.noUsableRowsId))}</strong>${prediction.nearestExampleId ? `<span>${escapeHtml(t(config.nearestLabelId))}: ${escapeHtml(prediction.nearestExampleId)}</span>` : ""}${prediction.distance !== null ? `<span>${escapeHtml(t(config.distanceLabelId))}: ${prediction.distance.toFixed(2)} · ${escapeHtml(t(config.thresholdLabelId))}: ${config.unknownThreshold.toFixed(2)}</span>` : ""}<span>${escapeHtml(t(config.expectedLabelId))}: ${escapeHtml(labelName(prediction.expectedLabelId))}</span><span>${escapeHtml(t(prediction.labelId === prediction.expectedLabelId && !prediction.unknown ? config.correctFeedbackId : config.wrongFeedbackId))}</span></div>`
      : `<p class="la-dataset-lab__waiting">${escapeHtml(t(config.queryTitleId))}</p>`;
    const hint = state.hintVisible
      ? `<p class="la-dataset-lab__hint" role="status">${escapeHtml(t(config.hintId))}</p>`
      : "";

    root.innerHTML = `<section class="la-dataset-lab" aria-labelledby="la-dataset-title">
      <header class="la-dataset-lab__header"><div><p class="la-dataset-lab__eyebrow">${escapeHtml(t(config.guideTitleId))}</p><h2 id="la-dataset-title">${escapeHtml(t(config.titleId))}</h2><p>${escapeHtml(t(config.introId))}</p></div><button class="la-dataset-lab__hint-button" type="button" data-action="hint">${escapeHtml(t(config.hintButtonId))}</button></header>
      <div class="la-dataset-lab__guide"><span aria-hidden="true">✦</span><div><strong>${escapeHtml(t(config.guideTitleId))}</strong><p>${escapeHtml(t(config.guideId))}</p></div></div>${hint}
      <div class="la-dataset-lab__grid">
        <article class="la-dataset-lab__table-panel"><div class="la-dataset-lab__section-head"><div><h3>${escapeHtml(t(config.rowsTitleId))}</h3><p>${escapeHtml(t(config.keyboardHelpId))}</p></div><button type="button" data-action="add">＋ ${escapeHtml(t(config.addRowId))}</button></div>
          <div class="la-dataset-lab__table-scroll"><table><thead><tr><th scope="col">${escapeHtml(t(config.exampleLabelId))}</th>${config.features.map((feature) => `<th scope="col">${escapeHtml(t(feature.labelId))}</th>`).join("")}<th scope="col">${escapeHtml(t(config.labelHeadingId))}</th><th scope="col"><span class="la-dataset-lab__sr-only">${escapeHtml(t(config.removeRowId))}</span></th></tr></thead><tbody>${rows}</tbody></table></div>
        </article>
        <aside class="la-dataset-lab__side">
          <section class="la-dataset-lab__stats"><h3>${escapeHtml(t(config.statsTitleId))}</h3><div class="la-dataset-lab__metrics"><div><span>${escapeHtml(t(config.totalRowsId))}</span><strong>${stats.totalRows}</strong></div><div><span>${escapeHtml(t(config.usableRowsId))}</span><strong>${stats.usableRows}</strong></div><div><span>${escapeHtml(t(config.missingCellsId))}</span><strong>${stats.missingCells}</strong></div></div><h4>${escapeHtml(t(config.countsTitleId))}</h4>${labelBars}</section>
          <section class="la-dataset-lab__predict"><h3>${escapeHtml(t(config.predictionTitleId))}</h3><p>${escapeHtml(t(config.queryTitleId))}</p><div class="la-dataset-lab__query">${config.features.map((feature) => `<span>${escapeHtml(t(feature.labelId))}<strong>${config.query.values[feature.id]}</strong></span>`).join("")}</div><button class="la-dataset-lab__run" type="button" data-action="predict">${escapeHtml(t(config.runButtonId))}</button>${predictionPanel}</section>
        </aside>
      </div>
    </section>`;
  }

  function handleEdit(event: Event): void {
    const target = event.target;
    if (
      !(
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement
      )
    )
      return;
    const activeElement = document.activeElement;
    const focusKey =
      activeElement instanceof HTMLElement && root.contains(activeElement)
        ? {
            tag: activeElement.tagName,
            row: activeElement.dataset.row,
            feature: activeElement.dataset.feature,
            field: activeElement.dataset.field,
            action: activeElement.dataset.action,
          }
        : null;
    const rowId = target.dataset.row;
    if (!rowId) return;
    const example = state.examples.find((entry) => entry.id === rowId);
    if (!example) return;
    const featureId = target.dataset.feature;
    if (featureId) {
      const feature = props.config.features.find(
        (entry) => entry.id === featureId,
      );
      if (!feature) return;
      const numeric = target.value === "" ? null : Number(target.value);
      if (
        numeric !== null &&
        (!Number.isFinite(numeric) ||
          numeric < feature.min ||
          numeric > feature.max)
      )
        return;
      example.values[featureId] =
        numeric !== null && Number.isFinite(numeric) ? numeric : null;
    } else if (
      target instanceof HTMLSelectElement &&
      target.dataset.field === "label"
    ) {
      example.labelId = target.value;
    }
    state = { ...state, prediction: null };
    publish();
    render();
    if (focusKey) {
      const match = [
        ...root.querySelectorAll<HTMLElement>("input, select, button"),
      ].find(
        (element) =>
          element.tagName === focusKey.tag &&
          element.dataset.row === focusKey.row &&
          element.dataset.feature === focusKey.feature &&
          element.dataset.field === focusKey.field &&
          element.dataset.action === focusKey.action,
      );
      match?.focus();
    }
  }

  function handleClick(event: Event): void {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>("button[data-action]");
    if (!button || !root.contains(button)) return;
    const action = button.dataset.action;
    if (action === "hint") {
      state = { ...state, hintVisible: true };
      publish();
    } else if (action === "add") {
      const addedRows = state.addedRows + 1;
      const values = Object.fromEntries(
        props.config.features.map((feature) => [
          feature.id,
          (feature.min + feature.max) / 2,
        ]),
      );
      state = {
        ...state,
        addedRows,
        prediction: null,
        examples: [
          ...state.examples,
          {
            id: `added-${addedRows}`,
            values,
            labelId: props.config.labels[0]!.id,
          },
        ],
      };
      publish();
    } else if (action === "remove") {
      const id = button.dataset.row;
      state = {
        ...state,
        prediction: null,
        examples: state.examples.filter((example) => example.id !== id),
      };
      publish();
    } else if (action === "predict") {
      const prediction = predictNearestExample(
        state.examples,
        props.config.features,
        props.config.query,
        props.config.labels,
        props.config.unknownThreshold,
      );
      const attempts = state.attempts + 1;
      state = { ...state, attempts, prediction };
      publish();
      props.onComplete?.(
        createDatasetLabResult(
          prediction,
          attempts,
          getDatasetStatistics(
            state.examples,
            props.config.features,
            props.config.labels,
          ),
        ),
      );
    }
    render();
    if (action === "predict" || action === "hint")
      root
        .querySelector<HTMLButtonElement>(`button[data-action="${action}"]`)
        ?.focus();
    if (action === "add") {
      const addedId = `added-${state.addedRows}`;
      root
        .querySelector<HTMLInputElement>(`input[data-row="${addedId}"]`)
        ?.focus();
    }
    if (action === "remove")
      root
        .querySelector<HTMLButtonElement>('button[data-action="add"]')
        ?.focus();
  }

  root.addEventListener("change", handleEdit);
  root.addEventListener("click", handleClick);
  render();
  return {
    setLang(nextLang) {
      lang = nextLang;
      render();
    },
    getState: () => ({
      ...state,
      examples: cloneDatasetExamples(state.examples),
    }),
    destroy() {
      destroyed = true;
      root.removeEventListener("change", handleEdit);
      root.removeEventListener("click", handleClick);
      root.replaceChildren();
    },
  };
}
