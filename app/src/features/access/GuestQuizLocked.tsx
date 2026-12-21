// Browser guests may learn freely; the scored chapter test belongs to a class.
import { CourseBack } from "../../CourseBack";
import { useInterfaceLanguage } from "../../InterfaceLanguage";

export function GuestQuizLocked({ chapter }: { chapter: number }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  return (
    <div className="app-shell locked-chapter" dir={language === "ur" ? "rtl" : "ltr"}>
      <main>
        <CourseBack href={`#/chapter/${chapter}`} />
        <header className="ai-intro-heading">
          <p className="eyebrow">{t("Chapter", "باب")} {chapter}</p>
          <h1>{t(`Chapter ${chapter} test`, `باب ${chapter} کا امتحان`)}</h1>
        </header>
        <section className="locked-chapter-message" data-testid="guest-quiz-locked">
          <span aria-hidden="true">◇</span>
          <h2>{t("Join your class to take this test.", "یہ امتحان دینے کے لیے اپنی کلاس سے جڑیں۔")}</h2>
          <p>{t(
            "Lessons, activities and practice are open for you. The chapter test is scored and saved for your teacher, so it needs a class. Use Sign in at the top to join.",
            "اسباق، سرگرمیاں اور مشق آپ کے لیے کھلی ہیں۔ باب کا امتحان نمبروں کے ساتھ آپ کے استاد کے لیے محفوظ ہوتا ہے، اس لیے اس کے لیے کلاس چاہیے۔ جڑنے کے لیے اوپر سائن اِن دبائیں۔",
          )}</p>
          <a className="dashboard-action" href={`#/chapter/${chapter}`}>
            {t("Back to the chapter", "باب پر واپس جائیں")}
          </a>
        </section>
      </main>
    </div>
  );
}
