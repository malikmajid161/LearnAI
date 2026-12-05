import { HeaderAccount } from "../access/HeaderAccount";
// Chapter two implementation. Owner: Majid.
import { SceneIcon } from "./visual-learning/SceneIcon";
import { useEffect, useState } from "react";
import { BrandLogo } from "../../BrandLogo";
import {
  InterfaceLanguageSwitch,
  useInterfaceLanguage,
} from "../../InterfaceLanguage";
import { lessons, ui } from "./content";
import { LessonPlayer } from "./visual-learning/LessonPlayer";
import { Assessment } from "./quiz/Assessment";
import { Activity } from "./activity/Activity";
import { readProgress } from "./progress/store";
import "./chapter.css";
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
    lesson = match ? lessons[Number(match[1]) - 1] : null,
    mode = hash.endsWith("/activity")
      ? "activity"
      : hash.endsWith("/quiz")
        ? "quiz"
        : "learning",
    scope = lesson?.id ?? "chapter";
  return (
    <div className="app-shell c2-shell" dir={lang === "ur" ? "rtl" : "ltr"}>
      <header className="topbar">
        <a className="brand" href="#/home">
          <BrandLogo />
        </a>
        <nav aria-label={lang === "ur" ? "صفحے کی ترتیب" : "Breadcrumbs"}>
          <a href="#/home">{ui("home", lang)}</a>
          <span>/</span>
          <a href="#/chapter/2">{ui("chapter", lang)}</a>
          {lesson && (
            <>
              <span>/</span>
              <span>{lesson.id}</span>
            </>
          )}
        </nav>
        <InterfaceLanguageSwitch />
        <HeaderAccount />
      </header>
      <main className="c2-main">
        {!lesson && mode !== "quiz" ? (
          <>
            <section className="c2-heading">
              <span className="eyebrow">{ui("chapter", lang)}</span>
              <h1>{ui("title", lang)}</h1>
              <p>{ui("overview", lang)}</p>
            </section>
            <div className="c2-lesson-grid">
              {lessons.map((l, i) => (
                <article className="c2-card c2-lesson-card" key={l.id}>
                  <div className="c2-lesson-icon" aria-hidden="true">
                    <SceneIcon
                      name={(["text", "image", "numbers"] as const)[i]}
                    />
                  </div>
                  <span className="eyebrow">{l.id}</span>
                  <h2>{l.title[lang]}</h2>
                  <p>{l.scenario[lang]}</p>
                  <p>
                    {progress.sections[l.id]?.length ?? 0}/{l.sections.length} ·{" "}
                    {lang === "ur" ? "حصے مکمل" : "sections completed"}
                  </p>
                  <a className="c2-button primary" href={`#/lesson/${l.id}`}>
                    {ui("open", lang)} →
                  </a>
                </article>
              ))}
            </div>
            <section className="c2-card c2-chapter-assessment">
              <div>
                <span className="eyebrow">{ui("assessment", lang)}</span>
                <h2>
                  {lang === "ur"
                    ? "اپنی سمجھ آزمائیں"
                    : "Make a decision from the evidence"}
                </h2>
                <p>
                  {lang === "ur"
                    ? "۲۴ مختلف کام، آسان سے مشکل۔"
                    : "24 mixed tasks, from Easy to Hard."}
                </p>
                {progress.attempts
                  .filter((a) => a.scope === "chapter")
                  .slice(-1)
                  .map((a) => (
                    <p key={a.id}>
                      {ui("latest", lang)}: {a.points}/{a.available} ·{" "}
                      {Math.round(a.raw * 100)}% · {ui("awarded", lang)}{" "}
                      {Math.round(a.awarded * 100)}%
                    </p>
                  ))}
              </div>
              <a className="c2-button primary" href="#/chapter/2/quiz">
                {ui("start", lang)} →
              </a>
            </section>
          </>
        ) : (
          <>
            <section className="c2-heading">
              <span className="eyebrow">
                {lesson?.id ?? ui("chapter", lang)}
              </span>
              <h1>{lesson?.title[lang] ?? ui("assessment", lang)}</h1>
              {lesson && (
                <p>
                  {lang === "ur"
                    ? "پہلے مختصر وضاحت دیکھیں، پھر معلومات بدل کر آزمائیں۔ آخر میں سرگرمی اور جانچ کریں۔"
                    : "Watch one idea at a time, try a change, then apply it in the activity and quiz."}
                </p>
              )}
              {lesson && (
                <nav
                  className="c2-tabs"
                  aria-label={lang === "ur" ? "سبق کے حصے" : "Lesson areas"}
                >
                  {(["learning", "activity", "quiz"] as const).map((m) => (
                    <a
                      key={m}
                      aria-current={mode === m ? "page" : undefined}
                      href={`#/lesson/${lesson.id}${m === "learning" ? "" : "/" + m}`}
                    >
                      {ui(m, lang)}
                    </a>
                  ))}
                </nav>
              )}
            </section>
            {mode === "quiz" ? (
              <Assessment
                key={scope}
                scope={scope}
                lang={lang}
                onBack={() => {
                  window.location.hash = lesson
                    ? `#/lesson/${lesson.id}`
                    : "#/chapter/2";
                }}
              />
            ) : lesson && mode === "activity" ? (
              <Activity
                key={lesson.id}
                lesson={Number(match![1])}
                lang={lang}
              />
            ) : (
              lesson && (
                <>
                  <LessonPlayer key={lesson.id} lesson={lesson} lang={lang} />
                  <div className="c2-bottom-nav">
                    <a
                      className="c2-button"
                      href={`#/lesson/${lesson.id}/activity`}
                    >
                      {ui("activity", lang)} →
                    </a>
                    <a
                      className="c2-button"
                      href={`#/lesson/${lesson.id}/quiz`}
                    >
                      {ui("practice", lang)} →
                    </a>
                    <a
                      className="c2-button primary"
                      href={
                        Number(match![1]) < 3
                          ? `#/lesson/2.${Number(match![1]) + 1}`
                          : "#/chapter/2/quiz"
                      }
                    >
                      {ui("next", lang)} →
                    </a>
                  </div>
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
