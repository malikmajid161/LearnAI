// Activity implementation. Owner: Majid.
import { useState } from "react";
import { type Language, ui } from "../content";
import { tasks, taskPoints } from "../quiz/tasks";
import { TaskInput } from "../quiz/TaskInput";
import { EvidenceLab } from "../visual-learning/DataVisual";
import { markActivity } from "../progress/store";
/** Activity at this module boundary. */
export function Activity({ lesson, lang }: { lesson: number; lang: Language }) {
  const chosen = tasks.filter(
    (q) => q.lesson === `2.${lesson}` && ["sort", "order"].includes(q.kind),
  );
  const [index, setIndex] = useState(0),
    [answers, setAnswers] = useState<Record<string, string[]>>({}),
    [checked, setChecked] = useState(false);
  const q = chosen[index],
    answer = answers[q.id] ?? [],
    correct = checked && taskPoints(q, answer) === q.answer.length;
  return (
    <div>
      <section className="c2-card">
        <span className="eyebrow">{ui("completeActivity", lang)}</span>
        <h2>
          {ui("activity", lang)} · {index + 1}/{chosen.length}
        </h2>
        <p>{ui("activityIntro", lang)}</p>
        <h3>{q.stem[lang]}</h3>
        <TaskInput
          task={q}
          answer={answer}
          lang={lang}
          onChange={(a) => {
            setAnswers({ ...answers, [q.id]: a });
            setChecked(false);
          }}
        />
        {checked && (
          <p className="c2-insight" role="status">
            {correct ? ui("correct", lang) : ui("revise", lang)}.{" "}
            {q.explanation[lang]}
          </p>
        )}
        <div className="c2-toolbar">
          <button
            disabled={
              answer.length !== q.answer.length || !answer.every(Boolean)
            }
            onClick={() => setChecked(true)}
          >
            {ui("check", lang)}
          </button>
          {index < chosen.length - 1 ? (
            <button
              className="primary"
              disabled={!correct}
              onClick={() => {
                setIndex(index + 1);
                setChecked(false);
              }}
            >
              {ui("next", lang)} →
            </button>
          ) : (
            <button
              className="primary"
              disabled={!correct}
              onClick={() => {
                markActivity(`2.${lesson}`);
                window.location.hash = `#/lesson/2.${lesson}`;
              }}
            >
              {ui("continue", lang)} →
            </button>
          )}
        </div>
      </section>
      <section className="c2-card">
        <h2>{lang === "ur" ? "معلومات کی تحقیق" : "Evidence investigation"}</h2>
        <EvidenceLab lesson={lesson} lang={lang} />
      </section>
    </div>
  );
}
