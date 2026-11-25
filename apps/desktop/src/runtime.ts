// Connects Lesson 1.1 content, player, stage, audio and computed scene state. Owner: Majid.
import { getInterfaceLanguage } from "./InterfaceLanguage";
import interfaceUrdu from "./interface-urdu.json";
import urManifest from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/voice/ur-manifest.json";
const urMouthData = import(
  "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/voice/ur-mouth-energy.json"
);
import activityStrings from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/strings.json";
import {
  createPlayer,
  type Player,
  type PlayerState,
  type Scene,
  type Strings,
} from "@learnai/player";
import { World } from "@learnai/stage/world";
import sceneData from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/scene.json";
import stringData from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/strings.json";
import manifest from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/voice/manifest.json";
const mouthData = import(
  "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/voice/mouth-cues.json"
);
import { OfflineAudio } from "./audio";
import {
  LessonLab,
  type LabState,
} from "./features/chapter-01/visual-learning/lab";
const assets = import.meta.glob(
  "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/audio/*/*.mp3",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
export const lessonStrings = {
  ...stringData,
  strings: { ...stringData.strings, ...activityStrings.strings },
} as Strings;
/** Text at this module boundary. */
export function text(key: string, lang?: "en" | "ur") {
  const value = lessonStrings.strings[key];
  if (lang === undefined && getInterfaceLanguage() === "ur")
    return (interfaceUrdu as Record<string, string>)[key] ?? value?.en ?? key;
  return value?.[lang ?? "en"] ?? value?.en ?? key;
}
/** Make Runtime at this module boundary. */
export function makeRuntime(changed: () => void) {
  const world = new World(),
    lab = new LessonLab();
  const urls = Object.fromEntries(
    Object.entries(assets).map(([path, url]) => [
      "audio/" + path.split("/audio/")[1],
      url,
    ]),
  );
  const audio = new OfflineAudio(
    [
      ...manifest.clips,
      ...urManifest.clips.map((c) => ({ ...c, language: "ur" as const })),
    ],
    urls,
    () => player?.getState().clockMs ?? 0,
    changed,
  );
  const events: unknown[] = [],
    defects: unknown[] = [];
  let context: unknown = null;
  const player: Player = createPlayer({
    scene: sceneData as Scene,
    strings: lessonStrings,
    lang: "en",
    stage: {
      setup: (start) => world.setup(start),
      advance: (ms) => {
        world.tick(ms);
        lab.tick(world.snapshot().clock);
      },
      snapshot: () => ({ world: world.snapshot(), lab: lab.snapshot() }),
      restore: (value) => {
        const snapshot = value as { world: unknown; lab: LabState };
        world.restore(snapshot.world);
        lab.restore(snapshot.lab);
      },
      perform: (action) => {
        if (action.target === "lab")
          lab.action(action.name, action.args, world.snapshot().clock);
        else world.perform(action);
      },
      setTimeScale: (scale) => world.setTimeScale(scale),
    },
    widgets: {
      mount(request) {
        let completed = false;
        const baseline = lab.snapshot().model.tests;
        const off = lab.subscribe(() => {
          const state = lab.snapshot();
          request.onChange(state as unknown as Record<string, unknown>);
          if (
            !completed &&
            request.props.config.completeOnTest &&
            state.model.tests > baseline &&
            state.model.prediction
          ) {
            completed = true;
            // Completion of a guided action, not an accuracy score displayed to learners.
            request.onComplete({
              score: 1,
              attempts: 1,
              details: {
                label: state.model.prediction.label,
                distance: state.model.prediction.distance,
              },
              outcomeId: state.model.prediction.label,
            });
          }
        });
        request.onChange(lab.snapshot() as unknown as Record<string, unknown>);
        return { unmount: off };
      },
    },
    audio,
    progress: { emit: (event) => events.push(event) },
    context: {
      publish: (value) => {
        context = value;
      },
    },
    identity: {
      studentId: "local-preview",
      pcId: "local",
      newId: () => crypto.randomUUID(),
      now: () => new Date().toISOString(),
    },
    log: (defect) => defects.push(defect),
  });
  const unsubscribePlayer = player.subscribe(changed);
  let frame = 0,
    last = 0,
    dead = false;
  const tick = (now: number) => {
    if (dead) return;
    const delta = last ? Math.min(100, now - last) : 0;
    last = now;
    const state = player.getState();
    if (
      !state.paused &&
      !state.finished &&
      state.phase !== "waiting" &&
      state.phase !== "pending"
    ) {
      world.tick(delta);
      lab.tick(world.snapshot().clock);
      player.tick(delta);
      audio.sync(player.getState().clockMs);
    }
    frame = requestAnimationFrame(tick);
  };
  const onVisibility = () => {
    if (document.hidden) player.pause();
  };
  document.addEventListener("visibilitychange", onVisibility);
  return {
    world,
    lab,
    audio,
    player,
    events,
    defects,
    context: () => context,
    async start() {
      const [english, urdu] = await Promise.all([mouthData, urMouthData]);
      audio.setMouthCues({
        ...english.default.clips,
        ...Object.fromEntries(
          Object.entries(urdu.default.clips).map(([id, cues]) => [
            "ur/" + id,
            cues,
          ]),
        ),
      });
      if (dead) return;
      player.start();
      last = 0;
      frame = requestAnimationFrame(tick);
    },
    restart() {
      audio.stop();
      player.repeat();
    },
    replay() {
      while (player.getState().beatIndex > 0) player.back();
      player.repeat();
      if (player.getState().paused) player.resume();
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
      unsubscribePlayer();
      player.destroy();
      audio.destroy();
    },
  };
}
export type Runtime = ReturnType<typeof makeRuntime>;
export type { PlayerState };
