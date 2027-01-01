import type { ChapterWorld } from "../narrated-learning/chapter-motion";
// Plays canonical narrated sections and calculated Chapter 3–4 visual scenes. Owner: Majid.
import { LESSON_SPEEDS, readLessonPosition, saveLessonPosition } from "../narrated-learning/lesson-position";
import {
  courseProgress,
  recordCourseProgress,
} from "../access/course-progress";
import { useEffect, useRef, useState } from "react";
import { guideText, type GuidedLesson, type Language } from "./catalog";
import {
  calculateScene,
  initialSettings,
  guidedSettings,
  type SceneSettings,
} from "./scene-state";
import { ChapterStage } from "./ChapterStage";
import { chapterWorlds } from "../narrated-learning/chapter-worlds";
import { captionAt } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/visual-learning/media";
import { speechPose } from "./speech-motion";
import { directionAt } from "./direction";
import { focusLessonArea } from "../../lesson-focus";
import { elevenLabsNarration } from "../../elevenlabs-narration";

const speechAssets = import.meta.glob(
  "../../../../chapters/ch{0[3-9],10}*/lesson*/audio/*/mouth-energy.json",
  { eager: true, import: "default" },
) as Record<string, { step_ms: number; clips: Record<string, number[]> }>;

const narrationAssets = import.meta.glob(
  "../../../../chapters/ch{0[3-9],10}*/lesson*/audio/*/*.mp3",
  { eager: true, query: "?url", import: "default" },
) as Record<string, string>;
const displayTime = (value: number) =>
  `${Math.floor(value / 60000)}:${String(Math.floor(value / 1000) % 60).padStart(2, "0")}`;

/** A single narration clock drives visuals, captions, pause, replay and seeking. */
export function GuidedPlayer({
  lesson,
  language,
  autoPlay = false,
  activityOnly = false,
}: {
  lesson: GuidedLesson;
  language: Language;
  autoPlay?: boolean;
  activityOnly?: boolean;
}) {
  const [activitySaveError, setActivitySaveError] = useState(false);
  const [activityChanged, setActivityChanged] = useState(false);
  const [activitySaved, setActivitySaved] = useState(() =>
    courseProgress().completedActivities.has(lesson.id),
  );
  const [index, setIndex] = useState(() =>
      activityOnly ? 0 : readLessonPosition(lesson.id, lesson.sections.length),
    ),
    [clock, setClock] = useState(0),
    [playing, setPlaying] = useState(autoPlay && !activityOnly);
  const [transportRevision, setTransportRevision] = useState(0);
  const [simulationClock, setSimulationClock] = useState(0);
  const [simulationPlaying, setSimulationPlaying] = useState(true);
  const [speed, setSpeed] = useState(1),
    [muted, setMuted] = useState(false),
    [open, setOpen] = useState(activityOnly);
  const [captionLanguage, setCaptionLanguage] = useState<Language>(language),
    [voiceLanguage, setVoiceLanguage] = useState<Language>("en");
  const [settings, setSettings] = useState<SceneSettings>({
      ...(activityOnly ? guidedSettings(lesson.kind, 0) : initialSettings),
    }),
    [audioError, setAudioError] = useState(false);
  const audio = useRef<HTMLAudioElement>(null),
    lastSource = useRef(""),
    lessonHeading = useRef<HTMLHeadingElement>(null),
    experimentHeading = useRef<HTMLHeadingElement>(null);
  const tracks = lesson.sections.map((section) =>
    elevenLabsNarration(section.id, voiceLanguage),
  );
  const durations = lesson.durations.map(
    (duration, i) => tracks[i]?.duration ?? duration,
  );
  const part = lesson.sections[index],
    duration = durations[index];
  const before = durations.slice(0, index).reduce((a, b) => a + b, 0),
    total = durations.reduce((a, b) => a + b, 0);
  const source =
    tracks[index]?.url ??
    Object.entries(narrationAssets).find(
      ([path]) =>
        path.includes(`/audio/${voiceLanguage}/`) &&
        path.endsWith(`/${part.id}.mp3`),
    )?.[1];
  const speech = tracks[index]
    ? undefined
    : Object.entries(speechAssets).find(
        ([path]) =>
          path.includes(`/audio/${voiceLanguage}/`) &&
          path.includes(`/lesson0${lesson.chapter}_0${lesson.lesson}_`),
      )?.[1];
  const text = (key: Parameters<typeof guideText>[0]) =>
    guideText(key, language);
  const calculated = calculateScene(
    lesson.kind,
    open ? settings : guidedSettings(lesson.kind, index),
    open ? 1 : Math.min(1, (clock + 1500) / Math.max(1500, duration * 0.55)),
  );
  const direction = directionAt(
    open ? simulationClock : clock,
    open ? 12000 : duration,
    open,
  );

  /** Navigation resets the local clock but never fabricates section completion. */
  function select(next: number, offset = 0) {
    audio.current?.pause();
    setOpen(activityOnly);
    if (activityOnly) {
      setSettings(guidedSettings(lesson.kind, next));
      setSimulationClock(0);
    }
    const bounded = Math.max(0, Math.min(lesson.sections.length - 1, next));
    setIndex(bounded);
    if (!activityOnly) saveLessonPosition(lesson.id, bounded);
    setClock(offset);
    setTransportRevision((value) => value + 1);
    setAudioError(false);
    lastSource.current = "";
    if (audio.current) audio.current.currentTime = offset / 1000;
  }
  function ended() {
    recordCourseProgress("section." + part.id);
    if (index < lesson.sections.length - 1) select(index + 1);
    else {
      if (!activityOnly) saveLessonPosition(lesson.id, 0);
      setPlaying(false);
      setClock(duration);
    }
  }
  const endedRef = useRef(ended);
  endedRef.current = ended;
  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    element.playbackRate = speed;
    element.muted = muted;
    if (playing && source)
      void element.play().catch(() => {
        setAudioError(true);
        setPlaying(false);
      });
    else element.pause();
  }, [playing, source, speed, muted, transportRevision]);
  useEffect(() => {
    if (!playing) return;
    let frame = 0,
      last = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - last) * speed;
      last = now;
      setClock((old) =>
        Math.min(
          duration,
          source && audio.current
            ? audio.current.currentTime * 1000
            : old + elapsed,
        ),
      );
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, source, duration, speed]);
  useEffect(() => {
    if (!open || !simulationPlaying) return;
    let frame = 0,
      last = performance.now();
    const tick = (now: number) => {
      const elapsed = (now - last) * speed;
      last = now;
      setSimulationClock((value) => value + elapsed);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [open, simulationPlaying, speed]);
  useEffect(() => {
    if (playing && clock >= duration - 50) endedRef.current();
  }, [clock, duration, playing]);
  useEffect(() => {
    if (!source)
      window.dispatchEvent(
        new CustomEvent("learnai:content-defect", {
          detail: {
            kind: "missing_audio",
            lesson: lesson.id,
            section: part.id,
            language: voiceLanguage,
          },
        }),
      );
  }, [source, lesson.id, part.id, voiceLanguage]);
  const settingsChange = <K extends keyof SceneSettings>(
    key: K,
    value: SceneSettings[K],
  ) => {
    setActivityChanged(true);
    setSimulationClock(0);
    setSimulationPlaying(true);
    setSettings((old) => ({
      ...old,
      [key]: value,
      ...(key === "neighbours" ? { showTest: false } : {}),
    }));
  };
  const slider = (
    key: keyof SceneSettings,
    label: Parameters<typeof guideText>[0],
    min: number,
    max: number,
    step: number,
  ) => (
    <label className="gl-control" key={key}>
      <span>
        {text(label)} <strong dir="ltr">{String(settings[key])}</strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={Number(settings[key])}
        onChange={(event) =>
          settingsChange(key, Number(event.target.value) as never)
        }
      />
    </label>
  );
  const seek = (value: number) => {
    let offset = value,
      next = 0;
    while (next < durations.length - 1 && offset >= durations[next])
      offset -= durations[next++];
    select(next, offset);
  };
  return (
    <div className={activityOnly ? "gl-activity-mode" : "gl-learning-mode"}>
      <div className="gl-learning-layout">
        <aside className="gl-section-nav" aria-label={text("sections")}>
          <h2>{text("sections")}</h2>
          {lesson.sections.map((section, i) => (
            <button
              key={section.id}
              type="button"
              aria-current={index === i ? "step" : undefined}
              onClick={() => {
                setPlaying(false);
                select(i);
              }}
            >
              <span dir="ltr">{String(i + 1).padStart(2, "0")}</span>
              {lesson.strings[section.title][language]}
            </button>
          ))}
        </aside>
        <section className="gl-player course-player">
          <div className="gl-player-heading">
            <h2 ref={lessonHeading} tabIndex={-1}>
              {lesson.strings[part.title][language]}
            </h2>
            <span dir="ltr">
              {index + 1} / {lesson.sections.length}
            </span>
          </div>
          <ChapterStage
            chapter={(lesson.chapter >= 3 && lesson.chapter <= 10 && lesson.chapter !== 7 ? lesson.chapter : 3) as ChapterWorld}
            state={calculated}
            kind={lesson.kind}
            lessonId={lesson.id}
            clock={open ? simulationClock : clock}
            title={lesson.scenario[language]}
            language={language}
            speaking={playing && !!source && !muted}
            mouth={speechPose(
              speech?.clips[part.id],
              clock,
              playing && !!source && !muted && !open,
              speech?.step_ms,
            )}
            duration={open ? 12000 : duration}
            part={index}
            experiment={open}
          />
          <ol
            className="gl-action-strip"
            aria-label={text("demonstrationSteps")}
          >
            {(
              [
                "observeAction",
                "prepareAction",
                "performAction",
                "inspectAction",
              ] as const
            ).map((key, i) => (
              <li
                key={key}
                aria-current={direction.step === i ? "step" : undefined}
              >
                <span>{i + 1}</span>
                {
                  chapterWorlds[(lesson.chapter >= 3 && lesson.chapter <= 10 && lesson.chapter !== 7 ? lesson.chapter : 3) as ChapterWorld].method[i][
                    language
                  ]
                }
              </li>
            ))}
          </ol>
          <div
            className="gl-caption course-caption"
            dir={captionLanguage === "ur" ? "rtl" : "ltr"}
            lang={captionLanguage}
          >
            <span>{text("teacher")}</span>
            <p>
              {captionAt(
                lesson.strings[part.narration][captionLanguage],
                clock,
                duration,
              )}
            </p>
          </div>
          <div className="gl-transport">
            <label className="gl-timeline">
              {text("timeline")}{" "}
              <span dir="ltr">
                {displayTime(before + clock)} / {displayTime(total)}
              </span>
              <input
                type="range"
                min="0"
                max={total - 1}
                step="100"
                value={Math.min(total - 1, before + clock)}
                onChange={(event) => seek(+event.target.value)}
              />
            </label>
            <div className="gl-button-row course-video-transport">
              <button
                type="button"
                disabled={index === 0}
                onClick={() => select(index - 1)}
              >
                {text("previous")}
              </button>
              <button
                type="button"
                className="primary"
                aria-pressed={playing}
                onClick={() => {
                  if (open) setOpen(false);
                  if (index === lesson.sections.length - 1 && clock >= duration)
                    select(0);
                  setPlaying(!playing);
                }}
              >
                {text(playing ? "pause" : "play")}
              </button>
              <button type="button" onClick={() => select(index)}>
                {text("repeat")}
              </button>
              <button
                type="button"
                disabled={index === lesson.sections.length - 1}
                onClick={() => select(index + 1)}
              >
                {text("next")}
              </button>
            </div>
            <div className="gl-media-settings course-controls">
              <label className="course-speed">
                {text("speed")}
                <select
                  value={speed}
                  onChange={(event) => setSpeed(+event.target.value)}
                >
                  {LESSON_SPEEDS.map((value) => (
                    <option key={value} value={value}>
                      {value}×
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {text("captionLanguage")}
                <select
                  value={captionLanguage}
                  onChange={(event) =>
                    setCaptionLanguage(event.target.value as Language)
                  }
                >
                  <option value="en">{text("english")}</option>
                  <option value="ur">{text("urdu")}</option>
                </select>
              </label>
              <label>
                {text("voiceLanguage")}
                <select
                  value={voiceLanguage}
                  onChange={(event) => {
                    setVoiceLanguage(event.target.value as Language);
                    select(index);
                  }}
                >
                  <option value="en">{text("english")}</option>
                  <option value="ur">{text("urdu")}</option>
                </select>
              </label>
              <button
                type="button"
                aria-pressed={muted}
                onClick={() => setMuted(!muted)}
              >
                {text(muted ? "soundOff" : "soundOn")}
              </button>
            </div>
            {!source && (
              <p className="gl-caption-note">{text("captionOnly")}</p>
            )}
            {audioError && <p role="alert">{text("audioError")}</p>}
          </div>
          <audio
            ref={audio}
            src={source}
            preload="metadata"
            onEnded={ended}
            onLoadedMetadata={() => {
              if (audio.current && lastSource.current !== part.id) {
                audio.current.currentTime = Math.min(
                  clock / 1000,
                  audio.current.duration || 0,
                );
                lastSource.current = part.id;
              }
            }}
            onError={() => {
              setAudioError(true);
              setPlaying(false);
            }}
          />
          <details className="course-transcript">
            <summary>
              {language === "ur" ? "مکمل بیان پڑھیں" : "Read the transcript"}
            </summary>
            <ol
              lang={captionLanguage}
              dir={captionLanguage === "ur" ? "rtl" : "ltr"}
            >
              {lesson.sections.map((section) => (
                <li key={section.id}>
                  <strong>
                    {lesson.strings[section.title][captionLanguage]}
                  </strong>
                  <p>{lesson.strings[section.narration][captionLanguage]}</p>
                </li>
              ))}
            </ol>
          </details>
        </section>
      </div>
      <section className="gl-card gl-explanation">
        <h2>{text("fullExplanation")}</h2>
        <p>{lesson.strings[part.narration][language]}</p>
      </section>
      <section className="gl-card gl-experiment">
        <h2 ref={experimentHeading} tabIndex={-1}>
          {text("tryChange")}
        </h2>
        <p>
          {activityOnly
            ? language === "ur"
              ? "ایک چیز بدلیں، نتیجے کا موازنہ کریں، پھر سرگرمی مکمل ہونے کی تصدیق کریں۔"
              : "Change one input, compare the result, then mark your activity complete."
            : text("changeHelp")}
        </p>
        {!activityOnly && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => {
              if (!open) {
                setSettings(guidedSettings(lesson.kind, index));
                setSimulationClock(0);
                setSimulationPlaying(true);
                setPlaying(false);
                focusLessonArea(experimentHeading.current);
              } else {
                focusLessonArea(lessonHeading.current);
                if (clock < duration) setPlaying(true);
              }
              setOpen(!open);
            }}
          >
            {text("tryChange")}
          </button>
        )}
        {open && (
          <div className="gl-button-row gl-simulation-transport">
            <button
              type="button"
              aria-pressed={simulationPlaying}
              onClick={() => setSimulationPlaying((value) => !value)}
            >
              {text(simulationPlaying ? "pauseSimulation" : "runSimulation")}
            </button>
            <button
              type="button"
              onClick={() => {
                setSimulationClock(0);
                setSimulationPlaying(true);
              }}
            >
              {text("restartSimulation")}
            </button>
          </div>
        )}
        {open && (
          <div className="gl-setting-grid">
            {lesson.kind === "perceptron" &&
              slider("steps", "trainingSteps", 0, 160, 1)}
            {lesson.kind === "perceptron" && (
              <>
                {slider("x", "diameter", 0, 1, 0.01)}
                {slider("y", "mass", 0, 1, 0.01)}
              </>
            )}
            {lesson.kind === "split" &&
              slider("share", "trainingShare", 0.2, 0.8, 0.05)}
            {lesson.kind === "clusters" && (
              <>
                {slider("groups", "clusters", 2, 5, 1)}
                {slider("iterations", "iterations", 0, 15, 1)}
              </>
            )}
            {["accuracy", "matrix"].includes(lesson.kind) && (
              <>
                {slider("threshold", "threshold", 0.2, 1, 0.2)}
                <label className="gl-check">
                  <input
                    type="checkbox"
                    checked={settings.balanced}
                    onChange={(event) =>
                      settingsChange("balanced", event.target.checked)
                    }
                  />
                  {text("damageMix")}
                </label>
              </>
            )}
            {lesson.kind === "complexity" && (
              <>
                {slider("neighbours", "neighbours", 1, 17, 2)}
                <button
                  type="button"
                  onClick={() => settingsChange("showTest", true)}
                >
                  {text("testOnce")}
                </button>
              </>
            )}
          </div>
        )}
        <p className="gl-caption-note">
          {lesson.chapter === 3
            ? language === "ur"
              ? "ایک ترتیب بدلیں اور دیکھیں کہ نتائج کیسے بدلتے ہیں۔"
              : "Change one setting and compare the predictions or groups. Keep the other settings fixed so you can explain the difference."
            : calculated.matrix && language === "ur"
              ? "ہر قطار اصل لیبل اور ہر کالم پیش گوئی کا لیبل ہے۔ قطار اور کالم مختلف ہوں تو وہ غلط پیش گوئی ہے۔"
              : calculated.matrix
                ? "Rows show the actual label and columns show the prediction. Off-diagonal counts are mistakes. Compare them before and after changing a setting."
                : language === "ur"
                  ? "ترتیب بدلنے کے بعد تربیتی اور ٹیسٹ نتائج کا موازنہ کریں۔"
                  : "Compare training and test results after changing a model setting. A model can fit the training examples and still perform poorly on unseen data."}
        </p>
        <dl className="gl-metrics">
          {calculated.metrics.map((metric, i) => (
            <div key={`${metric.key}-${i}`}>
              <dt>{text(metric.key as Parameters<typeof guideText>[0])}</dt>
              <dd dir="ltr">{metric.value}</dd>
            </div>
          ))}
        </dl>
        {calculated.query && (
          <p>
            <strong>{text("prediction")}: </strong>
            {text(calculated.query.prediction ? "class1" : "class0")}
          </p>
        )}
        {calculated.matrix && (
          <div className="gl-table-scroll">
            <table dir="ltr">
              <caption>
                {text("reference")} × {text("predicted")}
              </caption>
              <thead>
                <tr>
                  <th>{text("reference")}</th>
                  <th>{text("sound")}</th>
                  <th>{text("damaged")}</th>
                </tr>
              </thead>
              <tbody>
                {calculated.matrix.map((row, i) => (
                  <tr key={i}>
                    <th>{text(i ? "damaged" : "sound")}</th>
                    {row.map((value, j) => (
                      <td key={j}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="gl-caption-note">{text("sceneNote")}</p>
        {activityOnly && (
          <div className="activity-completion">
            <p role="status">
              {activitySaveError
                ? language === "ur"
                  ? "پیش رفت محفوظ نہیں ہو سکی۔ دوبارہ کوشش کریں۔"
                  : "Progress could not be saved. Please try again."
                : activitySaved
                  ? language === "ur"
                    ? "سرگرمی کی تکمیل اس ڈیوائس پر محفوظ ہے۔"
                    : "Activity completion saved on this device."
                  : activityChanged
                    ? language === "ur"
                      ? "نتیجہ بدل گیا۔ موازنہ کرنے کے بعد تکمیل محفوظ کریں۔"
                      : "The result has updated. Compare it before saving completion."
                    : language === "ur"
                      ? "پہلے ایک ترتیب بدل کر دیکھیں۔"
                      : "Try changing a setting first."}
            </p>
            <button
              className="primary"
              disabled={!activityChanged || activitySaved}
              onClick={() => {
                const saved = recordCourseProgress("activity." + lesson.id);
                setActivitySaved(saved);
                setActivitySaveError(!saved);
              }}
            >
              {activitySaved
                ? language === "ur"
                  ? "سرگرمی مکمل"
                  : "Activity complete"
                : language === "ur"
                  ? "سرگرمی مکمل کریں"
                  : "Mark activity complete"}
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
