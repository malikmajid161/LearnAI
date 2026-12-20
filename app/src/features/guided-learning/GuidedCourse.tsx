import { AlgorithmGuide } from "../training-lab/AlgorithmGuide";
import { LectureHeading } from "../narrated-learning/LectureHeading";
import { CourseHeader } from "../../CourseInterface";
import { ConceptArt } from "../../ConceptArt";
import { courseProgress } from "../access/course-progress";
import { CourseBack } from "../../CourseBack";
import { ChapterSequence } from "../../ChapterSequence";
import { SceneIcon } from "../../../../chapters/ch02_data_the_fuel_of_ai/ui/visual-learning/SceneIcon";
// Connects Chapter 3–4 overviews to their individual narrated lessons. Owner: Majid.
import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { guidedLessons, guideText } from "./catalog";
import { GuidedPractice } from "./GuidedPractice";
import { GuidedPlayer } from "./GuidedPlayer";
import { UniformLessonStory } from "../narrated-learning/UniformLessonStory";
import "./guided-learning.css";

/** Hash changes retain the requested lesson rather than returning to its overview. */
export function GuidedCourse() {
  const { language } = useInterfaceLanguage();
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const update = () => {
      setHash(window.location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  const match = hash.match(/lesson\/([34]\.\d)/);
  const lesson = guidedLessons.find((item) => item.id === match?.[1]);
  const chapter =
    lesson?.chapter ?? Number(hash.match(/chapter\/([34])/)?.[1] ?? 3);
  const text = (key: Parameters<typeof guideText>[0]) =>
    guideText(key, language);
  const lessons = guidedLessons.filter((item) => item.chapter === chapter);
  const overview = !lesson && !hash.endsWith("/quiz");
  const progress = overview ? courseProgress() : undefined;
  return (
    <div
      className={
        overview
          ? "gl-shell app-shell chapter-overview gl-overview"
          : "gl-shell"
      }
      dir={language === "ur" ? "rtl" : "ltr"}
      lang={language}
    >
      <CourseHeader chapter={chapter} lesson={lesson?.id} />
      <main>
        {!overview && (
          <CourseBack
            href={
              lesson && hash.endsWith("/practice")
                ? `#/lesson/${lesson.id}`
                : `#/chapter/${chapter}`
            }
          />
        )}
        {!overview && (
          <LectureHeading phase={hash.endsWith("/activity") ? "activity" : hash.endsWith("/quiz") ? "quiz" : undefined} lesson={lesson?.id ?? String(chapter)} title={lesson?.title[language] ?? text(chapter===3?"chapter3":"chapter4")} description={lesson?.scenario[language] ?? text(chapter===3?"overview3":"overview4")}/>

        )}
        {!lesson && hash.endsWith("/quiz") ? (
          <GuidedPractice
            key={`chapter-${chapter}`}
            lessonId={`${chapter}.1`}
            chapter={chapter}
            language="en"
          />
        ) : lesson ? (
          (hash.endsWith("/practice") || hash.endsWith("/quiz")) ? (
            <GuidedPractice
              key={lesson.id}
              lessonId={lesson.id}
              language={language}
            />
          ) : hash.endsWith("/activity") ? (
            <>
              <GuidedPlayer key={`${lesson.id}-activity`} lesson={lesson} language={language} activityOnly />
              <section className="gl-card gl-handoff"><h2>{language === "ur" ? "اپنی سمجھ جانچیں" : "Ready to check your understanding?"}</h2><a className="gl-link-button" href={`#/lesson/${lesson.id}/quiz`}>{language === "ur" ? "سبق کا کوئز کھولیں" : "Open lesson quiz"}</a></section>
            </>
          ) : (
            <>
              <UniformLessonStory key={lesson.id} lesson={lesson.id} embedded />
              {lesson.id === "3.1" && <AlgorithmGuide family="supervised" />}
              {lesson.id === "3.3" && <AlgorithmGuide family="unsupervised" />}
              {lesson.id === "4.1" && <AlgorithmGuide />}
            </>
          )
        ) : (
          <ChapterSequence
            chapter={chapter}
            language={language}
            title={text(chapter === 3 ? "chapter3" : "chapter4")}
            description={text(chapter === 3 ? "overview3" : "overview4")}
            banner={<ConceptArt kind={chapter === 3 ? "learn" : "evaluate"} />}
            lessons={lessons.map((item, index) => ({
              id: item.id,
              title: item.title[language],
              description: item.scenario[language],
              progress: progress?.completed.has(item.id)
                ? language === "ur" ? "مکمل" : "Completed"
                : undefined,
              art: (
                <SceneIcon
                  name={
                    index === 0 ? "image" : index === 1 ? "text" : "numbers"
                  }
                />
              ),
            }))}
            activity={{
              title: text("handoffTitle"),
              description: text("handoffPending"),
              href: `#/lesson/${chapter}.1/activity`,
              art: <SceneIcon name="image" />,
            }}
            quiz={{
              title: text("assessment"),
              description: text("assessmentIntro"),
              href: `#/chapter/${chapter}/quiz`,
              art: <SceneIcon name="numbers" />,
            }}
          />
        )}
        {overview && chapter === 4 && (
          <section className="gl-card">
            <h2>{language === "ur" ? "اے آئی ماڈلز کا موازنہ" : "Compare AI models"}</h2>
            <a className="gl-link-button" href="#/model-lab">{language === "ur" ? "ٹیوٹوریل کھولیں" : "Open Tutorial"}</a>
          </section>
        )}
        {lesson && hash.endsWith("/activity") && (
          <nav className="gl-footer-nav">
            <a href={`#/chapter/${chapter}`}>
              {text("chapter")} {chapter}
            </a>
            {lessons[lesson.lesson] && (
              <a
                className="gl-link-button"
                href={`#/lesson/${lessons[lesson.lesson].id}`}
              >
                {text("next")} →
              </a>
            )}
          </nav>
        )}
      </main>
    </div>
  );
}
