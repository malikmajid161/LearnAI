import { HeaderAccount } from "./features/access/HeaderAccount";
import { useEffect, useRef, useState } from "react";
import { AIIntroduction } from "./features/chapter-01/visual-learning/AIIntroduction";
import { GuidedCourse } from "./features/guided-learning/GuidedCourse";
// Routes the learning app and coordinates the Chapter 1 runtime. Owner: Majid.
import { ChapterTwo } from "./features/chapter-02/ChapterTwo";
import { LessonQuizWorkflow } from "./features/chapter-01/quiz/LessonQuizWorkflow";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import { LessonTwo } from "./features/chapter-01/lesson-01-02/LessonTwo";
import { BrandLogo } from "./BrandLogo";
import { makeRuntime, type Runtime } from "./runtime";
import type { Practice } from "./features/chapter-01/activity/practice";
import { Explore } from "./features/chapter-01/activity/Explore";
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
export function App() {
  const { language: interfaceLanguage } = useInterfaceLanguage();
  const [page, setPage] = useState<Page>(() => readPage(window.location.hash));
  const [quizSummary, setQuizSummary] = useState(readPreviewResults);
  const [quizSession, setQuizSession] = useState<QuizSession | null>(null);
  const [practice, setPractice] = useState<Practice | null>(null);
  const [, redraw] = useState(0);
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
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  };
  const runtime = runtimeRef.current;
  const lang = interfaceLanguage;
  if (page === "lesson") return <AIIntroduction />;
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
          <HeaderAccount />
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
  if (page === "home" || page === "chapter")
    return (
      <CourseHome page={page} navigate={navigate} quizSummary={quizSummary} />
    );
  return <AIIntroduction />;
}
