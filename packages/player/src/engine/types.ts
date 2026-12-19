// Types implementation. Owner: Majid.
export type Language = "en" | "ur";
export type Speed = 0.5 | 1 | 1.5 | 2;
export type Phase = "pending" | "entering" | "playing" | "waiting" | "done";
export type Data = Record<string, unknown>;
export interface Point {
  x: number;
  y: number;
}
export interface StageStart {
  background?: string;
  characters?: { id: string; rig: string; at: Point }[];
  objects?: { id: string; asset: string; at: Point }[];
}
export interface StageAction {
  target: string;
  kind: "move" | "act";
  name: string;
  args: Data;
}
export interface StagePort {
  setup(start: StageStart): void;
  snapshot(): unknown;
  restore(snapshot: unknown): void;
  perform(action: StageAction): void;
  setTimeScale(scale: number): void;
  /** Optional deterministic stage clock advancement during timeline reconstruction. */
  advance?(milliseconds: number): void;
}
export interface WidgetProps {
  lang: Language;
  initialState: Data;
  config: Data;
}
export interface WidgetResult {
  score: number;
  attempts: number;
  details: Data;
  outcomeId?: string;
}
export interface WidgetRequest {
  beatId: string;
  name: string;
  props: WidgetProps;
  onChange(state: Data): void;
  onComplete(result: unknown): void;
  onError(error: unknown): void;
}
export interface WidgetHandle {
  unmount(): void;
  setLang?(lang: Language): void;
}
export interface WidgetHost {
  mount(request: WidgetRequest): WidgetHandle;
}
export interface AudioPort {
  /** Optional local reaction clips, selected only after a computed widget result. */
  playReaction?(stringId: string, lang: Language): number | null;
  play(beatId: string, lang: Language): void;
  pause(): void;
  resume(): void;
  stop(): void;
  setRate(rate: number): void;
  durationMs(beatId: string, lang: Language): number | null;
}
export interface Beat {
  id: string;
  type: "example" | "simple" | "technical" | "activity";
  narration: { string: string; audio?: Partial<Record<Language, string>> };
  animation: {
    start?: StageStart;
    actions: {
      at: number;
      do: "move" | "act";
      target: string;
      name: string;
      args?: Data;
    }[];
  };
  widget?: {
    name: string;
    initialState?: Data;
    config?: Data;
    outputs?: string[];
  };
  reactions?: Record<string, string>;
  advance: { on: "timer"; ms: number } | { on: "studentAction" };
}
export interface Scene {
  schema_version: 1;
  id: string;
  chapter: number;
  lesson: number;
  introduces: string[];
  builds_on: string[];
  beats: Beat[];
}
export interface Strings {
  schema_version: 1;
  strings: Record<string, { en: string; ur?: string }>;
}
export interface LessonContext {
  schema_version: 1;
  chapter: number;
  lesson: string;
  beat: string;
  widgetState: Data | null;
}
export type EventType =
  | "lesson_started"
  | "beat_completed"
  | "activity_completed";
export interface ProgressEvent {
  schema_version: 1;
  id: string;
  type: EventType;
  at: string;
  pcId: string;
  studentId: string;
  data: { lesson: string; beat?: string; score?: number; attempts?: number };
}
export type DefectCode =
  | "audio_missing"
  | "string_missing"
  | "missing_placeholder"
  | "bad_widget_result"
  | "bad_speed"
  | "widget_error";
export interface Defect {
  code: DefectCode;
  beatId?: string;
  detail?: string;
}
export interface PlayerOptions {
  scene: Scene;
  strings: Strings;
  lang: Language;
  stage: StagePort;
  widgets: WidgetHost;
  audio: AudioPort;
  progress: { emit(event: ProgressEvent): void };
  context: { publish(context: LessonContext): void };
  identity: { studentId: string; pcId: string; newId(): string; now(): string };
  log(defect: Defect): void;
}
export interface PlayerState {
  lessonId: string;
  beatIds: string[];
  beatIndex: number;
  beatCount: number;
  beatId: string;
  phase: Phase;
  clockMs: number;
  paused: boolean;
  speed: Speed;
  lang: Language;
  caption: string;
  widgetState: Data | null;
  widgetError: boolean;
  finished: boolean;
  canBack: boolean;
  canNext: boolean;
  completedBeats: string[];
}
export interface Player {
  getState(): PlayerState;
  subscribe(listener: (state: PlayerState) => void): () => void;
  start(): void;
  tick(deltaMs: number): void;
  pause(): void;
  resume(): void;
  setSpeed(speed: Speed): void;
  setLang(lang: Language): void;
  /** Jump to a beat without awarding completion for skipped beats. */
  seek?(beatIndex: number): void;
  next(): void;
  back(): void;
  repeat(): void;
  performAction(target: string, name: string, args?: Data): void;
  retryWidget(): void;
  destroy(): void;
}
