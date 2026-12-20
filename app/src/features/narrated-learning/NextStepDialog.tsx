import { isTeacherPreview } from "../access/teacher-preview";
import { useEffect, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "./next-step.css";

/** Pop-up shown once a lesson has finished and its progress is saved. */
export function NextStepDialog({ show }: { show: boolean }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [open, setOpen] = useState(true);
  const lesson = window.location.hash.match(
    /^#\/lesson\/(\d\.\d)(?:$|\?)/,
  )?.[1];
  useEffect(() => {
    if (!show) setOpen(true);
  }, [show]);
  if (isTeacherPreview() || !show || !lesson || !open) return null;
  return (
    <div
      className="next-step-backdrop"
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      <div
        className="next-step-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="next-step-title"
      >
        <p className="next-step-badge" aria-hidden="true">
          ★ ★ ★
        </p>
        <h2 id="next-step-title">
          {t("Well done! Lesson finished.", "شاباش! سبق مکمل ہو گیا۔")}
        </h2>
        <p>
          {t(
            "Next: try the activity. You change something and see what happens. It helps you remember.",
            "اب سرگرمی کریں۔ آپ کچھ بدلیں گے اور نتیجہ دیکھیں گے۔ اس سے بات یاد رہتی ہے۔",
          )}
        </p>
        <a
          className="next-step-primary"
          href={`#/lesson/${lesson}/activity`}
          autoFocus
        >
          {t("Start the activity", "سرگرمی شروع کریں")} →
        </a>
        <button type="button" onClick={() => setOpen(false)}>
          {t("Watch again", "دوبارہ دیکھیں")}
        </button>
      </div>
    </div>
  );
}
