import chapterOneIcon from "./assets/chapter-icons/chapter-01-robot.png";
import classroomBackground from "../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/assets/classroom-natural.png";
import { BrandLogo } from "./BrandLogo";
import { quizText } from "./features/chapter-01/quiz/ChapterQuiz";
import type { PreviewSummary } from "./features/chapter-01/quiz/preview-results";
import { ChapterNavigation } from "./features/chapter-01/ChapterNavigation";
import { useState } from "react";
import { Classroom } from "@learnai/stage/classroom";
import strings from "./shell-strings.json";
import type { Page } from "./navigation";

export function CourseHome({
  page,
  navigate,
  quizSummary,
}: {
  page: Page;
  navigate: (page: Page) => void;
  quizSummary?: PreviewSummary | null;
}) {
  const [lang, setLang] = useState<"en" | "ur">("en");
  const text = (id: keyof typeof strings) => strings[id][lang];
  return (
    <div
      className="app-shell course-shell"
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
    >
      <header className="topbar">
        <a className="brand" href="#/home" onClick={() => navigate("home")}>
          <BrandLogo />
        </a>
        <a
          href="#/home"
          className="course-home-link"
          onClick={() => navigate("home")}
        >
          {text("home")}
        </a>
        <div
          className="language-switch"
          role="group"
          aria-label={text("language")}
        >
          {(["en", "ur"] as const).map((value) => (
            <button
              type="button"
              key={value}
              aria-pressed={lang === value}
              onClick={() => setLang(value)}
            >
              {text(value === "en" ? "english" : "roman")}
            </button>
          ))}
        </div>
      </header>
      <main className="course-main">
        {page === "home" ? (
          <>
            <section className="course-hero">
              <div>
                <span className="eyebrow">{text("course")}</span>
                <h1 aria-label={text("welcome")}>
                  <span>{text("welcome_line1")}</span>{" "}
                  <span>{text("welcome_line2")}</span>
                </h1>
                <p>{text("intro")}</p>
                <button className="primary" onClick={() => navigate("chapter")}>
                  {text("open")}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="course-preview">
                <div className="preview-label">
                  <span>{text("chapter")} 01</span>
                  <span className="preview-live">{text("available")}</span>
                </div>
                <Classroom
                  backgroundUrl={classroomBackground}
                  state={{
                    clock: 0,
                    actors: [
                      {
                        id: "teacher",
                        rig: "teacher",
                        at: { x: 26, y: 82 },
                        move: "idle",
                        since: 0,
                      },
                      {
                        id: "student",
                        rig: "student",
                        at: { x: 45, y: 82 },
                        move: "listen",
                        since: 0,
                      },
                      {
                        id: "robot",
                        rig: "robot",
                        at: { x: 73, y: 82 },
                        move: "idle",
                        since: 0,
                      },
                    ],
                    props: [
                      { id: "usb", asset: "usb-metal", at: { x: 40, y: 66.5 } },
                    ],
                  }}
                  title={text("c1")}
                  covers={2}
                  labels={{}}
                />
                <div className="preview-copy">
                  <strong>{text("c1")}</strong>
                  <small>{text("detail")}</small>
                </div>
              </div>
            </section>
            <div className="course-benefits">
              {["watch", "try", "learn"].map((id, i) => (
                <span key={id}>
                  <b aria-hidden="true">{["1", "2", "3"][i]}</b>
                  {text(id as "watch")}
                </span>
              ))}
            </div>
            <section aria-labelledby="chapters-title">
              <h2 id="chapters-title">{text("chapters")}</h2>
              <div className="chapter-grid">
                {Array.from({ length: 10 }, (_, i) => (
                  <article
                    className={
                      i === 0
                        ? "chapter-card available-chapter"
                        : "chapter-card"
                    }
                    key={i}
                  >
                    <span className="chapter-number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="chapter-symbol" aria-hidden="true">
                      {i === 0 ? (
                        <img src={chapterOneIcon} alt="" />
                      ) : (
                        <svg
                          viewBox="0 0 32 32"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path
                            d={
                              [
                                "M9 10h14a4 4 0 014 4v8a4 4 0 01-4 4H9a4 4 0 01-4-4v-8a4 4 0 014-4ZM16 5v5M12 17h.1M20 17h.1M12 22h8",
                                "M6 8c0-5 20-5 20 0s-20 5-20 0Zm0 0v16c0 5 20 5 20 0V8M6 16c0 5 20 5 20 0",
                                "M6 24l6-8 7 3 7-12M20 7h6v6",
                                "M7 6h18v21H7ZM11 12l2 2 4-4M11 20h10",
                                "M7 8l9 8 9-8M7 24l9-8 9 8M7 5v6M16 13v6M25 5v6M7 21v6M25 21v6",
                                "M3 16s5-9 13-9 13 9 13 9-5 9-13 9S3 16 3 16Zm17 0a4 4 0 11-8 0 4 4 0 018 0Z",
                                "M5 6h22v21H5ZM9 21l5-6 4 4 3-3 6 7M20 11h.1",
                                "M5 6h22v17H15l-7 5v-5H5ZM10 12h12M10 17h8",
                                "M7 5h13l5 5v17H7ZM19 5v7h6M11 22l3-6 3 6M12 20h4M20 17v5",
                                "M16 3l11 5v8c0 7-11 13-11 13S5 23 5 16V8ZM11 16l4 4 7-8",
                              ][i]
                            }
                          />
                        </svg>
                      )}
                    </div>
                    <small>
                      {text("chapter")} {i + 1}
                    </small>
                    <h3>{text(`c${i + 1}` as "c1")}</h3>
                    {i === 0 ? (
                      <button onClick={() => navigate("chapter")}>
                        {text("available")} →
                      </button>
                    ) : (
                      <span className="coming-soon">{text("soon")}</span>
                    )}
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          <>
            <button className="course-back" onClick={() => navigate("home")}>
              ← {text("back")}
            </button>
            <section className="chapter-intro">
              <span className="eyebrow">{text("chapter")} 1</span>
              <h1>{text("c1")}</h1>
              <p>{text("chapter_intro")}</p>
            </section>
            <div className="chapter-lessons">
              <ChapterNavigation
                active="chapter"
                navigate={navigate}
                lang={lang}
              />
              {[1, 2].map((n) => (
                <article className="lesson-card" key={n}>
                  <span className="lesson-number">1.{n}</span>
                  <div>
                    <small>
                      {text("lesson")} 1.{n}
                    </small>
                    <h2>{text(n === 1 ? "lesson_one" : "lesson_two")}</h2>
                    <p>{text(n === 1 ? "detail" : "soon")}</p>
                  </div>
                  {n === 1 ? (
                    <button
                      className="primary"
                      onClick={() => navigate("lesson")}
                    >
                      {text("enter")} →
                    </button>
                  ) : (
                    <span className="coming-soon">{text("soon")}</span>
                  )}
                </article>
              ))}
            </div>
            <section className="chapter-quiz-card chapter-activity-card">
              <div>
                <span className="eyebrow">
                  {quizText("quiz.nav.activity", lang)}
                </span>
                <h2>{quizText("quiz.activity_card_title", lang)}</h2>
                <p>{quizText("quiz.activity_card_body", lang)}</p>
              </div>
              <button className="primary" onClick={() => navigate("activity")}>
                {quizText("quiz.open_activity", lang)} →
              </button>
            </section>
            <section className="chapter-quiz-card">
              <div>
                <span className="eyebrow">{quizText("quiz.title", lang)}</span>
                <h2>{quizText("quiz.card_title", lang)}</h2>
                <p>{quizText("quiz.card_body", lang)}</p>
                {quizSummary ? (
                  <div className="quiz-previous-result" aria-live="polite">
                    <span>
                      <small>{quizText("quiz.last_result", lang)}</small>
                      <strong>
                        {quizSummary.last.correct} / {quizSummary.last.total}{" "}
                        {quizText("quiz.marks", lang)}
                      </strong>
                    </span>
                    <span>
                      <small>{quizText("quiz.percentage", lang)}</small>
                      <strong>
                        {Math.round(
                          (quizSummary.last.correct / quizSummary.last.total) *
                            100,
                        )}
                        %
                      </strong>
                    </span>
                    <span>
                      <small>{quizText("quiz.status", lang)}</small>
                      <strong>
                        {quizText(
                          quizSummary.last.correct * 100 >=
                            quizSummary.last.total * 70
                            ? "quiz.pass_status"
                            : "quiz.retry_status",
                          lang,
                        )}
                      </strong>
                    </span>
                    <span>
                      <small>{quizText("quiz.best_result", lang)}</small>
                      <strong>
                        {quizSummary.best.correct} / {quizSummary.best.total} ·{" "}
                        {Math.round(
                          (quizSummary.best.correct / quizSummary.best.total) *
                            100,
                        )}
                        %
                      </strong>
                    </span>
                    <small className="quiz-preview-note">
                      {quizText("quiz.browser_result", lang)}
                    </small>
                  </div>
                ) : (
                  <p className="quiz-no-attempt">
                    {quizText("quiz.no_attempt", lang)}
                  </p>
                )}
              </div>
              <button className="primary" onClick={() => navigate("quiz")}>
                {quizText("quiz.start", lang)} →
              </button>
            </section>
          </>
        )}
      </main>
    </div>
  );
}
