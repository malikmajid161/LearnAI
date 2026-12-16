import type { ReactNode } from "react";
import { CourseBack } from "./CourseBack";
import "./chapter-sequence.css";
import { courseProgress } from "./features/access/course-progress";

interface PracticeCard {
  title: string;
  description: string;
  href: string;
  art: ReactNode;
  result?: ReactNode;
}

export function ChapterSequence({ chapter, language, title, description, lessons: suppliedLessons, activity, quiz, locked = false }: {
  chapter: number;
  language: "en" | "ur";
  title: string;
  description: string;
  banner: ReactNode;
  locked?: boolean;
  lessons: readonly { id: string; title: string; description: string; art: ReactNode; progress?: string; completed?: boolean; locked?: boolean }[];
  activity: PracticeCard;
  quiz: PracticeCard;
}) {
  const t = (en: string, ur: string) => language === "ur" ? ur : en;
  const lessons = [...suppliedLessons];
  if (chapter === 1 && !lessons.some(({ id }) => id === "1.3")) lessons.push({ id: "1.3", title: t("Lesson 1.3", "سبق ۱.۳"), description: t("This lesson is being prepared. Content will appear when ready.", "یہ سبق تیار ہو رہا ہے۔ مکمل ہونے پر مواد یہاں دستیاب ہوگا۔"), art: null, locked: true });
  const availableLessons = lessons.filter((lesson) => !locked && !lesson.locked);
  const saved = courseProgress().completed;
  const done = availableLessons.filter(({ id, completed }) => completed ?? saved.has(id)).length;
  const percent = availableLessons.length ? Math.round(done * 100 / availableLessons.length) : 0;
  const nextLesson = availableLessons.find(({ id, completed }) => !(completed ?? saved.has(id))) ?? availableLessons[0];
  const arrow = language === "ur" ? "←" : "→";
  return <div className="chapter-sequence chapter-card-overview">
    <CourseBack href="#/home" />
    <header className="chapter-overview-heading chapter-hero">
      <div className="chapter-hero-copy"><p className="chapter-hero-kicker">{t("YOUR LEARNING JOURNEY", "آپ کا تعلیمی سفر")} <span>{t("Chapter", "باب")} {String(chapter).padStart(2, "0")}</span></p>
      <h1>{title}</h1><p>{description}</p>
      <div className="chapter-hero-facts"><span>{lessons.length} {t("lessons", "اسباق")}</span><span>{t("Hands-on activities", "عملی سرگرمیاں")}</span><span>{t("Learn at your pace", "اپنی رفتار سے سیکھیں")}</span></div></div>
      {nextLesson && <div className="chapter-hero-next"><div className="chapter-hero-next-label"><span aria-hidden="true">✦</span>{done === availableLessons.length ? t("REVISIT A DISCOVERY", "سبق دوبارہ دیکھیں") : t("YOUR NEXT DISCOVERY", "آپ کا اگلا سبق")}</div>
        <div className="chapter-hero-lesson-number">{t("Lesson", "سبق")} <bdi>{nextLesson.id}</bdi><span aria-hidden="true">↗</span></div><h2>{nextLesson.title}</h2>
        <a href={`#/lesson/${nextLesson.id}`}>{done === availableLessons.length ? t("Review lesson", "سبق دہرائیں") : done ? t("Continue learning", "سیکھنا جاری رکھیں") : t("Let's start learning", "آئیے سیکھنا شروع کریں")} <span aria-hidden="true">{arrow}</span></a>
        <p>{t("Understand it. Try it. Make it yours.", "سمجھیں، آزمائیں اور سیکھیں۔")}</p>
      </div>}
      {locked && <div className="chapter-hero-next"><div className="chapter-hero-next-label">{t("COMING SOON", "جلد دستیاب")}</div><h2>{t("Your next chapter is taking shape.", "آپ کا اگلا باب تیار ہو رہا ہے۔")}</h2><p>{t("Three lessons, each with learning, an activity and a quiz. Content stays locked until ready.", "تین اسباق، ہر ایک میں سبق، سرگرمی اور کوئز۔ تیار ہونے تک مواد مقفل رہے گا۔")}</p><a href="#/home">{t("Explore available chapters", "دستیاب ابواب دیکھیں")} <span aria-hidden="true">{arrow}</span></a></div>}
    </header>
    <section className="chapter-progress-strip" aria-label={t("Chapter progress", "باب کی پیش رفت")}>
      <div><strong>{t("Your progress", "آپ کی پیش رفت")}</strong><span>{locked ? t("Content in preparation", "مواد تیار ہو رہا ہے") : `${done} / ${availableLessons.length} ${t("available lessons completed", "دستیاب اسباق مکمل")}`}</span></div>
      <progress value={done} max={availableLessons.length || 1} aria-label={t("Lessons completed", "مکمل اسباق")} />
      <strong>{locked ? t("Locked", "مقفل") : `${percent}%`}</strong>
    </section>
    <section aria-labelledby={`chapter-${chapter}-cards`}>
      <div className="chapter-cards-heading"><h2 id={`chapter-${chapter}-cards`}>{t("Chapter lessons", "باب کے اسباق")}</h2><p>{t("Learn, try it yourself, then check your understanding.", "سبق سمجھیں، خود آزمائیں، پھر اپنی سمجھ جانچیں۔")}</p></div>
      <div className="chapter-content-cards">
        {lessons.map(({ id, title: lessonTitle, description: scenario, completed, progress, locked: lessonLocked }) => <article className="chapter-content-card" data-kind="lesson" data-lesson-number={id.split(".")[1]} data-locked={locked || lessonLocked || undefined} key={id}>
          <div className="chapter-content-card-top"><span className="chapter-card-kind">{id.endsWith(".0") ? t("Start here · Introduction", "یہاں سے شروع کریں · تعارف") : t("Lesson", "سبق")}</span><span className="chapter-card-number">{id}</span></div>
          <h3>{lessonTitle}</h3><p>{scenario}</p>
          <div className="chapter-content-card-bottom"><small>{locked || lessonLocked ? t("Locked · Coming soon", "مقفل · جلد دستیاب") : (completed ?? saved.has(id)) ? t("✓ Learning complete", "✓ سبق مکمل") : progress ?? t("Learning · Activity · Quiz", "سبق · سرگرمی · کوئز")}</small><a href={`#/lesson/${id}`}>{locked || lessonLocked ? t("View lesson preview", "سبق کی جھلک دیکھیں") : (completed ?? saved.has(id)) ? t("Review lesson", "سبق دہرائیں") : t("Open lesson", "سبق کھولیں")} <span aria-hidden="true">{arrow}</span></a></div>
        </article>)}
      </div>
    </section>
    <section className="chapter-practice-section" aria-labelledby={`chapter-${chapter}-practice`}>
      <div className="chapter-cards-heading"><h2 id={`chapter-${chapter}-practice`}>{t("Chapter practice", "باب کی مشق")}</h2><p>{t("Apply the ideas, then take the chapter assessment.", "سیکھی ہوئی باتوں کو آزمائیں، پھر باب کا کوئز دیں۔")}</p></div>
      <div className="chapter-practice-cards">
        <article className="chapter-content-card" data-kind="activity">
          <div className="chapter-content-card-top"><span className="chapter-card-kind">{t("Chapter activity", "باب کی سرگرمی")}</span><span className="chapter-practice-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M9 3h6M10 3v7l-5 8a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-8V3M8 15h8"/><path d="m10 17 1 1m3-1h1"/></svg></span></div>
          <h3>{activity.title}</h3><p>{activity.description}</p>{activity.result}
          <div className="chapter-content-card-bottom"><small>{t("Explore with real inputs", "خود آزما کر سیکھیں")}</small>{locked ? <button disabled>{t("Locked · Coming soon", "مقفل · جلد دستیاب")}</button> : <a href={activity.href}>{t("Open activity", "سرگرمی کھولیں")} <span aria-hidden="true">{arrow}</span></a>}</div>
        </article>
        <article className="chapter-content-card" data-kind="quiz">
          <div className="chapter-content-card-top"><span className="chapter-card-kind">{t("Chapter assessment", "باب کی جانچ")}</span><span className="chapter-practice-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V2h6v2M8 10l2 2 5-5M9 16h6"/></svg></span></div>
          <h3>{quiz.title}</h3><p>{quiz.description}</p>{quiz.result}
          <div className="chapter-content-card-bottom"><small>{t("Check what you learned", "اپنی سمجھ جانچیں")}</small>{locked ? <button disabled>{t("Locked · Coming soon", "مقفل · جلد دستیاب")}</button> : <a href={quiz.href}>{t("Open quiz", "کوئز کھولیں")} <span aria-hidden="true">{arrow}</span></a>}</div>
        </article>
      </div>
    </section>
  </div>;
}
