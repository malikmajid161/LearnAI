import type { WeightUpdate } from "../../frontend/src/engine/types";
const urls = import.meta.glob(
  "../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/narration/clips/*.mp3",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
export function numberClips(value: number, decimals = 3) {
  const text = decimals ? value.toFixed(decimals) : String(Math.round(value));
  return [...text].map(
    (c) => `number_${c === "-" ? "minus" : c === "." ? "point" : c}`,
  );
}
export function stepClips(step: WeightUpdate) {
  if (!step.error)
    return ["live_correct", "mistakes", ...numberClips(step.mistakes, 0)];
  const ids = ["live_wrong", "error_value", ...numberClips(step.error, 0)];
  if (step.before)
    for (const [key, label] of [
      ["w1", "label_w1"],
      ["w2", "label_w2"],
      ["b", "label_bias"],
    ] as const)
      ids.push(
        label,
        "before",
        ...numberClips(step.before[key]),
        "after",
        ...numberClips(step[key]),
      );
  ids.push("mistakes", ...numberClips(step.mistakes, 0));
  return ids;
}
function wav(buffers: AudioBuffer[], rate: number) {
  const length = buffers.reduce((n, b) => n + b.length, 0),
    bytes = new ArrayBuffer(44 + length * 2),
    view = new DataView(bytes);
  const text = (o: number, s: string) =>
    [...s].forEach((c, i) => view.setUint8(o + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + length * 2, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, length * 2, true);
  let at = 44;
  for (const b of buffers)
    for (const sample of b.getChannelData(0)) {
      view.setInt16(at, Math.max(-1, Math.min(1, sample)) * 32767, true);
      at += 2;
    }
  return new Blob([bytes], { type: "audio/wav" });
}
/** Local recorded phrases + actual numeric values; no speech API or account at runtime. */
export class Narration {
  private context?: AudioContext;
  private buffers = new Map<string, Promise<AudioBuffer>>();
  private audio = new Audio();
  private cancel?: () => void;
  private objectUrl = "";
  private paused = false;
  private speed = 1;
  enabled = true;
  status = "Awaaz tayyar";
  constructor(private notify: (status: string) => void = () => {}) {
    this.audio.preservesPitch = true;
  }
  private state(status: string) {
    this.status = status;
    this.notify(status);
  }
  unlock() {
    this.context ??= new AudioContext();
    return this.context.resume();
  }
  setPaused(paused: boolean) {
    this.paused = paused;
    if (paused) this.audio.pause();
    else if (this.cancel)
      void this.audio.play().catch((e) => this.state(String(e)));
  }
  setSpeed(speed: number) {
    this.speed = speed;
    this.audio.playbackRate = speed;
  }
  stop() {
    this.cancel?.();
    this.audio.pause();
  }
  private buffer(id: string) {
    if (!this.buffers.has(id))
      this.buffers.set(
        id,
        (async () => {
          await this.unlock();
          const url = Object.entries(urls).find(([p]) =>
            p.endsWith(`/${id}.mp3`),
          )?.[1];
          if (!url) throw Error(`Missing voice clip: ${id}`);
          const r = await fetch(url);
          if (!r.ok) throw Error(`Cannot load voice: ${id}`);
          return this.context!.decodeAudioData(await r.arrayBuffer());
        })(),
      );
    return this.buffers.get(id)!;
  }
  async play(ids: string[], signal: AbortSignal) {
    if (!this.enabled || !ids.length) return;
    this.stop();
    if (signal.aborted) throw new DOMException("Stopped", "AbortError");
    this.state("Teacher ki awaaz tayyar ho rahi hai…");
    const buffers = await Promise.all(ids.map((id) => this.buffer(id)));
    if (signal.aborted) throw new DOMException("Stopped", "AbortError");
    if (!this.enabled) return;
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = URL.createObjectURL(
      wav(buffers, this.context!.sampleRate),
    );
    this.audio.src = this.objectUrl;
    this.audio.playbackRate = this.speed;
    return new Promise<void>((resolve, reject) => {
      const clean = () => {
        signal.removeEventListener("abort", abort);
        this.audio.onended = null;
        this.audio.onerror = null;
        this.cancel = undefined;
      };
      const finish = () => {
        clean();
        this.state("Awaaz mukammal");
        resolve();
      };
      const abort = () => {
        this.audio.pause();
        clean();
        reject(new DOMException("Stopped", "AbortError"));
      };
      this.cancel = finish;
      signal.addEventListener("abort", abort, { once: true });
      this.audio.onended = finish;
      this.audio.onerror = () => {
        clean();
        this.state("Awaaz load nahin hui");
        reject(Error("Narration playback failed"));
      };
      if (!this.paused)
        void this.audio
          .play()
          .then(() => this.state("Teacher bol rahi hai"))
          .catch((e) => {
            clean();
            this.state("Sound on karke dobara Play dabayein");
            reject(e);
          });
    });
  }
  async step(update: WeightUpdate, signal: AbortSignal) {
    await this.play(stepClips(update), signal);
  }
  async say(key: string, signal: AbortSignal) {
    const parts: Record<string, string[]> = {
      "scene05.ali": ["intro"],
      "scene05.narrator": ["features", "score", "line"],
      "scene06.intro": ["error", "epochs"],
      "scene06.robo": ["test"],
      "scene06.limit": ["epochs"],
    };
    if (parts[key]) await this.play(parts[key], signal);
  }
  read() {
    return {
      status: this.status,
      playing: !this.audio.paused,
      currentTime: this.audio.currentTime,
      duration: this.audio.duration,
      volume: this.audio.volume,
      muted: this.audio.muted,
    };
  }
  dispose() {
    this.stop();
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    void this.context?.close();
  }
}
