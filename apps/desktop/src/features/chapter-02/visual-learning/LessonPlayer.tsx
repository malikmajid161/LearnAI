// Coordinates Chapter 2 narration, captions, seeking and understanding checks. Owner: Majid.
import { Scene } from "./Scene";
import romanCaptions from "../../../../../../content/chapters/ch02_data_the_fuel_of_ai/captions.roman.json";
import {
  readMediaPreferences,
  saveMediaPreferences,
  captionAt,
  type CaptionLanguage,
} from "./media";
import { useEffect, useRef, useState } from "react";
import { type Lesson, type Language, ui } from "../content";
import { EvidenceLab } from "./DataVisual";
import { markSection } from "../progress/store";
import manifest from "../../../../../../content/chapters/ch02_data_the_fuel_of_ai/voice-manifest.json";
const audioFiles = import.meta.glob(
  "../../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson*/audio/en/*.wav",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const time = (n: number) =>
  `${Math.floor(n / 60000)}:${String(Math.floor(n / 1000) % 60).padStart(2, "0")}`;
/** Lesson Player at this module boundary. */
export function LessonPlayer({
  lesson,
  lang,
}: {
  lesson: Lesson;
  lang: Language;
}) {
  const [media, setMedia] = useState(readMediaPreferences);
  const [checkAnswer, setCheckAnswer] = useState<number | null>(null),
    [checkShown, setCheckShown] = useState(false),
    [waiting, setWaiting] = useState(false);
  const [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(false),
    [elapsed, setElapsed] = useState(0),
    [speed, setSpeed] = useState(1),
    [muted, setMuted] = useState(false),
    [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null),
    finished = useRef(false);
  const section = lesson.sections[index];
  const durations = lesson.sections.map(
    (s, i) =>
      (manifest as Record<string, number>)[`${lesson.id}.${i + 1}`] ??
      Math.max(8000, s.text.en.split(/\s+/).length * 410),
  );
  const total = durations.reduce((a, b) => a + b, 0),
    before = durations.slice(0, index).reduce((a, b) => a + b, 0),
    duration = durations[index];
  const url = Object.entries(audioFiles).find(([p]) =>
    p.endsWith(`/${lesson.id}.${index + 1}.wav`),
  )?.[1];
  function select(i: number, offset = 0) {
    setIndex(Math.max(0, Math.min(lesson.sections.length - 1, i)));
    setElapsed(offset);
    setError("");
    setCheckAnswer(null);
    setCheckShown(false);
    setWaiting(false);
    finished.current = false;
    if (audio.current) {
      audio.current.pause();
      audio.current.currentTime = offset / 1000;
    }
  }
  function end() {
    if (finished.current) return;
    if (
      section.checkpoint &&
      (!checkShown || checkAnswer !== section.checkpoint.correct)
    ) {
      setPlaying(false);
      setElapsed(duration);
      setWaiting(true);
      return;
    }
    finished.current = true;
    markSection(lesson.id, index);
    if (index < lesson.sections.length - 1) select(index + 1);
    else {
      setPlaying(false);
      setElapsed(duration);
    }
  }
  const endRef = useRef(end);
  useEffect(() => {
    endRef.current = end;
  });
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    a.playbackRate = speed;
    a.muted = muted;
    if (playing && url)
      void a.play().catch(() => {
        setError(ui("audioError", lang));
        setPlaying(false);
      });
    else a.pause();
  }, [playing, index, speed, muted, lang, url]);
  useEffect(() => {
    if (!playing) return;
    let frame = 0,
      last = performance.now();
    const tick = (now: number) => {
      const dt = (now - last) * speed;
      last = now;
      setElapsed((old) =>
        Math.min(
          duration,
          url && audio.current ? audio.current.currentTime * 1000 : old + dt,
        ),
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, duration, url, lang]);
  useEffect(() => {
    if (playing && elapsed >= duration - 60) endRef.current();
  }, [playing, elapsed, duration]);
  useEffect(
    () => () => {
      audio.current?.pause();
    },
    [],
  );
  function seek(value: number) {
    let remain = value,
      i = 0;
    while (i < durations.length - 1 && remain >= durations[i])
      remain -= durations[i++];
    select(i, remain);
  }
  const number = Number(lesson.id.split(".")[1]);
  const captionText =
    media.captions === "roman"
      ? ((romanCaptions as Record<string, string[]>)[lesson.id]?.[index] ??
        section.text.en)
      : section.text[media.captions];
  function changeCaptions(value: CaptionLanguage) {
    const next = { ...media, captions: value };
    setMedia(next);
    saveMediaPreferences(next);
  }

  return (
    <>
      <div className="c2-learning-layout">
        <aside className="c2-section-nav" aria-label={ui("sections", lang)}>
          <h2>{ui("sections", lang)}</h2>
          {lesson.sections.map((s, i) => (
            <button
              key={i}
              aria-current={i === index ? "step" : undefined}
              onClick={() => {
                setPlaying(false);
                select(i);
              }}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {s.title[lang]}
            </button>
          ))}
        </aside>
        <section className="c2-card c2-player">
          <header>
            <span className="eyebrow">{lesson.scenario[lang]}</span>
            <h2>{section.title[lang]}</h2>
            <span>
              {index + 1} / {lesson.sections.length}
            </span>
            <button
              className="primary c2-header-play"
              onClick={() => setPlaying(!playing)}
            >
              {playing
                ? ui("pause", lang)
                : lang === "ur"
                  ? "وضاحت سنیں"
                  : "Play explanation"}
            </button>
          </header>
          <div className={`c2-scene c2-view-${section.view}`}>
            <div className="c2-flow-strip" aria-hidden="true">
              <span>{lang === "ur" ? "معلومات" : "Evidence"}</span>
              <i
                style={{ transform: `translateX(${(elapsed / 150) % 100}px)` }}
              >
                →
              </i>
              <span>{lang === "ur" ? "پیمائش" : "Measure"}</span>
              <i>→</i>
              <span>{lang === "ur" ? "جانچ" : "Inspect"}</span>
            </div>
            <Scene
              lesson={number}
              view={section.view}
              lang={lang}
              clock={elapsed}
            />
          </div>
          <div className="c2-caption">
            <span className="eyebrow">
              {lang === "ur" ? "استاد" : "TEACHER"}
            </span>
            <p
              className="c2-spoken-caption"
              dir={media.captions === "ur" ? "rtl" : "ltr"}
              lang={
                media.captions === "ur"
                  ? "ur"
                  : media.captions === "roman"
                    ? "ur-Latn"
                    : "en"
              }
            >
              {captionAt(captionText, elapsed, duration)}
            </p>
            <details>
              <summary>
                {lang === "ur"
                  ? "اس حصے کی مکمل وضاحت"
                  : "Full explanation for this part"}
              </summary>
              <p>{section.detail[lang]}</p>
            </details>
          </div>
          {section.checkpoint && (
            <section
              className="c2-checkpoint"
              aria-label={
                lang === "ur" ? "سمجھ کی جانچ" : "Check your understanding"
              }
            >
              <span className="eyebrow">
                {lang === "ur" ? "رکیں اور سوچیں" : "PAUSE AND THINK"}
              </span>
              <h3>{section.checkpoint.question[lang]}</h3>
              <div className="c2-check-options">
                {section.checkpoint.options.map((option, i) => (
                  <button
                    key={i}
                    aria-pressed={checkAnswer === i}
                    onClick={() => {
                      setCheckAnswer(i);
                      setCheckShown(false);
                      setPlaying(false);
                    }}
                  >
                    {option[lang]}
                  </button>
                ))}
              </div>
              <button
                disabled={checkAnswer === null}
                onClick={() => {
                  setCheckShown(true);
                  if (checkAnswer === section.checkpoint!.correct) {
                    markSection(lesson.id, index);
                    setWaiting(false);
                  }
                }}
              >
                {ui("check", lang)}
              </button>
              {checkShown && (
                <p className="c2-insight" role="status">
                  {checkAnswer === section.checkpoint.correct
                    ? ui("correct", lang)
                    : lang === "ur"
                      ? "دوبارہ سوچیں"
                      : "Think again"}
                  . {section.checkpoint.explanation[lang]}
                </p>
              )}
              {waiting && (
                <p>
                  {lang === "ur"
                    ? "آگے بڑھنے سے پہلے اس سوال پر سوچیں۔"
                    : "Playback paused here. Think about this question before continuing."}
                </p>
              )}
            </section>
          )}
          {error && <p role="alert">{error}</p>}

          <div className="c2-player-controls">
            <div className="c2-media-settings">
              <label>
                {lang === "ur" ? "کیپشن" : "Captions"}
                <select
                  data-media-control="captions"
                  value={media.captions}
                  onChange={(e) =>
                    changeCaptions(e.target.value as CaptionLanguage)
                  }
                >
                  <option value="en">English</option>
                  <option value="roman">Roman Urdu</option>
                  <option value="ur">اردو</option>
                </select>
              </label>
              <label>
                {lang === "ur" ? "آواز" : "Voice"}
                <select
                  data-media-control="voice"
                  value="en"
                  aria-describedby="c2-voice-note"
                  onChange={() => {}}
                >
                  <option value="en">English</option>
                  <option value="ur" disabled>
                    {lang === "ur"
                      ? "اردو — اس باب کی ریکارڈنگ دستیاب نہیں"
                      : "Urdu — recording not available for this chapter"}
                  </option>
                </select>
              </label>
              <small id="c2-voice-note">
                {lang === "ur"
                  ? "انٹرفیس بدلنے سے آواز یا کیپشن کی زبان نہیں بدلے گی۔"
                  : "Interface language does not change your voice or captions."}
              </small>
            </div>
            <label>
              {ui("timeline", lang)} · {time(before + elapsed)} / {time(total)}
              <input
                type="range"
                min="0"
                max={total}
                step="100"
                value={before + elapsed}
                onChange={(e) => seek(+e.target.value)}
              />
            </label>
            <div className="c2-toolbar">
              <button disabled={index === 0} onClick={() => select(index - 1)}>
                {ui("previous", lang)}
              </button>
              <button
                className="primary"
                aria-pressed={playing}
                onClick={() => {
                  if (
                    index === lesson.sections.length - 1 &&
                    elapsed >= duration
                  )
                    select(0);
                  setPlaying(!playing);
                }}
              >
                {ui(playing ? "pause" : "play", lang)}
              </button>
              <button
                disabled={index === lesson.sections.length - 1}
                onClick={() => select(index + 1)}
              >
                {ui("next", lang)}
              </button>
              <label>
                {ui("speed", lang)}
                <select
                  value={speed}
                  onChange={(e) => setSpeed(+e.target.value)}
                >
                  {[0.5, 1, 1.5, 2].map((n) => (
                    <option key={n} value={n}>
                      {n}×
                    </option>
                  ))}
                </select>
              </label>
              <button aria-pressed={muted} onClick={() => setMuted(!muted)}>
                {ui(muted ? "mute" : "sound", lang)}
              </button>
            </div>
          </div>
          {elapsed >= duration && index === lesson.sections.length - 1 && (
            <p role="status">{ui("finished", lang)}</p>
          )}
          <audio
            ref={audio}
            src={url}
            onLoadedMetadata={() => {
              if (audio.current)
                audio.current.currentTime = Math.min(
                  elapsed / 1000,
                  audio.current.duration || 0,
                );
            }}
            onEnded={end}
            onError={() => {
              setError(ui("audioError", lang));
              setPlaying(false);
            }}
            preload="metadata"
          />
        </section>
      </div>
      <section className="c2-card">
        <span className="eyebrow">
          {lang === "ur" ? "سبب اور اثر" : "CAUSE AND EFFECT"}
        </span>
        <h2>{ui("whatif", lang)}</h2>
        <p>
          {lang === "ur"
            ? "ایک وقت میں ایک معلومات بدلیں۔ پہلے اندازہ کریں، پھر حساب دیکھیں۔"
            : "Change one input at a time. Predict first, then compare the computed result."}
        </p>
        <button
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            setPlaying(false);
          }}
        >
          {ui(open ? "close" : "try", lang)} →
        </button>
        {open && (
          <div className="c2-experiment">
            <EvidenceLab
              key={`${lesson.id}:${index}`}
              lesson={number}
              lang={lang}
              view={section.view}
            />
          </div>
        )}
      </section>
      <details className="c2-card">
        <summary>{ui("transcript", lang)}</summary>
        {lesson.sections.map((s, i) => (
          <article key={i}>
            <h3>{s.title[lang]}</h3>
            <p>{s.text[lang]}</p>
          </article>
        ))}
      </details>
    </>
  );
}
