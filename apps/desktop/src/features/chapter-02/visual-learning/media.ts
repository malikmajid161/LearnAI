export type CaptionLanguage = "en" | "ur" | "roman";
export interface MediaPreferences {
  captions: CaptionLanguage;
  voice: "en" | "ur";
}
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
export function saveMediaPreferences(p: MediaPreferences) {
  try {
    localStorage.setItem("learnai.lesson-media.v1", JSON.stringify(p));
  } catch {
    /* In-memory preferences still apply. */
  }
}
export function captionChunks(text: string) {
  return (
    text
      .match(/[^.!?۔؟]+[.!?۔؟]*/g)
      ?.map((s) => s.trim())
      .filter(Boolean) ?? [text]
  );
}
export function captionAt(text: string, elapsed: number, duration: number) {
  const chunks = captionChunks(text);
  return (
    chunks[
      Math.min(
        chunks.length - 1,
        Math.floor(
          (Math.max(0, elapsed) / Math.max(1, duration)) * chunks.length,
        ),
      )
    ] ?? text
  );
}
