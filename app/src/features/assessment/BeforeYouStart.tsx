import { useInterfaceLanguage } from "../../InterfaceLanguage";
import "./mixed-quiz.css";

/** A short, true checklist shown on a quiz intro; each line describes behaviour the quiz really has. */
export function BeforeYouStart({
  kind,
}: {
  kind: "chapter" | "lesson";
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const items =
    kind === "chapter"
      ? [
          t(
            "You can go back and change an answer until you submit.",
            "جمع کرانے سے پہلے آپ واپس جا کر جواب بدل سکتے ہیں۔",
          ),
          t(
            "The learning guide pauses while you answer and returns after you submit.",
            "جواب دیتے وقت رہنما رک جاتا ہے اور جمع کرانے کے بعد واپس آ جاتا ہے۔",
          ),
          t(
            "If you leave this window three times, the quiz is submitted for you.",
            "اگر آپ تین بار یہ ونڈو چھوڑیں تو جانچ خود جمع ہو جائے گی۔",
          ),
        ]
      : [
          t(
            "You can go back and change an answer until you submit.",
            "جمع کرانے سے پہلے آپ واپس جا کر جواب بدل سکتے ہیں۔",
          ),
          t(
            "Before anything is sent you see how many tasks are answered.",
            "کچھ بھی جمع ہونے سے پہلے آپ دیکھ لیتے ہیں کہ کتنے کام مکمل ہیں۔",
          ),
          t(
            "Empty parts get zero marks, so finish every part you can.",
            "خالی حصوں کے صفر نمبر ہیں، اس لیے جتنے حصے ہو سکیں مکمل کریں۔",
          ),
        ];
  return (
    <section
      className="before-start"
      aria-labelledby={kind === "chapter" ? "before-start-title" : undefined}
    >
      {kind === "chapter" && (
        <h3 id="before-start-title">
          {t("Before you start", "شروع کرنے سے پہلے")}
        </h3>
      )}
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
