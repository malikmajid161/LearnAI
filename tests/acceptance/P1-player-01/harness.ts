// Shared helpers for the P1-player-01 acceptance tests. Written by the Planner.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { createPlayer } from "../../../packages/player/src/index";

/* eslint-disable @typescript-eslint/no-explicit-any */
const here = join(import.meta.dirname, "fixtures", "demo-lesson");
export const SCENE = JSON.parse(readFileSync(join(here, "scene.json"), "utf8"));
export const STRINGS = JSON.parse(readFileSync(join(here, "strings.json"), "utf8"));

export const ALL_EVENTS: any[] = [];
export const ALL_CONTEXTS: any[] = [];

export const timer = (text: string) => Math.max(2000, 55 * text.length);
export const narr = (key: string, lang = "en", strings: any = STRINGS) =>
  timer(strings.strings[key][lang]);
// Length of a timer beat: narration or last action (whichever is later) plus advance.ms.
export const beatMs = (i: number) => {
  const b = SCENE.beats[i];
  const anim = b.animation.actions.reduce((m: number, a: any) => Math.max(m, a.at), 0);
  return Math.max(narr(b.narration.string), anim) + (b.advance.ms ?? 0);
};
export const readyMs = (i: number) => beatMs(i) - (SCENE.beats[i].advance.ms ?? 0);

export function build(over: { scene?: any; strings?: any; lang?: string; durationMs?: (b: string, l: string) => number | null } = {}) {
  const scene = structuredClone(over.scene ?? SCENE);
  const strings = structuredClone(over.strings ?? STRINGS);
  const calls: any[] = [];
  const performs: any[] = [];
  const events: any[] = [];
  const contexts: any[] = [];
  const defects: any[] = [];
  const phases: string[] = [];
  const mounts: any[] = [];
  let snapN = 0;
  let idN = 0;
  const stage = {
    setup: (s: any) => calls.push(["setup", s]),
    snapshot: () => ({ snap: ++snapN }),
    restore: (s: any) => calls.push(["restore", s]),
    perform: (a: any) => {
      performs.push(a);
      calls.push(["perform", a]);
    },
    setTimeScale: (n: number) => calls.push(["scale", n]),
  };
  const audio = {
    play: (b: string, l: string) => calls.push(["audio.play", b, l]),
    pause: () => calls.push(["audio.pause"]),
    resume: () => calls.push(["audio.resume"]),
    stop: () => calls.push(["audio.stop"]),
    setRate: (r: number) => calls.push(["audio.rate", r]),
    durationMs: (b: string, l: string) => over.durationMs?.(b, l) ?? null,
  };
  const widgets = {
    mount: (req: any) => {
      const rec = { req, unmounted: false, langs: [] as string[] };
      mounts.push(rec);
      return {
        unmount: () => {
          rec.unmounted = true;
        },
        setLang: (l: string) => rec.langs.push(l),
      };
    },
  };
  const player = createPlayer({
    scene,
    strings,
    lang: (over.lang ?? "en") as any,
    stage,
    widgets,
    audio,
    progress: {
      emit: (e: any) => {
        events.push(e);
        ALL_EVENTS.push(e);
      },
    },
    context: {
      publish: (c: any) => {
        contexts.push(c);
        ALL_CONTEXTS.push(c);
      },
    },
    identity: {
      studentId: "student-1",
      pcId: "pc-1",
      newId: () => `00000000-0000-4000-8000-${String(++idN).padStart(12, "0")}`,
      now: () => "2026-11-21T10:00:00.000Z",
    },
    log: (d: any) => defects.push(d),
  } as any);
  player.subscribe((s: any) => phases.push(`${s.beatId}:${s.phase}`));
  return { player, calls, performs, events, contexts, defects, phases, mounts, stage, audio, scene, strings };
}
export type H = ReturnType<typeof build>;
export const tick = (h: H, ms: number) => h.player.tick(ms);
// Play beats until the beat with this index is the current one (timer beats only).
export function toBeat(h: H, index: number) {
  for (let i = 0; h.player.getState().beatIndex < index; i++) {
    expect(i).toBeLessThan(10);
    tick(h, beatMs(h.player.getState().beatIndex));
  }
}
export const good = (outcomeId = "correct", score = 1) => ({ score, attempts: 1, details: { score, attempts: 1 }, outcomeId });
export const types = (h: H) => h.events.map((e) => e.type);

