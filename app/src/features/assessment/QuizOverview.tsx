import { useInterfaceLanguage } from "../../InterfaceLanguage";
export function QuizOverview() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const formats = [
    [
      t("Arrange steps", "مراحل ترتیب دیں"),
      t(
        "Put the process in a useful order.",
        "عمل کے مراحل درست ترتیب میں لگائیں۔",
      ),
      "M5 6h14M5 12h10M5 18h6",
    ],
    [
      t("Match examples", "مثالیں ملائیں"),
      t(
        "Connect each example with its group.",
        "ہر مثال کو اس کے گروہ سے ملائیں۔",
      ),
      "M4 6h5M15 6h5M4 18h5M15 18h5M9 6l6 12M9 18l6-12",
    ],
    [
      t("Calculate a result", "حساب کریں"),
      t(
        "Use the information to enter a number.",
        "دی گئی معلومات سے عدد لکھیں۔",
      ),
      "M5 4h14v16H5zM8 8h8M8 12h2M14 12h2M8 16h2M14 16h2",
    ],
    [
      t("Write a short answer", "مختصر جواب لکھیں"),
      t(
        "Explain using the word or term requested.",
        "پوچھا گیا لفظ یا اصطلاح لکھیں۔",
      ),
      "m5 16 10-10 3 3L8 19H5zM13 8l3 3",
    ],
  ];
  return (
    <section
      className="mixed-formats"
      aria-label={t("Quiz formats", "کوئز کے طریقے")}
    >
      <h2>
        {t("Four ways to show your learning", "اپنی سمجھ دکھانے کے چار طریقے")}
      </h2>
      {formats.map(([title, description, path]) => (
        <div className="mixed-format" key={title}>
          <span aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={path} />
            </svg>
          </span>
          <div>
            <h3>{title}</h3>
            <p>{description}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
