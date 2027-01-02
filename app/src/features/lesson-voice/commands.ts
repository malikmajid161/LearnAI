/** Lesson voice commands. Pure text matching: no audio, no storage, no network. */
export type VoiceCommand = "play" | "pause" | "repeat" | "next" | "previous";
export type VoiceLanguage = "en" | "ur";
export type Parsed =
  | { kind: "command"; command: VoiceCommand }
  | { kind: "ambiguous" }
  | { kind: "none" };

/** Whole words or phrases per command. Urdu script and common Roman Urdu spellings are both accepted in either language. */
const PHRASES: Record<VoiceCommand, string[]> = {
  play: ["play", "start", "resume", "continue", "go on", "چلاؤ", "چلائیں", "چلاو", "شروع", "جاری", "chalao", "chalayen", "shuru", "jari"],
  pause: ["pause", "stop", "wait", "hold on", "روکو", "روکیں", "رکو", "رک جاؤ", "رک جائیں", "ٹھہرو", "ruko", "rukein", "thehro", "ruk jao"],
  repeat: ["repeat", "again", "replay", "say that again", "دوبارہ", "دہراؤ", "دہرائیں", "پھر سے", "dobara", "dohrao", "dohrayen", "phir se"],
  next: ["next", "forward", "skip", "اگلا", "اگلی", "آگے", "agla", "agli", "aage"],
  previous: ["previous", "back", "go back", "before", "پچھلا", "پچھلی", "پیچھے", "واپس", "pichla", "pichli", "peeche", "wapas"],
};
/** A negation anywhere means the learner did not ask for the action. */
const NEGATIONS = ["not", "don't", "dont", "never", "no", "مت", "نہیں", "نہ", "mat", "nahi", "nahin", "na"];

/** Words about things outside the lesson player: a sentence that mentions them is never a command. */
const OUT_OF_SCOPE = ["chapter", "quiz", "answer", "submit", "unlock", "grade", "password", "باب", "کوئز", "جواب", "bab", "jawab"];
const MAX_WORDS = 6;

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[\u064b-\u065f\u0670]/g, "")
    .replace(/[^\p{L}\p{N}\s']/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function has(words: string, phrase: string): boolean {
  return ` ${words} `.includes(` ${normalise(phrase)} `);
}

/**
 * Turn one spoken utterance into at most one command.
 * Two different commands, or a negation, never run: the learner is asked to say it again.
 * Anything else (a question, a sentence about the lesson) is not a command.
 */
export function parseCommand(text: string, _language: VoiceLanguage = "en"): Parsed {
  const words = normalise(text);
  if (!words || words.split(" ").length > MAX_WORDS) return { kind: "none" };
  if (OUT_OF_SCOPE.some((word) => has(words, word))) return { kind: "none" };
  const found = (Object.keys(PHRASES) as VoiceCommand[]).filter((command) =>
    PHRASES[command].some((phrase) => has(words, phrase)),
  );
  if (!found.length) return { kind: "none" };
  if (NEGATIONS.some((word) => has(words, word))) return { kind: "ambiguous" };
  // "go back" also contains "back"; "say that again" contains "again": both map to one command, so this cannot double count.
  return found.length === 1 ? { kind: "command", command: found[0] } : { kind: "ambiguous" };
}
