import { LectureHeading } from "../narrated-learning/LectureHeading";
import { QuizOverview } from "./QuizOverview";
import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { quizResultKey, recordCourseProgress } from "../access/course-progress";
import { QuizFocusNotice, useQuizFocus } from "./useQuizFocus";
import { taskScore, type MixedTask } from "./types";
import rawBanks from "./mixed-banks.json";
import { readAccessSession } from "../access/preview-access";
import { shortChoices } from "./short-choices";
import "./mixed-quiz.css";

const banks = rawBanks as Record<string, MixedTask[]>;
export function MixedLessonQuiz({ lesson }: { lesson: string }) {
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const tasks = banks[lesson] ?? [];
  const bankVersion = JSON.stringify(
    tasks.map(({ id, stem, answer }) => [id, stem, answer]),
  )
    .split("")
    .reduce(
      (hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) >>> 0,
      2166136261,
    )
    .toString(36);
  const session = readAccessSession();
  const draftKey =
    "learnai.mixed-quiz.v2." +
    JSON.stringify([
      session?.classId ?? "preview",
      session?.role ?? "guest",
      session?.id ?? "guest",
      lesson,
      bankVersion,
    ]);
  // The draft lives for one app session. A submitted result must outlive a restart.
  const resultKey = quizResultKey(session, lesson, bankVersion);
  const [restored] = useState<{
    started?: boolean;
    submitted?: boolean;
    answers?: Record<string, string[]>;
    index?: number;
    attempt?: number;
    run?: string;
    reason?: string;
    saveError?: boolean;
  }>(() => {
    try {
      return (
        JSON.parse(
          sessionStorage.getItem(draftKey) ??
            localStorage.getItem(resultKey) ??
            "null",
        ) ?? {}
      );
    } catch {
      return {};
    }
  });
  const [run, setRun] = useState(restored.run ?? crypto.randomUUID());
  const [started, setStarted] = useState(restored.started ?? false),
    [submitted, setSubmitted] = useState(restored.submitted ?? false),
    [index, setIndex] = useState(
      Math.min(tasks.length - 1, Math.max(0, restored.index ?? 0)),
    ),
    [attempt, setAttempt] = useState(restored.attempt ?? 1);
  const [answers, setAnswers] = useState<Record<string, string[]>>(
    restored.answers ?? {},
  );
  const [saveError, setSaveError] = useState(restored.saveError ?? false),
    [confirm, setConfirm] = useState(false),
    [savedFlash, setSavedFlash] = useState(false),
    [warnOpen, setWarnOpen] = useState(false),
    timer = useRef<number | undefined>(undefined),
    indexRef = useRef(0),
    [reason, setReason] = useState(restored.reason ?? "student"),
    [helpFor, setHelpFor] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null),
    sent = useRef(restored.submitted ?? false);
  useEffect(() => {
    const value = JSON.stringify({
      started,
      submitted,
      answers,
      index,
      attempt,
      run,
      reason,
      saveError,
    });
    try {
      if (submitted) localStorage.setItem(resultKey, value);
      else localStorage.removeItem(resultKey);
    } catch {
      /* The result stays available until the app closes. */
    }
    try {
      sessionStorage.setItem(draftKey, value);
    } catch {
      /* Answers stay available in this mounted attempt. */
    }
  }, [
    draftKey,
    resultKey,
    started,
    submitted,
    answers,
    index,
    attempt,
    run,
    reason,
    saveError,
  ]);
  const task = tasks[index];
  const answered = (entry: MixedTask) => {
    const response = answers[entry.id];
    return Boolean(
      response &&
      response.length === entry.answer.length &&
      response.every((value) => value.trim() !== ""),
    );
  };
  const done = tasks.filter(answered).length;
  const earned = tasks.reduce(
      (sum, entry) => sum + taskScore(entry, answers[entry.id]),
      0,
    ),
    available = tasks.reduce((sum, entry) => sum + entry.answer.length, 0);
  function save() {
    setSaveError(
      !recordCourseProgress(
        "practice." + lesson,
        available ? earned / available : 0,
      ),
    );
  }
  function finish(source = "student") {
    if (sent.current) return;
    sent.current = true;
    setReason(source);
    setSubmitted(true);
    setConfirm(false);
    save();
    window.dispatchEvent(
      new CustomEvent("learnai:quiz-outcomes", {
        detail: [
          {
            type: "quiz_submitted",
            data: {
              chapter: Number(lesson.split(".")[0]),
              lesson,
              scope: "lesson",
              score: available ? earned / available : 0,
              attempts: attempt,
            },
          },
        ],
      }),
    );
    window.dispatchEvent(
      new CustomEvent("learnai:lesson-assessment-submitted", {
        detail: {
          lesson,
          earned,
          available,
          responses: answers,
          reason: source,
          submittedAt: new Date().toISOString(),
        },
      }),
    );
  }
  const focus = useQuizFocus(started && !submitted, run, () =>
    finish("focus-limit"),
  );
  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, [index, started, submitted]);
  useEffect(() => {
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
  }, [started, submitted]);
  indexRef.current = index;
  useEffect(() => {
    window.clearTimeout(timer.current);
    setSavedFlash(false);
  }, [index]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // After a saved answer the quiz moves on by itself, so nobody is left wondering where to go.
  function advanceSoon() {
    const at = indexRef.current;
    window.clearTimeout(timer.current);
    setSavedFlash(true);
    timer.current = window.setTimeout(() => {
      if (indexRef.current !== at) return;
      setSavedFlash(false);
      if (at < tasks.length - 1) setIndex(at + 1);
      else setConfirm(true);
    }, 1000);
  }
  const lastWarnings = useRef(focus.warnings);
  useEffect(() => {
    if (
      focus.warnings > lastWarnings.current &&
      focus.warnings < 3 &&
      started &&
      !submitted
    )
      setWarnOpen(true);
    lastWarnings.current = focus.warnings;
  }, [focus.warnings, started, submitted]);
  function respond(value: string[]) {
    if (!sent.current) {
      setAnswers((previous) => ({ ...previous, [task.id]: value }));
      setConfirm(false);
    }
  }
  function expected(entry: MixedTask) {
    return entry.answer
      .map(
        (value) =>
          entry.options?.find((option) => option.id === value)?.text[
            language
          ] ??
          (language === "ur" && entry.kind === "short"
            ? (entry.accepted?.find((text) => /[\u0600-\u06ff]/.test(text)) ??
              value)
            : value),
      )
      .join(" → ");
  }
  function retry() {
    sent.current = false;
    setRun(crypto.randomUUID());
    setAttempt((value) => value + 1);
    setAnswers({});
    setIndex(0);
    setStarted(false);
    setSubmitted(false);
    setSaveError(false);
    setConfirm(false);
  }
  if (!tasks.length)
    return (
      <main className="mixed-quiz">
        <h1>{t("Quiz is being prepared", "کوئز تیار ہو رہا ہے")}</h1>
        <a href={`#/lesson/${lesson}`}>
          {t("Return to learning", "سبق پر واپس جائیں")}
        </a>
      </main>
    );
  if (!started)
    return (
      <main
        className="mixed-quiz"
        data-state="intro"
        dir={language === "ur" ? "rtl" : "ltr"}
      >
        <LectureHeading
          lesson={lesson}
          phase="quiz"
          headingRef={heading}
          title={t("Show what you understand", "جو سمجھا ہے وہ آزمائیں")}
          description={t(
            "Apply what you learned. Review your answers before you submit.",
            "سیکھی ہوئی باتیں آزمائیں۔ جمع کرنے سے پہلے اپنے جواب دوبارہ دیکھیں۔",
          )}
        />
        <div className="mixed-start-layout">
          <section className="mixed-intro-card">
            <QuizOverview />

            <div className="mixed-summary">
              <span>
                {tasks.length} {t("tasks", "کام")}
              </span>
              <span>
                {available}{" "}
                {t(
                  "marks · partial credit for matching and order",
                  "نمبر · ملانے اور ترتیب کے حصوں کے الگ نمبر",
                )}
              </span>
              <span>{t("No time limit", "وقت کی پابندی نہیں")}</span>
            </div>
          </section>
          <aside className="mixed-start-card">
            <h2>{t("Before you begin", "شروع کرنے سے پہلے")}</h2>
            <QuizFocusNotice warnings={0} />
            <button className="mixed-primary" onClick={() => setStarted(true)}>
              {t("Start quiz", "کوئز شروع کریں")}
            </button>
          </aside>
        </div>
      </main>
    );
  if (submitted)
    return (
      <main
        className="mixed-quiz"
        data-state="result"
        dir={language === "ur" ? "rtl" : "ltr"}
      >
        <LectureHeading
          lesson={lesson}
          phase="quiz"
          headingRef={heading}
          title={`${t("Your result", "آپ کا نتیجہ")}: ${earned} / ${available}`}
          description={
            reason === "focus-limit"
              ? t(
                  "Submitted automatically after the third tab/window warning. Your available answers were scored; empty parts received zero.",
                  "تیسری وارننگ پر خود جمع ہو گیا۔ موجودہ جوابات کے نمبر لگے؛ خالی حصوں کے صفر نمبر ہیں۔",
                )
              : t(
                  "Review what worked and what to practise next.",
                  "درست کام دیکھیں اور اگلی مشق کے لیے وضاحت پڑھیں۔",
                )
          }
        />

        {(() => {
          const ratio = available ? earned / available : 0;
          const band =
            ratio >= 0.8
              ? {
                  c: "#16a34a",
                  stars: 3,
                  en: "Excellent work!",
                  ur: "شاباش! بہت اچھا",
                  tip: t(
                    "You understand this lesson well. Move on to the next one.",
                    "آپ نے یہ سبق اچھی طرح سمجھ لیا۔ اگلے سبق پر جائیں۔",
                  ),
                }
              : ratio >= 0.6
                ? {
                    c: "#2563eb",
                    stars: 2,
                    en: "Good job!",
                    ur: "اچھی کوشش",
                    tip: t(
                      "You are nearly there. Read the notes under the missed tasks, then try again.",
                      "آپ تقریباً پہنچ گئے۔ غلط کاموں کی وضاحت پڑھیں، پھر دوبارہ کوشش کریں۔",
                    ),
                  }
                : ratio >= 0.4
                  ? {
                      c: "#ea580c",
                      stars: 1,
                      en: "Keep going",
                      ur: "ہمت نہ ہاریں",
                      tip: t(
                        "Watch the lesson once more, then take a new attempt.",
                        "سبق ایک بار پھر دیکھیں، پھر نئی کوشش کریں۔",
                      ),
                    }
                  : {
                      c: "#dc2626",
                      stars: 0,
                      en: "Let's practise",
                      ur: "آئیں مشق کریں",
                      tip: t(
                        "Go back to the lesson story. Mistakes are how we learn.",
                        "سبق کی کہانی دوبارہ دیکھیں۔ غلطیوں سے ہی سیکھتے ہیں۔",
                      ),
                    };
          const skills = {
            order: t("Sequencing", "ترتیب"),
            sort: t("Classifying", "گروہ بندی"),
            number: t("Calculating", "حساب"),
            short: t("Vocabulary", "اصطلاحات"),
          };
          const circle = 2 * Math.PI * 52;
          return (
            <section
              className="mixed-hero"
              style={{ ["--band" as string]: band.c }}
              aria-label={t("Score summary", "نمبروں کا خلاصہ")}
            >
              <div
                className="mixed-ring"
                role="img"
                aria-label={`${Math.round(ratio * 100)}%`}
              >
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle cx="60" cy="60" r="52" className="mixed-ring-track" />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    className="mixed-ring-fill"
                    strokeDasharray={`${circle * ratio} ${circle}`}
                  />
                </svg>
                <strong>{Math.round(ratio * 100)}%</strong>
              </div>
              <div className="mixed-hero-text">
                <h2>
                  {language === "ur" ? band.ur : band.en}{" "}
                  <span aria-hidden="true">
                    {"★".repeat(band.stars)}
                    {"☆".repeat(3 - band.stars)}
                  </span>
                </h2>
                <p>{band.tip}</p>
                <ul className="mixed-skills">
                  {tasks.map((entry) => {
                    const r = entry.answer.length
                      ? taskScore(entry, answers[entry.id]) /
                        entry.answer.length
                      : 0;
                    return (
                      <li key={entry.id}>
                        <span>{skills[entry.kind]}</span>
                        <meter
                          min={0}
                          max={1}
                          value={r}
                          aria-label={`${skills[entry.kind]} ${Math.round(r * 100)}%`}
                          style={{
                            ["--bar" as string]:
                              r >= 0.8
                                ? "#16a34a"
                                : r >= 0.5
                                  ? "#ea580c"
                                  : "#dc2626",
                          }}
                        />
                        <b>{Math.round(r * 100)}%</b>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          );
        })()}
        <QuizFocusNotice warnings={focus.warnings} submitted />
        {saveError ? (
          <div role="alert">
            {t("The result could not be saved.", "نتیجہ محفوظ نہیں ہوا۔")}{" "}
            <button onClick={save}>
              {t("Retry saving", "دوبارہ محفوظ کریں")}
            </button>
          </div>
        ) : (
          <p role="status">
            {t(
              "Result saved for the current student.",
              "موجودہ طالب علم کا نتیجہ محفوظ ہو گیا۔",
            )}
          </p>
        )}
        <ol className="mixed-review">
          {tasks.map((entry) => {
            const got = taskScore(entry, answers[entry.id]);
            const result =
              got >= entry.answer.length ? "ok" : got > 0 ? "partial" : "miss";
            return (
              <li key={entry.id} data-result={result}>
                <span className="mixed-verdict">
                  {result === "ok"
                    ? "✓ " + t("Correct", "درست")
                    : result === "partial"
                      ? "◐ " + t("Partly correct", "جزوی درست")
                      : "✕ " + t("Not yet", "ابھی نہیں")}
                </span>
                <h2>{entry.stem[language]}</h2>
                <p>
                  {t("Marks", "نمبر")}: {taskScore(entry, answers[entry.id])} /{" "}
                  {entry.answer.length}
                </p>
                <p>
                  {t("Your answer", "آپ کا جواب")}:{" "}
                  {answers[entry.id]?.some(Boolean)
                    ? answers[entry.id]
                        .map(
                          (value) =>
                            entry.options?.find((option) => option.id === value)
                              ?.text[language] ??
                            (value || t("Unanswered", "جواب نہیں دیا")),
                        )
                        .join(" · ")
                    : t("Unanswered", "جواب نہیں دیا")}
                </p>
                <p>
                  {t("Expected", "متوقع جواب")}: {expected(entry)}
                </p>
                <p className="mixed-why">💡 {entry.explanation[language]}</p>
              </li>
            );
          })}
        </ol>
        <div className="mixed-actions">
          <button onClick={retry}>
            {t("Try a new attempt", "نئی کوشش کریں")}
          </button>
          <a href={`#/lesson/${lesson}`}>{t("Review lesson", "سبق دہرائیں")}</a>
          <a href={`#/chapter/${lesson.split(".")[0]}`}>
            {t("Back to chapter", "باب پر واپس جائیں")}
          </a>
        </div>
      </main>
    );
  const response = answers[task.id] ?? [];
  const other = language === "ur" ? "en" : "ur";
  const order = response.length
    ? response
    : [...(task.options ?? [])].reverse().map((option) => option.id);
  function move(from: number, to: number) {
    const next = [...order];
    next.splice(to, 0, next.splice(from, 1)[0]);
    respond(next);
  }
  return (
    <main
      className="mixed-quiz"
      data-state="active"
      dir={language === "ur" ? "rtl" : "ltr"}
    >
      <LectureHeading
        lesson={lesson}
        phase="quiz"
        title={t("Check your understanding", "اپنی سمجھ جانچیں")}
        description={`${t("Task", "کام")} ${index + 1} / ${tasks.length} · ${t("You can revisit your answers before submitting.", "جمع کرنے سے پہلے جواب دوبارہ دیکھ سکتے ہیں۔")}`}
      />

      <QuizFocusNotice warnings={focus.warnings} />
      <div className="mixed-summary">
        <span>
          {done} / {tasks.length} {t("answered", "جواب مکمل")}
        </span>
        <progress
          value={done}
          max={tasks.length}
          aria-label={t("Answers completed", "مکمل جوابات")}
        />
        <span>
          {task.answer.length} {t("marks", "نمبر")}
        </span>
      </div>
      <nav
        className="mixed-map"
        aria-label={t("Review task navigation", "کام دوبارہ دیکھیں")}
      >
        {tasks.map((entry, i) => (
          <button
            key={entry.id}
            aria-current={i === index ? "step" : undefined}
            onClick={() => {
              setIndex(i);
              setConfirm(false);
            }}
            aria-label={`${t("Task", "کام")} ${i + 1} · ${answered(entry) ? t("Answered", "جواب مکمل") : t("Unanswered", "جواب باقی")}`}
          >
            {i + 1}
            {answered(entry) && <span aria-hidden="true"> ✓</span>}
          </button>
        ))}
      </nav>
      <section className="mixed-task" aria-labelledby="mixed-task-heading">
        <p className="mixed-stage" aria-hidden="true">
          {t("Stage", "مرحلہ")} {index + 1} / {tasks.length}
        </p>
        <p className="mixed-type">
          {
            {
              order: t("Put in order", "ترتیب بنائیں"),
              sort: t("Match or classify", "ملائیں یا گروہ چنیں"),
              number: t("Calculate", "حساب کریں"),
              short: t("Short answer", "مختصر جواب"),
            }[task.kind]
          }
        </p>
        <h2 id="mixed-task-heading" ref={heading} tabIndex={-1}>
          {task.stem[language]}
        </h2>
        <button
          type="button"
          className="mixed-help"
          aria-expanded={helpFor === task.id}
          onClick={() => setHelpFor(helpFor === task.id ? null : task.id)}
        >
          {helpFor === task.id
            ? t("Hide Urdu", "انگریزی چھپائیں")
            : t(
                "Not clear? Read it in Urdu · اردو میں پڑھیں",
                "سمجھ نہیں آیا؟ انگریزی میں پڑھیں · Read in English",
              )}
        </button>
        {helpFor === task.id && (
          <div
            className="mixed-help-box"
            lang={other}
            dir={other === "ur" ? "rtl" : "ltr"}
          >
            <strong>{task.stem[other]}</strong>
            {(task.items || task.options) && (
              <ul>
                {task.items?.map((item, i) => (
                  <li key={"i" + i}>{item[other]}</li>
                ))}
                {task.options?.map((option) => (
                  <li key={option.id}>{option.text[other]}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        {task.kind === "order" ? (
          <>
            <p>
              {t(
                "Put the steps in the order they happen: the first step goes at the top. Use the arrows to move a step, then press Confirm this order, even if you keep it as shown.",
                "مراحل کو اس ترتیب میں رکھیں جس میں وہ ہوتے ہیں: پہلا مرحلہ سب سے اوپر۔ تیر والے بٹن سے مرحلہ ہلائیں، پھر ترتیب کی تصدیق کریں، چاہے موجودہ ترتیب رکھیں۔",
              )}
            </p>
            <ol className="mixed-order">
              {order.map((id, i) => (
                <li key={id}>
                  <b className="mixed-step" aria-hidden="true">
                    {i + 1}
                  </b>
                  <span>
                    {
                      task.options?.find((option) => option.id === id)?.text[
                        language
                      ]
                    }
                  </span>
                  <button
                    disabled={i === 0}
                    aria-label={`${t("Move up", "اوپر کریں")} ${i + 1}`}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    disabled={i === order.length - 1}
                    aria-label={`${t("Move down", "نیچے کریں")} ${i + 1}`}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                </li>
              ))}
            </ol>
            <button
              className="mixed-primary"
              onClick={() => {
                respond([...order]);
                advanceSoon();
              }}
            >
              {t("Confirm this order", "ترتیب کی تصدیق کریں")}
            </button>
          </>
        ) : task.kind === "sort" ? (
          <div className="mixed-match">
            {task.items?.map((item, i) => (
              <fieldset key={task.id + i}>
                <legend>{item[language]}</legend>
                <div className="mixed-taps">
                  {task.options?.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={response[i] === option.id}
                      onClick={() => {
                        const next = Array.from(
                          { length: task.answer.length },
                          (_, j) => response[j] ?? "",
                        );
                        next[i] = option.id;
                        respond(next);
                        if (next.every((value) => value !== "")) advanceSoon();
                      }}
                    >
                      {response[i] === option.id && (
                        <span aria-hidden="true">✓ </span>
                      )}
                      {option.text[language]}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        ) : (
          <>
            {task.kind === "short" && shortChoices[lesson] && (
              <div
                className="mixed-taps"
                role="group"
                aria-label={t("Tap an answer", "جواب پر دبائیں")}
              >
                {shortChoices[lesson].map((choice) => (
                  <button
                    key={choice.en}
                    type="button"
                    aria-pressed={response[0] === choice[language]}
                    onClick={() => {
                      respond([choice[language]]);
                      advanceSoon();
                    }}
                  >
                    {response[0] === choice[language] && (
                      <span aria-hidden="true">✓ </span>
                    )}
                    {choice[language]}
                  </button>
                ))}
              </div>
            )}
            <label className="mixed-entry">
              <span>
                {task.kind === "number"
                  ? t("Your number", "آپ کا عدد")
                  : t("Your short answer", "آپ کا مختصر جواب")}
              </span>
              <input
                autoComplete="off"
                inputMode={task.kind === "number" ? "decimal" : "text"}
                maxLength={160}
                value={response[0] ?? ""}
                onChange={(event) => respond([event.target.value])}
              />
              <small>
                {task.kind === "short"
                  ? t(
                      "Tap an answer above, or write it yourself in English or Urdu.",
                      "اوپر کسی جواب پر دبائیں، یا خود انگریزی یا اردو میں لکھیں۔",
                    )
                  : t(
                      "Enter a number. Urdu digits also work.",
                      "عدد لکھیں۔ اردو ہندسے بھی چلتے ہیں۔",
                    )}
              </small>
            </label>
            <button
              className="mixed-primary"
              disabled={!(response[0] ?? "").trim()}
              onClick={advanceSoon}
            >
              {index === tasks.length - 1
                ? t("Save and finish", "محفوظ کریں اور مکمل کریں")
                : t("Save and next", "محفوظ کریں اور اگلا")}
            </button>
          </>
        )}
        {savedFlash && (
          <p className="mixed-saved" role="status">
            ✓{" "}
            {t(
              "Answer saved. Moving on…",
              "جواب محفوظ ہو گیا۔ اگلے سوال پر جا رہے ہیں…",
            )}
          </p>
        )}
      </section>
      <div className="mixed-actions">
        <button disabled={index === 0} onClick={() => setIndex(index - 1)}>
          {t("Previous", "پچھلا")}
        </button>
        <button
          disabled={index === tasks.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          {t("Next", "اگلا")}
        </button>
        <button className="mixed-primary" onClick={() => setConfirm(true)}>
          {t("Review and submit", "دیکھ کر جمع کریں")}
        </button>
      </div>
      {confirm && (
        <div className="mixed-modal">
          <section
            className="mixed-confirm"
            role="dialog"
            aria-modal="true"
            aria-label={t("Confirm submission", "جمع کرنے کی تصدیق")}
          >
            <h2>{t("Ready to submit?", "جمع کرنے کے لیے تیار؟")}</h2>
            <p>
              {done} / {tasks.length} {t("tasks answered.", "کام مکمل۔")}{" "}
              {tasks.length - done > 0
                ? t(
                    "Empty parts receive zero marks. You can go back and finish them. After submitting you cannot change answers.",
                    "خالی حصوں کے صفر نمبر ہیں۔ واپس جا کر مکمل کر سکتے ہیں۔ جمع کرنے کے بعد جواب بدلے نہیں جا سکتے۔",
                  )
                : t(
                    "After submitting you cannot change answers.",
                    "جمع کرنے کے بعد جواب بدلے نہیں جا سکتے۔",
                  )}
            </p>
            <div className="mixed-actions">
              <button
                autoFocus
                onClick={() => {
                  const first = tasks.findIndex((entry) => !answered(entry));
                  if (first >= 0) setIndex(first);
                  setConfirm(false);
                }}
              >
                {t("Keep working", "کام جاری رکھیں")}
              </button>
              <button className="mixed-primary" onClick={() => finish()}>
                {t("Submit these answers", "یہ جوابات جمع کریں")}
              </button>
            </div>
          </section>
        </div>
      )}
      {warnOpen && !submitted && (
        <div className="mixed-modal">
          <section
            className="mixed-confirm mixed-warning"
            role="alertdialog"
            aria-modal="true"
            aria-label={t("Warning", "وارننگ")}
          >
            <h2>
              {t("Warning", "وارننگ")} {focus.warnings} / 3
            </h2>
            <p>
              {t(
                "You left the quiz. Stay on this tab and window. After warning 3, your answers are submitted automatically and empty parts get zero.",
                "آپ نے کوئز چھوڑ دیا۔ اسی ٹیب اور ونڈو پر رہیں۔ تیسری وارننگ پر جوابات خود جمع ہو جائیں گے اور خالی حصوں کے صفر نمبر ہوں گے۔",
              )}
            </p>
            <button
              autoFocus
              className="mixed-primary"
              onClick={() => setWarnOpen(false)}
            >
              {t("I understand, continue", "سمجھ گیا، جاری رکھیں")}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
