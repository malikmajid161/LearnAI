import { isTeacherPreview } from "./features/access/teacher-preview";
import type { ReactNode } from "react";
import { CourseBack } from "./CourseBack";
import "./chapter-sequence.css";
import "./chapter-list-overview.css";
import { courseProgress } from "./features/access/course-progress";
import { ChapterPracticeLinks } from "./features/chapter-practice/PracticeLinks";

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
  lessons: suppliedLessons,
  activity,
  quiz,
  locked = false,
}: {
  chapter: number;
  language: "en" | "ur";
  title: string;
  description: string;
  banner: ReactNode;
  locked?: boolean;
  lessons: readonly {
    id: string;
    title: string;
    description: string;
    art: ReactNode;
    progress?: string;
    completed?: boolean;
    locked?: boolean;
  }[];
  activity: PracticeCard;
  quiz: PracticeCard;
}) {
  const teacherPreview = isTeacherPreview();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const lessons = [...suppliedLessons];
  if (chapter === 1 && !lessons.some(({ id }) => id === "1.3"))
    lessons.push({
      id: "1.3",
      title: t("Lesson 1.3", "سبق ۱.۳"),
      description: t(
        "This lesson is being prepared. Content will appear when ready.",
        "یہ سبق تیار ہو رہا ہے۔ مکمل ہونے پر مواد یہاں دستیاب ہوگا۔",
      ),
      art: null,
      locked: true,
    });
  const availableLessons = lessons.filter(
    (lesson) => !locked && !lesson.locked,
  );
  const saved = courseProgress().completed;
  const done = availableLessons.filter(
    ({ id, completed }) => completed ?? saved.has(id),
  ).length;
  const percent = availableLessons.length
    ? Math.round((done * 100) / availableLessons.length)
    : 0;
  const nextLesson =
    availableLessons.find(
      ({ id, completed }) => !(completed ?? saved.has(id)),
    ) ?? availableLessons[0];
  const arrow = language === "ur" ? "←" : "→";
  return (
    <div className="course-chapter-overview">
      <CourseBack href="#/home" />
      <header className="course-chapter-heading">
        <p>
          {t("CHAPTER", "باب")} {String(chapter).padStart(2, "0")}
        </p>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>
      <div className="course-chapter-layout">
        <section
          className="course-chapter-list"
          aria-labelledby={`chapter-${chapter}-lessons`}
        >
          <header>
            <h2 id={`chapter-${chapter}-lessons`}>
              {t("Chapter lessons", "باب کے اسباق")}
            </h2>
            <p>
              {t(
                "Learn, practise, then check your understanding.",
                "سبق سمجھیں، مشق کریں، پھر اپنی سمجھ جانچیں۔",
              )}
            </p>
          </header>
          {lessons.map((item) => {
            const unavailable = locked || item.locked;
            const complete = !teacherPreview && (item.completed ?? saved.has(item.id));
            return (
              <article
                className="course-chapter-row"
                key={item.id}
                data-complete={complete || undefined}
              >
                <span className="course-chapter-row-icon" aria-hidden="true">
                  {item.art ?? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    >
                      <path d="M4 4h7l1 2 1-2h7v15h-7l-1 2-1-2H4zM12 6v15" />
                    </svg>
                  )}
                </span>
                <div>
                  <p>
                    {t("Lesson", "سبق")} <bdi>{item.id}</bdi>
                    {complete
                      ? ` · ${t("Completed", "مکمل")}`
                      : unavailable
                        ? ` · ${t("Coming soon", "جلد دستیاب")}`
                        : ""}
                  </p>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
                <a
                  href={`#/lesson/${item.id}`}
                  aria-label={`${unavailable ? t("Preview", "جھلک") : complete ? t("Review", "دہرائیں") : t("Open", "کھولیں")} ${item.id} · ${item.title}`}
                >
                  {unavailable
                    ? t("Preview", "جھلک")
                    : complete
                      ? t("Review", "دہرائیں")
                      : t("Open lesson", "سبق کھولیں")}{" "}
                  <span aria-hidden="true">{arrow}</span>
                </a>
              </article>
            );
          })}
          <article className="course-chapter-row course-chapter-activity">
            <span className="course-chapter-row-icon" aria-hidden="true">
              {activity.art}
            </span>
            <div>
              <p>{t("CHAPTER ACTIVITY", "باب کی سرگرمی")}</p>
              <h3>{activity.title}</h3>
              <p>{activity.description}</p>
              {activity.result}
            </div>
            {locked ? (
              <span>{t("Coming soon", "جلد دستیاب")}</span>
            ) : (
              <a href={activity.href}>
                {t("Open activity", "سرگرمی کھولیں")} {arrow}
              </a>
            )}
          </article>
          {!locked && <ChapterPracticeLinks chapter={chapter}/>}
        </section>
        <aside className="course-chapter-aside">
          {!teacherPreview && <section className="course-chapter-progress">
            <p>{t("YOUR PROGRESS", "آپ کی پیش رفت")}</p>
            <strong>{percent}%</strong>
            <progress
              value={done}
              max={availableLessons.length || 1}
              aria-label={t("Chapter completion", "باب کی تکمیل")}
            />
            <p>
              {done} / {availableLessons.length}{" "}
              {t("lessons completed", "اسباق مکمل")}
            </p>
            {nextLesson && (
              <a href={`#/lesson/${nextLesson.id}`}>
                {t("Continue learning", "سیکھنا جاری رکھیں")} {arrow}
              </a>
            )}
            {locked && (
              <p>{t("Content is being prepared.", "مواد تیار ہو رہا ہے۔")}</p>
            )}
          </section>}
          <section className="course-chapter-knowledge">
            <span className="course-chapter-row-icon" aria-hidden="true">
              {quiz.art}
            </span>
            <p>{t("KNOWLEDGE CHECK", "اپنی سمجھ جانچیں")}</p>
            <h2>{quiz.title}</h2>
            <p>{quiz.description}</p>
            {quiz.result}
            {!locked && (
              <a href={quiz.href}>
                {t("Open chapter quiz", "باب کا کوئز کھولیں")} {arrow}
              </a>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
