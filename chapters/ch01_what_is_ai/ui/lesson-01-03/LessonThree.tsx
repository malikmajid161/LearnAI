import { LectureHeading } from "../../../../app/src/features/narrated-learning/LectureHeading";
import { useEffect, useState } from "react";
import { CourseHeader } from "../../../../app/src/CourseInterface";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import { recordCourseProgress } from "../../../../app/src/features/access/course-progress";
import { copy, questions } from "./content";
import { RecommendationLab } from "./RecommendationLab";
import "./everyday-life.css";
import { StoryTheatre } from "../../../../app/src/features/story-theatre/StoryTheatre";
import { theatreLessons } from "../../../../app/src/features/story-theatre/registry";
import { LectureFooter } from "../../../../app/src/features/narrated-learning/LectureFooter";
import { markChapterOneLessonComplete } from "../learning-progress";

const base = "#/lesson/1.3";
type Mode = "learning" | "activity" | "quiz";

export function LessonThree({ mode = "learning" }: { mode?: Mode }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("learnai:assessment-status", { detail: mode === "quiz" }),
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("learnai:assessment-status", { detail: false }),
      );
    };
  }, [mode]);
  return (
    <div
      className="app-shell everyday-page"
      dir={language === "ur" ? "rtl" : "ltr"}
    >
      <CourseHeader chapter={1} lesson="1.3" />
      <main>
        {mode === "learning" ? (
          <LectureHeading
            lesson="1.3"
            title={copy.title[language]}
            description={copy.intro[language]}
          />
        ) : (
          <LectureHeading
            lesson="1.3"
            phase={mode}
            title={
              mode === "activity"
                ? t(
                    "Be the recommendation detective",
                    "تجاویز کے سراغ رساں بنیں",
                  )
                : t(
                    "Check your everyday AI knowledge",
                    "روزمرہ اے آئی کی سمجھ جانچیں",
                  )
            }
            description={
              mode === "activity"
                ? t(
                    "Choose the examples, predict a suggestion and check the result.",
                    "مثالیں چنیں، تجویز کا اندازہ لگائیں اور نتیجہ جانچیں۔",
                  )
                : t(
                    "Review your answers before you submit.",
                    "جمع کرنے سے پہلے جواب دوبارہ دیکھیں۔",
                  )
            }
          />
        )}
        {mode === "learning" ? (
          <>
            <StoryTheatre
              key="1.3"
              prefix={theatreLessons["1.3"].prefix}
              chapters={theatreLessons["1.3"].chapters}
              lines={theatreLessons["1.3"].lines}
              onComplete={() => markChapterOneLessonComplete("1.3")}
            />
            <LectureFooter lesson="1.3" />
          </>
        ) : mode === "activity" ? (
          <Activity />
        ) : (
          <Practice />
        )}
      </main>
    </div>
  );
}

function Activity() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [task, setTask] = useState(0);
  const [correct, setCorrect] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);
  const goal = task === 0 ? "science" : "art";
  return (
    <section className="everyday-panel">
      <header className="everyday-task-header">
        <span className="everyday-pill">
          {t("Challenge", "چیلنج")} {task + 1} / 2
        </span>
        <h2>
          {task === 0
            ? t(
                "Sana wants to learn about space.",
                "ثنا خلا کے بارے میں سیکھنا چاہتی ہے۔",
              )
            : t("Now Sana wants to draw.", "اب ثنا ڈرائنگ کرنا چاہتی ہے۔")}
        </h2>
        <p>
          {t(
            "Choose a viewing history that gives her one top suggestion for this interest. Predict its topic, then reveal it. You can retry.",
            "ایسی پچھلی پسند چنیں جو اس دلچسپی کی ایک سب سے اوپر تجویز دے۔ موضوع کا اندازہ لگائیں، پھر نتیجہ دیکھیں۔ دوبارہ کوشش کر سکتے ہیں۔",
          )}
        </p>
      </header>
      <RecommendationLab
        key={task}
        goal={goal}
        onTrial={(_, success) => {
          setCorrect(success);
          setSaved(false);
          setError(false);
        }}
      />
      <div className="everyday-inline">
        {task === 0 ? (
          <button
            className="everyday-primary"
            disabled={!correct}
            type="button"
            onClick={() => {
              setTask(1);
              setCorrect(false);
            }}
          >
            {t("Next challenge", "اگلا چیلنج")}
          </button>
        ) : (
          <button
            className="everyday-primary"
            disabled={!correct || saved}
            type="button"
            onClick={() => {
              const success = recordCourseProgress("activity.1.3", 1);
              setSaved(success);
              setError(!success);
            }}
          >
            {saved
              ? t("Activity saved ✓", "سرگرمی محفوظ ✓")
              : t("Finish activity", "سرگرمی مکمل کریں")}
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            setTask(0);
            setCorrect(false);
            setSaved(false);
            setError(false);
          }}
        >
          {t("Start again", "دوبارہ شروع کریں")}
        </button>
        {saved && (
          <a href={`${base}/quiz`}>
            {t("Continue to the quiz", "کوئز کی طرف جائیں")} →
          </a>
        )}
      </div>
      <p role="status">
        {correct
          ? t(
              "The suggestion fits the goal and your prediction matches. Continue when ready.",
              "تجویز مقصد سے ملتی ہے اور آپ کا اندازہ درست ہے۔ تیار ہوں تو آگے جائیں۔",
            )
          : t(
              "Choose examples, predict, and check. A tie does not give Sana one clear top topic.",
              "مثالیں چنیں، اندازہ لگائیں اور جانچیں۔ برابری سے ثنا کو ایک واضح سب سے اوپر موضوع نہیں ملتا۔",
            )}
      </p>
      {error && (
        <p role="alert">
          {t(
            "Saving failed. Try Finish activity again.",
            "محفوظ نہیں ہوا۔ سرگرمی مکمل کرنے کا بٹن دوبارہ دبائیں۔",
          )}
        </p>
      )}
    </section>
  );
}

function Practice() {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [answers, setAnswers] = useState<(number | undefined)[]>(
    Array(questions.length).fill(undefined),
  );
  const [index, setIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const question = questions[index];
  const score = questions.filter(
    (entry, i) => entry.answer === answers[i],
  ).length;
  function submit() {
    setSubmitted(true);
    setSaved(recordCourseProgress("practice.1.3", score / questions.length));
  }
  if (submitted)
    return (
      <section className="everyday-panel">
        <h2>
          {t("Your result", "آپ کا نتیجہ")} · {score} / {questions.length}
        </h2>
        <p role="status">
          {saved
            ? t("Quiz result saved.", "کوئز کا نتیجہ محفوظ ہو گیا۔")
            : t(
                "The result could not be saved. Retry saving below.",
                "نتیجہ محفوظ نہیں ہو سکا۔ نیچے دوبارہ محفوظ کریں۔",
              )}
        </p>
        {!saved && (
          <button type="button" onClick={submit}>
            {t("Retry saving", "دوبارہ محفوظ کریں")}
          </button>
        )}
        <ol className="everyday-quiz-review">
          {questions.map((entry, i) => (
            <li key={i}>
              <h3>{entry.prompt[language]}</h3>
              <p>
                {t("Your answer", "آپ کا جواب")}:{" "}
                {entry.options[answers[i] ?? 0][language]} ·{" "}
                {answers[i] === entry.answer
                  ? t("Correct ✓", "درست ✓")
                  : t("Try this idea again", "اس بات کو دوبارہ سمجھیں")}
              </p>
              <p>
                {t("Correct answer", "درست جواب")}:{" "}
                {entry.options[entry.answer][language]}
              </p>
              <p>{entry.why[language]}</p>
            </li>
          ))}
        </ol>
        <div className="everyday-inline">
          <button
            type="button"
            onClick={() => {
              setAnswers(Array(questions.length).fill(undefined));
              setIndex(0);
              setSubmitted(false);
              setSaved(false);
            }}
          >
            {t("Try again", "دوبارہ کوشش کریں")}
          </button>
          <a href="#/chapter/1">
            {t("Back to Chapter 1", "باب ۱ پر واپس جائیں")}
          </a>
          <a href="#/chapter/2">
            {t("Explore data in Chapter 2", "باب ۲ میں ڈیٹا دیکھیں")} →
          </a>
        </div>
      </section>
    );
  return (
    <section className="everyday-panel">
      <p className="everyday-eyebrow">
        {t("QUESTION", "سوال")} {index + 1} / {questions.length}
      </p>
      <fieldset>
        <legend>{question.prompt[language]}</legend>
        <div className="everyday-quiz-options">
          {question.options.map((option, value) => (
            <label key={value}>
              <input
                type="radio"
                name={`question-${index}`}
                checked={answers[index] === value}
                onChange={() =>
                  setAnswers((previous) =>
                    previous.map((answer, i) => (i === index ? value : answer)),
                  )
                }
              />
              <span>{option[language]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="everyday-inline">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          {t("Previous", "پچھلا")}
        </button>
        {index < questions.length - 1 ? (
          <button
            className="everyday-primary"
            type="button"
            disabled={answers[index] === undefined}
            onClick={() => setIndex(index + 1)}
          >
            {t("Next question", "اگلا سوال")}
          </button>
        ) : (
          <button
            className="everyday-primary"
            type="button"
            disabled={answers.some((answer) => answer === undefined)}
            onClick={submit}
          >
            {t("Submit answers", "جوابات جمع کریں")}
          </button>
        )}
      </div>
    </section>
  );
}
