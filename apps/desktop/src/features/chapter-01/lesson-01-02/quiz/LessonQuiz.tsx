import { useState } from "react";
import { TrafficVisual } from "../visual-learning/TrafficVisual";
import {
  simulateTraffic,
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
};
const pipeline = [
  "Collect representative road images",
  "Assign and check quiet/busy labels",
  "Train and evaluate the model",
  "Use the model on a new camera image",
];
const tasks: Task[] = [
  {
    title: "Identify the decision method",
    prompt:
      "Place each part of the junction system in the appropriate category. A system can combine different methods.",
    type: "classify",
    explanation:
      "The schedule and safety condition are explicit instructions. The camera classifier learns its reference measurements from labelled examples.",
  },
  {
    title: "Build the learning pipeline",
    prompt:
      "Arrange the stages from first to last. Drag a row, or use its Up and Down buttons.",
    type: "order",
    explanation:
      "Collect relevant data, label and check it, train and evaluate, then apply the resulting model to a new input.",
  },
  {
    title: "Trace the ordinary controller",
    prompt:
      "The fixed controller starts with East green and alternates every 12 seconds. The scene is paused at 18 seconds. Which direction has green?",
    type: "signal",
    options: ["East", "North"],
    correct: "North",
    explanation:
      "East receives seconds 0–12. North receives seconds 12–24. This decision comes directly from the written timing rule.",
  },
  {
    title: "Read a camera prediction",
    prompt:
      "This fresh thumbnail contains five visible vehicle shapes. Predict which learned group its pixel measurement is nearest to.",
    type: "camera",
    options: ["quiet", "busy"],
    correct: predictCamera(cameraPixels([40, 33, 26, 19, 12])).label,
    explanation:
      "Compare the image measurement with the averages calculated from quiet and busy training examples. The nearest average determines this small model’s prediction.",
  },
  {
    title: "Diagnose incorrect training data",
    prompt:
      "Quiet images were labelled busy, and busy images were labelled quiet. The model is retrained. Which repair addresses the source of the mistake?",
    type: "choice",
    options: [
      "Correct the labels, retrain, then evaluate on separate images",
      "Change the heading colour",
      "Assume the new predictions are correct because training finished",
    ],
    correct: "Correct the labels, retrain, then evaluate on separate images",
    explanation:
      "Incorrect labels change the learned class averages. Repair the evidence and evaluate the new model, rather than simply changing its appearance.",
  },
  {
    title: "Inspect the measured result",
    prompt:
      "The two controllers receive identical arrivals. Read the camera-informed controller’s Cleared count at 42 simulated seconds and enter it below.",
    type: "measure",
    explanation:
      "Cleared counts cars that have crossed. It differs from arrivals and cars still waiting. Comparisons should use measured values under matching conditions.",
  },
  {
    title: "Recognise a limit",
    prompt:
      "An ambulance enters the road. This camera model only measures vehicle-colour coverage. What can you conclude?",
    type: "choice",
    options: [
      "A busy/quiet prediction is insufficient to identify an ambulance or decide emergency priority",
      "It must understand emergencies because it is AI",
      "Every busy road contains an ambulance",
    ],
    correct:
      "A busy/quiet prediction is insufficient to identify an ambulance or decide emergency priority",
    explanation:
      "The model was trained for a narrow task. Another task needs suitable data, methods, evaluation and safety engineering.",
  },
  {
    title: "Choose the evidence",
    prompt:
      "A supplier claims a signal is intelligent because it has a robot logo and responds quickly. Which evidence helps establish whether it uses a learned model?",
    type: "choice",
    options: [
      "Inspect its training data, learning method, inputs and evaluation",
      "Measure only the brightness of the display",
      "Check the logo size",
    ],
    correct:
      "Inspect its training data, learning method, inputs and evaluation",
    explanation:
      "Appearance and speed do not explain the decision method. Inspect how the behaviour was formed and whether it performs on suitable new examples.",
  },
];
const categories = ["Written instruction", "Learned from examples"];
const systems = [
  "Alternate green every 12 seconds",
  "Estimate road demand from labelled camera images",
  "Never show conflicting green signals",
];
const classification = [categories[0], categories[1], categories[0]];
function expected(task: Task) {
  return task.type === "measure"
    ? String(simulateTraffic(42, true, 7).cleared)
    : task.correct;
}

export function LessonQuiz({ onBack }: { onBack: () => void }) {
  const [index, setIndex] = useState(0),
    [answers, setAnswers] = useState<Record<number, string>>({}),
    [mapping, setMapping] = useState<string[]>(["", "", ""]),
    [order, setOrder] = useState([2, 0, 3, 1]),
    [orderTouched, setOrderTouched] = useState(false),
    [submitted, setSubmitted] = useState(false);
  const task = tasks[index];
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
    <section className="scenario-quiz">
      <header className="scenario-quiz-header">
        <p className="l12-kicker">Lesson 1.2 · Scenario assessment</p>
        <h1>Run the junction. Explain the decisions.</h1>
        <p>
          Eight tasks combine visual evidence, classification, ordering and
          reasoning. Review your work before submitting the complete assessment.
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
            Task {index + 1} of {tasks.length} · {maxima[index]}{" "}
            {maxima[index] === 1 ? "mark" : "marks"}
          </p>
          <h2>{task.title}</h2>
          <p>{task.prompt}</p>
        </header>
        {task.type === "signal" && <TrafficVisual section={2} seconds={18} />}
        {task.type === "measure" && <TrafficVisual section={7} seconds={42} />}
        {task.type === "camera" && (
          <div className="quiz-camera">
            <div className="camera-grid">
              {cameraPixels([40, 33, 26, 19, 12]).map((v, i) => (
                <i key={i} style={{ background: v ? "#f4c35d" : "#263e48" }} />
              ))}
            </div>
            <p>Camera thumbnail · yellow pixels represent vehicle colour.</p>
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
            {task.options.map((option) => (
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
