import { BeforeYouStart } from "../../../../app/src/features/assessment/BeforeYouStart";
import { UrduQuestionHelp } from "../../../../app/src/features/assessment/UrduQuestionHelp";
import { useInterfaceLanguage } from "../../../../app/src/InterfaceLanguage";
import { rotateByGroup } from "../../../../packages/quiz/src/retake-policy";
import { RetakeNotice } from "../../../../app/src/features/assessment/RetakeNotice";
import { chapterRetake } from "../../../../app/src/features/assessment/retake";
/** Three quarters of each lesson's questions per attempt; a retake brings in the rest. */
const bankFor = (attempt: number) => ({
  ...bank,
  questions: rotateByGroup(bank.questions, attempt, (q) => q.lesson, (size) => Math.ceil(size * 0.75)),
});
import { HeaderAccount } from "../../../../app/src/features/access/HeaderAccount";
// Chapter quiz implementation. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import { QuizFocusNotice, useQuizFocus } from "../../../../app/src/features/assessment/useQuizFocus";
import {
  answerQuestion,
  createResponseLog,
  createAttempt,
  gradeAttempt,
  submitAttempt,
  type Attempt,
} from "@learnai/quiz";
import bank from "../../quiz/bank.json";
import dictionary from "../../quiz/strings.json";
import { BrandLogo } from "../../../../app/src/BrandLogo";
import { ChapterNavigation } from "../ChapterNavigation";
import type { Page } from "../../../../app/src/navigation";
import { QuizScene } from "./QuizScene";
import "./quiz.css";

type Lang = "en" | "ur";
export interface QuizSession {
  lang: Lang;
  mode: "welcome" | "question" | "review" | "result";
  attempt: Attempt;
  index: number;
  history: ReturnType<typeof gradeAttempt>[];
}
export const quizText = (id: string, lang: Lang) => {
  const entry = (dictionary.strings as Record<string, Record<Lang, string>>)[
    id
  ];
  return entry?.[lang] ?? id;
};
/** Chapter Quiz at this module boundary. */
export function ChapterQuiz({
  onBack,
  onLesson,
  onOutcomes,
  onResult,
  initialAttempt = 1,
  initialSession,
  onSessionChange,
  onNavigate,
}: {
  onBack: () => void;
  onLesson: () => void;
  onOutcomes?: (events: NonNullable<ReturnType<typeof submitAttempt>>) => void;
  onResult?: (score: ReturnType<typeof gradeAttempt>) => void;
  initialAttempt?: number;
  initialSession?: QuizSession | null;
  onSessionChange?: (session: QuizSession) => void;
  onNavigate?: (page: Page) => void;
}) {
  // FR-LNG-003: chapter assessments are always presented in English.
  const lang: Lang = "en";
  const { language: interfaceLanguage } = useInterfaceLanguage();
  const [mode, setMode] = useState<
    "welcome" | "question" | "review" | "result"
  >(initialSession?.mode ?? "welcome");
  const [attempt, setAttempt] = useState(
    () =>
      initialSession?.attempt ??
      createAttempt(
        bankFor(initialAttempt),
        crypto.getRandomValues(new Uint32Array(1))[0],
        initialAttempt,
      ),
  );
  const [index, setIndex] = useState(initialSession?.index ?? 0);
  const [history, setHistory] = useState<ReturnType<typeof gradeAttempt>[]>(
    initialSession?.history ?? [],
  );
  const heading = useRef<HTMLHeadingElement>(null);
  const submission = useRef(initialSession?.mode === "result");
  useEffect(() => {
    onSessionChange?.({ lang, mode, attempt, index, history });
  }, [lang, mode, attempt, index, history, onSessionChange]);
  const t = (key: string) => quizText("quiz." + key, interfaceLanguage);
  const text = (key: string) => quizText(key, lang);
  const score = gradeAttempt(attempt);
  const question = attempt.questions[index];
  useEffect(() => {
    heading.current?.focus();
  }, [index, mode]);
  const leave = (go: () => void) => {
    go();
  };
  const responseLog = useRef(createResponseLog());
  useEffect(() => {
    if (mode === "question" && question) responseLog.current.view(question.id);
  }, [mode, question?.id]);
  const submit = (forced = false) => {
    if (submission.current) return;
    const events = forced ? [{ type: "quiz_submitted" as const, data: { chapter: attempt.chapter, scope: "chapter" as const, score: score.score, attempts: attempt.number } }] : submitAttempt(attempt);
    if (!events) return;
    submission.current = true;
    window.dispatchEvent(
      new CustomEvent("learnai:assessment-record", {
        detail: responseLog.current.build({
          chapter: attempt.chapter,
          attempt: attempt.number,
          reason: forced ? "focus-limit" : "student",
          questions: attempt.questions.map((q) => ({ id: q.id, concepts: (q as { concepts?: string[] }).concepts ?? [] })),
          answers: attempt.answers,
        }),
      }),
    );
    responseLog.current = createResponseLog();
    setHistory((previous) => [...previous, score]);
    onOutcomes?.(events);
    onResult?.(score);
    setMode("result");
  };
  const retry = () => {
    setAttempt(
      createAttempt(
        bankFor(attempt.number + 1),
        crypto.getRandomValues(new Uint32Array(1))[0],
        attempt.number + 1,
      ),
    );
    submission.current = false;
    setIndex(0);
    setMode("question");
  };
  useEffect(() => {
    const active = mode === "question" || mode === "review";
    window.dispatchEvent(new CustomEvent("learnai:assessment-status", { detail: active }));
    return () => { window.dispatchEvent(new CustomEvent("learnai:assessment-status", { detail: false })); };
  }, [mode]);
  const quizFocus = useQuizFocus(mode === "question" || mode === "review", `chapter1:${attempt.number}`, () => submit(true));
  return (
    <div
      className="app-shell lesson-shell quiz-shell chapter-one-quiz"
      dir="ltr"
    >
      <QuizFocusNotice warnings={quizFocus.warnings} submitted={mode === "result"}/>
      <header className="course-header">
        <a
          className="brand"
          href="#/chapter/1"
          onClick={(e) => {
            e.preventDefault();
            leave(onBack);
          }}
        >
          <BrandLogo />
        </a>
        <button className="quiz-back" onClick={() => leave(onBack)}>
          ← {t("back")}
        </button>
        <HeaderAccount />
      </header>
      <ChapterNavigation
        active="quiz"
        lang={interfaceLanguage}
        navigate={(next) =>
          onNavigate
            ? onNavigate(next)
            : next === "lesson"
              ? onLesson()
              : onBack()
        }
      />
      <main className="quiz-main" lang={interfaceLanguage} dir={interfaceLanguage === "ur" ? "rtl" : "ltr"}>
        <div className="quiz-heading">
          <div>
            <span className="eyebrow">
              {t("attempt")} {attempt.number}
            </span>
            <h1>{t("title")}</h1>
            <p>{t("subtitle")}</p>
          </div>
          <span className="quiz-count">
            {attempt.questions.length} {t("questions")}
          </span>
        </div>
        {mode === "welcome" ? (
          <>
            <section className="quiz-welcome">
              <h2 ref={heading} tabIndex={-1} lang={interfaceLanguage}>
                {t("card_title")}
              </h2>
              <p>{t("intro")}</p>
              <div className="quiz-rule">{t("rule")}</div>
              <BeforeYouStart kind="chapter" />
              <button
                type="button"
                className="primary"
                onClick={() => setMode("question")}
              >
                {t("start")} →
              </button>
            </section>
          </>
        ) : mode === "result" ? (
          <>
            <section
              className={
                "quiz-result " +
                (score.passed ? "quiz-passed" : "quiz-try-again")
              }
            >
              <span className="quiz-result-score">
                {score.correct}
                <small> / {score.total}</small>
              </span>
              <div>
                <h2 ref={heading} tabIndex={-1} lang={interfaceLanguage}>
                  {t(score.passed ? "passed" : "retry_title")}
                </h2>
                <p>
                  {Math.round(score.score * 100)}% · {t("rule")}
                </p>
                <p>{t("result_intro")}</p>
                <div className="quiz-actions">
                  {!chapterRetake(1).blocked && <button className="primary" onClick={retry}>
                    {t("retry")} →
                  </button>}
                  <button onClick={onLesson}>{t("lesson")}</button>
                </div>
              </div>
            </section>
            <RetakeNotice chapter={1} />
            <p className="quiz-local">{t("local")}</p>
            <details className="quiz-history">
              <summary>
                {t("history")} ({history.length})
              </summary>
              {history.map((s, i) => (
                <p key={i}>
                  {t("attempt")} {i + 1}: {s.correct} / {s.total} ·{" "}
                  {Math.round(s.score * 100)}%
                </p>
              ))}
            </details>
            <section className="quiz-answer-review" aria-label={t("review")}>
              {attempt.questions.map((q, i) => {
                const correct = attempt.answers[q.id] === q.correctOptionId;
                return (
                  <article
                    key={q.id}
                    className={correct ? "answer-correct" : "answer-incorrect"}
                  >
                    <span className="quiz-answer-status">
                      {correct ? "✓ " : "↻ "}
                      {t(correct ? "correct" : "incorrect")}
                    </span>
                    <h3>
                      {i + 1}. {text(q.stem)}
                    </h3>
                    <p>
                      <strong>{t("your_answer")}: </strong>
                      {text(
                        q.options.find((o) => o.id === attempt.answers[q.id])!
                          .text,
                      )}
                    </p>
                    {!correct && !chapterRetake(1).blocked && (
                      <p>
                        <strong>{t("right_answer")}: </strong>
                        {text(
                          q.options.find((o) => o.id === q.correctOptionId)!
                            .text,
                        )}
                      </p>
                    )}
                    {!chapterRetake(1).blocked && <p className="quiz-explanation">{text(q.explanation)}</p>}
                  </article>
                );
              })}
            </section>
          </>
        ) : (
          <div className="quiz-layout">
            <section className="quiz-question-card">
              {mode === "question" ? (
                <>
                  <div className="quiz-question-meta">
                    <span>
                      {t("question")} {index + 1} {t("of")} {score.total}
                    </span>
                    <span>
                      {score.answered} / {score.total} {t("answered")}
                    </span>
                  </div>
                  <progress
                    value={score.answered}
                    max={score.total}
                    aria-label={t("answered")}
                  />
                  <QuizScene questionId={question.id} lang={lang} />
                  <h2 ref={heading} tabIndex={-1} lang="en" dir="ltr">
                    {text(question.stem)}
                  </h2>
                  <UrduQuestionHelp text={quizText(question.stem, "ur")} questionId={question.id}/>
                  <fieldset className="quiz-options" lang="en" dir="ltr">
                    <legend className="quiz-sr-only">
                      {text(question.stem)}
                    </legend>
                    {question.options.map((option, i) => (
                      <label
                        key={option.id}
                        className={
                          attempt.answers[question.id] === option.id
                            ? "quiz-option selected-option"
                            : "quiz-option"
                        }
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option.id}
                          checked={attempt.answers[question.id] === option.id}
                          onChange={() => {
                            responseLog.current.answer(question.id, option.id);
                            setAttempt((previous) =>
                              answerQuestion(previous, question.id, option.id),
                            );
                          }}
                        />
                        <span className="option-letter" aria-hidden="true">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span>{text(option.text)}</span>
                      </label>
                    ))}
                  </fieldset>
                  <footer className="quiz-question-actions">
                    <button
                      disabled={index === 0}
                      onClick={() => setIndex(index - 1)}
                    >
                      ← {t("previous")}
                    </button>
                    <button
                      className="primary"
                      onClick={() =>
                        index < score.total - 1
                          ? setIndex(index + 1)
                          : setMode("review")
                      }
                    >
                      {t(index < score.total - 1 ? "next" : "review")} →
                    </button>
                  </footer>
                </>
              ) : (
                <>
                  <h2 ref={heading} tabIndex={-1} lang={interfaceLanguage}>
                    {t("review_title")}
                  </h2>
                  <p>{t("review_body")}</p>
                  <ol className="quiz-review-list">
                    {attempt.questions.map((q, i) => (
                      <li key={q.id}>
                        <button
                          onClick={() => {
                            setIndex(i);
                            setMode("question");
                          }}
                        >
                          <strong>
                            {i + 1}. {text(q.stem)}
                          </strong>
                          <span>
                            {attempt.answers[q.id]
                              ? text(
                                  q.options.find(
                                    (o) => o.id === attempt.answers[q.id],
                                  )!.text,
                                )
                              : t("unanswered")}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                  {score.answered < score.total && (
                    <p role="status">{t("missing")}</p>
                  )}
                  <button
                    className="primary"
                    disabled={score.answered !== score.total}
                    onClick={() => submit()}
                  >
                    {t("submit")}
                  </button>
                </>
              )}
            </section>
            <aside className="quiz-navigator" aria-label={t("map")}>
              <h2>{t("map")}</h2>
              <p>
                {score.answered} / {score.total} {t("answered")}
              </p>
              <div>
                {attempt.questions.map((q, i) => (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`${t("question")} ${i + 1} — ${t(attempt.answers[q.id] ? "answered" : "unanswered")}`}
                    aria-current={
                      mode === "question" && index === i ? "step" : undefined
                    }
                    data-answered={Boolean(attempt.answers[q.id])}
                    onClick={() => {
                      setIndex(i);
                      setMode("question");
                    }}
                  >
                    {i + 1}
                  </button>
                ))}
              </div>
              <button
                className="quiz-review-link"
                onClick={() => setMode("review")}
              >
                {t("review")}
              </button>
              <small>{t("rule")}</small>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
