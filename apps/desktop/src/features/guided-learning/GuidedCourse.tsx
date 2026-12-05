import { HeaderAccount } from "../access/HeaderAccount";
// Connects Chapter 3–4 overviews to their individual narrated lessons. Owner: Majid.
import { useEffect, useState } from "react";
import { BrandLogo } from "../../BrandLogo";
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
  return (
    <div
      className="gl-shell"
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
        <nav className="gl-breadcrumb" aria-label={text("chapter")}>
          <a href="#/home">{text("home")}</a>
          <span aria-hidden="true">/</span>
          <a href={`#/chapter/${chapter}`}>
            {text("chapter")} {chapter}
          </a>
          {lesson && (
            <>
              <span aria-hidden="true">/</span>
              <strong>
                {text("lesson")} {lesson.id}
              </strong>
            </>
          )}
        </nav>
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
          <div className="gl-lesson-list">
            <section className="gl-card">
              <h2>{text("assessment")}</h2>
              <p>{text("assessmentIntro")}</p>
              <a className="gl-link-button" href={`#/chapter/${chapter}/quiz`}>
                {text("start")}
              </a>
            </section>
            {lessons.map((item) => (
              <article className="gl-card" key={item.id}>
                <span className="gl-lesson-number" dir="ltr">
                  {item.id}
                </span>
                <div>
                  <h2>{item.title[language]}</h2>
                  <p>{item.scenario[language]}</p>
                </div>
                <a className="gl-link-button" href={`#/lesson/${item.id}`}>
                  {text("open")} <span aria-hidden="true">→</span>
                </a>
              </article>
            ))}
          </div>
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
