// Stores narration and caption preferences independently of interface language. Owner: Majid.
export type CaptionLanguage = "en" | "ur" | "roman";
export interface MediaPreferences {
  captions: CaptionLanguage;
  voice: "en" | "ur";
}
/** Read Media Preferences at this module boundary. */
export function readMediaPreferences(): MediaPreferences {
  try {
    const p = JSON.parse(
      localStorage.getItem("learnai.lesson-media.v1") ?? "null",
    );
    return {
      captions: ["en", "ur", "roman"].includes(p?.captions) ? p.captions : "en",
      voice: p?.voice === "ur" ? "ur" : "en",
    };
  } catch {
    return { captions: "en", voice: "en" };
  }
}
/** Save Media Preferences at this module boundary. */
export function saveMediaPreferences(p: MediaPreferences) {
  try {
    localStorage.setItem("learnai.lesson-media.v1", JSON.stringify(p));
  } catch {
    /* In-memory preferences still apply. */
  }
}
/** Caption Chunks at this module boundary. */
export function captionChunks(text: string) {
  return (
    text
      .match(/[^.!?۔؟]+[.!?۔؟]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [text]
  );
}
/** Estimate sentence boundaries from text length on the actual audio clock.
 * Authored word timestamps can replace these weights without changing callers.
 */
export function captionAt(text: string, elapsed: number, duration: number) {
  const chunks = captionChunks(text);
  if (!chunks.length) return text;
  const weights = chunks.map((chunk) => Math.max(1, chunk.replace(/\s/g, "").length));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const position = Math.min(1, Math.max(0, elapsed) / Math.max(1, duration)) * total;
  let boundary = 0;
  for (let index = 0; index < chunks.length; index++) {
    boundary += weights[index];
    if (position < boundary) return chunks[index];
  }
  return chunks[chunks.length - 1];
}
