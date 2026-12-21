// Maintains the existing module state and persistence boundary. Owner: Majid.
import type {
  Data,
  Defect,
  LessonContext,
  Point,
  ProgressEvent,
  StagePort,
  StageStart,
  WidgetHost,
  WidgetRequest,
} from "../src/index";
export interface Character {
  id: string;
  rig: string;
  at: Point;
  move: string;
}
export interface Prop {
  id: string;
  asset: string;
  at: Point;
  acted: boolean;
}
export interface StageState {
  background?: string;
  characters: Character[];
  objects: Prop[];
  timeScale: number;
}
export interface PreviewState {
  stage: StageState;
  widget: WidgetRequest | null;
  selected: string | null;
  events: ProgressEvent[];
  context: LessonContext | null;
  defects: Defect[];
  hint: boolean;
}
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
/** Create Preview Store at this module boundary. */
export function createPreviewStore() {
  let state: PreviewState = {
    stage: { characters: [], objects: [], timeScale: 1 },
    widget: null,
    selected: null,
    events: [],
    context: null,
    defects: [],
    hint: false,
  };
  let attempts = 0;
  const listeners = new Set<() => void>();
  const update = (next: Partial<PreviewState>) => {
    state = { ...state, ...next };
    for (const fn of listeners) fn();
  };
  const setup = (start: StageStart) =>
    update({
      stage: {
        ...state.stage,
        ...(start.background === undefined
          ? {}
          : { background: start.background }),
        ...(start.characters
          ? {
              characters: start.characters.map((c) => ({
                ...clone(c),
                move: "idle",
              })),
            }
          : {}),
        ...(start.objects
          ? {
              objects: start.objects.map((o) => ({
                ...clone(o),
                acted: false,
              })),
            }
          : {}),
      },
    });
  const stage: StagePort = {
    setup,
    snapshot: () => clone(state.stage),
    restore: (snapshot) => update({ stage: clone(snapshot as StageState) }),
    perform(action) {
      const characters = state.stage.characters.map((c) => {
        if (c.id !== action.target || action.kind !== "move") return c;
        const delta =
          action.name === "walk" ? 12 : action.name === "reach" ? 3 : 0;
        const to = action.args.to as Partial<Point> | undefined;
        return {
          ...c,
          move: action.name,
          at: {
            x: typeof to?.x === "number" ? to.x : Math.min(92, c.at.x + delta),
            y: typeof to?.y === "number" ? to.y : c.at.y,
          },
        };
      });
      const objects = state.stage.objects.map((o) =>
        o.id === action.target ? { ...o, acted: true } : o,
      );
      update({ stage: { ...state.stage, characters, objects } });
    },
    setTimeScale: (timeScale) =>
      update({ stage: { ...state.stage, timeScale } }),
  };
  const widgets: WidgetHost = {
    mount(req) {
      attempts = 0;
      update({ widget: req, selected: null });
      return {
        unmount() {
          if (state.widget === req) update({ widget: null, selected: null });
        },
        setLang(lang) {
          if (state.widget === req) {
            req.props.lang = lang;
            update({ widget: req });
          }
        },
      };
    },
  };
  return {
    stage,
    widgets,
    getSnapshot: () => state,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    emit(event: ProgressEvent) {
      update({ events: [...state.events, clone(event)] });
    },
    publish(context: LessonContext) {
      update({ context: clone(context) });
    },
    log(defect: Defect) {
      update({ defects: [...state.defects, clone(defect)] });
    },
    showHint() {
      update({ hint: true });
    },
    select(choice: string) {
      const req = state.widget;
      if (!req || state.selected !== null) return;
      update({ selected: choice });
      attempts += 1;
      const correct = choice === req.props.config.correct;
      const widgetState: Data = { picked: choice };
      req.onChange(widgetState);
      req.onComplete({
        score: correct ? 1 : 0,
        attempts,
        details: { correct, wrong: !correct },
        outcomeId: correct ? "correct" : "wrong",
      });
    },
  };
}
export type PreviewStore = ReturnType<typeof createPreviewStore>;
