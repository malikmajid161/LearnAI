import type { ReactNode } from "react";
import { CourseBack } from "./CourseBack";
import "../../chapters/ch01_what_is_ai/ui/chapter-navigation.css";
import "./chapter-sequence.css";

interface PracticeCard {
  title: string;
  description: string;
  href: string;
  art: ReactNode;
  result?: ReactNode;
}

export function ChapterSequence({
  chapter,
  language,
  title,
  description,
  banner,
  lessons,
  activity,
  quiz,
}: {
  chapter: number;
  language: "en" | "ur";
  title: string;
  description: string;
  banner: ReactNode;
  lessons: readonly {
    id: string;
    title: string;
    description: string;
    art: ReactNode;
    progress?: string;
  }[];
  activity: PracticeCard;
  quiz: PracticeCard;
}) {
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  return (
    <div className="chapter-sequence">
      <CourseBack href="#/home" />
      <section className="chapter-intro">
        <div className="sequence-panel-copy">
          <span className="eyebrow">
            {t("Chapter", "باب")} {chapter}
          </span>
          <h1>{title}</h1>
          <p>{description}</p>
          <ul className="chapter-facts">
            <li>
              {lessons.length} {t("lessons", "اسباق")}
            </li>
            <li>{t("1 activity", "۱ سرگرمی")}</li>
            <li>{t("1 quiz", "۱ جانچ")}</li>
          </ul>
        </div>
        <figure className="sequence-banner" aria-hidden="true">
          {banner}
        </figure>
      </section>
      <div className="chapter-navigation">
        <nav
          className="chapter-module-tabs"
          aria-label={t("Chapter areas", "باب کے حصے")}
        >
          <a href={`#/chapter/${chapter}`} aria-current="page">
            {t("Learning", "سبق")}
          </a>
          <a href={activity.href}>{t("Activity", "سرگرمی")}</a>
          <a href={quiz.href}>{t("Quiz", "جانچ")}</a>
        </nav>
      </div>
      <header className="chapter-section-heading">
        <h2>{t("Start with the essentials", "بنیادی باتوں سے شروع کریں")}</h2>
        <p>
          {t(
            "Explore each lesson, then put your ideas into practice.",
            "ہر سبق دیکھیں، پھر اپنے خیالات کو عملی طور پر آزمائیں۔",
          )}
        </p>
      </header>
      <div className="chapter-lessons">
        {lessons.map(
          ({
            id,
            title: lessonTitle,
            description: scenario,
            art,
            progress,
          }) => (
            <article className="lesson-card" key={id}>
              <span className="lesson-symbol" aria-hidden="true">
                {art}
              </span>
              <span className="lesson-number">{id}</span>
              <div className="sequence-lesson-copy">
                <small>
                  {t("Lesson", "سبق")} {id}
                </small>
                <h3>{lessonTitle}</h3>
                <p>{scenario}</p>
                {progress && (
                  <small className="sequence-progress">{progress}</small>
                )}
              </div>
              <a className="primary sequence-action" href={`#/lesson/${id}`}>
                {t("Open lesson →", "سبق کھولیں")}
              </a>
            </article>
          ),
        )}
      </div>
      <header className="chapter-section-heading">
        <h2>
          {t("Put your learning into practice", "جو سیکھا ہے اسے آزمائیں")}
        </h2>
        <p>
          {t(
            "Experiment with examples, then check what you understand.",
            "مثالوں کے ساتھ تجربہ کریں، پھر اپنی سمجھ جانچیں۔",
          )}
        </p>
      </header>
      {[
        {
          card: activity,
          label: t("Activity", "سرگرمی"),
          action: t("Open activity →", "سرگرمی کھولیں"),
        },
        {
          card: quiz,
          label: t("Chapter quiz", "باب کی جانچ"),
          action: t("Start quiz →", "جانچ شروع کریں"),
        },
      ].map(({ card, label, action }, index) => (
        <section
          className={`chapter-quiz-card${index === 0 ? " chapter-activity-card" : ""}`}
          key={card.href}
        >
          <div className="sequence-panel-copy">
            <span className="eyebrow">{label}</span>
            <h3>{card.title}</h3>
            <p>{card.description}</p>
            {card.result}
            <a className="primary sequence-action" href={card.href}>
              {action}
            </a>
          </div>
          <figure className="sequence-practice-art" aria-hidden="true">
            {card.art}
          </figure>
        </section>
      ))}
    </div>
  );
}
