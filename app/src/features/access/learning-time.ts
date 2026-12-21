// Measures how long a student really spends on each lesson, using only signals the browser gives
// (tab visible, window focused, story playing, touches). It cannot see the student's eyes. Owner: Majid.
import type { AccessSession } from "./preview-access";

type Slot = {
  w: number;
  a: number;
  i: number;
  o: number;
  x: number;
  at: number;
};
export type LessonTime = {
  watched: number;
  active: number;
  idle: number;
  away: number;
  touches: number;
  last: number;
};
const IDLE_AFTER_MS = 45_000;
const deviceKey = "learnai.device.v1";

const prefixOf = (s: Pick<AccessSession, "classId" | "role" | "id">) =>
  "learnai.dashboard.v1." +
  JSON.stringify([s.classId, s.role, s.id]) +
  ".time.";

function deviceId() {
  try {
    let id = localStorage.getItem(deviceKey);
    if (!id) {
      id = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
      localStorage.setItem(deviceKey, id);
    }
    return id;
  } catch {
    return "tmp";
  }
}

let media = false;
let pauseForCheckIn: (() => void) | undefined;
/** The story theatre tells the timer whether it is playing. */
export function markMedia(playing: boolean, onIdle?: () => void) {
  pauseForCheckIn = playing ? onIdle : undefined;
  media = playing;
}

export function lessonFromHash(hash: string) {
  return /^#\/lesson\/(\d+\.\d+)(?:\/|$)/.exec(hash)?.[1] ?? null;
}

function readSlot(key: string): Slot {
  try {
    const v = JSON.parse(localStorage.getItem(key) ?? "null");
    if (v && typeof v === "object")
      return {
        w: +v.w || 0,
        a: +v.a || 0,
        i: +v.i || 0,
        o: +v.o || 0,
        x: +v.x || 0,
        at: +v.at || 0,
      };
  } catch {
    /* start a fresh slot */
  }
  return { w: 0, a: 0, i: 0, o: 0, x: 0, at: 0 };
}

/** Starts counting for a signed-in student. Returns a function that stops it. */
export function startLearningTimer(session: AccessSession) {
  if (session.role !== "student") return () => {};
  const dev = deviceId();
  const base = prefixOf(session);
  let lastInput = Date.now();
  let touches = 0;
  const pending = new Map<string, Slot>();
  const touch = () => {
    lastInput = Date.now();
    touches++;
  };
  const events = ["pointerdown", "keydown", "touchstart", "wheel"] as const;
  events.forEach((e) => window.addEventListener(e, touch, { passive: true }));

  const flush = () => {
    for (const [lesson, slot] of pending) {
      try {
        localStorage.setItem(`${base}${lesson}.${dev}`, JSON.stringify(slot));
      } catch {
        /* storage full: keep counting in memory */
      }
    }
  };
  const tick = () => {
    const lesson = lessonFromHash(window.location.hash);
    if (!lesson) return;
    const key = `${base}${lesson}.${dev}`;
    const slot = pending.get(lesson) ?? readSlot(key);
    const away = document.hidden || !document.hasFocus();
    if (Date.now() - lastInput >= IDLE_AFTER_MS) {
      if (away) slot.o++;
      else slot.i++;
      if (media) {
        const pause = pauseForCheckIn;
        markMedia(false);
        pause?.();
      }
    } else if (away) slot.o++;
    else if (media) slot.w++;
    else slot.a++;
    slot.x += touches;
    touches = 0;
    slot.at = Date.now();
    pending.set(lesson, slot);
  };
  const timer = window.setInterval(tick, 1000);
  const saver = window.setInterval(flush, 10_000);
  const leave = () => flush();
  window.addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", leave);
  return () => {
    window.clearInterval(timer);
    window.clearInterval(saver);
    window.removeEventListener("pagehide", leave);
    document.removeEventListener("visibilitychange", leave);
    events.forEach((e) => window.removeEventListener(e, touch));
    flush();
  };
}

/** Everything one student did, summed over all their devices, by lesson. */
export function lessonTimes(
  session: Pick<AccessSession, "classId" | "role" | "id">,
) {
  const base = prefixOf(session);
  const out: Record<string, LessonTime> = {};
  for (let n = 0; n < localStorage.length; n++) {
    const key = localStorage.key(n);
    if (!key?.startsWith(base)) continue;
    const lesson = key.slice(base.length).split(".").slice(0, 2).join(".");
    const s = readSlot(key);
    const t = (out[lesson] ??= {
      watched: 0,
      active: 0,
      idle: 0,
      away: 0,
      touches: 0,
      last: 0,
    });
    t.watched += s.w;
    t.active += s.a;
    t.idle += s.i;
    t.away += s.o;
    t.touches += s.x;
    t.last = Math.max(t.last, s.at);
  }
  return out;
}

export const onLesson = (t: LessonTime) =>
  t.watched + t.active + t.idle + t.away;
/** Share of the time the lesson was open that the student was watching or using it, 0–1. */
export const engagement = (t: LessonTime) =>
  onLesson(t) ? (t.watched + t.active) / onLesson(t) : 0;

export function formatDuration(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  return m < 60
    ? `${m}m ${String(s % 60).padStart(2, "0")}s`
    : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}

/** Small summary for the school server: lesson → [watched, active, idle, away, touches] in seconds. */
export function timeSummary(
  session: Pick<AccessSession, "classId" | "role" | "id">,
) {
  const out: Record<string, number[]> = {};
  let last = 0;
  for (const [lesson, t] of Object.entries(lessonTimes(session))) {
    out[lesson] = [t.watched, t.active, t.idle, t.away, t.touches];
    last = Math.max(last, t.last);
  }
  return { time: out, lastActive: Math.floor(last / 1000) };
}
