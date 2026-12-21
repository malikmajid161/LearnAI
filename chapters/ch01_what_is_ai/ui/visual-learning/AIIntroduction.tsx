import { CourseHeader, TopicCopy } from "../../../../app/src/CourseInterface";
import { CourseBack } from "../../../../app/src/CourseBack";
// Live introductory lesson: canonical player clock, original Stage rigs, real digit model. Owner: Majid.
import { useEffect, useMemo, useState } from "react";
import {
  createPlayer,
  PlayerView,
  PLAYER_LABEL_IDS,
  type Scene,
  type PlayerLabels,
} from "@learnai/player";
import { World } from "@learnai/stage/world";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import { AILabFloor, SCHOOL_CARD, SCHOOL_SCANNER, labCast } from "./AILabFloor";
import { FaceUnlockLab } from "./FaceUnlockLab";
import { LearningWhatIf, LessonTimeline, LessonTranscript } from "./LearningLayout";
import "./ai-lab.css";
import { OfflineAudio, type Clip } from "../../../../app/src/audio";
import { text } from "../../../../app/src/runtime";
import { markChapterOneLessonComplete } from "../learning-progress";
import { ChapterNavigation } from "../ChapterNavigation";
import { pageHash } from "../../../../app/src/navigation";
import content from "../../lesson01_01_what_is_ai/introduction.json";
const voiceDirectory =
  "../../lesson01_01_what_is_ai/voice/introduction/";
const voiceManifests = import.meta.glob<{ clips: Clip[] }>(
  "../../lesson01_01_what_is_ai/voice/introduction/manifest.json",
  { eager: true, import: "default" },
);
const bundledVoice = import.meta.glob<string>(
  "../../lesson01_01_what_is_ai/voice/introduction/*/*.wav",
  { eager: true, query: "?url", import: "default" },
);
const clipUrls = Object.fromEntries(
  Object.entries(bundledVoice).map(([path, url]) => [
    path.slice(voiceDirectory.length),
    url,
  ]),
);
const clips = (
  voiceManifests[voiceDirectory + "manifest.json"]?.clips ?? []
).filter((clip) => clipUrls[clip.path]);
const languagesWithCompleteNarration = new Set(
  ["en", "ur"].filter((language) =>
    content.sections.every((section) =>
      section.lines.every((_, index) =>
        clips.some(
          (clip) =>
            clip.language === language &&
            clip.id === `intro.${section.id}.${index}`,
        ),
      ),
    ),
  ),
);
const workflowKeys = ["input", "task", "check"] as const;

/** Move the cast between the input, task, and verification stations on the player clock. */
export function introductionScene(): Scene {
  return {
    schema_version: 1,
    id: "1.1",
    chapter: 1,
    lesson: 1,
    introduces: ["ai", "learned_program", "narrow_ai"],
    builds_on: [],
    beats: content.sections.flatMap((section, sectionIndex) =>
      section.lines.map((_, lineIndex) => {
        const id = `intro.${section.id}.${lineIndex}`;
        const arrival = labCast(lineIndex);
        const start = labCast(
          lineIndex === 0 && sectionIndex > 0 ? 2 : Math.max(0, lineIndex - 1),
        );
        if (section.id === "hallway" && lineIndex === 0) {
          start[1].at = { x: 12, y: 40 };
        }
        const schoolEntrance = section.id === "hallway";
        const walking: Scene["beats"][number]["animation"]["actions"] =
          arrival.map((actor, index) => ({
            at: schoolEntrance && index === 1 ? 100 : index * 90,
            target: actor.id,
            do: "move" as const,
            name: "walk",
            args: {
              to: actor.at,
              duration: lineIndex === 0 && sectionIndex > 0 ? 1040 : 720,
            },
          }));
        if (schoolEntrance && lineIndex < 2) {
          walking.unshift({
            at: 0,
            target: "student",
            do: "move",
            name: "pick_up",
            args: { object: SCHOOL_CARD.id },
          });
        }
        if (schoolEntrance && lineIndex === 1) {
          walking.push({
            at: 900,
            target: "student",
            do: "move",
            name: "place",
            args: { object: SCHOOL_CARD.id, to: SCHOOL_SCANNER, duration: 450 },
          });
        }
        return {
          id,
          type: lineIndex === 0 ? "example" : "simple",
          narration: {
            string: id,
            audio: Object.fromEntries(
              clips
                .filter((clip) => clip.id === id)
                .map((clip) => [clip.language, clip.path]),
            ),
          },
          animation: {
            start: {
              characters: start,
              objects: schoolEntrance
                ? [
                    {
                      ...SCHOOL_CARD,
                      at:
                        lineIndex === 2
                          ? SCHOOL_SCANNER
                          : { x: start[1].at.x + 4.6, y: start[1].at.y - 13 },
                    },
                  ]
                : [],
            },
            actions: walking,
          },
          advance: {
            on: "timer",
            ms:
              lineIndex === section.lines.length - 1
                ? section.classSeconds * 1000
                : 300,
          },
        };
      }),
    ),
  };
}

export function AIIntroduction() {
  const { language, setLanguage } = useInterfaceLanguage();
  const [, redraw] = useState(0);
  const [started, setStarted] = useState(false);
  const ui = (key: keyof typeof content.ui) => content.ui[key][language];
  const runtime = useMemo(() => {
    const world = new World();
    world.setup({ characters: labCast(0), objects: [] });
    const strings = Object.fromEntries(
      content.sections.flatMap((section) =>
        section.lines.map((line, i) => [`intro.${section.id}.${i}`, line.text]),
      ),
    );
    const audio = new OfflineAudio(
      clips,
      clipUrls,
      () => player.getState().clockMs,
      () => redraw((n) => n + 1),
    );
    const player = createPlayer({
      scene: introductionScene(),
      strings: { schema_version: 1, strings },
      lang: language,
      stage: {
        setup: (start) => world.setup(start),
        snapshot: () => world.snapshot(),
        restore: (value) => world.restore(value),
        perform: (action) => world.perform(action),
        advance: (ms) => world.tick(ms),
        setTimeScale: (scale) => world.setTimeScale(scale),
      },
      widgets: { mount: () => ({ unmount() {} }) },
      audio,
      progress: {
        emit: (event) =>
          window.dispatchEvent(
            new CustomEvent("learnai:lesson-event", { detail: event }),
          ),
      },
      context: {
        publish: (value) =>
          window.dispatchEvent(
            new CustomEvent("learnai:lesson-context", { detail: value }),
          ),
      },
      identity: {
        studentId: "local-preview",
        pcId: "local",
        newId: () => crypto.randomUUID(),
        now: () => new Date().toISOString(),
      },
      log: (defect) => {
        if (defect.code !== "audio_missing") console.warn(defect);
      },
    });
    return { world, player, audio };
    // Language is updated on the existing player below, preserving position.
  }, []);
  useEffect(() => {
    const off = runtime.player.subscribe(() => redraw((n) => n + 1));
    let frame = 0,
      last = 0;
    const tick = (now: number) => {
      const delta = last ? Math.min(80, now - last) : 0;
      last = now;
      const state = runtime.player.getState();
      if (
        !state.paused &&
        !state.finished &&
        state.phase !== "pending" &&
        state.phase !== "waiting"
      ) {
        runtime.world.tick(delta);
        runtime.player.tick(delta);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const hide = () => {
      if (document.hidden) runtime.player.pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => {
      cancelAnimationFrame(frame);
      off();
      document.removeEventListener("visibilitychange", hide);
      runtime.player.destroy();
      runtime.audio.destroy();
    };
  }, [runtime]);
  useEffect(() => runtime.player.setLang(language), [language, runtime]);
  const state = runtime.player.getState();
  const totalBeats = content.sections.reduce(
    (sum, entry) => sum + entry.lines.length,
    0,
  );
  useEffect(() => {
    if (state.finished && state.completedBeats.length === totalBeats) {
      markChapterOneLessonComplete("1.1");
    }
  }, [state.finished, state.completedBeats.length, totalBeats]);
  const sectionIndex = Math.max(
    0,
    content.sections.findIndex((s) =>
      state.beatId.startsWith(`intro.${s.id}.`),
    ),
  );
  const section = content.sections[sectionIndex];
  const station = Math.max(
    0,
    section.lines.findIndex(
      (_, i) => state.beatId === `intro.${section.id}.${i}`,
    ),
  );
  const sceneWorld = runtime.world.snapshot();
  const scannedCard = sceneWorld.props.find(
    (prop) =>
      !prop.heldBy &&
      prop.at.x === SCHOOL_SCANNER.x &&
      prop.at.y === SCHOOL_SCANNER.y,
  );
  const cardOnSchoolList = scannedCard?.asset === SCHOOL_CARD.asset;
  const speaker = section.lines[station].speaker;
  const clipDuration = runtime.audio.durationMs(state.beatId, language);
  const spokenMs = clipDuration ?? Math.max(2000, 55 * state.caption.length);
  const classPrompt =
    station === section.lines.length - 1 &&
    state.clockMs >= spokenMs &&
    !state.finished;
  const secondsLeft = Math.max(
    0,
    Math.ceil(section.classSeconds - (state.clockMs - spokenMs) / 1000),
  );
  const reduceMotion =
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  const hasNarration = clipDuration !== null;
  const narrationNeedsRetry = hasNarration &&
    ["blocked", "error"].includes(runtime.audio.getStatus());
  const labels = Object.fromEntries(
    PLAYER_LABEL_IDS.map((id) => [
      id,
      id === "lang.ur" ? "اردو" : text(id, language),
    ]),
  ) as PlayerLabels;
  const selectLine = (index: number) => {
    if (!started) {
      runtime.player.start();
      setStarted(true);
    }
    runtime.player.seek?.(index);
  };
  const select = (index: number) => {
    const offset = content.sections
      .slice(0, index)
      .reduce((sum, s) => sum + s.lines.length, 0);
    selectLine(offset);
  };
  return (
    <div
      className="app-shell lesson-shell ai-introduction"
      dir={language === "ur" ? "rtl" : "ltr"}
    >
      <CourseHeader chapter={1} lesson="1.1" />
      <ChapterNavigation
        active="lesson"
        navigate={(page) => {
          window.location.hash = pageHash(page);
        }}
        lang={language}
        showCrumbs={false}
      />
      <main>
        <CourseBack href={pageHash("chapter")} />
        <header className="ai-intro-heading">
          <p className="eyebrow">{ui("chapter")} · 1.1</p>
          <h1>{ui("title")}</h1>
          <p>{ui("subtitle")}</p>
        </header>
        <div className="lesson-learning-workspace">
        <nav className="ai-intro-sections" aria-label={ui("sections")}>
          {content.sections.map((part, i) => (
            <button
              key={part.id}
              aria-current={sectionIndex === i ? "step" : undefined}
              onClick={() => select(i)}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {part.title[language]}
            </button>
          ))}
        </nav>
        <div className="lesson-stage-stack">
        <div className="lesson-section-status"><strong>{content.sections[sectionIndex].title[language]}</strong><span>{language === "ur" ? "حصہ" : "Section"} {sectionIndex + 1} / {content.sections.length}</span></div>
        <div className="ai-intro-player course-player">
          {started ? (
            <PlayerView
              player={runtime.player}
              labels={labels}
              onHint={() =>
                window.dispatchEvent(new Event("learnai:open-guidance"))
              }
              captionInStage
              onLanguageChange={setLanguage}
              reduceMotion={reduceMotion}
              status={narrationNeedsRetry ? (
                <div className="ai-voice-gap">
                  <p role="status">{language === "ur"
                    ? "آواز شروع نہیں ہو سکی۔"
                    : "Narration could not start."}</p>
                  <button type="button" onClick={() => {
                    if (state.paused) runtime.player.resume();
                    runtime.audio.retry();
                  }}>{language === "ur" ? "آواز دوبارہ چلائیں" : "Retry narration"}</button>
                </div>
              ) : hasNarration ? undefined : (
                <p className="ai-voice-gap">{ui("voiceGap")}</p>
              )}
              activity={
                state.finished ? (
                  <section className="ai-class-prompt">
                    <p role="status">{ui("learningComplete")}</p>
                    <a href={pageHash("activity")}>{ui("practice")}</a>
                  </section>
                ) : (
                  classPrompt && (
                    <section
                      className="ai-class-prompt"
                      dir={language === "ur" ? "rtl" : "ltr"}
                    >
                      <div>
                        <strong>{ui("classActivity")}</strong>
                        <p>{section.classPrompt[language]}</p>
                      </div>
                      <span
                        className="ai-class-clock"
                        dir={language === "ur" ? "rtl" : "ltr"}
                      >
                        {language === "ur" ? `${secondsLeft} سیکنڈ باقی` : `${secondsLeft} seconds left`}
                      </span>
                    </section>
                  )
                )
              }
              stage={
                section.id === "face" ? (
                  <FaceUnlockLab
                    lessonWorld={runtime.world.snapshot()}
                    lessonStation={station}
                    lessonSpeaker={
                      state.paused || classPrompt ? undefined : speaker
                    }
                    reducedMotion={reduceMotion}
                    pauseLesson={() => runtime.player.pause()}
                    playNarration={() => { select(sectionIndex); runtime.player.resume(); }}
                    autoPlay={classPrompt}
                    lessonPaused={state.paused}
                  />
                ) : (
                  <div className="ai-lab">
                    <div className="ai-lab-room">
                      <AILabFloor
                        actorLabels={{
                          teacher: ui("teacher"),
                          student: ui("student"),
                        }}
                        world={sceneWorld}
                        station={station}
                        topic={section.id}
                        sceneLabel={
                          section.id === "hallway"
                            ? ui("schoolEntrance")
                            : undefined
                        }
                        speaker={
                          (state.paused || classPrompt) &&
                          !runtime.audio.isSpeaking()
                            ? undefined
                            : speaker
                        }
                        reducedMotion={reduceMotion}
                        cardVerified={
                          section.id === "hallway" && station === 2
                            ? cardOnSchoolList
                            : undefined
                        }
                      />
                      <p
                        className="ai-lab-speaker"
                        dir={language === "ur" ? "rtl" : "ltr"}
                      >
                        {ui(speaker === "teacher" ? "teacher" : "student")}
                      </p>
                    </div>
                    <section
                      className="ai-lab-board"
                      dir={language === "ur" ? "rtl" : "ltr"}
                    >
                      <h2>{section.title[language]}</h2>
                      {section.id === "hallway" ? (
                        <ol className="ai-hallway-transcript">
                          <li aria-current={station === 0 ? "step" : undefined}>
                            <div>
                              <strong>{ui("schoolCard")}</strong>
                              <p>{section.workflow[0][language]}</p>
                            </div>
                          </li>
                          <li aria-current={station === 1 ? "step" : undefined}>
                            <div>
                              <strong>{ui("cardScanner")}</strong>
                              <p>
                                {station === 2
                                  ? section.workflow[1][language]
                                  : ui(
                                      scannedCard
                                        ? "cardScanning"
                                        : "cardWaiting",
                                    )}
                              </p>
                            </div>
                          </li>
                          {station === 2 && (
                            <li
                              aria-current="step"
                              data-result={cardOnSchoolList ? "right" : "wrong"}
                            >
                              <span aria-hidden="true">
                                {cardOnSchoolList ? "✓" : "×"}
                              </span>
                              <div>
                                <strong>
                                  {ui(
                                    cardOnSchoolList
                                      ? "cardVerified"
                                      : "cardMissing",
                                  )}
                                </strong>
                              </div>
                            </li>
                          )}
                        </ol>
                      ) : (
                        <ol>
                          {section.workflow.map((step, i) => (
                            <li
                              key={workflowKeys[i]}
                              aria-current={station === i ? "step" : undefined}
                            >
                              <span className="ai-lab-number">{i + 1}</span>
                              <div>
                                <strong>{ui(workflowKeys[i])}</strong>
                                {i <= station && <p>{step[language]}</p>}
                              </div>
                            </li>
                          ))}
                        </ol>
                      )}
                    </section>
                  </div>
                )
              }
            />
          ) : (
            <section className="ai-intro-cover">
              <div className="ai-cover-floor">
                <AILabFloor
                  actorLabels={{
                    teacher: ui("teacher"),
                    student: ui("student"),
                  }}
                  world={runtime.world.snapshot()}
                  station={0}
                  topic="face"
                  stationLabels={[
                    ui("camera"),
                    ui("screenCompare"),
                    ui("actual"),
                  ]}
                  reducedMotion
                />
              </div>
              <div>
                <p className="eyebrow">{ui("chapter")} · 1.1</p>
                <h2>{ui("title")}</h2>
                <TopicCopy lesson="1.1" />
                <button
                  className="primary ai-start"
                  onClick={() => {
                    runtime.player.start();
                    setStarted(true);
                  }}
                >
                  {languagesWithCompleteNarration.has(language)
                    ? language === "ur" ? "آواز کے ساتھ سبق چلائیں" : "Play lesson with narration"
                    : ui("start")} <span aria-hidden="true">▶</span>
                </button>
                {!languagesWithCompleteNarration.has(language) && (
                  <p className="ai-voice-gap">{ui("voiceGap")}</p>
                )}
              </div>
            </section>
          )}
        </div>
        {started && (
          <LessonTimeline
            beatId={state.beatId}
            soundEnabled={runtime.audio.isEnabled()}
            onSelect={selectLine}
            onToggleSound={() => runtime.audio.setEnabled(!runtime.audio.isEnabled())}
          />
        )}
        <nav className="ai-section-actions">
          <button
            disabled={sectionIndex === 0}
            onClick={() => select(sectionIndex - 1)}
          >
            {ui("previous")}
          </button>
          <button
            disabled={sectionIndex === content.sections.length - 1}
            onClick={() => select(sectionIndex + 1)}
          >
            {ui("next")}
          </button>
        </nav>
        </div>
        </div>
        <LearningWhatIf onOpen={() => runtime.player.pause()} />
        <LessonTranscript lang={language} onSelect={selectLine} />
        <section className="lesson-next-card"><div><p>{language === "ur" ? "اگلا مرحلہ · سرگرمی" : "NEXT STEP · ACTIVITY"}</p><h2>{language === "ur" ? "اب خود آزما کر دیکھیں۔" : "Your turn to try it."}</h2><span>{language === "ur" ? "اسکینر کے ساتھ وہی بات آزمائیں جو ابھی سیکھی ہے۔" : "Put what you learned into practice with the school scanner."}</span></div><a className="dashboard-action" href={pageHash("activity")}>{ui("practice")} <span aria-hidden="true">{language === "ur" ? "←" : "→"}</span></a></section>
      </main>

    </div>
  );
}
