import "./guided-sort.css";

export type WidgetLanguage = "en" | "ur";

export interface BilingualText {
  en: string;
  ur: string;
}

export type WidgetStrings = Record<string, BilingualText>;

export interface SortCard {
  id: string;
  labelId: string;
  descriptionId: string;
  symbol: string;
}

export interface SortZone {
  id: string;
  labelId: string;
  descriptionId: string;
}

export interface SortStep {
  id: string;
  cardId: string;
  correctZoneId: string;
  actionId: string;
  whyId: string;
  hintId: string;
}

export interface GuidedSortConfig {
  titleId: string;
  subtitleId: string;
  guideTitleId: string;
  boardTitleId: string;
  progressId: string;
  showMeId: string;
  replayId: string;
  hintButtonId: string;
  eyebrowId: string;
  whyLabelId: string;
  keyboardHelpId: string;
  demoPrefixId: string;
  dragHintId: string;
  dropHereId: string;
  cardsLabelId: string;
  progressLabelId: string;
  attemptsLabelId: string;
  accessibleFooterId: string;
  correctFeedbackId: string;
  completionTitleId: string;
  completionActionId: string;
  completionWhyId: string;
  completionBoardId: string;
  keyboardPickedId: string;
  keyboardCancelledId: string;
  cards: SortCard[];
  zones: SortZone[];
  steps: SortStep[];
}

export interface GuidedSortState {
  stepIndex: number;
  attempts: number;
  correct: number;
  placements: Record<string, string>;
  outcomes: string[];
  feedbackId: string | null;
  feedbackKind: "correct" | "incorrect" | "hint" | "demo" | null;
}

export interface GuidedSortResult {
  score: number;
  attempts: number;
  details: {
    correct: number;
    total: number;
    outcomes: string[];
    explanationIds: string[];
  };
  outcomeId: "round_complete";
}

export interface GuidedSortProps {
  lang: WidgetLanguage;
  initialState?: Partial<GuidedSortState>;
  config: GuidedSortConfig;
  strings: WidgetStrings;
  onChange?: (state: GuidedSortState) => void;
  onComplete?: (result: GuidedSortResult) => void;
}

export interface GuidedSortHandle {
  setLang: (lang: WidgetLanguage) => void;
  getState: () => GuidedSortState;
  destroy: () => void;
}

const copyState = (state: GuidedSortState): GuidedSortState => ({
  ...state,
  placements: { ...state.placements },
});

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

function resolve(strings: WidgetStrings, id: string, lang: WidgetLanguage): string {
  return strings[id]?.[lang] ?? strings[id]?.en ?? id;
}

function initialSortState(initial?: Partial<GuidedSortState>): GuidedSortState {
  return {
    stepIndex: initial?.stepIndex ?? 0,
    attempts: initial?.attempts ?? 0,
    correct: initial?.correct ?? 0,
    placements: { ...(initial?.placements ?? {}) },
    outcomes: [...(initial?.outcomes ?? [])],
    feedbackId: initial?.feedbackId ?? null,
    feedbackKind: initial?.feedbackKind ?? null,
  };
}

export function validateGuidedSortConfig(config: GuidedSortConfig): void {
  if (config.cards.length === 0 || config.zones.length < 2 || config.steps.length === 0) {
    throw new Error("guided-sort requires cards, at least two zones, and at least one step");
  }

  const cardIds = new Set(config.cards.map((card) => card.id));
  const zoneIds = new Set(config.zones.map((zone) => zone.id));
  const stepCardIds = new Set<string>();

  for (const step of config.steps) {
    if (!cardIds.has(step.cardId) || !zoneIds.has(step.correctZoneId)) {
      throw new Error(`guided-sort step "${step.id}" refers to an unknown card or zone`);
    }
    if (stepCardIds.has(step.cardId)) {
      throw new Error(`guided-sort card "${step.cardId}" is used by more than one step`);
    }
    stepCardIds.add(step.cardId);
  }
}

export function mountGuidedSort(root: HTMLElement, props: GuidedSortProps): GuidedSortHandle {
  validateGuidedSortConfig(props.config);

  let lang = props.lang;
  const state = initialSortState(props.initialState);
  let keyboardCardId: string | null = null;
  let demoVisible = false;
  let hintVisible = false;
  let completed = state.stepIndex >= props.config.steps.length;
  let destroyed = false;

  const t = (id: string) => resolve(props.strings, id, lang);
  const activeStep = () => props.config.steps[state.stepIndex];

  function publish(): void {
    props.onChange?.(copyState(state));
  }

  function finishIfReady(): void {
    if (completed || state.stepIndex < props.config.steps.length) return;
    completed = true;
    const outcomes = [...state.outcomes, "round_complete"];
    props.onComplete?.({
      score: props.config.steps.length === 0 ? 0 : state.correct / props.config.steps.length,
      attempts: Math.max(1, state.attempts),
      details: {
        correct: state.correct,
        total: props.config.steps.length,
        outcomes,
        explanationIds: props.config.steps.map((step) => step.whyId),
      },
      outcomeId: "round_complete",
    });
  }

  function placeCard(cardId: string, zoneId: string): void {
    const step = activeStep();
    if (!step || step.cardId !== cardId || completed) return;

    state.attempts += 1;
    keyboardCardId = null;
    hintVisible = false;
    demoVisible = false;

    if (step.correctZoneId !== zoneId) {
      state.outcomes.push("try_again");
      state.feedbackId = step.hintId;
      state.feedbackKind = "incorrect";
      publish();
      render(cardId);
      return;
    }

    state.placements[cardId] = zoneId;
    state.correct += 1;
    state.outcomes.push("correct_placement");
    state.stepIndex += 1;
    state.feedbackId = props.config.correctFeedbackId;
    state.feedbackKind = "correct";
    publish();
    finishIfReady();
    render(activeStep()?.cardId);
  }

  function render(focusCardId?: string): void {
    if (destroyed) return;

    const step = activeStep();
    const progress = Math.min(state.stepIndex, props.config.steps.length);
    const percent = Math.round((progress / props.config.steps.length) * 100);
    const cardMarkup = props.config.cards
      .filter((card) => !state.placements[card.id])
      .map((card) => {
        const isActive = keyboardCardId === card.id;
        const isCurrent = step?.cardId === card.id;
        return `<button class="la-sort-card${isActive ? " is-selected" : ""}${isCurrent ? " is-current" : ""}" type="button" draggable="true" data-card-id="${escapeHtml(card.id)}" aria-pressed="${isActive}" aria-describedby="la-sort-instruction">
          <span class="la-sort-card__symbol" aria-hidden="true">${escapeHtml(card.symbol)}</span>
          <span class="la-sort-card__copy"><strong>${escapeHtml(t(card.labelId))}</strong><small>${escapeHtml(t(card.descriptionId))}</small></span>
          <span class="la-sort-grip" aria-hidden="true">&#10247;</span>
        </button>`;
      })
      .join("");

    const zonesMarkup = props.config.zones
      .map((zone, index) => {
        const placed = props.config.cards
          .filter((card) => state.placements[card.id] === zone.id)
          .map((card) => `<span class="la-sort-placed"><span aria-hidden="true">${escapeHtml(card.symbol)}</span>${escapeHtml(t(card.labelId))}</span>`)
          .join("");
        const isTarget = demoVisible && step?.correctZoneId === zone.id;
        return `<button class="la-sort-zone la-sort-zone--${index + 1}${isTarget ? " is-demo-target" : ""}" type="button" data-zone-id="${escapeHtml(zone.id)}" aria-label="${escapeHtml(`${t(zone.labelId)}. ${t(zone.descriptionId)}`)}">
          <span class="la-sort-zone__top"><span class="la-sort-zone__icon" aria-hidden="true">${index === 0 ? "&#8599;" : "&#10022;"}</span><span class="la-sort-zone__copy"><strong>${escapeHtml(t(zone.labelId))}</strong><small>${escapeHtml(t(zone.descriptionId))}</small></span><span class="la-sort-zone__count">${props.config.cards.filter((card) => state.placements[card.id] === zone.id).length}</span></span>
          <span class="la-sort-zone__items">${placed || `<span class="la-sort-empty">${escapeHtml(t(props.config.dropHereId))}</span>`}</span>
        </button>`;
      })
      .join("");

    const guideAction = step ? t(step.actionId) : t(props.config.completionActionId);
    const guideWhy = step ? t(step.whyId) : t(props.config.completionWhyId);
    const feedback = state.feedbackId ? t(state.feedbackId) : "";
    const currentCard = step ? props.config.cards.find((card) => card.id === step.cardId) : undefined;
    const demo = demoVisible && currentCard ? `${t(props.config.demoPrefixId)} ${t(currentCard.labelId)} - ${step ? t(props.config.zones.find((zone) => zone.id === step.correctZoneId)?.labelId ?? "") : ""}` : "";
    const hint = hintVisible && step ? t(step.hintId) : "";
    const status = step
      ? t(props.config.progressId).replace("{current}", String(state.stepIndex + 1)).replace("{total}", String(props.config.steps.length))
      : t(props.config.completionTitleId);

    root.innerHTML = `<section class="la-sort" aria-label="${escapeHtml(t(props.config.titleId))}">
      <header class="la-sort-header">
        <div><p class="la-sort-eyebrow">${escapeHtml(t(props.config.eyebrowId))}</p><h2>${escapeHtml(t(props.config.titleId))}</h2><p class="la-sort-subtitle">${escapeHtml(t(props.config.subtitleId))}</p></div>
        <div class="la-sort-step-pill"><span class="la-sort-step-pill__dot" aria-hidden="true"></span>${escapeHtml(status)}</div>
      </header>
      <div class="la-sort-progress" role="progressbar" aria-label="${escapeHtml(t(props.config.progressLabelId))}" aria-valuemin="0" aria-valuemax="${props.config.steps.length}" aria-valuenow="${progress}"><span style="width:${percent}%"></span></div>
      <div class="la-sort-layout">
        <aside class="la-sort-guide" aria-labelledby="la-sort-guide-title">
          <div class="la-sort-guide__icon" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 5a15 15 0 0 0-9 27v5h18v-5a15 15 0 0 0-9-27Zm-6 37h12m-10 4h8"/><path d="M19 21a5 5 0 0 1 10 0c0 3-5 4-5 8"/></svg></div>
          <p class="la-sort-eyebrow">${escapeHtml(t(props.config.guideTitleId))}</p>
          <h3 id="la-sort-guide-title">${escapeHtml(step ? t(step.actionId) : t(props.config.completionTitleId))}</h3>
          <p class="la-sort-guide__why"><strong>${escapeHtml(t(props.config.whyLabelId))}</strong> ${escapeHtml(guideWhy)}</p>
          <p class="la-sort-instruction" id="la-sort-instruction">${escapeHtml(t(props.config.keyboardHelpId))}</p>
          <div class="la-sort-guide__actions">
            <button type="button" data-action="demo">${escapeHtml(t(props.config.showMeId))}</button>
            <button type="button" data-action="replay">↻ ${escapeHtml(t(props.config.replayId))}</button>
            <button type="button" data-action="hint">? ${escapeHtml(t(props.config.hintButtonId))}</button>
          </div>
          <p class="la-sort-guide__feedback${state.feedbackKind ? ` is-${state.feedbackKind}` : ""}" role="status" aria-live="polite">${escapeHtml(feedback || demo || hint || guideAction)}</p>
        </aside>
        <div class="la-sort-board">
          <div class="la-sort-board__heading"><h3>${escapeHtml(t(props.config.boardTitleId))}</h3><span>${escapeHtml(t(props.config.dragHintId))}</span></div>
          <div class="la-sort-supply" aria-label="${escapeHtml(t(props.config.cardsLabelId))}" data-supply="true">${cardMarkup || `<p class="la-sort-all-placed">${escapeHtml(t(props.config.completionBoardId))}</p>`}</div>
          <div class="la-sort-zones">${zonesMarkup}</div>
          <p class="la-sort-live" aria-live="polite" data-live="true"></p>
        </div>
      </div>
      <footer class="la-sort-footer"><span>${escapeHtml(t(props.config.attemptsLabelId).replace("{count}", String(state.attempts)))}</span><span>${escapeHtml(t(props.config.accessibleFooterId))}</span></footer>
    </section>`;

    bindEvents();
    if (focusCardId) {
      Array.from(root.querySelectorAll<HTMLButtonElement>("[data-card-id]")).find((button) => button.dataset.cardId === focusCardId)?.focus();
    }
  }

  function bindEvents(): void {
    const cardButtons = root.querySelectorAll<HTMLButtonElement>("[data-card-id]");
    cardButtons.forEach((button) => {
      const cardId = button.dataset.cardId;
      if (!cardId) return;
      button.addEventListener("click", () => {
        keyboardCardId = keyboardCardId === cardId ? null : cardId;
        announce(keyboardCardId ? t(props.config.keyboardPickedId) : t(props.config.keyboardCancelledId));
        cardButtons.forEach((cardButton) => {
          const selected = cardButton.dataset.cardId === keyboardCardId;
          cardButton.classList.toggle("is-selected", selected);
          cardButton.setAttribute("aria-pressed", String(selected));
        });
      });
      button.addEventListener("keydown", (event) => {
        if (event.key !== "Escape") return;
        keyboardCardId = null;
        announce(t(props.config.keyboardCancelledId));
        cardButtons.forEach((cardButton) => {
          cardButton.classList.remove("is-selected");
          cardButton.setAttribute("aria-pressed", "false");
        });
      });
      button.addEventListener("dragstart", (event) => {
        event.dataTransfer?.setData("text/plain", cardId);
        if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
        keyboardCardId = cardId;
      });
    });

    const zones = root.querySelectorAll<HTMLButtonElement>("[data-zone-id]");
    zones.forEach((zone) => {
      const zoneId = zone.dataset.zoneId;
      if (!zoneId) return;
      zone.addEventListener("dragover", (event) => {
        event.preventDefault();
        zone.classList.add("is-over");
      });
      zone.addEventListener("dragleave", () => zone.classList.remove("is-over"));
      zone.addEventListener("drop", (event) => {
        event.preventDefault();
        zone.classList.remove("is-over");
        const cardId = event.dataTransfer?.getData("text/plain") || keyboardCardId;
        if (cardId) placeCard(cardId, zoneId);
        keyboardCardId = null;
      });
      zone.addEventListener("click", () => {
        if (!keyboardCardId) return;
        placeCard(keyboardCardId, zoneId);
        keyboardCardId = null;
      });
      zone.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          keyboardCardId = null;
          announce(t(props.config.keyboardCancelledId));
          Array.from(root.querySelectorAll<HTMLButtonElement>("[data-card-id]")).forEach((cardButton) => {
            cardButton.classList.remove("is-selected");
            cardButton.setAttribute("aria-pressed", "false");
          });
        }
      });
    });

    root.querySelectorAll<HTMLButtonElement>("[data-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.action;
        if (action === "demo") {
          demoVisible = true;
          hintVisible = false;
          state.feedbackId = null;
          state.feedbackKind = "demo";
        } else if (action === "replay") {
          demoVisible = false;
          hintVisible = false;
          state.feedbackId = null;
          state.feedbackKind = null;
        } else if (action === "hint") {
          hintVisible = true;
          demoVisible = false;
          state.feedbackId = null;
          state.feedbackKind = "hint";
        }
        render();
      });
    });
  }

  function announce(message: string): void {
    const live = root.querySelector<HTMLElement>("[data-live]");
    if (live) live.textContent = message;
  }

  render();

  return {
    setLang: (nextLang) => {
      lang = nextLang;
      render();
    },
    getState: () => copyState(state),
    destroy: () => {
      destroyed = true;
      root.replaceChildren();
    },
  };
}
