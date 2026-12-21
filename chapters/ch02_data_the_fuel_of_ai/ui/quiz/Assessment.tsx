import { UrduQuestionHelp } from "../../../../app/src/features/assessment/UrduQuestionHelp";
import { RetakeNotice } from "../../../../app/src/features/assessment/RetakeNotice";
import { chapterRetake } from "../../../../app/src/features/assessment/retake";
// Assessment implementation. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import { QuizFocusNotice, useQuizFocus } from "../../../../app/src/features/assessment/useQuizFocus";
import { type Language, ui, conceptLabel } from "../content";
import { selectTasks, scoreTasks, taskPoints } from "./tasks";
import { TaskInput } from "./TaskInput";
import {
  readProgress,
  recordAttempt,
  readDraft,
  saveDraft,
  clearDraft,
  type Attempt,
} from "../progress/store";
const limit = 25 * 60;
/** Assessment at this module boundary. */
export function Assessment({
  scope,
  lang,
  onBack,
}: {
  scope: string;
  lang: Language;
  onBack: () => void;
}) {
  const questionLanguage = scope === "chapter" ? "en" : lang;
  const [restored] = useState(() => readDraft(scope));
  const [history, setHistory] = useState(() =>
      readProgress().attempts.filter((a) => a.scope === scope),
    ),
    [started, setStarted] = useState(!!restored),
    [index, setIndex] = useState(restored?.index ?? 0),
    [answers, setAnswers] = useState<Record<string, string[]>>(
      restored?.answers ?? {},
    ),
    [remaining, setRemaining] = useState(limit),
    [result, setResult] = useState<Attempt | null>(null),
    [error, setError] = useState("");
  const number = history.length + 1,
    selected = selectTasks(scope, number),
    began = useRef(restored?.began ?? Date.now()),
    submitted = useRef(false),
    id = useRef(restored?.id ?? crypto.randomUUID());
  const current = selected[index],
    ready = selected.every(
      (q) =>
        answers[q.id]?.length === q.answer.length &&
        answers[q.id].every(Boolean),
    );
  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("learnai:assessment-status", {
        detail: started && !result,
      }),
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("learnai:assessment-status", { detail: false }),
      );
    };
  }, [started, result]);
  useEffect(() => {
    if (
      started &&
      !result &&
      !saveDraft({
        id: id.current,
        scope,
        began: began.current,
        index,
        answers,
      })
    )
      setError(ui("storageError", lang));
  }, [started, result, scope, index, answers, lang]);
  function finish(expired = false) {
    if (submitted.current) return;
    if (!expired && !ready) {
      setError(ui("answerFirst", lang));
      return;
    }
    submitted.current = true;
    const score = scoreTasks(selected, answers),
      a: Attempt = {
        ...score,
        id: id.current,
        scope,
        startedAt: new Date(began.current).toISOString(),
        submittedAt: new Date().toISOString(),
        seconds: Math.min(
          limit,
          Math.round((Date.now() - began.current) / 1000),
        ),
        awarded: score.raw,
        completion: false,
        answers,
      };
    if (!recordAttempt(a)) setError(ui("storageError", lang));
    clearDraft(scope);
    setResult(a);
  }
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
  });
  useEffect(() => {
    if (!started || result) return;
    const timer = window.setInterval(() => {
      const left = Math.max(
        0,
        limit - Math.floor((Date.now() - began.current) / 1000),
      );
      setRemaining(left);
      if (left === 0) finishRef.current(true);
    }, 500);
    return () => window.clearInterval(timer);
  }, [started, result]);
  function start() {
    submitted.current = false;
    id.current = crypto.randomUUID();
    began.current = Date.now();
    setIndex(0);
    setRemaining(limit);
    setAnswers({});
    setResult(null);
    setError("");
    setStarted(true);
  }
  function retry() {
    setHistory(readProgress().attempts.filter((a) => a.scope === scope));
    setStarted(false);
    setResult(null);
  }
  const quizFocus = useQuizFocus(started && !result, id.current, () => finish(true));
  const hideAnswers = scope === "chapter" && Boolean(result) && chapterRetake(2).blocked;
  if (result)
    return (
      <section className="c2-card c2-assessment">
        <span className="eyebrow">{ui("result", lang)}</span>
        <h2>
          {result.awarded >= 0.7 ? ui("passed", lang) : ui("notyet", lang)}
        </h2>
        <div className="c2-metrics">
          <article>
            <span>{ui("marks", lang)}</span>
            <strong>
              {result.points}/{result.available} ·{" "}
              {Math.round(result.raw * 100)}%
            </strong>
          </article>
          <article>
            <span>{ui("awarded", lang)}</span>
            <strong>{Math.round(result.awarded * 100)}%</strong>
          </article>
        </div>
        {error && <p role="alert">{error}</p>}
        <h3>{ui("revise", lang)}</h3>
        {Object.entries(result.concepts)
          .filter(([, v]) => v.correct < v.total)
          .map(([k, v]) => (
            <p key={k}>
              {conceptLabel(k, lang)} · {v.correct}/{v.total}{" "}
              <a
                href={`#/lesson/${k === "data-types" || k === "representation" || k === "units" || k === "task-evidence" || k === "meaning" ? "2.1" : k === "label" || k === "feature" || k === "example" || k === "dataset" || k === "distance" || k === "coverage" || k === "test" || k === "roles" ? "2.2" : "2.3"}`}
              >
                {ui("continue", lang)} →
              </a>
            </p>
          ))}
        {scope === "chapter" && <RetakeNotice chapter={2} />}
        {!hideAnswers && <details>
          <summary>
            {lang === "ur"
              ? "جوابات اور وضاحتیں"
              : "Review answers and explanations"}
          </summary>
          {selected.map((q) => (
            <article className="c2-review" key={q.id}>
              <h3>{q.stem[questionLanguage]}</h3>
              <p>
                {taskPoints(q, result.answers[q.id])}/{q.answer.length}
              </p>
              <p>{q.explanation[questionLanguage]}</p>
              <p>
                {q.answer
                  .map((a) => q.options.find((o) => o.id === a)?.text[lang])
                  .join(" · ")}
              </p>
            </article>
          ))}
        </details>}
        <div className="c2-toolbar">
          <button onClick={onBack}>{ui("continue", lang)}</button>
          {!hideAnswers && (
            <button className="primary" onClick={retry}>
              {lang === "ur" ? "پوری جانچ دوبارہ" : "New full attempt"}
            </button>
          )}
        </div>
      </section>
    );
  if (!started)
    return (
      <section className="c2-card c2-assessment">
        <span className="eyebrow">
          {ui(scope === "chapter" ? "assessment" : "practice", lang)}
        </span>
        <h2>
          {selected.length}{" "}
          {lang === "ur"
            ? "مختلف کام · آسان سے مشکل"
            : "mixed tasks · Easy to Hard"}
        </h2>
        <p>{ui("timed", lang)}</p>
        <QuizFocusNotice warnings={0}/>
        <p>
          {ui("attempt", lang)} {number}
          {scope === "chapter" && number <= 3 ? " / 3" : ""}
        </p>
        <button className="primary" onClick={start}>
          {ui("start", lang)} →
        </button>
        <h3>{ui("history", lang)}</h3>
        {history.length ? (
          history.map((a) => (
            <p key={a.id}>
              {new Date(a.submittedAt).toLocaleString(
                lang === "ur" ? "ur-PK" : "en-GB",
              )}{" "}
              · {a.points}/{a.available} · {Math.round(a.raw * 100)}% ·{" "}
              {a.seconds}s
            </p>
          ))
        ) : (
          <p>{ui("noResult", lang)}</p>
        )}
      </section>
    );
  return (
    <section className="c2-card c2-assessment">
      <QuizFocusNotice warnings={quizFocus.warnings}/>
      <header className="c2-assessment-head">
        <div>
          <span>
            {ui("attempt", lang)} {number}
          </span>
          <h2>
            {ui(current.difficulty as "easy", lang)} · {index + 1}/
            {selected.length}
          </h2>
        </div>
        <strong role="timer">
          {ui("remaining", lang)} {Math.floor(remaining / 60)}:
          {String(remaining % 60).padStart(2, "0")}
        </strong>
      </header>
      <progress max={selected.length} value={index + 1} />
      <h3 className="c2-question" lang={questionLanguage} dir={questionLanguage === "en" ? "ltr" : "rtl"}>{current.stem[questionLanguage]}</h3>
      {scope === "chapter" && <UrduQuestionHelp text={current.stem.ur} questionId={current.id}/>}
      <div lang={questionLanguage} dir={questionLanguage === "en" ? "ltr" : "rtl"}>
      <TaskInput
        task={current}
        answer={answers[current.id]}
        lang={questionLanguage}
        onChange={(a) => {
          setAnswers({ ...answers, [current.id]: a });
          setError("");
        }}
      />
      </div>
      {error && <p role="alert">{error}</p>}
      <div className="c2-toolbar">
        <button disabled={index === 0} onClick={() => setIndex(index - 1)}>
          {ui("previous", lang)}
        </button>
        {index < selected.length - 1 ? (
          <button className="primary" onClick={() => setIndex(index + 1)}>
            {ui("next", lang)} →
          </button>
        ) : (
          <button className="primary" onClick={() => finish()}>
            {ui("submit", lang)}
          </button>
        )}
      </div>
      <div className="c2-question-map">
        {selected.map((q, i) => (
          <button
            key={q.id}
            aria-current={i === index ? "step" : undefined}
            aria-label={`${i + 1} ${answers[q.id]?.every(Boolean) ? ui("correct", lang) : ui("unanswered", lang)}`}
            onClick={() => setIndex(i)}
          >
            {i + 1}
            {answers[q.id]?.length === q.answer.length &&
            answers[q.id].every(Boolean)
              ? " ✓"
              : ""}
          </button>
        ))}
      </div>
    </section>
  );
}
