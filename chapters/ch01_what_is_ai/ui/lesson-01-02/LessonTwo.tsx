import { CourseHeader } from "../../../../app/src/CourseInterface";
import { CourseBack } from "../../../../app/src/CourseBack";
import { lessonTwoPracticeHash, pageHash } from "../../../../app/src/navigation";
// Lesson two implementation. Owner: Majid.
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import { WhatIf } from "./visual-learning/WhatIf";
import { DifferenceSimulation } from "./DifferenceSimulation";
import { SimpleTrafficSimulation } from "./SimpleTrafficSimulation";
import { useEffect, useRef, useState } from "react";
import { ChapterNavigation } from "../ChapterNavigation";
import {
  markChapterOneLessonComplete,
  pendingChapterOneLessons,
} from "../learning-progress";
import { captionAt } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/visual-learning/media";
import { TrafficVisual } from "./visual-learning/TrafficVisual";
import { LessonQuiz } from "./quiz/LessonQuiz";
import "./lesson.css";
import narration from "../../lesson01_02_ai_versus_ordinary_software/voice/learning-bilingual.json";

const urls = import.meta.glob<string>(
  "../../lesson01_02_ai_versus_ordinary_software/audio/elevenlabs/*/*.wav",
  { eager: true, query: "?url", import: "default" },
);

const playback = Object.fromEntries(
  (["en", "ur"] as const).map((language) => {
    const lines = narration.clips.filter((line) => line.language === language);
    const practiceTime = 10_000;
    let total = 0;
    const clips = lines.map((line) => {
      const start = total;
      const end = line.duration_ms + practiceTime;
      total += end;
      return {
        ...line,
        start,
        end,
        url: Object.entries(urls).find(([path]) =>
          path.endsWith(`/${line.path}`),
        )?.[1],
      };
    });
    return [language, { clips, total }];
  }),
);

const clock = (ms: number) =>
  `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, "0")}`;

/** Lesson Two at this module boundary. */
export function LessonTwo() {
  const { language } = useInterfaceLanguage();
  const ur = language === "ur";
  const u = (english: string, urdu: string) => (ur ? urdu : english);
  const { clips, total } = playback[language];
  const [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(false),
    [showDifference, setShowDifference] = useState(true),
    [showTrafficIntro, setShowTrafficIntro] = useState(false),
    [speed, setSpeed] = useState(1),
    [muted, setMuted] = useState(false),
    [elapsed, setElapsed] = useState(0),
    [classTime, setClassTime] = useState(false),
    [traffic, setTraffic] = useState<"lesson" | "quiet" | "rush">("lesson"),
    [quiz, setQuiz] = useState(
      () => window.location.hash === lessonTwoPracticeHash,
    ),
    [error, setError] = useState("");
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
  useEffect(() => {
    const player = audio.current;
    return () => player?.pause();
  }, [showDifference, quiz]);
  const clip = clips[index];
  const finished = index === clips.length - 1 && elapsed >= clip.end;
  const pendingSeek = useRef(0);
  const completedSections = useRef(new Set<number>());
  useEffect(() => {
    setElapsed(0);
    setClassTime(false);
    pendingSeek.current = 0;
  }, [language]);
  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    player.playbackRate = speed;
    player.muted = muted;
    if (playing && !classTime && clip.url) {
      void player.play().catch((failure: unknown) => {
        if (failure instanceof DOMException && failure.name === "AbortError")
          return;
        setPlaying(false);
        setError(
          "Audio could not start. Press Play to try again, or read the transcript.",
        );
      });
    } else {
      player.pause();
    }
  }, [clip.url, playing, speed, muted, quiz, classTime, showDifference]);
  useEffect(() => {
    const stop = () => {
      setPlaying(false);
      setQuiz(window.location.hash === lessonTwoPracticeHash);
    };
    window.addEventListener("hashchange", stop);
    return () => window.removeEventListener("hashchange", stop);
  }, []);
  useEffect(() => {
    if (!playing || quiz) return;
    let frame = 0;
    let previous = 0;
    const update = (now: number) => {
      const delta = previous ? Math.min(now - previous, 100) : 0;
      previous = now;
      if (classTime) {
        setElapsed((value) => Math.min(clip.end, value + delta * speed));
      } else if (clip.url && audio.current) {
        setElapsed(audio.current.currentTime * 1000);
      } else {
        setElapsed((value) =>
          Math.min(clip.duration_ms, value + delta * speed),
        );
      }
      frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frame);
  }, [
    playing,
    quiz,
    index,
    classTime,
    clip.end,
    clip.duration_ms,
    clip.url,
    speed,
  ]);
  useEffect(() => {
    if (playing && !clip.url && elapsed >= clip.duration_ms) setClassTime(true);
  }, [playing, clip.url, clip.duration_ms, elapsed]);
  useEffect(() => {
    if (!playing || !classTime || elapsed < clip.end) return;
    completedSections.current.add(index);
    if (completedSections.current.size === clips.length) {
      markChapterOneLessonComplete("1.2");
    }
    if (index < clips.length - 1) {
      setIndex(index + 1);
      setElapsed(0);
      setClassTime(false);
    } else {
      setPlaying(false);
    }
  }, [playing, classTime, elapsed, clip.end, index, clips.length]);
  const select = (next: number) => {
    setIndex(Math.max(0, Math.min(clips.length - 1, next)));
    setElapsed(0);
    setClassTime(false);
    setError("");
    if (audio.current && next === index) audio.current.currentTime = 0;
  };
  const seek = (value: number) => {
    const next = clips.reduce(
      (found, line, i) => (value >= line.start ? i : found),
      0,
    );
    const line = clips[next];
    const position = value - line.start;
    select(next);
    setElapsed(position);
    if (position >= line.duration_ms) {
      setClassTime(true);
    } else {
      const time = position / 1000;
      if (audio.current && next === index) audio.current.currentTime = time;
      else pendingSeek.current = time;
    }
  };
  const sectionLinks = [
    { index: -1, title: u("The difference", "فرق کیا ہے؟") },
    { index: -2, title: u("Try one traffic decision", "ٹریفک کا ایک فیصلہ آزمائیں") },
    { index: 0, title: u("Two traffic lights", "دو ٹریفک لائٹیں") },
    { index: 1, title: u("A fixed timer", "مقررہ ٹائمر") },
    { index: 3, title: u("Learning from pictures", "تصویروں سے سیکھنا") },
    { index: 7, title: u("Check the result", "نتیجہ جانچیں") },
    { index: 11, title: u("Explain the difference", "فرق سمجھائیں") },
  ];
  const activeSection = showDifference
    ? 0
    : showTrafficIntro ? 1
    : sectionLinks.reduce(
        (current, link, i) => (link.index >= 0 && index >= link.index ? i : current),
        2,
      );
  function openSection(section: number) {
    const target = sectionLinks[section].index;
    setShowDifference(target === -1);
    setShowTrafficIntro(target === -2);
    setPlaying(target >= 0);
    select(Math.max(0, target));
  }
  if (quiz) {
    const back = () => {
      window.location.hash = pageHash("lesson-two");
    };
    return (
      <div
        className="app-shell lesson-shell ai-introduction l12 l12-matched"
        dir={ur ? "rtl" : "ltr"}
      >
        <CourseHeader chapter={1} lesson="1.2" />
        <ChapterNavigation
          active="quiz"
          lesson="1.2"
          lang={language}
          showCrumbs={false}
        />
        <main>
          <CourseBack href={pageHash("lesson-two")} />
          <LessonQuiz onBack={back} />
        </main>
      </div>
    );
  }
  return (
    <div
      className="app-shell lesson-shell ai-introduction l12 l12-matched"
      dir={ur ? "rtl" : "ltr"}
    >
      <CourseHeader chapter={1} lesson="1.2" />
      <ChapterNavigation
        active="lesson"
        lesson="1.2"
        lang={language}
        showCrumbs={false}
      />
      <main className="lesson-two-content">
        <CourseBack href={pageHash("chapter")} />
        <header className="ai-intro-heading">
          <p className="eyebrow">{u("Chapter 1 · 1.2", "باب ۱ · ۱.۲")}</p>
          <h1>{u("AI and ordinary software", "اے آئی اور عام سافٹ ویئر")}</h1>
          <p>
            {u(
              "First understand the difference. Try a phone example, then make one simple traffic decision before watching the moving junctions.",
              "پہلے فرق سمجھیں۔ فون کی مثال آزمائیں، پھر چلتے ہوئے چوراہے دیکھنے سے پہلے ٹریفک کا ایک سادہ فیصلہ آزمائیں۔",
            )}
          </p>
        </header>
        <div className="lesson-learning-workspace">
        <nav
          className="ai-intro-sections"
          aria-label={u("In this lesson", "اس سبق میں")}
        >
          {sectionLinks.map((link, i) => (
            <button
              key={link.index}
              type="button"
              aria-current={activeSection === i ? "step" : undefined}
              onClick={() => openSection(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {link.title}
            </button>
          ))}
        </nav>
        <div className="lesson-stage-stack">
        {showDifference ? (
          <DifferenceSimulation />
        ) : showTrafficIntro ? (
          <SimpleTrafficSimulation />
        ) : (
          <>
            <section
              className="l12-player ai-intro-player course-player"
              aria-label={u("Narrated learning", "بیان کے ساتھ سبق")}
            >
              <div
                key={clip.scene}
                className={`l12-stage course-stage scene-${clip.scene} ${playing ? "is-playing" : "is-paused"}`}
              >
                <div className="l12-scene-heading">
                  <span>
                    {u("Section", "حصہ")} {clip.scene} / {clips.length}
                  </span>
                  <h2>{clip.headline}</h2>
                </div>
                <TrafficVisual
                  section={clip.scene}
                  seconds={Math.min(42, (elapsed * 2) / 1000)}
                  traffic={traffic === "lesson" ? undefined : traffic}
                />
                <label className="course-speed traffic-live-control">
                  {u("What if traffic changes?", "اگر ٹریفک بدل جائے؟")}
                  <select
                    value={traffic}
                    onChange={(event) => {
                      const value = event.target.value;
                      setTraffic(
                        value === "quiet" || value === "rush"
                          ? value
                          : "lesson",
                      );
                    }}
                  >
                    <option value="lesson">
                      {u("As shown in the lesson", "سبق کے مطابق")}
                    </option>
                    <option value="quiet">
                      {u("Fewer cars", "کم گاڑیاں")}
                    </option>
                    <option value="rush">
                      {u("More cars", "زیادہ گاڑیاں")}
                    </option>
                  </select>
                </label>
                <p className="l12-takeaway">{clip.explanation}</p>
                <div className="l12-caption course-caption" aria-live="off">
                  <span>
                    {clip.speaker === "student"
                      ? u("Student", "طالب علم")
                      : u("Teacher", "استاد")}
                  </span>
                  <p>{captionAt(clip.prompt, Math.min(elapsed, clip.duration_ms), clip.duration_ms)}</p>
                </div>
              </div>
              {!clip.url && !classTime && (
                <p className="ai-voice-gap">
                  {u(
                    "This line uses timed captions.",
                    "یہ سطر وقت کے مطابق کیپشن کے ساتھ چلتی ہے۔",
                  )}
                </p>
              )}
              {classTime && !finished && (
                <section className="ai-class-prompt">
                  <div>
                    <strong>{u("Class activity", "جماعت کی سرگرمی")}</strong>
                    <p>{clip.classPrompt}</p>
                  </div>
                  <span className="ai-class-clock">
                    {Math.ceil((clip.end - elapsed) / 1000)}{" "}
                    {u("seconds left", "سیکنڈ باقی")}
                  </span>
                </section>
              )}
              {finished && pendingChapterOneLessons().length === 0 && (
                <div className="ai-class-prompt">
                  <strong>{u("Chapter 1 complete", "باب ۱ مکمل")}</strong>
                  <a href={pageHash("quiz")}>
                    {u("Open the chapter quiz", "باب کی جانچ کھولیں")}
                  </a>
                </div>
              )}
              <div data-role="controls">
                <label className="l12-timeline">
                  {u("Lesson timeline", "سبق کی ٹائم لائن")}
                  <input
                    aria-label={u("Seek lesson", "سبق میں آگے یا پیچھے جائیں")}
                    type="range"
                    min="0"
                    max={total - 1}
                    value={Math.min(total - 1, clip.start + elapsed)}
                    onChange={(e) => seek(Number(e.target.value))}
                  />
                  <span>
                    {clock(clip.start + elapsed)} / {clock(total)}
                  </span>
                </label>
                <div className="transport-controls course-video-transport">
                  <button
                    onClick={() => select(index - 1)}
                    disabled={index === 0}
                  >
                    {u("Previous clip", "پچھلی ریکارڈنگ")}
                  </button>
                  <button
                    data-control="play-pause"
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
                    {u("Next clip", "اگلی ریکارڈنگ")}
                  </button>
                </div>
                <div className="setting-controls">
                  <label className="course-speed">
                    {u("Speed", "رفتار")}
                    <select
                      value={speed}
                      onChange={(e) => setSpeed(Number(e.target.value))}
                    >
                      {[0.5, 1, 1.5, 2].map((n) => (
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
                {error && (
                  <p role="alert">
                    {error === "play"
                      ? u(
                          "Audio could not start. Press Play to try again.",
                          "آواز شروع نہیں ہوئی۔ دوبارہ چلائیں دبائیں۔",
                        )
                      : u(
                          "Audio could not load. You can read the caption.",
                          "آواز لوڈ نہیں ہوئی۔ آپ کیپشن پڑھ سکتے ہیں۔",
                        )}
                  </p>
                )}
              </div>
              <audio
                ref={audio}
                src={clip.url}
                preload="auto"
                onEnded={() => {
                  setElapsed(clip.duration_ms);
                  setClassTime(true);
                }}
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
            <WhatIf onExplore={() => setPlaying(false)} />
            <section
              className="l12-activity-slot"
              aria-label="Lesson 1.2 activity"
            >
              <div>
                <p className="l12-kicker">
                  {u("Independent activity", "انفرادی سرگرمی")}
                </p>
                <h2>
                  {u("Apply what you learned", "جو سیکھا ہے اسے آزمائیں")}
                </h2>
                <p>
                  {u(
                    "Send library requests to the rule desk or the AI desk.",
                    "لائبریری کی درخواستیں قاعدے یا اے آئی کی میز پر بھیجیں۔",
                  )}
                </p>
              </div>
              <a className="primary" href={pageHash("lesson-two-activity")}>
                {u("Open library activity", "لائبریری کی سرگرمی کھولیں")}
              </a>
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
              <a className="primary" href={lessonTwoPracticeHash}>
                {u("Open lesson practice", "سبق کی مشق کھولیں")}
              </a>
            </section>
            <details className="l12-transcript">
              <summary>
                {u("Read the complete lesson transcript", "مکمل بیان پڑھیں")}
              </summary>
              {Array.from(new Set(clips.map(({ scene }) => scene))).map((scene) => (
                <section key={scene}>
                  <h3>
                    {scene}. {clips.find((clip) => clip.scene === scene)?.title}
                  </h3>
                  {clips
                    .filter((c) => c.scene === scene)
                    .map((c) => (
                      <p key={c.id}>
                        <button
                          onClick={() => select(clips.indexOf(c))}
                          aria-label={`Go to narration ${c.id}`}
                        >
                          {clock(c.start)}
                        </button>{" "}
                        {c.prompt}
                      </p>
                    ))}
                </section>
              ))}
            </details>
          </>
        )}
        <nav
          className="ai-section-actions"
          aria-label={u("Section navigation", "حصوں کی ترتیب")}
        >
          <button
            type="button"
            disabled={activeSection === 0}
            onClick={() => openSection(activeSection - 1)}
          >
            {u("Previous section", "پچھلا حصہ")}
          </button>
          <button
            type="button"
            disabled={activeSection === sectionLinks.length - 1}
            onClick={() => openSection(activeSection + 1)}
          >
            {u("Next section", "اگلا حصہ")}
          </button>
        </nav>
        </div>
        </div>
      </main>
      <footer>
        <a href={pageHash("lesson-two-activity")}>
          {u("Library activity", "لائبریری کی سرگرمی")}
        </a>
        {" · "}
        <a href={lessonTwoPracticeHash}>{u("Lesson practice", "سبق کی مشق")}</a>
      </footer>
    </div>
  );
}
