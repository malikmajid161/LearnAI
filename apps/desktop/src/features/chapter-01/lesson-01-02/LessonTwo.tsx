import { HeaderAccount } from "../../access/HeaderAccount";
// Lesson two implementation. Owner: Majid.
import { consumeLessonTwoAutoplay } from "../../../navigation";
import { useInterfaceLanguage } from "../../../InterfaceLanguage";
import urduSections from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/learning.urdu.json";
import { WhatIf } from "./visual-learning/WhatIf";
import { useEffect, useRef, useState } from "react";
import { BrandLogo } from "../../../BrandLogo";
import sections from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/learning.json";
import script from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/voice/en-segments.json";
import manifest from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/voice/manifest.json";
import { TrafficVisual } from "./visual-learning/TrafficVisual";
import { LessonQuiz } from "./quiz/LessonQuiz";
import "./lesson.css";
const urls = import.meta.glob(
  "../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/audio/en/*.wav",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const clips = script.map((line) => ({
  ...line,
  duration:
    manifest.clips.find((clip) => clip.id === line.id)?.duration_ms ?? 4000,
  url: Object.entries(urls).find(([path]) =>
    path.endsWith(`/${line.id}.wav`),
  )?.[1],
}));
const offsets = clips.map((_, i) =>
  clips.slice(0, i).reduce((total, clip) => total + clip.duration, 0),
);
const total = clips.reduce((sum, clip) => sum + clip.duration, 0);
const clock = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

/** Lesson Two at this module boundary. */
export function LessonTwo() {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const u = (english: string, urdu: string) => (ur ? urdu : english);
  const displaySections = ur ? urduSections : sections;
  const [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(false),
    [speed, setSpeed] = useState(1),
    [muted, setMuted] = useState(false),
    [elapsed, setElapsed] = useState(0),
    [quiz, setQuiz] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    if (consumeLessonTwoAutoplay()) setPlaying(true);
  }, []);
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("learnai:assessment-status", { detail: quiz }),
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("learnai:assessment-status", { detail: false }),
      );
    };
  }, [quiz]);
  const audio = useRef<HTMLAudioElement>(null);
  const clip = clips[index],
    section = displaySections[clip.scene - 1];
  const finished = index === clips.length - 1 && elapsed >= clip.duration - 150;
  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    player.playbackRate = speed;
    player.muted = muted;
    if (playing)
      void player.play().catch(() => {
        setPlaying(false);
        setError(
          "Audio could not start. Press Play to try again, or read the transcript.",
        );
      });
    else player.pause();
  }, [index, playing, speed, muted, quiz]);
  useEffect(() => {
    const stop = () => setPlaying(false);
    window.addEventListener("hashchange", stop);
    return () => window.removeEventListener("hashchange", stop);
  }, []);
  useEffect(() => {
    if (!playing || quiz) return;
    let frame = 0;
    const update = () => {
      if (audio.current) setElapsed(audio.current.currentTime * 1000);
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [playing, quiz, index]);
  const select = (next: number) => {
    setIndex(Math.max(0, Math.min(clips.length - 1, next)));
    setElapsed(0);
    setError("");
    if (audio.current) audio.current.currentTime = 0;
  };
  const end = () => {
    if (index < clips.length - 1) select(index + 1);
    else {
      setPlaying(false);
      setElapsed(clip.duration);
    }
  };
  const seek = (value: number) => {
    const next = Math.max(
      0,
      offsets.reduce((found, offset, i) => (offset <= value ? i : found), 0),
    );
    select(next);
    const time = (value - offsets[next]) / 1000;
    if (audio.current && next === index) audio.current.currentTime = time;
    else pendingSeek.current = time;
  };
  const pendingSeek = useRef(0);
  if (quiz)
    return (
      <main className="l12">
        <button onClick={() => setQuiz(false)}>← Back to lesson</button>
        <LessonQuiz onBack={() => setQuiz(false)} />
      </main>
    );
  return (
    <div className="l12">
      <header className="l12-header">
        <a href="#/home" aria-label="LearnAI home">
          <BrandLogo />
        </a>
        <nav>
          <a href="#/chapter/1">{u("Chapter 1", "باب ۱")}</a>
          <span>{u("Lesson 1.2", "سبق ۱.۲")}</span>
        </nav>
        <HeaderAccount />
      </header>
      <main>
        <div className="l12-heading">
          <div>
            <p className="l12-kicker">
              {u("Understand the method", "طریقہ سمجھیں")}
            </p>
            <h1>
              AI <span>vs</span> Ordinary Software
            </h1>
            <p>
              Follow the instructions. Inspect the examples. Understand what
              makes the decision.
            </p>
          </div>
          <span className="l12-duration">
            {Math.ceil(total / 60000)} min · English narration
          </span>
        </div>
        <div className="lesson-bridge">
          <strong>{u("From Lesson 1.1", "سبق ۱.۱ سے آگے")}</strong>
          <p>
            You saw how examples help Robo recognise an object. Now inspect how
            software decisions come from written instructions or learned
            patterns.
          </p>
        </div>
        <div className="l12-layout">
          <aside aria-label="Lesson sections">
            <h2>{u("In this lesson", "اس سبق میں")}</h2>
            {displaySections.map((s, i) => (
              <button
                key={s.title}
                aria-current={clip.scene === i + 1 ? "step" : undefined}
                onClick={() =>
                  select(clips.findIndex((c) => c.scene === i + 1))
                }
              >
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </button>
            ))}
          </aside>
          <section className="l12-player" aria-label="Narrated learning">
            <div
              key={clip.scene}
              className={`l12-stage scene-${clip.scene} ${playing ? "is-playing" : "is-paused"}`}
            >
              <div className="l12-scene-heading">
                <span>
                  Section {clip.scene} / {sections.length}
                </span>
                <h2>{section.headline}</h2>
              </div>
              <TrafficVisual
                section={clip.scene}
                seconds={
                  (offsets[index] -
                    offsets[clips.findIndex((c) => c.scene === clip.scene)] +
                    elapsed) /
                  1000
                }
              />
              <p className="l12-takeaway">{section.explanation}</p>
            </div>
            <div className="l12-caption" aria-live="off">
              <span>{u("Teacher", "استاد")}</span>
              <p>{clip.text}</p>
            </div>
            <div className="l12-controls">
              <label className="l12-timeline">
                Lesson timeline
                <input
                  aria-label="Seek lesson"
                  type="range"
                  min="0"
                  max={total - 1}
                  value={Math.min(total - 1, offsets[index] + elapsed)}
                  onChange={(e) => seek(Number(e.target.value))}
                />
                <span>
                  {clock(offsets[index] + elapsed)} / {clock(total)}
                </span>
              </label>
              <div className="l12-buttons">
                <button
                  onClick={() => select(index - 1)}
                  disabled={index === 0}
                >
                  ← Previous line
                </button>
                <button
                  className="l12-primary"
                  onClick={() => {
                    if (finished) select(0);
                    setPlaying(!playing);
                  }}
                >
                  {playing
                    ? u("Pause", "روکیں")
                    : finished
                      ? u("Replay lesson", "سبق دوبارہ چلائیں")
                      : u("Play", "چلائیں")}
                </button>
                <button
                  onClick={() => select(index + 1)}
                  disabled={index === clips.length - 1}
                >
                  Next line →
                </button>
                <label>
                  Speed{" "}
                  <select
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                  >
                    {[0.75, 1, 1.25, 1.5].map((n) => (
                      <option key={n} value={n}>
                        {n}×
                      </option>
                    ))}
                  </select>
                </label>
                <button aria-pressed={muted} onClick={() => setMuted(!muted)}>
                  {muted
                    ? u("Sound off", "آواز بند")
                    : u("Sound on", "آواز آن")}
                </button>
              </div>
              {error && <p role="alert">{error}</p>}
            </div>
            <audio
              ref={audio}
              src={clip.url}
              preload="auto"
              onTimeUpdate={(e) =>
                setElapsed(e.currentTarget.currentTime * 1000)
              }
              onEnded={end}
              onLoadedMetadata={(e) => {
                if (pendingSeek.current) {
                  e.currentTarget.currentTime = pendingSeek.current;
                  pendingSeek.current = 0;
                }
              }}
              onError={() => {
                setPlaying(false);
                setError(
                  "This audio clip is unavailable. Read the transcript or move to the next line.",
                );
              }}
            />
          </section>
        </div>
        <WhatIf onExplore={() => setPlaying(false)} />
        <section className="l12-activity-slot" aria-label="Lesson 1.2 activity">
          <div>
            <p className="l12-kicker">
              {u("Independent activity", "انفرادی سرگرمی")}
            </p>
            <h2>{u("Apply what you learned", "جو سیکھا ہے اسے آزمائیں")}</h2>
            <p>The separate Lesson 1.2 activity is in preparation.</p>
          </div>
          <button disabled aria-label="Lesson 1.2 activity in preparation">
            Activity · In preparation
          </button>
        </section>
        <section className="l12-next">
          <div>
            <p className="l12-kicker">
              {u("Make the distinction", "فرق سمجھیں")}
            </p>
            <h2>
              {u(
                "Can you explain how it decides?",
                "کیا آپ فیصلہ کرنے کا طریقہ سمجھا سکتے ہیں؟",
              )}
            </h2>
            <p>
              Check your understanding through visual traffic situations,
              pipeline ordering and software classification.
            </p>
          </div>
          <button
            className="l12-primary"
            onClick={() => {
              setPlaying(false);
              setQuiz(true);
              window.scrollTo({ top: 0 });
            }}
          >
            Open lesson quiz →
          </button>
        </section>
        <details className="l12-transcript">
          <summary>
            {u("Read the complete lesson transcript", "مکمل بیان پڑھیں")}
          </summary>
          {displaySections.map((s, i) => (
            <section key={s.title}>
              <h3>
                {i + 1}. {s.title}
              </h3>
              {clips
                .filter((c) => c.scene === i + 1)
                .map((c) => (
                  <p key={c.id}>
                    <button
                      onClick={() => select(clips.indexOf(c))}
                      aria-label={`Go to narration ${c.id}`}
                    >
                      {clock(offsets[clips.indexOf(c)])}
                    </button>{" "}
                    {c.text}
                  </p>
                ))}
            </section>
          ))}
        </details>
      </main>
    </div>
  );
}
