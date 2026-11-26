import { GuidedCourse } from "./features/guided-learning/GuidedCourse";
// Routes the learning app and coordinates the Chapter 1 runtime. Owner: Majid.
import { ChapterTwo } from "./features/chapter-02/ChapterTwo";
import { LessonQuizWorkflow } from "./features/chapter-01/quiz/LessonQuizWorkflow";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "./InterfaceLanguage";
import lessonInterface from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/interface.json";
import {
  LessonSections,
  LessonTranscript,
  LearningWhatIf,
} from "./features/chapter-01/visual-learning/LearningLayout";
import { LessonTwo } from "./features/chapter-01/lesson-01-02/LessonTwo";
import classroomBackground from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/assets/classroom-modern.png";
import { BrandLogo } from "./BrandLogo";
import { LessonNotes } from "./features/chapter-01/visual-learning/LessonNotes";
import { useEffect, useRef, useState } from "react";
import {
  PlayerView,
  PLAYER_LABEL_IDS,
  type PlayerLabels,
} from "@learnai/player";
import { Classroom, ObjectArt } from "@learnai/stage/classroom";
import { makeRuntime, text as t, type Runtime } from "./runtime";
import type { Practice } from "./features/chapter-01/activity/practice";
import { Board } from "./features/chapter-01/visual-learning/Board";
import { Explore } from "./features/chapter-01/activity/Explore";
import { ThoughtBubble } from "./features/chapter-01/visual-learning/ThoughtBubble";
import { CourseHome } from "./CourseHome";
import {
  ChapterQuiz,
  quizText,
  type QuizSession,
} from "./features/chapter-01/quiz/ChapterQuiz";
import { ChapterNavigation } from "./features/chapter-01/ChapterNavigation";
import {
  readPreviewResults,
  recordPreviewResult,
  savePreviewResults,
} from "./features/chapter-01/quiz/preview-results";
import { readPage, pageHash, type Page } from "./navigation";
import { EverydayControls } from "./features/chapter-01/visual-learning/EverydayBoard";
/** App at this module boundary. */
export function App() {
  const { language: interfaceLanguage } = useInterfaceLanguage();
  const lessonUi = (key: keyof typeof lessonInterface) =>
    lessonInterface[key][interfaceLanguage];
  const [page, setPage] = useState<Page>(() => readPage(window.location.hash));
  const [quizSummary, setQuizSummary] = useState(readPreviewResults);
  const [quizSession, setQuizSession] = useState<QuizSession | null>(null);
  const [practice, setPractice] = useState<Practice | null>(null);
  const [, redraw] = useState(0),
    [started, setStarted] = useState(false),
    [hint, setHint] = useState(false),
    [reduceMotion, setReduceMotion] = useState(false);
  const runtimeRef = useRef<Runtime | null>(null);
  useEffect(() => {
    const runtime = makeRuntime(() => redraw((n) => n + 1));
    runtimeRef.current = runtime;
    redraw((n) => n + 1);
    return () => {
      runtime.destroy();
      runtimeRef.current = null;
    };
  }, []);
  useEffect(() => {
    const change = () => {
      runtimeRef.current?.player.pause();
      setPage(readPage(window.location.hash));
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const navigate = (next: Page) => {
    runtimeRef.current?.player.pause();
    if (window.location.hash !== pageHash(next))
      window.location.hash = pageHash(next);
    setPage(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  const runtime = runtimeRef.current;
  const state = runtime?.player.getState(),
    lab = runtime?.lab.snapshot(),
    world = runtime?.world.snapshot();
  const scene = lab?.scene ?? 1,
    lang = state?.lang ?? "en";
  const openExplore = () => navigate("activity");
  const group =
    scene <= 3 ? "human" : scene <= 8 ? "ai" : scene <= 11 ? "calc" : "connect";
  const audioStatus = runtime?.audio.getStatus();
  const panel =
    scene === 6
      ? "panel.digits"
      : scene === 7
        ? "panel.words"
        : scene === 8
          ? "panel.books"
          : "panel." + group;
  const labels = Object.fromEntries(
    PLAYER_LABEL_IDS.map((key) => [key, t(key)]),
  ) as PlayerLabels;
  if (page === "guided-course") return <GuidedCourse />;
  if (page === "chapter-two") return <ChapterTwo />;
  if (page === "lesson-practice")
    return (
      <LessonQuizWorkflow
        onBack={() => navigate("lesson")}
        onOutcomes={(events) =>
          window.dispatchEvent(
            new CustomEvent("learnai:quiz-outcomes", { detail: events }),
          )
        }
      />
    );
  if (page === "lesson-two") return <LessonTwo />;
  if (page === "activity")
    return (
      <div className="app-shell lesson-shell">
        <header className="topbar">
          <a
            className="brand"
            href="#/home"
            onClick={(e) => {
              e.preventDefault();
              navigate("home");
            }}
          >
            <BrandLogo />
          </a>
          <button onClick={() => navigate("chapter")}>
            ← {quizText("quiz.back", lang)}
          </button>
          <div className="language-switch">
            {(["en", "ur"] as const).map((value) => (
              <button
                key={value}
                aria-pressed={lang === value}
                onClick={() => runtime?.player.setLang(value)}
              >
                {quizText(value === "en" ? "quiz.english" : "quiz.roman", lang)}
              </button>
            ))}
          </div>
        </header>
        <ChapterNavigation
          active="activity"
          navigate={navigate}
          lang={interfaceLanguage}
        />
        <main>
          {runtime ? (
            <Explore
              runtime={runtime}
              initialPractice={practice}
              onPracticeChange={setPractice}
            />
          ) : (
            <p role="status">{quizText("quiz.loading", lang)}</p>
          )}
          <div className="quiz-actions">
            <button onClick={() => navigate("lesson")}>
              ← {quizText("quiz.nav.lesson", lang)}
            </button>
            <button className="primary" onClick={() => navigate("quiz")}>
              {quizText("quiz.start", lang)} →
            </button>
          </div>
        </main>
      </div>
    );
  if (page === "quiz")
    return (
      <ChapterQuiz
        initialSession={quizSession}
        onSessionChange={setQuizSession}
        onNavigate={navigate}
        initialAttempt={(quizSummary?.attempts ?? 0) + 1}
        onResult={(score) => {
          const next = recordPreviewResult(quizSummary, score);
          setQuizSummary(next);
          savePreviewResults(next);
        }}
        onBack={() => navigate("chapter")}
        onLesson={() => navigate("lesson")}
        initialLang={lang}
        onOutcomes={(events) =>
          window.dispatchEvent(
            new CustomEvent("learnai:quiz-outcomes", { detail: events }),
          )
        }
      />
    );
  if (page !== "lesson")
    return (
      <CourseHome page={page} navigate={navigate} quizSummary={quizSummary} />
    );
  return (
    <div className="app-shell lesson-shell l11-updated">
      <header className="topbar">
        <a className="brand" href="#/home" onClick={() => navigate("home")}>
          <BrandLogo />
        </a>
        <nav className="lesson-breadcrumbs" aria-label={t("app.navigation")}>
          <a href="#/home" onClick={() => navigate("home")}>
            {t("app.home")}
          </a>
          <span aria-hidden="true">/</span>
          <a href="#/chapter/1" onClick={() => navigate("chapter")}>
            {t("app.chapter_link")}
          </a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{t("app.lesson_number")}</span>
        </nav>
        <InterfaceLanguageSwitch />
      </header>
      <ChapterNavigation
        active="lesson"
        navigate={navigate}
        lang={interfaceLanguage}
        showCrumbs={false}
      />
      <main>
        <div className="lesson-heading">
          <div>
            <span className="eyebrow">{t("app.guide")}</span>
            <h1>{t("lesson.title")}</h1>
            <p>{t("lesson.subtitle")}</p>
          </div>
          <span className="duration-badge">{t("app.estimate")}</span>
        </div>
        {!started ? (
          <section className="intro-card">
            <div className="intro-art">
              <Classroom
                backgroundUrl={classroomBackground}
                state={{
                  clock: 0,
                  actors: [
                    {
                      id: "teacher",
                      rig: "teacher",
                      at: { x: 31, y: 82 },
                      move: "idle",
                      since: 0,
                    },
                    {
                      id: "student",
                      rig: "student",
                      at: { x: 57, y: 82 },
                      move: "listen",
                      since: 0,
                    },
                  ],
                  props: [
                    { id: "usb", asset: "usb-metal", at: { x: 40, y: 66.5 } },
                  ],
                }}
                title={t("stage.title")}
                labels={{
                  teacher: t("stage.teacher"),
                  student: t("stage.student"),
                }}
                covers={2}
                board={
                  <g fill="#f8f0d6" textAnchor="middle">
                    <text x="508" y="161" fontSize="40">
                      ?
                    </text>
                    <text x="508" y="230" fontSize="21">
                      {t("app.objective")}
                    </text>
                  </g>
                }
              />
            </div>
            <div className="intro-copy">
              <span className="eyebrow">{t("panel.human")}</span>
              <h2>{t("app.objective")}</h2>
              <p>{t("app.intro")}</p>
              <ol className="intro-steps">
                {["watch", "discover", "try"].map((step, i) => (
                  <li key={step}>
                    <span>{i + 1}</span>
                    {t("intro.step." + step)}
                  </li>
                ))}
              </ol>
              <button
                type="button"
                className="primary"
                disabled={!runtime}
                onClick={() => {
                  setStarted(true);
                  runtime?.start();
                }}
              >
                {t("app.start")}
                <span aria-hidden="true">→</span>
              </button>
              <small>{t("app.voice.synthetic")}</small>
            </div>
          </section>
        ) : (
          runtime &&
          state &&
          lab &&
          world && (
            <>
              <div className="lesson-mode">
                <span>
                  {t("app.scene") +
                    " " +
                    scene +
                    " " +
                    t("app.of") +
                    " 12 · " +
                    t("scene." + scene)}
                </span>
              </div>

              <div className="classroom-layout">
                <LessonSections
                  active={scene}
                  onSelect={(index) => runtime.player.seek?.(index)}
                />
                <div className="lesson-surface">
                  <PlayerView
                    player={runtime.player}
                    labels={labels}
                    reduceMotion={reduceMotion}
                    activity={
                      scene >= 6 && scene <= 8 ? (
                        <EverydayControls
                          key={scene}
                          runtime={runtime}
                          lab={lab}
                        />
                      ) : undefined
                    }
                    status={
                      <div className="speaker-line">
                        <span
                          className="speaker-dot"
                          data-active={runtime.audio.isSpeaking()}
                        />
                        {t(
                          "speaker." + (runtime.audio.speaker() ?? "narrator"),
                        )}
                        <span>
                          {runtime.audio.getStatus() === "ur-pending"
                            ? t("audio.ur.pending")
                            : t(lang === "ur" ? "audio.ur" : "audio.en")}
                        </span>
                      </div>
                    }
                    onHint={() => setHint(!hint)}
                    stage={
                      <div className="classroom-scene-frame" key={scene}>
                        <div className="scene-chapter-label">
                          {t("scene." + scene)}
                        </div>
                        <Classroom
                          backgroundUrl={classroomBackground}
                          state={world}
                          title={t("stage.title")}
                          labels={{
                            teacher: t("stage.teacher"),
                            student: t("stage.student"),
                            robot: t("stage.robot"),
                          }}
                          covers={lab.covers}
                          speaker={
                            runtime.audio.speaker() === "narrator"
                              ? undefined
                              : runtime.audio.speaker()
                          }
                          speaking={runtime.audio.isSpeaking()}
                          mouth={runtime.audio.mouthPose()}
                          reduceMotion={reduceMotion}
                          board={<Board lab={lab} world={world} />}
                          foreground={
                            scene >= 2 &&
                            scene <= 3 &&
                            lab.memory.length > 0 ? (
                              <ThoughtBubble
                                student={world.actors.find(
                                  (a) => a.id === "student",
                                )}
                                memory={lab.memory}
                              />
                            ) : undefined
                          }
                        />
                      </div>
                    }
                  />
                  <div className="lesson-timeline">
                    <div>
                      <strong>{t("timeline.title")}</strong>
                      <span>
                        {state.beatIndex + 1} / {state.beatCount}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={state.beatCount - 1}
                      step={1}
                      value={state.beatIndex}
                      aria-label={t("timeline.title")}
                      onChange={(e) =>
                        runtime.player.seek?.(Number(e.target.value))
                      }
                    />
                    <div>
                      <button
                        type="button"
                        disabled={state.beatIndex === 0}
                        onClick={() =>
                          runtime.player.seek?.(state.beatIndex - 1)
                        }
                      >
                        ← {t("timeline.previous")}
                      </button>
                      <small>{t("timeline.help")}</small>
                      <button
                        type="button"
                        disabled={state.beatIndex === state.beatCount - 1}
                        onClick={() =>
                          runtime.player.seek?.(state.beatIndex + 1)
                        }
                      >
                        {t("timeline.next")} →
                      </button>
                    </div>
                  </div>
                  {hint && (
                    <aside className="hint-card" role="status">
                      {t("app.hint")}
                    </aside>
                  )}
                  {(audioStatus === "error" || audioStatus === "blocked") && (
                    <button
                      type="button"
                      className="audio-warning"
                      onClick={() =>
                        audioStatus === "blocked"
                          ? runtime.audio.resume()
                          : runtime.player.repeat()
                      }
                    >
                      {t(
                        audioStatus === "blocked"
                          ? "app.voice.blocked"
                          : "app.voice.error",
                      )}
                    </button>
                  )}
                  {state.finished && (
                    <div className="end-actions">
                      <strong>{t("app.done")}</strong>
                      <div>
                        <button type="button" onClick={() => runtime.replay()}>
                          {t("control.watchagain")}
                        </button>
                        <button
                          type="button"
                          className="primary"
                          onClick={openExplore}
                        >
                          {t("control.teach")}
                          <span aria-hidden="true">→</span>
                        </button>
                      </div>
                      <small>{t("app.nextlesson")}</small>
                    </div>
                  )}
                </div>
                <aside className="learning-sidebar">
                  <span className="eyebrow">{t("panel." + group)}</span>
                  <h2>{t(panel + ".title")}</h2>
                  <p>{t(panel + ".body")}</p>
                  {scene <= 3 && (
                    <div className="memory-panel">
                      <h3>{t("panel.memory")}</h3>
                      {lab.memory.length === 0 ? (
                        <p className="empty-note">{t("panel.memory.empty")}</p>
                      ) : (
                        lab.memory.map((id) => (
                          <div className="memory-card" key={id}>
                            <svg viewBox="-40 -35 80 70" aria-hidden="true">
                              <ObjectArt
                                kind={id === "mouse" ? "mouse" : "usb-" + id}
                              />
                            </svg>
                            <div>
                              <strong>
                                {t(
                                  id === "mouse" ? "stage.mouse" : "stage.usb",
                                )}
                              </strong>
                              <small>{t("stage." + id)}</small>
                            </div>
                            <span aria-hidden="true">✓</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                  {scene >= 4 && scene <= 5 && (
                    <div className="evidence-panel">
                      <h3>
                        {t("panel.training")}
                        <span>{lab.model.examples.length}</span>
                      </h3>
                      {lab.model.examples.length === 0 ? (
                        <p className="empty-note">{t("panel.ai.empty")}</p>
                      ) : (
                        lab.model.examples.map((e) => (
                          <div className="evidence-row" key={e.id}>
                            <span className="example-dot" />
                            {t("stage." + e.id)}
                            <strong>{t("stage.usb")}</strong>
                          </div>
                        ))
                      )}
                      <p className="small-note">{t("model.note")}</p>
                    </div>
                  )}
                  {scene >= 9 && lab.history.length > 0 && (
                    <div className="timing-panel">
                      <h3>{t("timing.demo")}</h3>
                      {lab.history.map((row) => (
                        <div key={row.kind}>
                          <span>{t("stage." + row.kind)}</span>
                          <strong>
                            {(row.childStopped! / 1000).toFixed(1) + "s"}
                          </strong>
                          <strong>
                            {(row.robotStopped! / 1000).toFixed(1) + "s"}
                          </strong>
                        </div>
                      ))}
                      <p>{t("timing.note")}</p>
                    </div>
                  )}
                  <div className="sidebar-foot">
                    <p>
                      {t(
                        scene <= 3
                          ? "panel.human.note"
                          : scene <= 8
                            ? "analogy.note"
                            : "panel.calc.note",
                      )}
                    </p>
                  </div>
                </aside>
              </div>
              <div className="lesson-settings">
                <button
                  type="button"
                  onClick={() => navigate("lesson-practice")}
                >
                  {lessonUi("practiceLink")}
                </button>
                <button type="button" onClick={() => navigate("quiz")}>
                  {lessonUi("chapterQuizLink")}
                </button>
                <button
                  type="button"
                  aria-pressed={runtime.audio.isEnabled()}
                  onClick={() =>
                    runtime.audio.setEnabled(!runtime.audio.isEnabled())
                  }
                >
                  {t(
                    runtime.audio.isEnabled()
                      ? "app.voice.on"
                      : "app.voice.off",
                  )}
                </button>
                <label>
                  <input
                    type="checkbox"
                    checked={reduceMotion}
                    onChange={(e) => setReduceMotion(e.target.checked)}
                  />
                  {t("app.motion")}
                </label>
                <button
                  type="button"
                  onClick={() => {
                    runtime.replay();
                  }}
                >
                  {t("app.restart")}
                </button>
              </div>
            </>
          )
        )}
        {started && (
          <>
            <LearningWhatIf onOpen={() => runtime?.player.pause()} />
            <LessonTranscript
              lang={lang}
              onSelect={(index) => runtime?.player.seek?.(index)}
            />
            <div className="lesson-next-link">
              <a href="#/lesson/1.2">{lessonUi("continueLesson")}</a>
            </div>
          </>
        )}
        <details className="lesson-notes">
          <summary>{t("app.notes")}</summary>
          <LessonNotes lang={lang} />
        </details>
      </main>
      <footer>
        {t("app.brand")}
        <span>{t("app.chapter")}</span>
      </footer>
    </div>
  );
}
