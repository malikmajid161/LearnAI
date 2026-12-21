import { CourseBack } from "../../CourseBack";
import { BrandLogo } from "../../BrandLogo";
import { HeaderAccount } from "../access/HeaderAccount";
import { ChapterSequence } from "../../ChapterSequence";
import { SceneIcon } from "../chapter-02/visual-learning/SceneIcon";
// Connects Chapter 3–4 overviews to their individual narrated lessons. Owner: Majid.
import { useEffect, useState } from "react";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import { guidedLessons, guideText } from "./catalog";
import { GuidedPractice } from "./GuidedPractice";
import { GuidedPlayer } from "./GuidedPlayer";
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
      <header className="gl-header">
        <a href="#/home" aria-label={text("home")}>
          <BrandLogo />
        </a>
        <InterfaceLanguageSwitch />
        <HeaderAccount />
      </header>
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
          <header className="gl-title">
            <p>
              {text("chapter")} {chapter}
            </p>
            <h1>
              {lesson
                ? lesson.title[language]
                : text(chapter === 3 ? "chapter3" : "chapter4")}
            </h1>
            <p>
              {lesson
                ? lesson.scenario[language]
                : text(chapter === 3 ? "overview3" : "overview4")}
            </p>
          </header>
        )}
        {!lesson && hash.endsWith("/quiz") ? (
          <GuidedPractice
            key={`chapter-${chapter}`}
            lessonId={`${chapter}.1`}
            chapter={chapter}
            language="en"
          />
        ) : lesson ? (
          hash.endsWith("/practice") ? (
            <GuidedPractice
              key={lesson.id}
              lessonId={lesson.id}
              language={language}
            />
          ) : (
            <>
              <GuidedPlayer
                key={lesson.id}
                lesson={lesson}
                language={language}
              />
              <section className="gl-card gl-handoff">
                <h2>{text("handoffTitle")}</h2>
                <p>{text("handoffPending")}</p>
                <a
                  className="gl-link-button"
                  href={`#/lesson/${lesson.id}/practice`}
                >
                  {text("practice")}
                </a>
              </section>
            </>
          )
        ) : (
          <ChapterSequence
            chapter={chapter}
            language={language}
            title={text(chapter === 3 ? "chapter3" : "chapter4")}
            description={text(chapter === 3 ? "overview3" : "overview4")}
            banner={<SceneIcon name={chapter === 3 ? "image" : "numbers"} />}
            lessons={lessons.map((item, index) => ({
              id: item.id,
              title: item.title[language],
              description: item.scenario[language],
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
              href: `#/lesson/${chapter}.1/practice`,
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
        {lesson && (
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
