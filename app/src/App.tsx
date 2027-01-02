import { isTeacherPreview } from "./features/access/teacher-preview";
import { LessonTwoActivity } from "../../chapters/ch01_what_is_ai/activity/LessonTwoActivity";
import { UniformLessonStory } from "./features/narrated-learning/UniformLessonStory";
import { ExtraActivityPage } from "./features/chapter-practice/ExtraActivityPage";
import { practiceActivities } from "./features/chapter-practice/catalog";
import { LessonOneActivity } from "../../chapters/ch01_what_is_ai/activity/LessonOneActivity";
import { LessonPractice } from "../../chapters/ch01_what_is_ai/ui/quiz/LessonPractice";
import { MixedLessonQuiz } from "./features/assessment/MixedLessonQuiz";
import { ChapterSequence } from "./ChapterSequence";
import { CourseBack } from "./CourseBack";
import { CourseHeader } from "./CourseInterface";
import strings from "./shell-strings.json";
import { useEffect, useState } from "react";
import { GuidedCourse } from "./features/guided-learning/GuidedCourse";
import { ModelLab } from "./features/guided-learning/ModelLab";
import { TrainingLab } from "./features/training-lab/TrainingLab";
import { DatasetBuilder } from "./features/dataset-builder/DatasetBuilder";
import { ImageTraining } from "./features/image-training/ImageTraining";
import { ToolsGuide } from "./features/tools-guide/ToolsGuide";
import { FinalProject } from "./features/final-project/FinalProject";
import { Revision } from "./features/revision/Revision";
// Routes the learning app and coordinates the Chapter 1 runtime. Owner: Majid.
import { ChapterTwo } from "../../chapters/ch02_data_the_fuel_of_ai/ui/ChapterTwo";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import { LessonThree } from "../../chapters/ch01_what_is_ai/ui/lesson-01-03/LessonThree";
import { CourseHome } from "./CourseHome";
import { LearningDashboard } from "./LearningDashboard";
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
import { chapterBlocker, watchChapterPasses } from "./features/access/chapter-access";
import { ChapterLocked } from "./features/access/ChapterLocked";
import { recordCourseAttempt } from "./features/access/course-progress";
import { MyMarks } from "./features/marks/MyMarks";
import { GuestQuizLocked } from "./features/access/GuestQuizLocked";
import { PUBLIC_WEB, isPublicLearner } from "./features/access/public-web";
import { readAccessSession } from "./features/access/preview-access";
export function App() {
  const { language: interfaceLanguage } = useInterfaceLanguage();
  const [routeHash, setRouteHash] = useState(window.location.hash);
  const [page, setPage] = useState<Page>(() => readPage(window.location.hash));
  const [quizSummary, setQuizSummary] = useState(readPreviewResults);
  const [quizSession, setQuizSession] = useState<QuizSession | null>(null);
  useEffect(() => {
    const change = () => {
      setRouteHash(window.location.hash);
      setPage(readPage(window.location.hash));
    };
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(watchChapterPasses, []);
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
  const gatedChapter = Number(routeHash.match(/^#\/(?:chapter\/(\d+)(?:\/|$)|lesson\/(\d+)\.)/)?.slice(1).find(Boolean) ?? 0);
  const isGuestBrowser = PUBLIC_WEB && isPublicLearner(readAccessSession());
  // A guest cannot take the scored chapter tests, so the "pass the previous test" gate would
  // hide every later chapter. Guests explore all lessons; only the scored tests stay locked.
  const blocker = gatedChapter && !isGuestBrowser ? chapterBlocker(gatedChapter) : null;
  if (blocker !== null) return <ChapterLocked chapter={gatedChapter} blocker={blocker} />;
  const guestQuizChapter = isGuestBrowser ? routeHash.match(/^#\/chapter\/(\d+)\/quiz$/)?.[1] : undefined;
  if (guestQuizChapter) return <GuestQuizLocked chapter={Number(guestQuizChapter)} />;
  const extraActivityMatch = routeHash.match(/^#\/lesson\/([1-4]\.[0-3])\/activity\/([a-z0-9-]+)$/);
  if (extraActivityMatch) {
    const activity = practiceActivities.find(item => item.id === extraActivityMatch[2] && item.lesson === extraActivityMatch[1]);
    return activity ? <ExtraActivityPage key={activity.id} activity={activity}/> : <div className="app-shell"><main><h1>{lang === "ur" ? "سرگرمی دستیاب نہیں" : "Activity unavailable"}</h1><a href={`#/lesson/${extraActivityMatch[1]}/activity`}>{lang === "ur" ? "سبق کی سرگرمی پر واپس جائیں" : "Return to the lesson activity"}</a></main></div>;
  }
  const lessonQuizId = routeHash.match(/^#\/lesson\/(2\.0|[1-4]\.[123])\/(?:quiz|practice)$/)?.[1];
  if (lessonQuizId && routeHash !== "#/lesson/1.1/practice") return <MixedLessonQuiz key={lessonQuizId} lesson={lessonQuizId}/>;
  if (page === "locked-chapter" || page === "locked-lesson") {
    const chapter = Number(routeHash.match(/(?:chapter|lesson)\/(\d+)/)?.[1] ?? 5);
    const title = [strings.c1, strings.c2, strings.c3, strings.c4, strings.c5, strings.c6, strings.c7, strings.c8, strings.c9, strings.c10][chapter - 1];
    const t = (en: string, ur: string) => lang === "ur" ? ur : en;
    const lessonId = routeHash.match(/lesson\/((?:10|[1-9])\.[123])/)?.[1];
    return <div className="app-shell locked-chapter" dir={lang === "ur" ? "rtl" : "ltr"}><main>
      {lessonId ? <><CourseBack href={`#/chapter/${chapter}`} /><header className="ai-intro-heading"><p className="eyebrow">{strings.chapter[lang]} {chapter} · {t("Lesson", "سبق")} {lessonId}</p><h1>{t(`Lesson ${lessonId}`, `سبق ${lessonId}`)}</h1><p>{title[lang]}</p></header><section className="locked-chapter-message"><span aria-hidden="true">◇</span><h2>{t("This lesson is being prepared.", "یہ سبق تیار ہو رہا ہے۔")}</h2><p>{t("Learning, activity and quiz content will appear here when ready. Your saved progress in available lessons is unaffected.", "سبق، سرگرمی اور کوئز تیار ہونے پر یہاں دستیاب ہوں گے۔ دستیاب اسباق کی محفوظ پیش رفت برقرار ہے۔")}</p><a className="dashboard-action" href={`#/chapter/${chapter}`}>{t("Back to chapter", "باب پر واپس جائیں")}</a></section></> : <ChapterSequence chapter={chapter} language={lang} title={title[lang]} description={t("Three discoveries to explore when this chapter is ready.", "باب تیار ہونے پر تین نئے اسباق یہاں دستیاب ہوں گے۔")} banner={null} locked lessons={[1,2,3].map((number) => ({ id: `${chapter}.${number}`, title: t(`Lesson ${chapter}.${number}`, `سبق ${chapter}.${number}`), description: t("Content is being prepared. Learning, activity and quiz will appear when ready.", "مواد تیار ہو رہا ہے۔ مکمل ہونے پر سبق، سرگرمی اور کوئز دستیاب ہوں گے۔"), art: null, locked: true }))} activity={{ title: t("Chapter activity", "باب کی سرگرمی"), description: t("Apply the chapter's ideas when the content is ready.", "مواد تیار ہونے پر سیکھی ہوئی باتوں کو آزمائیں۔"), href: `#/lesson/${chapter}.1/activity`, art: null }} quiz={{ title: t("Chapter quiz", "باب کا کوئز"), description: t("Check your understanding when this chapter is available.", "باب دستیاب ہونے پر اپنی سمجھ جانچیں۔"), href: `#/chapter/${chapter}/quiz`, art: null }} />}
    </main></div>;
  }
  if (page === "lesson-three") return <LessonThree key={routeHash} mode={routeHash.endsWith("/activity") ? "activity" : /\/(quiz|practice)$/.test(routeHash) ? "quiz" : "learning"}/>;
  if (page === "lesson-practice") return <LessonPractice onBack={() => navigate("lesson")} onContinue={() => navigate("lesson-two")} onOutcomes={(events) => window.dispatchEvent(new CustomEvent("learnai:quiz-outcomes", { detail: events }))} />;
  if (page === "model-lab") return <ModelLab />;
  if (page === "training-lab") return <TrainingLab />;
  if (page === "dataset-builder") return <DatasetBuilder />;
  if (page === "image-training") return <ImageTraining />;
  if (page === "tools-guide") return <ToolsGuide />;
  if (page === "final-project") return <FinalProject />;
  if (page === "revision") return <Revision />;
  if (page === "my-marks") return isTeacherPreview() ? <LearningDashboard /> : <MyMarks />;
  if (page === "lesson") return <UniformLessonStory lesson="1.1" />;
  if (page === "guided-course") return <GuidedCourse />;
  if (page === "chapter-two") return <ChapterTwo />;
  if (page === "lesson-two-activity") return <LessonTwoActivity />;
  if (page === "lesson-two") return <UniformLessonStory lesson="1.2" />;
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
          <main className="quiz-unlock-main">
            <header className="quiz-unlock-heading">
              <div className="quiz-unlock-kicker"><span>{lang === "ur" ? "باب ۰۱ · جانچ" : "CHAPTER 01 · ASSESSMENT"}</span><span className="quiz-unlock-badge"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>{lang === "ur" ? "ابھی مقفل" : "Not unlocked yet"}</span></div>
              <h1 id="chapter-quiz-locked">{lang === "ur" ? "باب ۱ کا کوئز" : "Chapter 1 quiz"}</h1>
              <p>{strings.chapter_quiz_locked_explanation[lang]}</p>
              <div className="quiz-unlock-progress"><div><strong>{3 - pending.length} / 3</strong><span>{lang === "ur" ? "ضروری اسباق مکمل" : "required lessons complete"}</span></div><progress value={3 - pending.length} max={3} aria-label={lang === "ur" ? "کوئز کھولنے کی پیش رفت" : "Quiz unlock progress"} /></div>
            </header>
            <section className="quiz-unlock-requirements" aria-labelledby="quiz-unlock-next">
              <div className="chapter-cards-heading"><h2 id="quiz-unlock-next">{lang === "ur" ? "اگلا مرحلہ" : "Your next step"}</h2><p>{lang === "ur" ? "ہر سبق کے تمام تعلیمی حصے مکمل کریں۔ پھر کوئز کھل جائے گا۔" : "Work through every learning section. The quiz opens when all three lessons are complete."}</p></div>
              <div className="quiz-required-lessons">
                {(["1.1", "1.2", "1.3"] as const).map((lesson) => {
                  const complete = !pending.includes(lesson);
                  const next = pending[0] === lesson;
                  return <article className="quiz-required-lesson" data-complete={complete} key={lesson}>
                    <div className="quiz-required-top"><span className="chapter-card-number">{lesson}</span><span className="quiz-required-status">{complete ? lang === "ur" ? "✓ مکمل" : "✓ Complete" : lang === "ur" ? "سبق باقی ہے" : "Learning remaining"}</span></div>
                    <h3>{(lesson === "1.1" ? strings.lesson_one : lesson === "1.2" ? strings.lesson_two : { en: "AI in everyday life", ur: "روزمرہ زندگی میں اے آئی" })[lang]}</h3>
                    <p>{complete ? lang === "ur" ? "یہ سبق مکمل ہے۔ آپ اسے دوبارہ دیکھ سکتے ہیں۔" : "This lesson is complete. You can review it anytime." : lang === "ur" ? "کوئز کھولنے کے لیے اس سبق کے تمام حصے مکمل کریں۔" : "Complete this lesson's learning sections to unlock the chapter quiz."}</p>
                    <a className={next ? "quiz-required-action primary" : "quiz-required-action"} href={pageHash(lesson === "1.1" ? "lesson" : lesson === "1.2" ? "lesson-two" : "lesson-three")}>{complete ? lang === "ur" ? "سبق دہرائیں" : "Review lesson" : next ? lang === "ur" ? "سیکھنا جاری رکھیں" : "Continue learning" : lang === "ur" ? "سبق کھولیں" : "Open lesson"}<span aria-hidden="true">{lang === "ur" ? "←" : "→"}</span></a>
                  </article>;
                })}
              </div>
            </section>
            <p className="quiz-unlock-note">{lang === "ur" ? "آپ کی پیش رفت محفوظ رہتی ہے۔ جب تیار ہوں، واپس آ کر کوئز دیں۔" : "Your learning progress stays saved. Come back for the quiz when you are ready."}</p>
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
          recordCourseAttempt(1, score.correct / score.total);
        }}
        onBack={() => navigate("chapter")}
        onLesson={() => navigate("lesson")}
        onOutcomes={(events) =>
          window.dispatchEvent(
            new CustomEvent("learnai:quiz-outcomes", { detail: events }),
          )
        }
      />
    );
  }
  if (page === "home") return <LearningDashboard />;
  if (page === "chapter")
    return (
      <CourseHome quizSummary={quizSummary} />
    );
  return <UniformLessonStory lesson="1.1" />;
}
