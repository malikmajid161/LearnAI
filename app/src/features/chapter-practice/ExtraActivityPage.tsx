import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { LectureHeading } from "../narrated-learning/LectureHeading";
import {
  courseProgress,
  recordCourseProgress,
} from "../access/course-progress";
import { calculatePractice } from "./calculate";
import {
  directionOf,
  type Direction,
  type Measurement,
  type PracticeActivity,
} from "./types";
import "./chapter-practice.css";

export function ExtraActivityPage({
  activity,
}: {
  activity: PracticeActivity;
}) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [value, setValue] = useState(activity.initial);
  const [prediction, setPrediction] = useState<Direction | null>(null);
  const [result, setResult] = useState<Measurement | null>(null);
  const [observation, setObservation] = useState<Direction | null>(null);
  const [saved, setSaved] = useState(() =>
      courseProgress().completedExtraActivities.has(activity.id),
    ),
    [saveError, setSaveError] = useState(false);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const before = calculatePractice(activity, activity.initial);
  const actual = result ? directionOf(before.value, result.value) : null;
  const observedCorrect = observation !== null && observation === actual;
  const format = (number: number) =>
    new Intl.NumberFormat(language, { maximumFractionDigits: 4 }).format(
      number,
    );
  const binary = activity.min === 0 && activity.max === 1;
  const binaryNames: Record<string, [string, string]> = {
    "traffic-labels": [
      t("Correct labels", "درست لیبل"),
      t("Reverse the labels", "لیبل الٹے کریں"),
    ],
    recycling: [
      t("Correct bottle label", "بوتل کا درست لیبل"),
      t("One wrong label", "ایک غلط لیبل"),
    ],
    missing: [
      t("One missing measurement", "ایک پیمائش خالی"),
      t("Restore the measurement", "پیمائش واپس درج کریں"),
    ],
    balanced: [
      t("Uneven test selection", "غیر یکساں ٹیسٹ انتخاب"),
      t("Include every test case", "ہر ٹیسٹ مثال شامل کریں"),
    ],
  };
  const inputName = (input: number) =>
    binary
      ? (binaryNames[activity.model]?.[input] ?? format(input))
      : format(input);
  const directionName = (direction: Direction) =>
    ({
      up: t("Goes up", "بڑھتا ہے"),
      down: t("Goes down", "کم ہوتا ہے"),
      same: t("Stays the same", "وہی رہتا ہے"),
    })[direction];
  useEffect(() => {
    if (result) resultHeading.current?.focus({ preventScroll: true });
  }, [result]);
  function change(next: number) {
    setValue(next);
    setPrediction(null);
    setResult(null);
    setObservation(null);
  }
  function save() {
    const ok = recordCourseProgress("extra-activity." + activity.id);
    setSaved(ok);
    setSaveError(!ok);
    if (ok)
      window.dispatchEvent(new CustomEvent("learnai:extra-activity-progress"));
  }
  function chart(measurement: Measurement) {
    const maximum = Math.max(
      1e-8,
      ...measurement.bars.map((bar) => Math.abs(bar.value)),
    );
    return (
      <div className="practice-bars">
        {measurement.bars.map((bar, i) => (
          <div key={i}>
            <div>
              <span>{bar.label[language]}</span>
              <bdi>{format(bar.value)}</bdi>
            </div>
            <span className="practice-bar-track" aria-hidden="true">
              <span
                style={{ width: `${(Math.abs(bar.value) / maximum) * 100}%` }}
              />
            </span>
          </div>
        ))}
      </div>
    );
  }
  const choices = (
    selected: Direction | null,
    update: (direction: Direction) => void,
  ) => (
    <div className="practice-choice-row">
      {(["up", "down", "same"] as Direction[]).map((direction) => (
        <button
          key={direction}
          type="button"
          aria-pressed={selected === direction}
          data-direction={direction}
          onClick={() => update(direction)}
        >
          {directionName(direction)}
        </button>
      ))}
    </div>
  );
  return (
    <div className="app-shell">
      <main className="extra-practice-page">
        <LectureHeading
          lesson={activity.lesson}
          phase="activity"
          title={activity.title[language]}
          description={activity.goal[language]}
        />
        {saved && (
          <p className="practice-note" role="status">
            {t(
              "Completion saved. You can explore another change.",
              "تکمیل محفوظ ہے۔ آپ دوسری تبدیلی آزما سکتے ہیں۔",
            )}
          </p>
        )}
        <div className="practice-main-grid">
          <section className="practice-card practice-before">
            <p className="practice-kicker">
              {t("1 · LOOK AT THE START", "۱ · پہلے نتیجے کو دیکھیں")}
            </p>
            <h2>{t("Before your change", "آپ کی تبدیلی سے پہلے")}</h2>
            <p>{activity.metric[language]}</p>
            <strong className="practice-large-value">
              <bdi>{format(before.value)}</bdi>
            </strong>
            {chart(before)}
            {before.note && (
              <p className="practice-note">{before.note[language]}</p>
            )}
          </section>
          <section className="practice-card practice-controls">
            <p className="practice-kicker">
              {t("2 · CHANGE ONE THING", "۲ · ایک چیز بدلیں")}
            </p>
            <h2>{t("Try a new input", "نئی قدر آزمائیں")}</h2>
            {binary ? (
              <fieldset className="practice-input-choice">
                <legend>{activity.input[language]}</legend>
                <div className="practice-choice-row">
                  {[0, 1].map((input) => (
                    <button
                      type="button"
                      key={input}
                      aria-pressed={value === input}
                      onClick={() => change(input)}
                    >
                      {inputName(input)}
                    </button>
                  ))}
                </div>
              </fieldset>
            ) : (
              <>
                <label
                  className="practice-input-label"
                  htmlFor="practice-input"
                >
                  <span>{activity.input[language]}</span>
                  <output htmlFor="practice-input">
                    <bdi>{format(value)}</bdi>
                  </output>
                </label>
                <input
                  id="practice-input"
                  type="range"
                  min={activity.min}
                  max={activity.max}
                  step={activity.step}
                  value={value}
                  onChange={(event) => change(Number(event.target.value))}
                />
              </>
            )}
            <button
              type="button"
              className="practice-suggestion"
              onClick={() => change(activity.suggested)}
            >
              {t("Try", "آزمائیں")}: <bdi>{inputName(activity.suggested)}</bdi>
            </button>
            {activity.model === "traffic" && (
              <svg
                className="practice-road"
                viewBox="0 0 360 70"
                role="img"
                aria-label={t(
                  `${value} cars in the proposed picture`,
                  `مجوزہ تصویر میں ${value} گاڑیاں`,
                )}
              >
                <rect y="4" width="360" height="60" rx="12" fill="#43596a" />
                {Array.from({ length: value }, (_, i) => (
                  <g key={i} transform={`translate(${15 + i * 55} 17)`}>
                    <rect width="42" height="25" rx="7" fill="#9dd4ff" />
                    <circle cx="9" cy="27" r="5" fill="#152d40" />
                    <circle cx="33" cy="27" r="5" fill="#152d40" />
                  </g>
                ))}
              </svg>
            )}
            {activity.model === "pixels" && (
              <svg
                className="practice-pixels"
                viewBox={`0 0 ${value * 10} ${value * 10}`}
                role="img"
                aria-label={t("Proposed square image", "مجوزہ مربع تصویر")}
              >
                {Array.from({ length: value ** 2 }, (_, i) => (
                  <rect
                    key={i}
                    x={(i % value) * 10 + 0.5}
                    y={Math.floor(i / value) * 10 + 0.5}
                    width="9"
                    height="9"
                    rx="1"
                    fill={
                      (i + Math.floor(i / value)) % 2 ? "#276bb1" : "#95d1d0"
                    }
                  />
                ))}
              </svg>
            )}
            <fieldset className="practice-prediction">
              <legend>
                {t(
                  "Before running: what do you expect?",
                  "چلانے سے پہلے: آپ کا اندازہ؟",
                )}
              </legend>
              <p>{activity.metric[language]}</p>
              {choices(prediction, (next) => {
                setPrediction(next);
                setResult(null);
                setObservation(null);
              })}
            </fieldset>
            <button
              className="primary practice-run"
              type="button"
              disabled={value === activity.initial || prediction === null}
              onClick={() => {
                setResult(calculatePractice(activity, value));
                setObservation(null);
              }}
            >
              {t("Run my change", "میری تبدیلی چلائیں")} →
            </button>
            <p className="practice-helper">
              {value === activity.initial
                ? t(
                    "Choose a different input, or use Try above.",
                    "دوسری قدر چنیں یا اوپر آزمائیں کا بٹن دبائیں۔",
                  )
                : prediction === null
                  ? t(
                      "Choose your prediction to run the comparison.",
                      "موازنہ چلانے کے لیے اپنا اندازہ چنیں۔",
                    )
                  : t(
                      "The result will be calculated from your input.",
                      "نتیجہ آپ کی دی گئی قدر سے حساب کر کے نکالا جائے گا۔",
                    )}
            </p>
          </section>
        </div>
        {result && (
          <section
            className="practice-card practice-result"
            aria-labelledby="practice-result-title"
          >
            <p className="practice-kicker">
              {t("3 · LOOK AND EXPLAIN", "۳ · نتیجہ دیکھیں اور سمجھیں")}
            </p>
            <h2 ref={resultHeading} tabIndex={-1} id="practice-result-title">
              {t("What changed?", "کیا بدلا؟")}
            </h2>
            <p>{activity.metric[language]}</p>
            <div className="practice-value-pair">
              <div>
                <span>{t("Before", "پہلے")}</span>
                <strong>
                  <bdi>{format(before.value)}</bdi>
                </strong>
              </div>
              <span aria-hidden="true">→</span>
              <div>
                <span>{t("After", "بعد میں")}</span>
                <strong>
                  <bdi>{format(result.value)}</bdi>
                </strong>
              </div>
            </div>
            {chart(result)}
            {result.note && (
              <p className="practice-note">{result.note[language]}</p>
            )}
            <p>
              {t("Your prediction", "آپ کا اندازہ")}:{" "}
              {prediction && directionName(prediction)}
            </p>
            <fieldset className="practice-observation">
              <legend>
                {t(
                  "Now read the numbers. What happened?",
                  "اب اعداد دیکھیں۔ کیا ہوا؟",
                )}
              </legend>
              {choices(observation, setObservation)}
            </fieldset>
            {observation !== null && (
              <div className="practice-observation-feedback" role="status">
                <strong>
                  {observedCorrect
                    ? t("That matches the numbers.", "یہ اعداد کے مطابق ہے۔")
                    : t(
                        "Compare the before and after numbers once more.",
                        "پہلے اور بعد کے اعداد دوبارہ ملائیں۔",
                      )}
                </strong>
                {observedCorrect && <p>{activity.why[language]}</p>}
              </div>
            )}
            {observedCorrect && (
              <div className="practice-finish">
                <button
                  className="primary practice-complete"
                  type="button"
                  onClick={save}
                >
                  {saved
                    ? t("Save again", "دوبارہ محفوظ کریں")
                    : t("Complete this activity", "یہ سرگرمی مکمل کریں")}
                </button>
                {saved && (
                  <p role="status">
                    {t(
                      "Activity complete. Progress saved for this student.",
                      "سرگرمی مکمل۔ اس طالب علم کی پیش رفت محفوظ ہے۔",
                    )}
                  </p>
                )}
                {saveError && (
                  <p role="alert">
                    {t(
                      "Could not save. Press Complete to retry.",
                      "محفوظ نہیں ہوا۔ دوبارہ مکمل کرنے کا بٹن دبائیں۔",
                    )}
                  </p>
                )}
              </div>
            )}
            <button
              className="practice-retry"
              type="button"
              onClick={() => {
                change(activity.initial);
                setSaveError(false);
              }}
            >
              {t("Try another change", "کوئی اور تبدیلی آزمائیں")}
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
