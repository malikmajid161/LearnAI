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
export function LessonPlayer({
  lesson,
  lang,
}: {
  lesson: Lesson;
  lang: Language;
}) {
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
  const durations = lesson.sections.map((s, i) =>
    lang === "en"
      ? ((manifest as Record<string, number>)[`${lesson.id}.${i + 1}`] ??
        Math.max(8000, s.text.en.split(/\s+/).length * 410))
      : Math.max(12000, s.text.ur.split(/\s+/).length * 600),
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
    finished.current = false;
    if (audio.current) audio.current.currentTime = offset / 1000;
  }
  function end() {
    if (finished.current) return;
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
    if (playing && lang === "en" && url)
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
          lang === "en" && url && audio.current
            ? audio.current.currentTime * 1000
            : old + dt,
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
            <EvidenceLab
              key={`${lesson.id}:${index}`}
              lesson={number}
              lang={lang}
              clock={elapsed}
              editable={false}
              view={section.view}
            />
          </div>
          <div className="c2-caption">
            <span className="eyebrow">
              {lang === "ur" ? "استاد" : "TEACHER"}
            </span>
            <p>{section.text[lang]}</p>
          </div>
          {error && <p role="alert">{error}</p>}
          {lang === "ur" && <p>{ui("voiceUnavailable", lang)}</p>}
          <div className="c2-player-controls">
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
            key={url}
            ref={audio}
            src={lang === "en" ? url : undefined}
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
            <EvidenceLab lesson={number} lang={lang} />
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
