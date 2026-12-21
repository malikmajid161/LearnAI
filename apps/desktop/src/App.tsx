import { LessonOneActivity } from "./features/chapter-01/activity/LessonOneActivity";
import { LessonTwoActivity } from "./features/chapter-01/activity/LessonTwoActivity";
import { useEffect, useState } from "react";
import { AIIntroduction } from "./features/chapter-01/visual-learning/AIIntroduction";
import { GuidedCourse } from "./features/guided-learning/GuidedCourse";
// Routes the learning app and coordinates the Chapter 1 runtime. Owner: Majid.
import { ChapterTwo } from "./features/chapter-02/ChapterTwo";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import { LessonTwo } from "./features/chapter-01/lesson-01-02/LessonTwo";
import { CourseHome } from "./CourseHome";
import {
  ChapterQuiz,
  type QuizSession,
} from "./features/chapter-01/quiz/ChapterQuiz";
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
  useEffect(() => {
    const change = () => {
      setPage(readPage(window.location.hash));
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  const navigate = (next: Page) => {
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
  const lang = interfaceLanguage;
  if (page === "lesson") return <AIIntroduction />;
  if (page === "guided-course") return <GuidedCourse />;
  if (page === "chapter-two") return <ChapterTwo />;
  if (page === "lesson-two") return <LessonTwo />;
  if (page === "lesson-two-activity") return <LessonTwoActivity />;
  if (page === "activity") return <LessonOneActivity />;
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
