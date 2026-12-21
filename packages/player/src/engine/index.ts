// Runs the deterministic lesson lifecycle, action dispatch and widget handoff. Owner: Majid.
import { captionDuration, copy, interpolate, validResult } from "./text";
import type {
  Beat,
  Data,
  DefectCode,
  EventType,
  Player,
  PlayerOptions,
  PlayerState,
  WidgetHandle,
  WidgetResult,
} from "./types";
export type * from "./types";

const MOVES = new Set([
  "idle",
  "listen",
  "walk",
  "reach",
  "pick_up",
  "carry",
  "place",
  "react",
]);

/** Create Player at this module boundary. */
export function createPlayer(options: PlayerOptions): Player {
  const { stage, audio, widgets, identity, progress, context, log } = options;
  const scene = copy(options.scene),
    strings = copy(options.strings);
  if (!scene.beats.length)
    throw new Error("A scene must have at least one beat");
  const completed = new Set<string>(),
    snapshots = new Map<number, unknown>();
  const listeners = new Set<(state: PlayerState) => void>();
  const state: PlayerState = {
    lessonId: scene.id,
    beatIds: scene.beats.map((b) => b.id),
    beatIndex: 0,
    beatCount: scene.beats.length,
    beatId: scene.beats[0].id,
    phase: "pending",
    clockMs: 0,
    paused: false,
    speed: 1,
    lang: options.lang,
    caption: "",
    widgetState: null,
    widgetError: false,
    finished: false,
    canBack: false,
    canNext: false,
    completedBeats: [],
  };
  let started = false,
    destroyed = false,
    generation = 0;
  let handle: WidgetHandle | null = null,
    result: WidgetResult | null = null;
  let narrationEnd = 0,
    reactionEnd: number | null = null,
    reactionKey: string | null = null;
  let actionIndex = 0,
    actions: Beat["animation"]["actions"] = [];
  let logged = new Set<DefectCode>();
  const beat = () => scene.beats[state.beatIndex];
  const active = () => started && !destroyed;
  const getState = (): PlayerState =>
    copy({
      ...state,
      canBack: active(),
      canNext: active() && !state.finished && completed.has(state.beatId),
      completedBeats: [...completed],
    });
  const notify = () => {
    for (const listener of [...listeners]) listener(getState());
  };
  const defect = (code: DefectCode, detail?: string, once = false) => {
    if (once && logged.has(code)) return;
    logged.add(code);
    log({ code, beatId: state.beatId, ...(detail ? { detail } : {}) });
  };
  const emit = (
    type: EventType,
    data: { lesson: string; beat?: string; score?: number; attempts?: number },
  ) => {
    progress.emit({
      schema_version: 1,
      id: identity.newId(),
      type,
      at: identity.now(),
      pcId: identity.pcId,
      studentId: identity.studentId,
      data: copy(data),
    });
  };
  const publish = () =>
    context.publish({
      schema_version: 1,
      chapter: scene.chapter,
      lesson: scene.id,
      beat: state.beatId,
      widgetState: copy(state.widgetState),
    });
  const resolveText = (key: string, values: Data = {}) => {
    const entry = strings.strings[key];
    const text = entry?.[state.lang];
    if (text === undefined) defect("string_missing", key, true);
    return interpolate(text ?? entry?.en ?? "", values, (key) =>
      defect("missing_placeholder", key, true),
    );
  };
  const values = () =>
    result
      ? { score: result.score, attempts: result.attempts, ...result.details }
      : {};
  const lastActionAt = () =>
    actions.reduce((last, action) => Math.max(last, action.at), 0);
  const readyAt = () => Math.max(narrationEnd, lastActionAt());
  const unmount = () => {
    generation += 1;
    const old = handle;
    handle = null;
    old?.unmount();
  };
  const performAction: Player["performAction"] = (target, name, args = {}) => {
    if (!active() || state.finished) return;
    stage.perform({
      target,
      kind: MOVES.has(name) ? "move" : "act",
      name,
      args: copy(args),
    });
  };
  const runActions = () => {
    while (
      actionIndex < actions.length &&
      actions[actionIndex].at <= state.clockMs
    ) {
      const action = actions[actionIndex++];
      performAction(action.target, action.name, action.args);
    }
  };
  const narrate = () => {
    audio.stop();
    const duration = beat().narration.audio?.[state.lang]
      ? audio.durationMs(state.beatId, state.lang)
      : null;
    if (duration !== null && Number.isFinite(duration) && duration >= 0) {
      narrationEnd = state.clockMs + duration;
      audio.play(state.beatId, state.lang);
      if (state.paused) audio.pause();
    } else {
      defect("audio_missing", undefined, true);
      narrationEnd = state.clockMs + captionDuration(state.caption);
    }
  };
  function finishBeat() {
    if (!completed.has(state.beatId)) {
      completed.add(state.beatId);
      emit("beat_completed", { lesson: scene.id, beat: state.beatId });
    }
    state.phase = "done";
    notify();
    if (state.beatIndex + 1 < scene.beats.length) enter(state.beatIndex + 1);
    else {
      state.finished = true;
      unmount();
      audio.stop();
      notify();
    }
  }
  function react() {
    if (!result || state.paused || state.finished) return;
    reactionKey = result.outcomeId
      ? (beat().reactions?.[result.outcomeId] ?? null)
      : null;
    if (!reactionKey) {
      finishBeat();
      return;
    }
    state.caption = resolveText(reactionKey, values());
    state.phase = "playing";
    const spokenDuration = audio.playReaction?.(reactionKey, state.lang) ?? 0;
    reactionEnd =
      state.clockMs + Math.max(captionDuration(state.caption), spokenDuration);
    notify();
  }
  function mountWidget() {
    const widget = beat().widget;
    if (!widget) return;
    const token = ++generation;
    const current = () => active() && !state.finished && token === generation;
    const props = {
      lang: state.lang,
      initialState: copy(widget.initialState ?? {}),
      config: copy(widget.config ?? {}),
    };
    try {
      const mounted = widgets.mount({
        beatId: state.beatId,
        name: widget.name,
        props,
        onChange(widgetState) {
          if (!current()) return;
          state.widgetState = copy(widgetState);
          publish();
          notify();
        },
        onComplete(value) {
          if (!current()) return;
          if (!validResult(value)) {
            defect("bad_widget_result");
            return;
          }
          if (result) return;
          result = copy(value);
          if (beat().type === "activity")
            emit("activity_completed", {
              lesson: scene.id,
              beat: state.beatId,
              score: result.score,
              attempts: result.attempts,
            });
          if (state.phase === "waiting") react();
        },
        onError(error) {
          if (!current()) return;
          state.widgetError = true;
          defect(
            "widget_error",
            error instanceof Error ? error.message : String(error),
          );
          notify();
        },
      });
      if (current()) handle = mounted;
      else mounted.unmount();
    } catch (error) {
      if (!current()) return;
      state.widgetError = true;
      defect(
        "widget_error",
        error instanceof Error ? error.message : String(error),
      );
    }
  }
  function enter(index: number) {
    unmount();
    state.beatIndex = index;
    state.beatId = beat().id;
    state.phase = "entering";
    state.clockMs = 0;
    state.finished = false;
    state.widgetState = null;
    state.widgetError = false;
    result = null;
    reactionEnd = null;
    reactionKey = null;
    actionIndex = 0;
    logged = new Set();
    notify();
    if (snapshots.has(index)) stage.restore(copy(snapshots.get(index)));
    else snapshots.set(index, copy(stage.snapshot()));
    stage.setup(copy(beat().animation.start ?? {}));
    actions = [...beat().animation.actions].sort((a, b) => a.at - b.at);
    state.caption = resolveText(beat().narration.string);
    narrate();
    publish();
    mountWidget();
    state.phase = "playing";
    runActions();
    notify();
  }
  const player: Player = {
    getState,
    subscribe(listener) {
      if (!destroyed) listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    start() {
      if (started || destroyed) return;
      started = true;
      emit("lesson_started", { lesson: scene.id });
      enter(0);
    },
    tick(deltaMs) {
      if (
        !active() ||
        state.finished ||
        state.paused ||
        !Number.isFinite(deltaMs) ||
        deltaMs <= 0
      )
        return;
      if (state.phase === "waiting") return;
      state.clockMs += deltaMs * state.speed;
      runActions();
      const advance = beat().advance;
      if (reactionEnd !== null) {
        if (state.clockMs >= reactionEnd) finishBeat();
        else notify();
      } else if (advance.on === "timer") {
        if (state.clockMs >= readyAt() + advance.ms) finishBeat();
        else notify();
      } else if (state.clockMs >= readyAt()) {
        state.clockMs = readyAt();
        if (result) react();
        else {
          state.phase = "waiting";
          notify();
        }
      } else notify();
    },
    pause() {
      if (!active() || state.finished || state.paused) return;
      state.paused = true;
      stage.setTimeScale(0);
      audio.pause();
      notify();
    },
    resume() {
      if (!active() || state.finished || !state.paused) return;
      state.paused = false;
      stage.setTimeScale(state.speed);
      audio.resume();
      if (state.phase === "waiting" && result) react();
      else notify();
    },
    setSpeed(speed) {
      if (destroyed) return;
      if (![0.5, 1, 1.5, 2].includes(speed)) {
        defect("bad_speed");
        return;
      }
      state.speed = speed;
      if (started) {
        stage.setTimeScale(state.paused ? 0 : speed);
        audio.setRate(speed);
      }
      notify();
    },
    setLang(lang) {
      if (destroyed || (lang !== "en" && lang !== "ur") || lang === state.lang)
        return;
      state.lang = lang;
      if (started && !state.finished) {
        state.caption = resolveText(
          reactionKey ?? beat().narration.string,
          reactionKey ? values() : {},
        );
        if (reactionKey && audio.playReaction) {
          const duration = audio.playReaction(reactionKey, lang) ?? 0;
          reactionEnd =
            state.clockMs + Math.max(captionDuration(state.caption), duration);
          if (state.paused) audio.pause();
        } else narrate();
        handle?.setLang?.(lang);
        if (reactionEnd !== null) {
          if (!reactionKey || !audio.playReaction)
            reactionEnd = state.clockMs + captionDuration(state.caption);
        } else state.phase = "playing";
      }
      notify();
    },
    seek(index) {
      if (
        !active() ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= scene.beats.length
      )
        return;
      const initial = snapshots.get(0);
      if (initial === undefined) return;
      unmount();
      audio.stop();
      state.finished = false;
      stage.restore(copy(initial));
      snapshots.clear();
      stage.setTimeScale(1);
      for (let i = 0; i <= index; i++) {
        snapshots.set(i, copy(stage.snapshot()));
        if (i === index) break;
        const previous = scene.beats[i];
        stage.setup(copy(previous.animation.start ?? {}));
        let clock = 0;
        for (const action of [...previous.animation.actions].sort(
          (a, b) => a.at - b.at,
        )) {
          stage.advance?.(action.at - clock);
          clock = action.at;
          stage.perform({
            target: action.target,
            kind: action.do,
            name: action.name,
            args: copy(action.args ?? {}),
          });
        }
        const spoken =
          audio.durationMs(previous.id, state.lang) ??
          captionDuration(resolveText(previous.narration.string));
        const end =
          Math.max(clock, spoken) +
          (previous.advance.on === "timer" ? previous.advance.ms : 0);
        stage.advance?.(end - clock);
      }
      stage.setTimeScale(state.paused ? 0 : state.speed);
      enter(index);
    },
    next() {
      if (!getState().canNext) return;
      if (state.beatIndex + 1 < scene.beats.length) enter(state.beatIndex + 1);
      else finishBeat();
    },
    back() {
      if (active()) enter(Math.max(0, state.beatIndex - 1));
    },
    repeat() {
      if (active()) enter(state.beatIndex);
    },
    performAction,
    retryWidget() {
      if (!active() || state.finished || !state.widgetError) return;
      unmount();
      state.widgetError = false;
      result = null;
      reactionEnd = null;
      reactionKey = null;
      mountWidget();
      notify();
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      unmount();
      audio.stop();
      listeners.clear();
    },
  };
  return player;
}
