import { useEffect, useRef, useState } from "react";
import { ChapterOneActivityLayout } from "./ChapterOneActivityLayout";
import { useInterfaceLanguage } from "../../../app/src/InterfaceLanguage";
import { recordCourseProgress } from "../../../app/src/features/access/course-progress";
import { meaningSteps } from "./meaning-content";

export function LessonOneActivity() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [index, setIndex] = useState(0),
    [choice, setChoice] = useState<string | null>(null),
    [done, setDone] = useState(false),
    [saved, setSaved] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const step = meaningSteps[index];
  const correct = choice === step.answer;
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView?.({
      block: "nearest",
      behavior: "instant",
    });
  }, [index, done]);
  useEffect(() => {
    if (correct)
      nextButton.current?.scrollIntoView?.({
        block: "nearest",
        behavior: "instant",
      });
  }, [correct, index]);
  function next() {
    if (!correct) return;
    if (index < meaningSteps.length - 1) {
      setIndex(index + 1);
      setChoice(null);
    } else {
      setDone(true);
      setSaved(recordCourseProgress("activity.1"));
    }
  }
  return (
    <ChapterOneActivityLayout
      lesson="1.1"
      title={t(
        "Understand AI in three easy steps",
        "تین آسان مرحلوں میں اے آئی سمجھیں",
      )}
      instruction={t(
        "Read one short example and tap an answer. A wrong answer is a chance to try again.",
        "ایک چھوٹی مثال پڑھیں اور جواب چنیں۔ غلط جواب آئے تو دوبارہ کوشش کریں۔",
      )}
    >
      <ol
        className="meaning-steps"
        aria-label={t("Activity progress", "سرگرمی کی پیش رفت")}
      >
        {meaningSteps.map((item, i) => (
          <li
            key={item.id}
            aria-current={!done && i === index ? "step" : undefined}
            data-complete={done || i < index || undefined}
          >
            <b>{done || i < index ? "✓" : i + 1}</b>
            <span>{item.label[language]}</span>
          </li>
        ))}
      </ol>
      {done ? (
        <section className="meaning-complete course-panel">
          <span className="meaning-complete-icon" aria-hidden="true">
            ✓
          </span>
          <h2 ref={heading} tabIndex={-1}>
            {t("You have understood the main idea", "آپ نے بنیادی بات سمجھ لی")}
          </h2>
          <p>
            {t(
              "AI is software that helps with particular jobs. Its answers can be wrong, so people check them.",
              "اے آئی خاص کاموں میں مدد کرنے والا سافٹ ویئر ہے۔ اس کے جواب غلط ہو سکتے ہیں، اس لیے انسان جانچتے ہیں۔",
            )}
          </p>
          {saved ? (
            <p role="status">
              {t(
                "Activity complete. Your progress is saved.",
                "سرگرمی مکمل۔ آپ کی پیش رفت محفوظ ہے۔",
              )}
            </p>
          ) : (
            <p role="alert">
              {t("Could not save your progress.", "پیش رفت محفوظ نہیں ہوئی۔")}{" "}
              <button
                onClick={() => setSaved(recordCourseProgress("activity.1"))}
              >
                {t("Retry saving", "دوبارہ محفوظ کریں")}
              </button>
            </p>
          )}
          <button
            onClick={() => {
              setIndex(0);
              setChoice(null);
              setDone(false);
            }}
          >
            {t("Practise again", "دوبارہ مشق کریں")}
          </button>
        </section>
      ) : (
        <section
          className="easy-ai-activity course-panel"
          aria-labelledby="easy-ai-heading"
        >
          <div className="easy-ai-example">
            <div className="easy-ai-icon" aria-hidden="true">
              <svg
                viewBox="0 0 120 110"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {index === 0 ? (
                  <>
                    <rect x="23" y="27" width="74" height="60" rx="20" />
                    <path d="M60 27V15M18 46v22M102 46v22" />
                    <circle cx="60" cy="11" r="4" fill="currentColor" />
                    <circle cx="44" cy="49" r="5" fill="currentColor" />
                    <circle cx="76" cy="49" r="5" fill="currentColor" />
                    <path d="M44 68q16 12 32 0" />
                  </>
                ) : index === 1 ? (
                  <>
                    <rect x="23" y="17" width="24" height="44" rx="12" />
                    <path d="M14 45v5a21 21 0 0 0 42 0v-5M35 71v20M22 92h26M65 27h42v43H77l-12 9zM76 40h20M76 52h14" />
                  </>
                ) : (
                  <>
                    <path d="M24 12h52l18 18v66H24zM75 12v20h19M37 45h27M37 57h20" />
                    <circle
                      cx="76"
                      cy="76"
                      r="19"
                      fill="var(--learn-surface)"
                    />
                    <path d="m66 76 7 7 13-15" />
                  </>
                )}
              </svg>
            </div>
            <p className="meaning-kicker">
              {t("STEP", "مرحلہ")}{" "}
              <bdi dir="ltr">
                {index + 1} / {meaningSteps.length}
              </bdi>
            </p>
            <h2 id="easy-ai-heading" ref={heading} tabIndex={-1}>
              {step.title[language]}
            </h2>
            <p>{step.intro[language]}</p>
          </div>
          <div className="easy-ai-question">
            <h3>{step.question[language]}</h3>
            <div className="easy-ai-answers">
              {step.options.map((option) => (
                <button
                  type="button"
                  key={option.id}
                  aria-pressed={choice === option.id}
                  className="easy-ai-answer"
                  data-feedback={
                    choice === option.id
                      ? correct
                        ? "correct"
                        : "retry"
                      : undefined
                  }
                  onClick={() => setChoice(option.id)}
                >
                  <span>{option.text[language]}</span>
                  <b aria-hidden="true">
                    {choice === option.id ? (correct ? "✓" : "↻") : "→"}
                  </b>
                </button>
              ))}
            </div>
            {choice && (
              <div
                className="easy-ai-feedback"
                data-correct={correct}
                role="status"
              >
                <strong>
                  {correct
                    ? t("That’s right!", "درست جواب!")
                    : t("Try once more", "دوبارہ آزمائیں")}
                </strong>
                <p>
                  {correct ? step.explanation[language] : step.hint[language]}
                </p>
              </div>
            )}
            {correct && (
              <button
                ref={nextButton}
                className="primary easy-ai-next"
                onClick={next}
              >
                {index === meaningSteps.length - 1
                  ? t("Finish activity", "سرگرمی مکمل کریں")
                  : t("Next step", "اگلا مرحلہ")}{" "}
                →
              </button>
            )}
          </div>
        </section>
      )}
    </ChapterOneActivityLayout>
  );
}
