// Plays bundled narration with pause, seek and timing coordination. Owner: Majid.
import type { AudioPort, Language } from "@learnai/player";
import { mouthAt, type MouthCue } from "./lip-sync";
export interface Clip {
  id: string;
  language?: Language;
  path: string;
  duration_ms: number;
  speaker: string;
}
/** Playback uses only bundled files. There are no runtime synthesis requests. */
export class OfflineAudio implements AudioPort {
  readonly element = new Audio();
  private base = 0;
  private generation = 0;
  private rate = 1;
  private enabled = true;
  private status = "ready";
  private active: Clip | undefined;
  constructor(
    private clips: Clip[],
    private urls: Record<string, string>,
    private clock: () => number,
    private changed: () => void,
    private mouthCues: Record<string, MouthCue[]> = {},
  ) {
    this.element.preload = "auto";
    this.element.addEventListener("error", () => {
      this.status = "error";
      this.changed();
    });
    this.element.addEventListener("playing", () => {
      this.status = "playing";
      this.changed();
    });
    this.element.addEventListener("ended", () => {
      this.status = "ready";
      this.changed();
    });
  }
  private begin(id: string, lang: Language) {
    this.stop();
    this.active = this.clips.find(
      (c) => c.id === id && (c.language ?? "en") === lang,
    );
    if (lang === "ur" && !this.active) {
      this.status = "ur-pending";
      this.changed();
      return null;
    }
    const url = this.active && this.urls[this.active.path];
    if (!url || !this.active) {
      this.status = "error";
      this.changed();
      return null;
    }
    this.base = this.clock();
    this.element.src = url;
    this.element.playbackRate = this.rate;
    this.element.muted = !this.enabled;
    this.tryPlay();
    return this.active.duration_ms;
  }
  private tryPlay() {
    const generation = this.generation;
    void this.element.play().catch((error: unknown) => {
      if (
        generation !== this.generation ||
        (error instanceof Error && error.name === "AbortError")
      )
        return;
      this.status = "blocked";
      this.changed();
    });
  }
  play(id: string, lang: Language) {
    this.begin(id, lang);
  }
  playReaction(id: string, lang: Language) {
    return this.begin(id, lang);
  }
  durationMs(id: string, lang: Language) {
    return (
      this.clips.find((c) => c.id === id && (c.language ?? "en") === lang)
        ?.duration_ms ?? null
    );
  }
  pause() {
    this.element.pause();
  }
  resume() {
    if (this.element.src && !this.element.ended) this.tryPlay();
  }
  retry() {
    if (!this.active || !this.element.src) return;
    if (this.element.error) this.element.load();
    this.setEnabled(true);
    this.tryPlay();
  }
  stop() {
    this.generation++;
    this.element.pause();
    this.element.removeAttribute("src");
    this.element.load();
    this.active = undefined;
  }
  setRate(rate: number) {
    this.rate = rate;
    this.element.playbackRate = rate;
    this.element.defaultPlaybackRate = rate;
  }
  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    this.element.muted = !enabled;
    this.changed();
  }
  isEnabled() {
    return this.enabled;
  }
  isSpeaking() {
    return (
      !this.element.paused &&
      !this.element.ended &&
      this.element.currentTime > 0 &&
      this.enabled
    );
  }
  speaker() {
    return this.active?.speaker;
  }
  mouthPose() {
    if (!this.active || !this.isSpeaking()) return "rest" as const;
    return mouthAt(
      this.mouthCues[
        (this.active.language === "ur" ? "ur/" : "") + this.active.id
      ] ?? [],
      this.element.currentTime * 1000,
    );
  }
  setMouthCues(cues: Record<string, MouthCue[]>) {
    this.mouthCues = cues;
  }
  getStatus() {
    return this.status;
  }
  sync(clock: number) {
    // Correct loading delays against the same logical clock as the animation.
    if (
      !this.active ||
      this.element.readyState < 1 ||
      this.element.paused ||
      this.element.ended
    )
      return;
    const target = Math.max(0, (clock - this.base) / 1000);
    if (
      target < this.element.duration &&
      Math.abs(this.element.currentTime - target) > 0.25
    )
      this.element.currentTime = target;
  }
  destroy() {
    this.stop();
  }
}
