import { useId, useRef, useState, type RefObject } from "react";
import { captionAt } from "./media";
import { ConceptArt } from "../../../../app/src/ConceptArt";
import { FairScene } from "../../../../app/src/FairScene";
import { focusLessonArea } from "../../../../app/src/lesson-focus";
import recording from "../../lesson02_00_what_is_data/walkthrough-en.wav";
import offsets from "../../lesson02_00_what_is_data/walkthrough-timing.json";
import beats from "../../lesson02_00_what_is_data/walkthrough.json";

export function DataWalkthrough({
  lang,
  audio,
  activity,
}: {
  lang: "en" | "ur";
  audio: RefObject<HTMLAudioElement | null>;
  activity: RefObject<HTMLHeadingElement | null>;
}) {
  const t = (en: string, ur: string) => lang === "ur" ? ur : en;
  const headingId = useId();
  const pendingSeek = useRef<number | null>(null);
  const [beat, setBeat] = useState(0);
  const [playhead, setPlayhead] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [error, setError] = useState(false);

  function seek(next: number) {
    setBeat(next);
    setPlayhead(offsets[next]);
    if (!audio.current) return;
    if (audio.current.readyState) audio.current.currentTime = offsets[next];
    else pendingSeek.current = offsets[next];
  }

  return (
    <section className="course-player data-walkthrough" aria-labelledby={headingId}>
      <header className="data-walkthrough-heading">
        <h2 id={headingId}>{t("Watch the school-fair example", "اسکول کے میلے کی مثال دیکھیں")}</h2>
        <button type="button" onClick={() => {
          audio.current?.pause();
          focusLessonArea(activity.current);
        }}>{t("Try the activity", "سرگرمی آزمائیں")}</button>
      </header>
      <div className="course-stage data-walkthrough-stage">
        {beat === 0 ? <FairScene phase={0} /> : <ConceptArt kind={beat === 1 ? "data" : "evaluate"} />}
        <p>{beats[beat].title[lang]}</p>
      </div>
      <p className="course-caption data-walkthrough-caption">{captionAt(beats[beat].text[lang], Math.max(0, playhead - offsets[beat]) * 1000, Math.max(.1, (offsets[beat + 1] ?? audioDuration) - offsets[beat]) * 1000)}</p>
      <div className="course-controls data-walkthrough-controls">
        <audio
          ref={audio}
          src={recording}
          preload="metadata"
          controls
          aria-label={t("English narration and timeline", "انگریزی بیان اور ٹائم لائن")}
          onError={() => setError(true)}
          onLoadedMetadata={(event) => {
            setAudioDuration(event.currentTarget.duration);
            if (pendingSeek.current !== null) {
              event.currentTarget.currentTime = pendingSeek.current;
              pendingSeek.current = null;
            }
          }}
          onTimeUpdate={(event) => {
            const time = event.currentTarget.currentTime;
            setPlayhead(time);
            setBeat(offsets.reduce((current, start, index) => time >= start ? index : current, 0));
          }}
        />
        <div className="data-walkthrough-steps" role="group" aria-label={t("Scenes", "مناظر")}>
          {beats.map(({ title }, index) => (
            <button type="button" key={title.en} aria-current={index === beat ? "step" : undefined} onClick={() => seek(index)}>
              {title[lang]}
            </button>
          ))}
        </div>
      </div>
      {lang === "ur" && <p>{t("English voice with Urdu captions", "انگریزی آواز کے ساتھ اردو کیپشن")}</p>}
      {error && <p role="status">{t("Audio is unavailable. You can still read the transcript.", "آواز دستیاب نہیں۔ آپ بیان پڑھ سکتے ہیں۔")}</p>}
      <details className="course-transcript">
        <summary>{t("Read the transcript", "مکمل بیان پڑھیں")}</summary>
        <ol>{beats.map(({ title, text }) => <li key={title.en}><strong>{title[lang]}</strong> {text[lang]}</li>)}</ol>
      </details>
    </section>
  );
}
