import { useState } from "react";
import { ObjectArt } from "@learnai/stage/classroom";
import strings from "./shell-strings.json";
import type { Page } from "./navigation";

export function CourseHome({
  page,
  navigate,
}: {
  page: Page;
  navigate: (page: Page) => void;
}) {
  const [lang, setLang] = useState<"en" | "ur">("en");
  const text = (id: keyof typeof strings) => strings[id][lang];
  return (
    <div className="app-shell course-shell">
      <header className="topbar">
        <a className="brand" href="#/home" onClick={() => navigate("home")}>
          <span className="brand-icon" aria-hidden="true">
            ✦
          </span>
          {text("brand")}
        </a>
        <a
          href="#/home"
          className="course-home-link"
          onClick={() => navigate("home")}
        >
          {text("home")}
        </a>
        <select
          aria-label={text("language")}
          value={lang}
          onChange={(e) => setLang(e.target.value as "en" | "ur")}
        >
          <option value="en">{text("english")}</option>
          <option value="ur">{text("roman")}</option>
        </select>
        <span className="offline-badge">
          <i />
          {text("local")}
        </span>
      </header>
      <main className="course-main">
        {page === "home" ? (
          <>
            <section className="course-hero">
              <div>
                <span className="eyebrow">{text("course")}</span>
                <h1>{text("welcome")}</h1>
                <p>{text("intro")}</p>
                <button className="primary" onClick={() => navigate("chapter")}>
                  {text("open")}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
              <div className="course-illustration" aria-hidden="true">
                <span className="discovery-star">✦</span>
                <svg viewBox="-80 -65 160 130">
                  <ObjectArt kind="usb-metal" />
                </svg>
                <div className="discovery-question">?</div>
                <span className="discovery-caption">AI</span>
              </div>
            </section>
            <div className="course-benefits">
              {["watch", "try", "learn"].map((id, i) => (
                <span key={id}>
                  <b aria-hidden="true">{["◉", "✧", "↗"][i]}</b>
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
          </>
        )}
      </main>
    </div>
  );
}
