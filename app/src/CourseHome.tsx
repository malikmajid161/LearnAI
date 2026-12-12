import { CourseHeader } from "./CourseInterface";
import { CourseBack } from "./CourseBack";
import chapterArt from "./assets/sign-in-book.png";
import practiceArt from "./assets/chapter-practice.png";
// Course home implementation. Owner: Majid.
const chapterCovers = import.meta.glob("./assets/chapter-covers/*.png", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;
import { quizText } from "../../chapters/ch01_what_is_ai/ui/quiz/ChapterQuiz";
import type { PreviewSummary } from "../../chapters/ch01_what_is_ai/ui/quiz/preview-results";
import { ChapterNavigation } from "../../chapters/ch01_what_is_ai/ui/ChapterNavigation";
import { useInterfaceLanguage } from "./InterfaceLanguage";
import strings from "./shell-strings.json";
import { pageHash, type Page } from "./navigation";

/** Course Home at this module boundary. */
export function CourseHome({
  page,
  navigate,
  quizSummary,
}: {
  page: Page;
  navigate: (page: Page) => void;
  quizSummary?: PreviewSummary | null;
}) {
  const { language: lang } = useInterfaceLanguage();
  const text = (id: keyof typeof strings) => strings[id][lang];
  return (
    <div
      className={`app-shell course-shell learning-home${page === "home" ? " course-landing" : " chapter-overview"}`}
    >
      <CourseHeader chapter={page === "chapter" ? 1 : undefined} />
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
                <p>{text("home_intro")}</p>
                <button
                  className="primary"
                  onClick={() =>
                    document.getElementById("chapters-title")?.scrollIntoView({
                      behavior: window.matchMedia(
                        "(prefers-reduced-motion: reduce)",
                      ).matches
                        ? "auto"
                        : "smooth",
                      block: "start",
                    })
                  }
                >
                  {text("chapters")}
                  <span aria-hidden="true">→</span>
                </button>
                <ul className="home-hero-facts">
                  <li>
                    <span aria-hidden="true">◎</span>
                    {text("home_languages")}
                  </li>
                  <li>
                    <span aria-hidden="true">✧</span>
                    {text("home_no_code")}
                  </li>
                </ul>
              </div>
              <figure className="home-hero-photo">
                <img
                  src={chapterCovers["./assets/chapter-covers/chapter-03.png"]}
                  alt=""
                  width="1536"
                  height="1024"
                />
                <figcaption>
                  <span aria-hidden="true">📖</span>
                  {text("home_doing")}
                </figcaption>
              </figure>
            </section>
            <ul className="home-learning-features">
              {(
                [
                  ["▷", "home_watch", "home_watch_detail"],
                  ["◇", "home_try", "home_try_detail"],
                  ["✧", "home_understand", "home_understand_detail"],
                ] as const
              ).map(([icon, title, detail]) => (
                <li key={title}>
                  <span aria-hidden="true">{icon}</span>
                  <div>
                    <h2>{text(title)}</h2>
                    <p>{text(detail)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="home-landing-footer">{text("home_footer")}</p>
            <section aria-labelledby="chapters-title">
              <h2 id="chapters-title">{text("chapters")}</h2>
              <a className="primary" href={pageHash("model-lab")}>
                {lang === "ur" ? "اے آئی ماڈلز کا موازنہ" : "Compare AI models"}
              </a>
              <div className="chapter-grid">
                {Array.from({ length: 10 }, (_, i) => (
                  <article
                    className={
                      i <= 3
                        ? "chapter-card available-chapter course-panel"
                        : "chapter-card course-panel"
                    }
                    key={i}
                  >
                    <span className="chapter-number">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="chapter-cover" aria-hidden="true">
                      <img
                        src={
                          chapterCovers[
                            `./assets/chapter-covers/chapter-${String(i + 1).padStart(2, "0")}.png`
                          ]
                        }
                        alt=""
                        loading={i === 0 ? "eager" : "lazy"}
                        decoding="async"
                        width="1536"
                        height="1024"
                      />
                    </div>
                    <small>
                      {text("chapter")} {i + 1}
                    </small>
                    <h3>{text(`c${i + 1}` as "c1")}</h3>
                    {i <= 3 ? (
                      <button
                        onClick={() =>
                          i < 2
                            ? navigate(i === 0 ? "chapter" : "chapter-two")
                            : (window.location.hash = `#/chapter/${i + 1}`)
                        }
                      >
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
            <CourseBack href="#/home" />
            <section className="chapter-intro">
              <span className="eyebrow">{text("chapter")} 1</span>
              <h1>{text("c1")}</h1>
              <p>{text("chapter_intro")}</p>
              <ul className="chapter-facts">
                <li>{text("chapter_lessons")}</li>
                <li>{text("chapter_activity")}</li>
                <li>{text("chapter_quiz")}</li>
              </ul>
              <img className="chapter-banner-art" src={chapterArt} alt="" />
            </section>
            <ChapterNavigation
              active="chapter"
              navigate={navigate}
              lang={lang}
              showCrumbs={false}
            />
            <div className="chapter-section-heading">
              <h2>{text("essentials")}</h2>
              <p>{text("essentials_detail")}</p>
            </div>
            <div className="chapter-lessons">
              <ChapterNavigation
                active="chapter"
                navigate={navigate}
                lang={lang}
              />
              {[1, 2].map((n) => (
                <article className="lesson-card course-panel" key={n}>
                  <span className="lesson-symbol" aria-hidden="true">
                    {n === 1 ? "✧" : "⑂"}
                  </span>
                  <span className="lesson-number">1.{n}</span>
                  <div>
                    <small>
                      {text("lesson")} 1.{n}
                    </small>
                    <h2>{text(n === 1 ? "lesson_one" : "lesson_two")}</h2>
                    <p>
                      {n === 1 ? text("detail") : text("lesson_two_detail")}
                    </p>
                  </div>
                  <button
                    className="primary"
                    onClick={() => navigate(n === 1 ? "lesson" : "lesson-two")}
                  >
                    {text("enter")} →
                  </button>
                </article>
              ))}
            </div>
            <div className="chapter-section-heading">
              <h2>{text("practice_heading")}</h2>
              <p>{text("practice_detail")}</p>
            </div>
            <section className="chapter-quiz-card chapter-activity-card">
              <img className="practice-art" src={practiceArt} alt="" />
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
              <img className="practice-art quiz-art" src={practiceArt} alt="" />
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
