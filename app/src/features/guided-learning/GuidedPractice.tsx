import { GuidedTask, type Task } from "./GuidedTask";
import { QuizFocusNotice, useQuizFocus } from "../assessment/useQuizFocus";
import { recordCourseProgress } from "../access/course-progress";
// Provides whole-attempt lesson practice with ordering and decision explanations. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import constants from "../../../../contracts/constants.json";
import { guideText, type Language } from "./catalog";

const banks = import.meta.glob(
  "../../../../chapters/ch0[34]*/lesson*/quiz-workflow.json",
  { eager: true, import: "default" },
) as Record<string, { lesson: string; tasks: Task[] }>;

/** Lesson practice is untimed; chapter attempts share a fixed whole-attempt deadline. */
export function GuidedPractice({
  lessonId,
  language,
  chapter,
}: {
  lessonId: string;
  language: Language;
  chapter?: number;
}) {
  const scopeBanks = Object.values(banks).filter((item) =>
    chapter ? Number(item.lesson[0]) === chapter : item.lesson === lessonId,
  );
  const bank = { tasks: scopeBanks.flatMap((item) => item.tasks) };
  const [responses, setResponses] = useState<Record<string, string[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [attempt, setAttempt] = useState(1);
  const submittedRef = useRef(false);
  const [started, setStarted] = useState(!chapter);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const [history, setHistory] = useState<
    { attempt: number; earned: number; available: number; awarded: number }[]
  >([]);
  const changes = useRef<{ taskId: string; response: string[]; at: number }[]>(
    [],
  );
  const activeLanguage = chapter ? "en" : language;
  language = activeLanguage;
  const text = (key: Parameters<typeof guideText>[0]) =>
    guideText(key, language);
  const points = (task: Task) =>
    task.answer.reduce(
      (sum, id, i) => sum + Number(responses[task.id]?.[i] === id),
      0,
    );
  const available = bank.tasks.reduce(
    (sum, task) => sum + task.answer.length,
    0,
  );
  const earned = bank.tasks.reduce((sum, task) => sum + points(task), 0);
  const complete = bank.tasks.every(
    (task) =>
      responses[task.id]?.length === task.answer.length &&
      responses[task.id].every(Boolean),
  );
  function respond(id: string, value: string[]) {
    if (submittedRef.current) return;
    if (deadline !== null && Date.now() >= deadline) {
      finish("timeout");
      return;
    }
    changes.current.push({ taskId: id, response: [...value], at: Date.now() });
    setResponses((previous) => ({ ...previous, [id]: value }));
  }
  const hash = (id: string) =>
    [...`${attempt}:${id}`].reduce(
      (value, letter) => Math.imul(value ^ letter.charCodeAt(0), 16777619),
      2166136261,
    ) >>> 0;
  const tasks = [...bank.tasks]
    .sort((a, b) => {
      const levels = ["easy", "medium", "hard"];
      const level = levels.indexOf(a.difficulty) - levels.indexOf(b.difficulty);
      return level || hash(a.id) - hash(b.id);
    })
    .map((task) => ({
      ...task,
      options: [...task.options].sort(
        (a, b) => hash(`${task.id}:${a.id}`) - hash(`${task.id}:${b.id}`),
      ),
    }));
  /** One guarded whole-attempt submission emits outcomes; Progress remains the only unlock writer. */
  function finish(reason: "student" | "timeout" | "focus-limit") {
    if (deadline !== null && Date.now() >= deadline) reason = "timeout";
    if (submittedRef.current || (!complete && reason === "student")) return;
    submittedRef.current = true;
    setSubmitted(true);
    const score = earned / available;
    if (available > 0) recordCourseProgress(chapter ? "quiz." + chapter : "practice." + lessonId, score);
    const awarded = chapter
      ? attempt <= 3
        ? score
        : complete
          ? constants.PASS_THRESHOLD
          : 0
      : 0;
    setHistory((previous) => [
      ...previous,
      { attempt, earned, available, awarded },
    ]);
    const data = {
      chapter: chapter ?? Number(lessonId[0]),
      scope: chapter ? "chapter" : "lesson",
      score,
      attempts: attempt,
      ...(!chapter ? { lesson: lessonId } : {}),
    };
    window.dispatchEvent(
      new CustomEvent("learnai:quiz-outcomes", {
        detail: [
          { type: "quiz_submitted", data },
          ...(chapter && awarded >= constants.PASS_THRESHOLD
            ? [{ type: "chapter_passed", data: { chapter } }]
            : []),
        ],
      }),
    );
    window.dispatchEvent(
      new CustomEvent("learnai:assessment-detail", {
        detail: {
          chapter,
          lesson: lessonId,
          attempt,
          reason,
          changes: changes.current,
          earned,
          available,
          awarded,
          submittedAt: Date.now(),
        },
      }),
    );
  }
  const finishRef = useRef(finish);
  finishRef.current = finish;
  useEffect(() => {
    if (!chapter || !started || submitted || deadline === null) return;
    const tick = () => {
      const left = Math.max(0, deadline - Date.now());
      setRemaining(left);
      if (left === 0) finishRef.current("timeout");
    };
    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [chapter, started, submitted, deadline]);
  useEffect(() => {
    if (!chapter) return;
    window.dispatchEvent(
      new CustomEvent("learnai:assessment-status", {
        detail: started && !submitted,
      }),
    );
    return () => {
      window.dispatchEvent(
        new CustomEvent("learnai:assessment-status", { detail: false }),
      );
    };
  }, [chapter, started, submitted]);
  const quizFocus = useQuizFocus(started && !submitted, `${lessonId}:${attempt}`, () => finish("focus-limit"));
  if (!started)
    return (
      <section className="gl-card">
        <h2>{text("assessment")}</h2>
        <p>{text("assessmentIntro")}</p>
        <p>{text("historyGap")}</p>
        <QuizFocusNotice warnings={0}/>
        <button
          type="button"
          className="primary"
          onClick={() => {
            setStarted(true);
            setDeadline(Date.now() + 20 * 60 * 1000);
            setRemaining(20 * 60 * 1000);
          }}
        >
          {text("start")}
        </button>
      </section>
    );
  return (
    <section
      className="gl-practice"
      dir={chapter ? "ltr" : undefined}
      lang={activeLanguage}
    >
      <QuizFocusNotice warnings={quizFocus.warnings} submitted={submitted}/>
      <header className="gl-card">
        <h2>{text("practiceTitle")}</h2>
        <p>
          {text(
            chapter
              ? attempt <= 3
                ? "assessmentIntro"
                : "completionNote"
              : "practiceNote",
          )}
        </p>
        {chapter && !submitted && (
          <p role="timer">
            {text("remaining")}: {Math.floor(Math.ceil(remaining / 1000) / 60)}:
            {String(Math.ceil(remaining / 1000) % 60).padStart(2, "0")}
          </p>
        )}
        <p>
          {text("attempt")} {attempt}
        </p>
      </header>
      {tasks.map((task, index) => (
        <GuidedTask
          key={task.id}
          task={task}
          index={index}
          responses={responses}
          submitted={submitted}
          language={language}
          onChange={respond}
          earned={points(task)}
        />
      ))}
      <footer className="gl-card">
        {submitted ? (
          <>
            <h2>
              {text("result")}: {earned} / {available} (
              {Math.round((earned / available) * 100)}%)
            </h2>
            <button
              type="button"
              onClick={() => {
                submittedRef.current = false;
                setSubmitted(false);
                setResponses({});
                setAttempt((value) =>
                  Math.min(chapter ? 4 : Infinity, value + 1),
                );
                changes.current = [];
                setDeadline(chapter ? Date.now() + 20 * 60 * 1000 : null);
              }}
            >
              {text("retry")}
            </button>
          </>
        ) : (
          <>
            <p>
              {text("answered")}:{" "}
              {
                bank.tasks.filter(
                  (task) => responses[task.id]?.length === task.answer.length,
                ).length
              }{" "}
              / {bank.tasks.length}
            </p>
            <button
              type="button"
              className="primary"
              disabled={!complete}
              onClick={() => finish("student")}
            >
              {text("submit")}
            </button>
          </>
        )}
      </footer>
      {chapter && history.length > 0 && (
        <section className="gl-card">
          <h2>{text("review")}</h2>
          {history.map((item, i) => (
            <p key={i}>
              {text("attempt")} {item.attempt}: {text("rawScore")} {item.earned}
              /{item.available} · {text("awarded")}{" "}
              {Math.round(item.awarded * 100)}%
            </p>
          ))}
          <p>{text("historyGap")}</p>
        </section>
      )}
    </section>
  );
}
