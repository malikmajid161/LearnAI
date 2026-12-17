import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { chapterLessons } from "../access/course-progress";
import { LiveTeacher } from "../guided-learning/LiveTeacher";

export function LectureFooter({ lesson }: { lesson: string }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const sequence = chapterLessons.flat();
  const chapter = lesson.split(".")[0];
  const chapterItems = chapterLessons[Number(chapter) - 1];
  const next = chapterItems?.[chapterItems.indexOf(lesson) + 1];
  const previous = sequence[sequence.indexOf(lesson) - 1];
  return (
    <>
    <LiveTeacher key={lesson} lesson={lesson} language={language} />
    <nav
      className="lecture-footer"
      aria-label={t("Lesson navigation", "سبق کی نیویگیشن")}
    >
      <div className="lecture-footer-actions">
        <a href={`#/lesson/${lesson}/activity`}>{t("Activity", "سرگرمی")} →</a>
        <a href={`#/lesson/${lesson}/quiz`}>
          {t("Lesson quiz", "سبق کا کوئز")} →
        </a>
        <a
          className="lecture-footer-next"
          href={next ? `#/lesson/${next}` : `#/chapter/${chapter}/quiz`}
        >
          {next
            ? t("Next lesson", "اگلا سبق")
            : t("Chapter quiz", "باب کا کوئز")}{" "}
          →
        </a>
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
