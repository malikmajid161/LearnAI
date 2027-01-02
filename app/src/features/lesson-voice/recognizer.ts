/**
 * Thin wrapper over the browser's speech recognition.
 * Only on-device recognition is accepted (`processLocally`): where the browser cannot do that, voice is reported as
 * unsupported. Nothing here stores, logs or sends audio or text.
 */
export type RecognitionFailure = "unsupported" | "denied" | "no-speech" | "failed";

export interface VoiceRecognizer {
  start(): void;
  /** Stops at once and discards what was heard. */
  abort(): void;
  onResult: (text: string, final: boolean) => void;
  onEnd: () => void;
  onError: (failure: RecognitionFailure) => void;
}
export type RecognizerFactory = (language: "en" | "ur", interim: boolean) => VoiceRecognizer | null;

type Native = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  processLocally?: boolean;
  start(): void;
  abort(): void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
};

export function voiceSupported(): boolean {
  const w = globalThis as unknown as Record<string, unknown>;
  return typeof (w.SpeechRecognition ?? w.webkitSpeechRecognition) === "function";
}

export const browserRecognizer: RecognizerFactory = (language, interim) => {
  const w = globalThis as unknown as Record<string, new () => Native>;
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (typeof Ctor !== "function") return null;
  const native = new Ctor();
  // Without on-device recognition the browser may send audio to a server, which is not allowed for student audio.
  if (!("processLocally" in native)) return null;
  native.processLocally = true;
  native.lang = language === "ur" ? "ur-PK" : "en-US";
  native.interimResults = interim;
  native.continuous = false;
  native.maxAlternatives = 1;
  const api: VoiceRecognizer = {
    start: () => native.start(),
    abort: () => {
      native.onresult = native.onend = native.onerror = null;
      try { native.abort(); } catch { /* already stopped */ }
    },
    onResult: () => {},
    onEnd: () => {},
    onError: () => {},
  };
  native.onresult = (event) => {
    const last = event.results[event.results.length - 1];
    api.onResult(last[0].transcript, last.isFinal);
  };
  native.onend = () => api.onEnd();
  native.onerror = (event) => {
    const e = event.error;
    api.onError(
      e === "not-allowed" || e === "service-not-allowed" ? "denied"
      : e === "no-speech" || e === "aborted" ? "no-speech"
      : e === "language-not-supported" ? "unsupported"
      : "failed",
    );
  };
  return api;
};
