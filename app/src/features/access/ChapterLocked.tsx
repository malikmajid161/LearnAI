// Shown to a student who opens a chapter before passing the previous chapter quiz.
import { CourseBack } from "../../CourseBack";
import { useInterfaceLanguage } from "../../InterfaceLanguage";

export function ChapterLocked({ chapter, blocker }: { chapter: number; blocker: number }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  return (
    <div className="app-shell locked-chapter" dir={language === "ur" ? "rtl" : "ltr"}>
      <main>
        <CourseBack href="#/home" />
        <header className="ai-intro-heading">
          <p className="eyebrow">{t("Chapter", "باب")} {chapter}</p>
          <h1>{t(`Chapter ${chapter} is locked`, `باب ${chapter} ابھی مقفل ہے`)}</h1>
        </header>
        <section className="locked-chapter-message">
          <span aria-hidden="true">◇</span>
          <h2>{t(`Pass the Chapter ${blocker} quiz first.`, `پہلے باب ${blocker} کا کوئز پاس کریں۔`)}</h2>
          <p>{t(
            "You need at least 70% to open the next chapter. You can try the quiz as many times as you need.",
            "اگلا باب کھولنے کے لیے کم از کم ۷۰ فیصد نمبر چاہئیں۔ آپ کوئز جتنی بار چاہیں دے سکتے ہیں۔",
          )}</p>
          <a className="dashboard-action" href={`#/chapter/${blocker}`}>
            {t(`Go to Chapter ${blocker}`, `باب ${blocker} پر جائیں`)}
          </a>
        </section>
      </main>
    </div>
  );
}
