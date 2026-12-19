import { LectureHeading } from "../../../app/src/features/narrated-learning/LectureHeading";
import { LectureFooter } from "../../../app/src/features/narrated-learning/LectureFooter";
import { ConceptArt } from "../../../app/src/ConceptArt";
import { FairScene } from "../../../app/src/FairScene";
import { CourseHeader } from "../../../app/src/CourseInterface";
import { CourseBack } from "../../../app/src/CourseBack";
import { ChapterSequence } from "../../../app/src/ChapterSequence";
import { DataIntroduction, DataIntroductionActivity, dataIntroduction } from "./DataIntroduction";
// Chapter two implementation. Owner: Majid.
import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { lessons, ui } from "./content";
import { ChapterTwoStory } from "./visual-learning/ChapterTwoStory";
import { Assessment } from "./quiz/Assessment";
import { Activity } from "./activity/Activity";
import { readProgress } from "./progress/store";
import "./chapter.css";
import "./chapter-layout.css";

const lessonIllustrations = ["data", "labels", "bias"] as const;
/** Chapter Two at this module boundary. */
export function ChapterTwo() {
  const { language: lang } = useInterfaceLanguage(),
    [hash, setHash] = useState(window.location.hash),
    [progress, setProgress] = useState(readProgress);
  useEffect(() => {
    const change = () => {
      setHash(window.location.hash);
      setProgress(readProgress());
      window.scrollTo({ top: 0, behavior: "instant" });
    };
    const update = () => setProgress(readProgress());
    window.addEventListener("hashchange", change);
    window.addEventListener("learnai:chapter2-progress", update);
    return () => {
      window.removeEventListener("hashchange", change);
      window.removeEventListener("learnai:chapter2-progress", update);
    };
  }, []);
  const match = hash.match(/lesson\/2\.([123])/),
    index = match ? Number(match[1]) - 1 : -1,
    lesson = lessons[index],
    mode = hash.endsWith("/activity")
      ? "activity"
      : hash.endsWith("/quiz")
        ? "quiz"
        : "learning",
    scope = lesson?.id ?? "chapter",
    introductory = hash.startsWith("#/lesson/2.0"),
    overview = !introductory && !lesson && mode !== "quiz",
    // FR-LNG-003: the chapter assessment is shown in English whatever the interface language.
    chapterQuiz = mode === "quiz" && scope === "chapter";
  return (
    <div
      className={`app-shell c2-shell ${overview ? "chapter-overview c2-overview" : "ai-introduction c2-lesson-shell"}`}
      dir={lang === "ur" && !chapterQuiz ? "rtl" : "ltr"}
    >
      <CourseHeader
        chapter={2}
        lesson={introductory ? dataIntroduction.id : lesson?.id}
      />
      <main className={overview ? "c2-main course-main" : "c2-main"}>
        {introductory ? (
          mode === "activity" ? <DataIntroductionActivity lang={lang}/> : <DataIntroduction lang={lang} />
        ) : overview ? (
          <ChapterSequence
            chapter={2}
            language={lang}
            title={ui("title", lang)}
            description={ui("overview", lang)}
            banner={<FairScene />}
            lessons={[dataIntroduction, ...lessons].map((entry, i) => ({
              id: entry.id,
              title: entry.title[lang],
              description: entry.scenario[lang],
              art: (
                i === 0 ? <FairScene /> : <ConceptArt kind={lessonIllustrations[i - 1]} />
              ),
              progress: progress.sections[entry.id]?.length
                ? `${progress.sections[entry.id].length}/${entry.sections.length} · ${lang === "ur" ? "حصے مکمل" : "sections completed"}`
                : undefined,
              completed: entry.sections.every((_, index) => progress.sections[entry.id]?.includes(index)),
            }))}
            activity={{
              title:
                lang === "ur" ? "مناسب ڈیٹا چنیں" : "Choose the right data",
              description:
                lang === "ur"
                  ? "اسکول کے میلے میں طے کریں کہ ہر سوال کا جواب کون سی معلومات دیتی ہیں۔"
                  : "Decide which evidence answers each question at the school fair.",
              href: "#/lesson/2.1/activity",
              art: (
                <ConceptArt kind="data" />
              ),
            }}
            quiz={{
              title:
                lang === "ur"
                  ? "اپنی سمجھ آزمائیں"
                  : "Check your understanding",
              description:
                lang === "ur"
                  ? "ڈیٹا کی اقسام، لیبل اور معیار پر ۲۴ سوال اور سرگرمیاں۔"
                  : "24 tasks on data types, labels, and data quality.",
              href: "#/chapter/2/quiz",
              art: (
                <ConceptArt kind="bias" />
              ),
              result: progress.attempts
                .filter((attempt) => attempt.scope === "chapter")
                .slice(-1)
                .map((attempt) => (
                  <p key={attempt.id}>
                    {ui("latest", lang)}: {attempt.points}/{attempt.available} ·{" "}
                    {Math.round(attempt.raw * 100)}% · {ui("awarded", lang)}{" "}
                    {Math.round(attempt.awarded * 100)}%
                  </p>
                )),
            }}
          />
        ) : (
          <>
            <CourseBack
              href={
                lesson && mode !== "learning"
                  ? `#/lesson/${lesson.id}`
                  : "#/chapter/2"
              }
            />
            <LectureHeading phase={mode === "activity" ? "activity" : mode === "quiz" ? "quiz" : undefined} lesson={lesson?.id ?? "2"} title={lesson?.title[lang] ?? ui("assessment", chapterQuiz ? "en" : lang)} description={lesson?.scenario[lang] ?? ""}/>
            {mode === "quiz" ? (
              <Assessment
                key={scope}
                scope={scope}
                lang={chapterQuiz ? "en" : lang}
                onBack={() => {
                  window.location.hash = lesson
                    ? `#/lesson/${lesson.id}`
                    : "#/chapter/2";
                }}
              />
            ) : lesson && mode === "activity" ? (
              <>
                <p className="course-experiment-prompt">
                  {lang === "ur"
                    ? "ایک وقت میں ڈیٹا کی صرف ایک چیز بدلیں۔ پھر بتائیں کہ اس تبدیلی سے نمونے یا نتیجے پر کیا اثر پڑا۔"
                    : "Change one thing in the dataset. Explain what changed in the sample or result before you change anything else."}
                </p>
                <Activity key={lesson.id} lesson={index + 1} lang={lang} />
              </>
            ) : (
              lesson && (
                <>
                  <ChapterTwoOpening
                    key={lesson.id}
                    index={index}
                  />
                  <LectureFooter lesson={lesson.id} />
                </>
              )
            )}
          </>
        )}
        <p className="c2-save-note">{ui("saved", lang)}</p>
      </main>
    </div>
  );
}

function ChapterTwoOpening({ index }: { index: number }) {
  return <ChapterTwoStory index={index}/>;
}
