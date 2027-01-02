import { useCallback, useEffect, useRef, useState } from "react";
import { parseCommand, type VoiceCommand, type VoiceLanguage } from "./commands";
import { browserRecognizer, voiceSupported, type RecognitionFailure, type RecognizerFactory, type VoiceRecognizer } from "./recognizer";
import "./lesson-voice.css";

export interface LessonVoiceProps {
  language: VoiceLanguage;
  /** Called with one lesson command. Never grades, submits answers or changes progress. */
  onCommand: (command: VoiceCommand) => void;
  /** Called only when the learner presses Send on text they could read and edit. */
  onPrompt: (text: string) => void;
  /** For tests. The default uses on-device browser recognition only. */
  createRecognizer?: RecognizerFactory;
}

const TEXT = {
  speak: { en: "Speak a command", ur: "حکم بولیں" },
  dictate: { en: "Say a question", ur: "سوال بولیں" },
  cancel: { en: "Stop listening", ur: "سننا بند کریں" },
  send: { en: "Send question", ur: "سوال بھیجیں" },
  clear: { en: "Clear", ur: "مٹائیں" },
  label: { en: "Your question (you can type or edit it)", ur: "آپ کا سوال (آپ لکھ یا بدل سکتے ہیں)" },
  idle: { en: "Voice is off. Press a button to talk.", ur: "آواز بند ہے۔ بولنے کے لیے بٹن دبائیں۔" },
  listeningCommand: { en: "Listening for a command…", ur: "حکم سن رہا ہے…" },
  listeningQuestion: { en: "Listening for your question…", ur: "آپ کا سوال سن رہا ہے…" },
  cancelled: { en: "Stopped. Nothing was kept.", ur: "بند کر دیا۔ کچھ محفوظ نہیں ہوا۔" },
  ambiguous: { en: "I was not sure. Say one command only.", ur: "واضح نہیں ہوا۔ صرف ایک حکم بولیں۔" },
  notCommand: { en: "That is not a lesson command. Use “Say a question” to ask it.", ur: "یہ سبق کا حکم نہیں ہے۔ سوال پوچھنے کے لیے «سوال بولیں» استعمال کریں۔" },
  checkQuestion: { en: "Check your question, change it if needed, then send it.", ur: "اپنا سوال دیکھیں، ضرورت ہو تو بدلیں، پھر بھیجیں۔" },
  unsupported: { en: "Voice is not available on this device or browser. You can still type, and use the buttons and keyboard.", ur: "اس ڈیوائس یا براؤزر پر آواز دستیاب نہیں۔ آپ پھر بھی لکھ سکتے ہیں اور بٹن اور کی بورڈ استعمال کر سکتے ہیں۔" },
  denied: { en: "The microphone is blocked. Allow it in the browser settings, or type instead.", ur: "مائیکروفون بند ہے۔ براؤزر کی سیٹنگ میں اجازت دیں، یا لکھ کر پوچھیں۔" },
  noSpeech: { en: "I did not hear anything. Try again.", ur: "کچھ سنائی نہیں دیا۔ دوبارہ کوشش کریں۔" },
  failed: { en: "Voice stopped working. You can type instead.", ur: "آواز کام نہیں کر سکی۔ آپ لکھ سکتے ہیں۔" },
  heard: { en: "Command", ur: "حکم" },
} as const;
const COMMAND_NAME: Record<VoiceCommand, { en: string; ur: string }> = {
  play: { en: "play", ur: "چلائیں" },
  pause: { en: "pause", ur: "روکیں" },
  repeat: { en: "repeat this part", ur: "یہ حصہ دہرائیں" },
  next: { en: "next", ur: "اگلا" },
  previous: { en: "previous", ur: "پچھلا" },
};
const FAILURE_KEY: Record<RecognitionFailure, keyof typeof TEXT> = {
  unsupported: "unsupported", denied: "denied", "no-speech": "noSpeech", failed: "failed",
};

type Mode = "idle" | "command" | "question";

export function LessonVoice({ language, onCommand, onPrompt, createRecognizer = browserRecognizer }: LessonVoiceProps) {
  const t = (key: keyof typeof TEXT) => TEXT[key][language];
  const [mode, setMode] = useState<Mode>("idle");
  const [status, setStatus] = useState<keyof typeof TEXT | "">("idle");
  const [heard, setHeard] = useState<VoiceCommand | null>(null);
  const [draft, setDraft] = useState("");
  const active = useRef<VoiceRecognizer | null>(null);
  const lastHeard = useRef("");
  const supported = createRecognizer !== browserRecognizer || voiceSupported();

  const stop = useCallback((message: keyof typeof TEXT | "" = "") => {
    const current = active.current;
    active.current = null;
    current?.abort();
    setMode("idle");
    if (message) setStatus(message);
  }, []);

  // No background recording: leaving the lesson, hiding the page or unmounting always stops the microphone.
  useEffect(() => {
    const quiet = () => { if (active.current) stop("cancelled"); };
    const hidden = () => { if (document.visibilityState === "hidden") quiet(); };
    window.addEventListener("hashchange", quiet);
    window.addEventListener("pagehide", quiet);
    document.addEventListener("visibilitychange", hidden);
    return () => {
      window.removeEventListener("hashchange", quiet);
      window.removeEventListener("pagehide", quiet);
      document.removeEventListener("visibilitychange", hidden);
      active.current?.abort();
      active.current = null;
    };
  }, [stop]);

  function listen(next: Exclude<Mode, "idle">) {
    stop();
    setHeard(null);
    lastHeard.current = "";
    const recognizer = supported ? createRecognizer(language, next === "question") : null;
    if (!recognizer) return setStatus("unsupported");
    active.current = recognizer;
    setMode(next);
    setStatus(next === "command" ? "listeningCommand" : "listeningQuestion");
    recognizer.onResult = (text, final) => {
      if (active.current !== recognizer) return;
      if (next === "question") {
        lastHeard.current = text;
        setDraft(text);
        if (final) { stop("checkQuestion"); }
        return;
      }
      if (!final) return;
      const parsed = parseCommand(text, language);
      stop();
      if (parsed.kind === "command") { setHeard(parsed.command); setStatus("heard"); onCommand(parsed.command); }
      else setStatus(parsed.kind === "ambiguous" ? "ambiguous" : "notCommand");
    };
    recognizer.onEnd = () => { if (active.current === recognizer) stop(next === "question" && lastHeard.current ? "checkQuestion" : "noSpeech"); };
    recognizer.onError = (failure) => { if (active.current === recognizer) stop(FAILURE_KEY[failure]); };
    try { recognizer.start(); } catch { stop("failed"); }
  }

  function send() {
    const text = draft.trim();
    if (!text) return;
    stop();
    setDraft("");
    setStatus("idle");
    onPrompt(text);
  }

  const listening = mode !== "idle";
  return (
    <section className="lesson-voice" aria-label={language === "ur" ? "آواز" : "Voice"} dir={language === "ur" ? "rtl" : "ltr"}
      onKeyDown={(event) => { if (event.key === "Escape" && listening) { event.stopPropagation(); stop("cancelled"); } }}>
      <div className="lesson-voice-row">
        <button type="button" aria-pressed={mode === "command"} disabled={!supported} onClick={() => listen("command")}>{t("speak")}</button>
        <button type="button" aria-pressed={mode === "question"} disabled={!supported} onClick={() => listen("question")}>{t("dictate")}</button>
        {listening && <button type="button" className="secondary" onClick={() => stop("cancelled")}>{t("cancel")}</button>}
      </div>
      <p className="lesson-voice-status" role="status" aria-live="polite" data-state={listening ? "listening" : "idle"}>
        {!supported ? t("unsupported") : status === "heard" && heard ? `${t("heard")}: ${COMMAND_NAME[heard][language]}` : status ? t(status) : ""}
      </p>
      <label>
        {t("label")}
        <textarea value={draft} onChange={(event) => setDraft(event.target.value)} lang={language} />
      </label>
      <div className="lesson-voice-row">
        <button type="button" disabled={!draft.trim()} onClick={send}>{t("send")}</button>
        <button type="button" className="secondary" disabled={!draft} onClick={() => setDraft("")}>{t("clear")}</button>
      </div>
    </section>
  );
}
