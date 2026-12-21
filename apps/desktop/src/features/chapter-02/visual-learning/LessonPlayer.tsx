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
import { focusLessonArea } from "../../../lesson-focus";
import { elevenLabsNarration } from "../../../elevenlabs-narration";
import manifest from "../../../../../../content/chapters/ch02_data_the_fuel_of_ai/voice-manifest.json";
const audioFiles = import.meta.glob(
  "../../../../../../content/chapters/ch02_data_the_fuel_of_ai/lesson*/audio/en/*.wav",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const time = (n: number) =>
  `${Math.floor(n / 60000)}:${String(Math.floor(n / 1000) % 60).padStart(2, "0")}`;
/** Keep playback, captions and exploration on the selected lesson's audio clock. */
export function LessonPlayer({
  lesson,
  lang,
  autoPlay = false,
}: {
  lesson: Lesson;
  lang: Language;
  autoPlay?: boolean;
}) {
  const [media, setMedia] = useState(readMediaPreferences);
  const [checkAnswer, setCheckAnswer] = useState<number | null>(null),
    [checkShown, setCheckShown] = useState(false),
    [waiting, setWaiting] = useState(false);
  const [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(autoPlay),
    [elapsed, setElapsed] = useState(0),
    [speed, setSpeed] = useState(1),
    [muted, setMuted] = useState(false),
    [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const audio = useRef<HTMLAudioElement>(null),
    finished = useRef(false),
    playerHeading = useRef<HTMLHeadingElement>(null),
    checkpointHeading = useRef<HTMLHeadingElement>(null),
    experimentHeading = useRef<HTMLHeadingElement>(null);
  const section = lesson.sections[index];
  const urduAvailable = lesson.sections.every((_, i) =>
    elevenLabsNarration(`${lesson.id}.${i + 1}`, "ur"),
  );
  const voice = media.voice === "ur" && urduAvailable ? "ur" : "en";
  const tracks = lesson.sections.map((_, i) =>
    elevenLabsNarration(`${lesson.id}.${i + 1}`, voice),
  );
  const durations = lesson.sections.map(
    (s, i) =>
      tracks[i]?.duration ??
      (manifest as Record<string, number>)[`${lesson.id}.${i + 1}`] ??
      Math.max(8000, s.text.en.split(/\s+/).length * 410),
  );
  const total = durations.reduce((a, b) => a + b, 0),
    before = durations.slice(0, index).reduce((a, b) => a + b, 0),
    duration = durations[index];
  const url =
    tracks[index]?.url ??
    Object.entries(audioFiles).find(([p]) =>
      p.endsWith(`/${lesson.id}.${index + 1}.wav`),
    )?.[1];
  /** Reset transient checks when navigating; seeking does not mark completion. */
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
  /** Record a completed section only after its required understanding check. */
  function completeSection() {
    finished.current = true;
    markSection(lesson.id, index);
    if (index < lesson.sections.length - 1) {
      select(index + 1);
      return true;
    }
    setWaiting(false);
    setPlaying(false);
    setElapsed(duration);
    return false;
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
    completeSection();
  }
  useEffect(() => {
    if (waiting) focusLessonArea(checkpointHeading.current);
  }, [waiting]);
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
  /** Convert the lesson timeline to a section and its local audio offset. */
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
        <section className="c2-card c2-player course-player">
          <header>
            <span className="eyebrow">{lesson.scenario[lang]}</span>
            <h2 ref={playerHeading} tabIndex={-1}>
              {section.title[lang]}
            </h2>
            <span dir="ltr">
              {index + 1} / {lesson.sections.length}
            </span>
            <button
              className="primary c2-header-play"
              onClick={() => setPlaying(!playing)}
              disabled={waiting}
            >
              {playing ? ui("pause", lang) : ui("playExplanation", lang)}
            </button>
          </header>
          <div className={`c2-scene course-stage c2-view-${section.view}`}>
            <div className="c2-flow-strip" aria-hidden="true">
              <span>{ui("evidence", lang)}</span>
              <i
                style={{ transform: `translateX(${(elapsed / 150) % 100}px)` }}
              >
                →
              </i>
              <span>{ui("measure", lang)}</span>
              <i>→</i>
              <span>{ui("inspect", lang)}</span>
            </div>
            <Scene
              lesson={number}
              view={section.view}
              lang={lang}
              clock={elapsed}
              duration={duration}
            />
          </div>
          <div className="c2-player-controls course-controls">
            <details className="c2-media-preferences">
              <summary>
                {ui("captions", lang)} � {ui("voice", lang)}
              </summary>
              <div className="c2-media-settings">
                <label>
                  {ui("captions", lang)}
                  <select
                    data-media-control="captions"
                    value={media.captions}
                    onChange={(e) =>
                      changeCaptions(e.target.value as CaptionLanguage)
                    }
                  >
                    <option value="en">{ui("englishLanguage", lang)}</option>
                    <option value="roman">{ui("romanLanguage", lang)}</option>
                    <option value="ur">{ui("urduLanguage", lang)}</option>
                  </select>
                </label>
                <label>
                  {ui("voice", lang)}
                  <select
                    data-media-control="voice"
                    value={voice}
                    aria-describedby="c2-voice-note"
                    onChange={(event) => {
                      const next = {
                        ...media,
                        voice:
                          event.target.value === "ur"
                            ? ("ur" as const)
                            : ("en" as const),
                      };
                      setMedia(next);
                      saveMediaPreferences(next);
                      select(index);
                    }}
                  >
                    <option value="en">{ui("englishLanguage", lang)}</option>
                    <option value="ur" disabled={!urduAvailable}>
                      {ui(
                        urduAvailable
                          ? "urduLanguage"
                          : "urduRecordingUnavailable",
                        lang,
                      )}
                    </option>
                  </select>
                </label>
                <small id="c2-voice-note">
                  {ui("independentMediaLanguage", lang)}
                </small>
              </div>
            </details>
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
                disabled={waiting}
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
              <label className="course-speed">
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
          <div className="c2-caption course-caption">
            <span className="eyebrow">{ui("teacher", lang)}</span>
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
              <summary>{ui("fullExplanation", lang)}</summary>
              <p>{section.detail[lang]}</p>
            </details>
          </div>
          {section.checkpoint && (
            <section
              className="c2-checkpoint"
              aria-label={ui("understandingCheck", lang)}
            >
              <span className="eyebrow">{ui("pauseAndThink", lang)}</span>
              <h3 ref={checkpointHeading} tabIndex={-1}>
                {section.checkpoint.question[lang]}
              </h3>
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
                    const shouldPlay =
                      waiting || elapsed >= duration - 60
                        ? completeSection()
                        : true;
                    setPlaying(shouldPlay);
                    focusLessonArea(playerHeading.current);
                  }
                }}
              >
                {ui("check", lang)}
              </button>
              {checkShown && (
                <p className="c2-insight" role="status">
                  {checkAnswer === section.checkpoint.correct
                    ? ui("correct", lang)
                    : ui("thinkAgain", lang)}
                  . {section.checkpoint.explanation[lang]}
                </p>
              )}
              {waiting && <p>{ui("checkpointWait", lang)}</p>}
            </section>
          )}
          {error && <p role="alert">{error}</p>}

          {finished.current &&
            elapsed >= duration &&
            index === lesson.sections.length - 1 && (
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
        <span className="eyebrow">{ui("causeAndEffect", lang)}</span>
        <h2 ref={experimentHeading} tabIndex={-1}>
          {ui("whatif", lang)}
        </h2>
        <p>{ui("experimentInstructions", lang)}</p>
        <button
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
            if (open) {
              focusLessonArea(
                waiting ? checkpointHeading.current : playerHeading.current,
              );
              if (!waiting && !finished.current) setPlaying(true);
            } else {
              setPlaying(false);
              focusLessonArea(experimentHeading.current);
            }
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
