import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { courseProgress } from "../access/course-progress";
import { practiceActivities, practiceHref } from "./catalog";
import "./chapter-practice.css";

export function LessonPracticeLinks({
  lesson,
  hash,
}: {
  lesson: string;
  hash: string;
}) {
  const { language } = useInterfaceLanguage();
  const activities = practiceActivities.filter(
    (activity) => activity.lesson === lesson,
  );
  if (!activities.length) return null;
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  return (
    <nav
      className="lesson-practice-links"
      aria-label={t("Practice choices for this lesson", "اس سبق کی مشقیں")}
    >
      <strong>{t("Main activity and optional practice", "بنیادی سرگرمی اور اختیاری مشق")}</strong>
      <div>
        <a
          href={`#/lesson/${lesson}/activity`}
          aria-current={
            hash === `#/lesson/${lesson}/activity` ? "page" : undefined
          }
        >
          {t("Main activity", "بنیادی سرگرمی")}
        </a>
        {activities.map((activity) => (
          <a
            key={activity.id}
            href={practiceHref(activity)}
            aria-current={hash === practiceHref(activity) ? "page" : undefined}
          >
            {activity.title[language]}
          </a>
        ))}
      </div>
    </nav>
  );
}
export function ChapterPracticeLinks({ chapter }: { chapter: number }) {
  const { language } = useInterfaceLanguage();
  const [completed, setCompleted] = useState(
    () => courseProgress().completedExtraActivities,
  );
  useEffect(() => {
    const update = () =>
      setCompleted(courseProgress().completedExtraActivities);
    window.addEventListener("learnai:extra-activity-progress", update);
    return () =>
      window.removeEventListener("learnai:extra-activity-progress", update);
  }, []);
  const activities = practiceActivities.filter(
    (activity) => activity.chapter === chapter,
  );
  if (!activities.length) return null;
  return (
    <section className="chapter-extra-practice">
      <header>
        <h2>
          {language === "ur" ? "مزید عملی مشقیں" : "Optional lesson practice"}
        </h2>
        <p>
          {activities.length}{" "}
          {language === "ur"
            ? "اختیاری سرگرمیاں۔ بنیادی سبق کے بعد کسی مہارت کی مزید مشق کے لیے ایک سرگرمی چنیں۔"
            : "short activities to try after the main lesson. Pick one below to practise that skill."}
        </p>
      </header>
      <div>
        {activities.map((activity) => (
          <a key={activity.id} href={practiceHref(activity)}>
            <span className="practice-link-icon" aria-hidden="true">
              {completed.has(activity.id) ? "✓" : "↗"}
            </span>
            <span>
              <small>
                {language === "ur" ? "سبق" : "LESSON"}{" "}
                <bdi>{activity.lesson}</bdi>
              </small>
              <strong>{activity.title[language]}</strong>
              <span>{activity.goal[language]}</span>
            </span>
            <span>
              {completed.has(activity.id)
                ? language === "ur"
                  ? "مکمل"
                  : "Complete"
                : language === "ur"
                  ? "کھولیں"
                  : "Start practice"}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
