// Lesson quiz implementation. Owner: Majid.
import { useEffect, useRef, useState } from "react";
import assessment from "../../../../../../../content/chapters/ch01_what_is_ai/lesson01_02_ai_versus_ordinary_software/assessment.json";
import { TrafficVisual } from "../visual-learning/TrafficVisual";
import {
  simulateTraffic,
  trainCamera,
  predictCamera,
  cameraPixels,
} from "../visual-learning/traffic";

type Task = {
  title: string;
  prompt: string;
  type: "classify" | "order" | "signal" | "camera" | "choice" | "measure";
  options?: string[];
  correct?: string;
  explanation: string;
  difficulty: "Easy" | "Medium" | "Hard";
  time?: number;
  positions?: number[];
  swapped?: boolean;
  traffic?: "quiet" | "rush";
};
const pipeline = [
  "Collect representative road images",
  "Assign and check quiet/busy labels",
  "Train and evaluate the model",
  "Use the model on a new camera image",
];
const tasks = assessment as Task[];
const categories = ["Written instruction", "Learned from examples"];
const systems = [
  "Alternate green every 12 seconds",
  "Estimate road demand from labelled camera images",
  "Never show conflicting green signals",
];
const classification = [categories[0], categories[1], categories[0]];
/** Expected at this module boundary. */
function expected(task: Task) {
  if (task.type === "measure")
    return String(
      simulateTraffic(task.time ?? 42, true, 7, task.traffic).cleared,
    );
  if (task.type === "camera")
    return predictCamera(
      cameraPixels(task.positions ?? [40]),
      trainCamera(task.swapped),
    ).label;
  return task.correct;
}

/** Lesson Quiz at this module boundary. */
export function LessonQuiz({ onBack }: { onBack: () => void }) {
  const [index, setIndex] = useState(0),
    [answers, setAnswers] = useState<Record<number, string>>({}),
    [mapping, setMapping] = useState<string[]>(["", "", ""]),
    [order, setOrder] = useState([2, 0, 3, 1]),
    [orderTouched, setOrderTouched] = useState(false),
    [submitted, setSubmitted] = useState(false);
  const taskHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    taskHeading.current?.focus({ preventScroll: true });
  }, [index, submitted]);
  const deadline = useRef(Date.now() + 25 * 60 * 1000);
  const [remaining, setRemaining] = useState(25 * 60);
  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      const value = Math.max(
        0,
        Math.ceil((deadline.current - Date.now()) / 1000),
      );
      setRemaining(value);
      if (value === 0) setSubmitted(true);
    }, 500);
    return () => window.clearInterval(timer);
  }, [submitted]);
  const task = tasks[index];
  const options = task.options ?? [];
  const optionOffset = index % Math.max(1, options.length);
  const displayedOptions = [
    ...options.slice(optionOffset),
    ...options.slice(0, optionOffset),
  ];
  const answered = (i: number) =>
    tasks[i].type === "classify"
      ? mapping.every(Boolean)
      : tasks[i].type === "order"
        ? orderTouched
        : !!answers[i]?.trim();
  const complete = tasks.every((_, i) => answered(i));
  const points = tasks.map((t, i) =>
    t.type === "classify"
      ? mapping.filter((value, j) => value === classification[j]).length
      : t.type === "order"
        ? order.filter((value, j) => value === j).length
        : Number(answers[i] === expected(t)),
  );
  const maxima = tasks.map((t) =>
    t.type === "classify" ? 3 : t.type === "order" ? 4 : 1,
  );
  const score = points.reduce((a, b) => a + b, 0),
    maximum = maxima.reduce((a, b) => a + b, 0);
  const reported = useRef(false);
  useEffect(() => {
    if (!submitted || reported.current) return;
    reported.current = true;
    window.dispatchEvent(
      new CustomEvent("learnai:lesson-assessment-submitted", {
        detail: {
          lesson: "1.2",
          earned: score,
          available: maximum,
          percentage: Math.round((score / maximum) * 100),
          responses: answers,
          classification: mapping,
          order,
          submittedAt: new Date().toISOString(),
          reason: remaining === 0 ? "time-expired" : "student",
          difficulty: tasks.map((t) => t.difficulty),
        },
      }),
    );
  }, [submitted, score, maximum, answers, mapping, order, remaining]);
  const move = (from: number, to: number) => {
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setOrder(next);
    setOrderTouched(true);
  };
  const go = (next: number) => {
    setIndex(next);
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  return (
    <section className="scenario-quiz" lang="en" dir="ltr">
      <header className="scenario-quiz-header">
        <span
          className="scenario-timer"
          role="timer"
          aria-label="Time remaining"
        >
          {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, "0")}{" "}
          remaining
        </span>
        <p className="l12-kicker">Lesson 1.2 · Scenario assessment</p>
        <h1>Run the junction. Explain the decisions.</h1>
        <p>
          18 tasks progress from Easy to Medium to Hard using visual evidence,
          classification, ordering and reasoning. Review your work before
          submitting the complete assessment.
        </p>
      </header>
      <nav className="scenario-steps" aria-label="Assessment tasks">
        {tasks.map((t, i) => (
          <button
            key={t.title}
            aria-label={`Task ${i + 1}: ${t.title}`}
            aria-current={index === i ? "step" : undefined}
            onClick={() => go(i)}
          >
            {i + 1}
            <span>{answered(i) ? "Answered" : "Not answered"}</span>
          </button>
        ))}
      </nav>
      {submitted && (
        <section className="scenario-result" role="status">
          <h2>
            {score} / {maximum} marks · {Math.round((score / maximum) * 100)}%
          </h2>
          <p>
            Review each task to see its explanation and marks. This is lesson
            practice.
          </p>
          <button onClick={onBack}>Return to learning</button>
        </section>
      )}
      <article className="scenario-card">
        <header>
          <p className="l12-kicker">
            {task.difficulty} · Task {index + 1} of {tasks.length} ·{" "}
            {maxima[index]} {maxima[index] === 1 ? "mark" : "marks"}
          </p>
          <h2 ref={taskHeading} tabIndex={-1}>
            {task.title}
          </h2>
          <p>{task.prompt}</p>
        </header>
        {task.type === "signal" && (
          <TrafficVisual section={2} seconds={task.time ?? 18} />
        )}
        {task.type === "measure" && (
          <TrafficVisual
            section={7}
            seconds={task.time ?? 42}
            traffic={task.traffic}
          />
        )}
        {task.type === "camera" && (
          <div className="quiz-camera">
            <div className="camera-grid">
              {cameraPixels(task.positions ?? [40]).map((v, i) => (
                <i key={i} style={{ background: v ? "#f4c35d" : "#263e48" }} />
              ))}
            </div>
            <p>
              Camera thumbnail · yellow pixels represent vehicle colour.{" "}
              {task.swapped
                ? "Training labels are swapped."
                : "Training labels are correct."}
            </p>
          </div>
        )}
        {task.type === "classify" && (
          <div className="scenario-classify">
            {systems.map((system, i) => (
              <label key={system}>
                <span>{system}</span>
                <select
                  disabled={submitted}
                  value={mapping[i]}
                  onChange={(e) =>
                    setMapping(
                      mapping.map((v, j) => (j === i ? e.target.value : v)),
                    )
                  }
                >
                  <option value="">Choose a category</option>
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        )}
        {task.type === "order" && (
          <div className="scenario-order" aria-label="Training pipeline">
            {order.map((value, i) => (
              <div
                key={value}
                draggable={!submitted}
                onDragStart={(e) =>
                  e.dataTransfer.setData("text/plain", String(i))
                }
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (!submitted) {
                    const from = Number(e.dataTransfer.getData("text/plain"));
                    if (Number.isInteger(from) && from >= 0 && from < 4)
                      move(from, i);
                  }
                }}
              >
                <span className="order-number">{i + 1}</span>
                <strong>{pipeline[value]}</strong>
                <div>
                  <button
                    disabled={submitted || i === 0}
                    aria-label={`Move ${pipeline[value]} up`}
                    onClick={() => move(i, i - 1)}
                  >
                    ↑
                  </button>
                  <button
                    disabled={submitted || i === 3}
                    aria-label={`Move ${pipeline[value]} down`}
                    onClick={() => move(i, i + 1)}
                  >
                    ↓
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {task.options && (
          <div
            className="scenario-choices"
            role="radiogroup"
            aria-label={task.title}
          >
            {displayedOptions.map((option) => (
              <label
                key={option}
                className={answers[index] === option ? "selected" : ""}
              >
                <input
                  type="radio"
                  name={`task-${index}`}
                  checked={answers[index] === option}
                  disabled={submitted}
                  onChange={() => setAnswers({ ...answers, [index]: option })}
                />
                <span>{option}</span>
              </label>
            ))}
          </div>
        )}
        {task.type === "measure" && (
          <label className="scenario-number">
            Cleared cars
            <input
              type="number"
              min="0"
              step="1"
              disabled={submitted}
              value={answers[index] ?? ""}
              onChange={(e) =>
                setAnswers({ ...answers, [index]: e.target.value })
              }
            />
          </label>
        )}
        {submitted && (
          <div className="scenario-explanation">
            <h3>
              {points[index]} / {maxima[index]} marks
            </h3>
            <p>{task.explanation}</p>
            {expected(task) && (
              <p>
                <strong>Expected response</strong> {expected(task)}
              </p>
            )}
            {task.type === "classify" &&
              systems.map((system, i) => (
                <p key={system}>
                  {system} → <strong>{classification[i]}</strong>
                </p>
              ))}
            {task.type === "order" && (
              <ol>
                {pipeline.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </div>
        )}
        <footer className="scenario-footer">
          <button disabled={index === 0} onClick={() => go(index - 1)}>
            ← Previous task
          </button>
          <span>
            {tasks.filter((_, i) => answered(i)).length} / {tasks.length}{" "}
            answered
          </span>
          {index < tasks.length - 1 ? (
            <button className="l12-primary" onClick={() => go(index + 1)}>
              Next task →
            </button>
          ) : !submitted ? (
            <button
              className="l12-primary"
              disabled={!complete}
              onClick={() => {
                setSubmitted(true);
                window.scrollTo({ top: 0 });
              }}
            >
              Submit assessment
            </button>
          ) : (
            <button onClick={onBack}>Return to lesson →</button>
          )}
        </footer>
      </article>
    </section>
  );
}
