import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "./next-step.css";
export function ActivityFooter({ lesson }: { lesson: string }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  return (
    <nav
      className="activity-page-footer"
      aria-label={t("Activity navigation", "سرگرمی کی نیویگیشن")}
    >
      <a href={`#/lesson/${lesson}`}>
        ← {t("Back to learning", "سبق پر واپس جائیں")}
      </a>
      <a className="activity-next-quiz" href={`#/lesson/${lesson}/quiz`}>
        {t("Check your understanding", "اپنی سمجھ جانچیں")} →
      </a>
    </nav>
  );
}
