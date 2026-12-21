import { CourseBack } from "../../../CourseBack";
import introductionCover from "../../../assets/chapter-covers/chapter-01.png";
import { HeaderAccount } from "../../access/HeaderAccount";
// Live introductory lesson: canonical player clock, original Stage rigs, real digit model. Owner: Majid.
import { useEffect, useMemo, useState, lazy, Suspense } from "react";
import {
  createPlayer,
  PlayerView,
  PLAYER_LABEL_IDS,
  type Scene,
  type PlayerLabels,
} from "@learnai/player";
import { World } from "@learnai/stage/world";
import { readDigit } from "@learnai/widgets-sim/everyday-ai";
import { BrandLogo } from "../../../BrandLogo";
import {
  useInterfaceLanguage,
  InterfaceLanguageSwitch,
} from "../../../InterfaceLanguage";
import { OfflineAudio } from "../../../audio";
import { text } from "../../../runtime";
import { ChapterNavigation } from "../ChapterNavigation";
import {
  LearningWhatIf,
  LessonTimeline,
  LessonTranscript,
} from "./LearningLayout";
import { pageHash } from "../../../navigation";
import content from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/introduction.json";
import digits from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/widget-config/digit-model.json";
const Room = lazy(() =>
  import("@learnai/stage/room3d").then((m) => ({ default: m.LearningRoom3D })),
);

/** Content supplies dialogue, not predictions. All narration IDs are new to avoid stale audio. */
export function introductionScene(): Scene {
  return {
    schema_version: 1,
    id: "1.1",
    chapter: 1,
    lesson: 1,
    introduces: ["ai", "learned_program", "narrow_ai"],
    builds_on: [],
    beats: content.sections.flatMap((section, sectionIndex) =>
      section.lines.map((line, lineIndex) => ({
        id: `intro.${section.id}.${lineIndex}`,
        type: "example" as const,
        narration: { string: `intro.${section.id}.${lineIndex}` },
        animation: {
          start: {
            characters: [
              { id: "teacher", rig: "teacher", at: { x: 30, y: 82 } },
              { id: "student", rig: "student", at: { x: 66, y: 82 } },
            ],
            objects: [],
          },
          actions: [
            {
              at: 0,
              target: line.speaker,
              do: "move" as const,
              name: "react",
              args: {},
            },
            ...(sectionIndex === 0 && lineIndex === 0
              ? [
                  {
                    at: 0,
                    target: "student",
                    do: "move" as const,
                    name: "walk",
                    args: { to: { x: 62, y: 82 }, duration: 1800 },
                  },
                ]
              : []),
          ],
        },
        advance: {
          on: "timer" as const,
          ms: 600,
        },
      })),
    ),
  };
}

export function AIIntroduction() {
  const { language } = useInterfaceLanguage();
  const [, redraw] = useState(0);
  const [started, setStarted] = useState(false);
  const [sample, setSample] = useState(0);
  const ui = (key: keyof typeof content.ui) => content.ui[key][language];
  const runtime = useMemo(() => {
    const world = new World();
    world.setup({
      characters: [
        { id: "teacher", rig: "teacher", at: { x: 30, y: 82 } },
        { id: "student", rig: "student", at: { x: 66, y: 82 } },
      ],
      objects: [],
    });
    const strings = Object.fromEntries(
      content.sections.flatMap((section) =>
        section.lines.map((line, i) => [`intro.${section.id}.${i}`, line.text]),
      ),
    );
    const defects: unknown[] = [];
    const audio = new OfflineAudio(
      [],
      {},
      () => player.getState().clockMs,
      () => {},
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
      log: (defect) => defects.push(defect),
    });
    return { world, player, audio, defects };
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
  const sectionIndex = Math.max(
    0,
    content.sections.findIndex((s) =>
      state.beatId.startsWith(`intro.${s.id}.`),
    ),
  );
  const section = content.sections[sectionIndex];
  const labels = Object.fromEntries(
    PLAYER_LABEL_IDS.map((id) => [id, id === "lang.ur" ? "اردو" : text(id)]),
  ) as PlayerLabels;
  const selected = digits.samples[sample];
  const answer = readDigit(digits.centroids, selected.pixels);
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
      <header className="topbar">
        <a href="#/home">
          <BrandLogo />
        </a>
        <nav aria-label={ui("sections")}>
          <a href="#/home">{ui("home")}</a>
          <span aria-hidden="true">/</span>
          <a href="#/chapter/1">{ui("chapter")}</a>
        </nav>
        <InterfaceLanguageSwitch />
        <HeaderAccount />
      </header>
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
        <div className="ai-intro-player">
          {started ? (
            <PlayerView
              player={runtime.player}
              labels={labels}
              onHint={() =>
                window.dispatchEvent(new Event("learnai:open-guidance"))
              }
              status={<p className="ai-voice-gap">{ui("voiceGap")}</p>}
              stage={
                <div className="ai-intro-live">
                  <Suspense fallback={<div className="room-loading" />}>
                    <Room
                      state={runtime.world.snapshot()}
                      title={section.title[language]}
                      labels={{
                        teacher: ui("teacher"),
                        student: ui("student"),
                      }}
                      speaking={false}
                    />
                  </Suspense>
                  <div className="ai-scene-title">
                    {section.title[language]}
                  </div>
                </div>
              }
              activity={
                <section className="ai-workflow">
                  <p className="eyebrow">{ui("example")}</p>
                  <div>
                    {section.workflow.map((step, i) => (
                      <article key={i}>
                        <span>
                          {ui((["input", "task", "check"] as const)[i])}
                        </span>
                        <p>{step[language]}</p>
                      </article>
                    ))}
                  </div>
                  {section.id === "pictures" && (
                    <div className="ai-digit-experiment">
                      <svg
                        viewBox="0 0 80 80"
                        role="img"
                        aria-label={ui("pictureLabel")}
                      >
                        {selected.pixels.map((p, i) => (
                          <rect
                            key={i}
                            x={(i % 8) * 10}
                            y={Math.floor(i / 8) * 10}
                            width="10"
                            height="10"
                            fill={`rgb(${255 - p * 15},${255 - p * 15},${255 - p * 15})`}
                          />
                        ))}
                      </svg>
                      <div>
                        <p>
                          {ui("answer")}:{" "}
                          <strong>{answer ?? ui("unknown")}</strong>
                        </p>
                        <p>
                          {ui("actual")}: {selected.truth}
                        </p>
                        <button
                          onClick={() =>
                            setSample((sample + 1) % digits.samples.length)
                          }
                        >
                          {ui("sample")}
                        </button>
                      </div>
                      <p>{ui("digitLimit")}</p>
                    </div>
                  )}
                  <small>{ui("note")}</small>
                </section>
              }
            />
          ) : (
            <section className="ai-intro-cover">
              <img src={introductionCover} alt="" width="1536" height="1024" />
              <div>
                <p className="eyebrow">{ui("chapter")} · 1.1</p>
                <h2>{ui("title")}</h2>
                <p>{ui("subtitle")}</p>
                <button
                  className="primary ai-start"
                  onClick={() => {
                    runtime.player.start();
                    setStarted(true);
                  }}
                >
                  {ui("start")} <span aria-hidden="true">▶</span>
                </button>
                <p className="ai-voice-gap">{ui("voiceGap")}</p>
              </div>
            </section>
          )}
        </div>
        {started && (
          <LessonTimeline
            beatId={state.beatId}
            soundEnabled={runtime.audio.isEnabled()}
            onSelect={selectLine}
            onToggleSound={() =>
              runtime.audio.setEnabled(!runtime.audio.isEnabled())
            }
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
        <LearningWhatIf onOpen={() => runtime.player.pause()} />
        <LessonTranscript lang={language} onSelect={selectLine} />
      </main>
      <footer>
        <a href="#/lesson/1.1/practice">{ui("practice")}</a>
        <a href="#/lesson/1.2">{ui("continue")}</a>
      </footer>
    </div>
  );
}
