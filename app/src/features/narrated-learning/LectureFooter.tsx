import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { chapterLessons } from "../access/course-progress";
import { LiveTeacher } from "../guided-learning/LiveTeacher";

export function LectureFooter({ lesson, showPractice = true }: { lesson: string; showPractice?: boolean }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const sequence = chapterLessons.flat();
  const chapter = lesson.split(".")[0];
  const previous = sequence[sequence.indexOf(lesson) - 1];
  return (
    <>
    {showPractice && <LiveTeacher key={lesson} lesson={lesson} language={language} />}
    <nav
      className="lecture-footer"
      aria-label={t("Lesson navigation", "سبق کی نیویگیشن")}
    >
      <div className="lecture-footer-actions">
        <a className="lecture-footer-next" href={`#/lesson/${lesson}/activity`}>{t("Start activity", "سرگرمی شروع کریں")} →</a>
      </div>
      <div className="lecture-footer-secondary">
        {previous && (
          <a href={`#/lesson/${previous}`}>
            ← {t("Previous lesson", "پچھلا سبق")}
          </a>
        )}
        <a href={`#/chapter/${chapter}`}>
          {t("Chapter overview", "باب کا تعارف")}
        </a>
      </div>
    </nav>
    </>
  );
}
