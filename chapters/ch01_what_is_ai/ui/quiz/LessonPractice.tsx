import { CourseHeader } from "../../../../app/src/CourseInterface";
// Runs untimed Lesson 1.1 practice without chapter credit or unlock writes. Owner: Majid.
import { useRef, useState, type ReactNode } from "react";
import {
  answerQuestion,
  createAttempt,
  submitAttempt,
  type Attempt,
} from "@learnai/quiz";
import bank from "../../lesson01_01_what_is_ai/quiz.json";
import dictionary from "../../lesson01_01_what_is_ai/practice-strings.json";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import "./lesson-practice.css";

/** Shuffle within four-item teaching stages while preserving easy-to-harder order. */
function createPractice(seed: number, number = 1) {
  const attempt = createAttempt(bank, seed, number);
  const stage = (id: string) =>
    Math.floor(bank.questions.findIndex((q) => q.id === id) / 4);
  return {
    ...attempt,
    questions: [...attempt.questions].sort((a, b) => stage(a.id) - stage(b.id)),
  };
}

/** Keep choices editable until a whole submission, then explain each response. */
export function LessonPractice({
  onBack,
  onContinue,
  onOutcomes,
  onPracticeComplete,
  beforeQuestions,
  attemptNumber = 1,
}: {
  onBack: () => void;
  onContinue?: () => void;
  onOutcomes?: (events: NonNullable<ReturnType<typeof submitAttempt>>) => void;
  onPracticeComplete?: (
    attempt: Attempt,
    events: NonNullable<ReturnType<typeof submitAttempt>>,
  ) => void;
  beforeQuestions?: ReactNode;
  attemptNumber?: number;
}) {
  const { language } = useInterfaceLanguage();
  const strings = dictionary.strings as Record<
    string,
    { en: string; ur: string }
  >;
  const text = (id: string) => strings[id][language];
  const ui = (id: string) => text(`practice.${id}`);
  const [attempt, setAttempt] = useState(() =>
    createPractice(attemptNumber, attemptNumber),
  );
  const [index, setIndex] = useState(0),
    [review, setReview] = useState(false);
  const [error, setError] = useState(false);
  const submitted = useRef(false);
  const question = attempt.questions[index];
  const complete = attempt.questions.every(
    (item) => !!attempt.answers[item.id],
  );
  const correct = attempt.answers[question.id] === question.correctOptionId;
  const progress = ui("progress")
    .replace("{number}", String(index + 1))
    .replace("{total}", String(attempt.questions.length));

  /** Emit only the existing lesson-scoped event, once for this practice run. */
  function finish() {
    if (submitted.current) return;
    const events = submitAttempt(attempt, "lesson");
    if (!events) {
      setError(true);
      return;
    }
    submitted.current = true;
    setReview(true);
    setIndex(0);
    setError(false);
    onOutcomes?.(events);
    onPracticeComplete?.(attempt, events);
  }

  /** A retry starts a fresh complete practice; it is never a scored chapter attempt. */
  function retry() {
    setAttempt(createPractice(attempt.number + 1, attempt.number + 1));
    submitted.current = false;
    setReview(false);
    setIndex(0);
    setError(false);
  }

  return (
    <div
      className="app-shell lesson-shell lesson-practice"
      dir={language === "ur" ? "rtl" : "ltr"}
    >
      <CourseHeader chapter={1} lesson="1.1" />
      <main className="lesson-practice-main">
        <button className="lesson-local-back" type="button" onClick={onBack}>
          {ui("back")}
        </button>
        {beforeQuestions}
        <header className="lesson-practice-heading">
          <h1>{ui(review ? "review" : "title")}</h1>
          <p>{ui(review ? "reviewNote" : "intro")}</p>
        </header>
        <nav className="lesson-practice-items" aria-label={ui("questionList")}>
          {attempt.questions.map((item, i) => (
            <button
              type="button"
              key={item.id}
              aria-label={ui("progress")
                .replace("{number}", String(i + 1))
                .replace("{total}", String(attempt.questions.length))}
              aria-current={index === i ? "step" : undefined}
              data-answered={!!attempt.answers[item.id]}
              onClick={() => setIndex(i)}
            >
              {i + 1}
            </button>
          ))}
        </nav>
        <section
          className="lesson-practice-card"
          aria-labelledby="practice-question"
        >
          <p className="lesson-practice-caption">{progress}</p>
          <h2 id="practice-question">{text(question.stem)}</h2>
          <div
            className="lesson-practice-options"
            role="group"
            aria-labelledby="practice-question"
          >
            {question.options.map((option, optionIndex) => (
              <button
                type="button"
                key={option.id}
                aria-pressed={attempt.answers[question.id] === option.id}
                disabled={review}
                onClick={() => {
                  setAttempt((old) =>
                    answerQuestion(old, question.id, option.id),
                  );
                  setError(false);
                }}
              >
                <span aria-hidden="true">
                  {String.fromCharCode(65 + optionIndex)}
                </span>
                <span className="lesson-practice-option-text">
                  {" "}
                  {text(option.text)}
                </span>
              </button>
            ))}
          </div>
          {review && (
            <div className="lesson-practice-explanation" role="status">
              <strong>{ui(correct ? "correct" : "incorrect")}</strong>
              {!correct && (
                <p>
                  {ui("correctAnswer")}:{" "}
                  {text(
                    question.options.find(
                      (option) => option.id === question.correctOptionId,
                    )!.text,
                  )}
                </p>
              )}
              <p>{text(question.explanation)}</p>
            </div>
          )}
          {error && <p role="alert">{ui("incomplete")}</p>}
          <div className="lesson-practice-actions">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => setIndex(index - 1)}
            >
              {ui("previous")}
            </button>
            <button
              type="button"
              disabled={index === attempt.questions.length - 1}
              onClick={() => setIndex(index + 1)}
            >
              {ui("next")}
            </button>
            {!review && (
              <button
                type="button"
                className="primary"
                onClick={finish}
                disabled={!complete}
              >
                {ui("submit")}
              </button>
            )}
            {review && onContinue && (
              <button type="button" className="primary" onClick={onContinue}>
                {ui("continueNextLesson")}
              </button>
            )}
            {review && (
              <button
                type="button"
                className={onContinue ? undefined : "primary"}
                onClick={retry}
              >
                {ui("retry")}
              </button>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
