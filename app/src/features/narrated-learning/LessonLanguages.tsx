import { useState } from "react";
import { useInterfaceLanguage, type InterfaceLanguage } from "../../InterfaceLanguage";

export function useLessonLanguages() {
  const { language } = useInterfaceLanguage();
  const read = (key: string) => {
    try { const value = localStorage.getItem(key); return value === "en" || value === "ur" ? value : language; }
    catch { return language; }
  };
  const [audioLanguage, audioState] = useState<InterfaceLanguage>(() => read("learnai.audio-language"));
  const [captionLanguage, captionState] = useState<InterfaceLanguage>(() => read("learnai.caption-language"));
  const save = (key: string, value: InterfaceLanguage) => {
    try { localStorage.setItem(key, value); } catch { /* Session settings remain usable. */ }
  };
  return { audioLanguage, captionLanguage,
    setAudioLanguage: (value: InterfaceLanguage) => { save("learnai.audio-language", value); audioState(value); },
    setCaptionLanguage: (value: InterfaceLanguage) => { save("learnai.caption-language", value); captionState(value); },
  };
}

export function LessonLanguages(props: ReturnType<typeof useLessonLanguages>) {
  const { language } = useInterfaceLanguage();
  const labels = { audio: { en: "Audio language", ur: "آواز کی زبان" }, captions: { en: "Caption language", ur: "کیپشن کی زبان" } };
  return <>{(["audio", "captions"] as const).map(kind => <label key={kind}>
    {labels[kind][language]}{" "}
    <select value={kind === "audio" ? props.audioLanguage : props.captionLanguage}
      onChange={event => (kind === "audio" ? props.setAudioLanguage : props.setCaptionLanguage)(event.target.value as InterfaceLanguage)}>
      <option value="en">English</option><option value="ur" lang="ur">اردو</option>
    </select>
  </label>)}</>;
}
