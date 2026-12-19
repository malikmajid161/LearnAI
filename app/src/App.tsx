import { LessonTwoActivity } from "../../chapters/ch01_what_is_ai/activity/LessonTwoActivity";
import { LessonOneActivity } from "../../chapters/ch01_what_is_ai/activity/LessonOneActivity";
import { CourseHeader } from "./CourseInterface";
import strings from "./shell-strings.json";
import { useEffect, useState } from "react";
import { AIIntroduction } from "../../chapters/ch01_what_is_ai/ui/visual-learning/AIIntroduction";
import { GuidedCourse } from "./features/guided-learning/GuidedCourse";
import { ModelLab } from "./features/guided-learning/ModelLab";
// Routes the learning app and coordinates the Chapter 1 runtime. Owner: Majid.
import { ChapterTwo } from "../../chapters/ch02_data_the_fuel_of_ai/ui/ChapterTwo";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import { LessonTwo } from "../../chapters/ch01_what_is_ai/ui/lesson-01-02/LessonTwo";
import { CourseHome } from "./CourseHome";
import {
  ChapterQuiz,
  type QuizSession,
} from "../../chapters/ch01_what_is_ai/ui/quiz/ChapterQuiz";
import { pendingChapterOneLessons } from "../../chapters/ch01_what_is_ai/ui/learning-progress";
import { ChapterNavigation } from "../../chapters/ch01_what_is_ai/ui/ChapterNavigation";
import {
  readPreviewResults,
  recordPreviewResult,
  savePreviewResults,
} from "../../chapters/ch01_what_is_ai/ui/quiz/preview-results";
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
  if (page === "model-lab") return <ModelLab />;
  if (page === "lesson") return <AIIntroduction />;
  if (page === "guided-course") return <GuidedCourse />;
  if (page === "chapter-two") return <ChapterTwo />;
  if (page === "lesson-two-activity") return <LessonTwoActivity />;
  if (page === "lesson-two") return <LessonTwo />;
  if (page === "activity") return <LessonOneActivity />;
  if (page === "quiz") {
    const pending = pendingChapterOneLessons();
    if (pending.length) {
      return (
        <div
          className="app-shell lesson-shell chapter-one-activity"
          dir={lang === "ur" ? "rtl" : "ltr"}
        >
          <CourseHeader chapter={1} />
          <ChapterNavigation active="quiz" navigate={navigate} lang={lang} />
          <main>
            <section
              className="course-topic-opening"
              aria-labelledby="chapter-quiz-locked"
            >
              <h1 id="chapter-quiz-locked">
                {strings.chapter_quiz_locked[lang]}
              </h1>
              <p className="course-topic-copy">
                {strings.chapter_quiz_locked_explanation[lang]}
              </p>
              {pending.map((lesson) => (
                <a
                  key={lesson}
                  href={pageHash(lesson === "1.1" ? "lesson" : "lesson-two")}
                >
                  {strings.lesson[lang]} {lesson}
                </a>
              ))}
            </section>
          </main>
        </div>
      );
    }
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
  }
  if (page === "home" || page === "chapter")
    return (
      <CourseHome page={page} navigate={navigate} quizSummary={quizSummary} />
    );
  return <AIIntroduction />;
}
