import { chapterLessons } from "../access/course-progress";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "./next-step.css";
export function ActivityFooter({ lesson }: { lesson: string }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const chapter = Number(lesson.split(".")[0]);
  const items = chapterLessons[chapter - 1];
  const next = items[items.indexOf(lesson) + 1];
  return (
    <nav
      className="activity-page-footer"
      aria-label={t("Activity navigation", "سرگرمی کی نیویگیشن")}
    >
      <a href={`#/lesson/${lesson}`}>
        ← {t("Back to learning", "سبق پر واپس جائیں")}
      </a>
      <a className="activity-next-quiz" href={next ? `#/lesson/${next}` : `#/chapter/${chapter}/quiz`}>
        {next ? t("Next lesson", "اگلا سبق") + " " + next : t("Chapter quiz", "باب کا کوئز")} →
      </a>
    </nav>
  );
}
