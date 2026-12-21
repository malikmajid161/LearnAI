type RecordedLanguage = "en" | "ur";

const manifests = import.meta.glob<{
  clips: Record<string, { duration_ms: number }>;
}>(
  "../../../content/chapters/ch0[234]_*/lesson*/audio/elevenlabs/manifest.json",
  {
    eager: true,
    import: "default",
  },
);

const recordings = import.meta.glob<string>(
  "../../../content/chapters/ch0[234]_*/lesson*/audio/elevenlabs/*/*.wav",
  { eager: true, query: "?url", import: "default" },
);

const clips = new Map<string, { url: string; duration: number }>();
for (const [path, { clips: metadata }] of Object.entries(manifests)) {
  const folder = path.slice(0, -"manifest.json".length);
  for (const [key, entry] of Object.entries(metadata)) {
    const url = recordings[`${folder}${key}.wav`];
    if (url && Number.isFinite(entry.duration_ms) && entry.duration_ms > 0) {
      clips.set(key, { url, duration: entry.duration_ms });
    }
  }
}

export function elevenLabsNarration(
  section: string,
  language: RecordedLanguage,
) {
  return clips.get(`${language}/${section}`);
}
