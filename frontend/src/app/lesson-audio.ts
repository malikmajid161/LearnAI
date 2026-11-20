import manifest from "../../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/narration/audio-manifest.json";
const files = import.meta.glob(
  "../../../content/chapters/ch03_how_machines_learn/lesson03_01_learning_from_examples/activities/mango_sorting/narration/clips/*.mp3",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
export const sayClips: Record<string, string> = {
  "scene05.ali": "intro",
  "scene05.narrator": "features",
  "scene06.intro": "error",
  "scene06.robo": "test",
  "scene06.limit": "epochs",
};
export function lessonAudio(id: string) {
  return Object.entries(files).find(([path]) =>
    path.endsWith(`/${id}.mp3`),
  )?.[1];
}
export const sayDurations = Object.fromEntries(
  Object.entries(sayClips).map(([key, id]) => [
    key,
    (manifest.clips[id as keyof typeof manifest.clips].duration + 0.3) * 1000,
  ]),
);
