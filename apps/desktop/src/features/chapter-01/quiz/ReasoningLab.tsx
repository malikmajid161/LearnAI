// Reasoning lab implementation. Owner: Majid.
import { useState } from "react";
import content from "../../../../../../content/chapters/ch01_what_is_ai/quiz/practice.json";

/** Evaluate Arrangement at this module boundary. */
export function evaluateArrangement(
  placements: Record<string, string | undefined>,
  solution: Record<string, string | undefined>,
) {
  const slots = Object.keys(solution);
  return (
    slots.length > 0 &&
    slots.every((slot) => placements[slot] === solution[slot])
  );
}

/** Reasoning Lab at this module boundary. */
export function ReasoningLab({ lang }: { lang: "en" | "ur" }) {
  const t = (id: string) =>
    (content.strings as Record<string, Record<string, string>>)[id]?.[lang] ??
    id;
  const [taskIndex, setTaskIndex] = useState(0);
  const [answers, setAnswers] = useState<
    Record<string, Record<string, string>>
  >({});
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, boolean>>({});
  const task = content.tasks[taskIndex];
  const placements = answers[task.id] ?? {};
  const solution = task.solution as Record<string, string | undefined>;
  const checked = feedback[task.id] !== undefined;
  const complete = task.slots.every((slot) => placements[slot]);
  function place(slot: string, item: string | null) {
    if (!task.slots.includes(slot) || (item && !task.items.includes(item)))
      return;
    const next = { ...placements };
    for (const key of Object.keys(next))
      if (key === slot || next[key] === item) delete next[key];
    if (item) next[slot] = item;
    setAnswers((previous) => ({ ...previous, [task.id]: next }));
    setSelected(null);
    setFeedback((previous) => {
      const nextFeedback = { ...previous };
      delete nextFeedback[task.id];
      return nextFeedback;
    });
  }
  return (
    <section className="reasoning-lab" aria-label={t("title")}>
      <span className="eyebrow">{t("practice")}</span>
      <h2>{t("title")}</h2>
      <p>{t("intro")}</p>
      <div className="reasoning-tabs" role="group" aria-label={t("practice")}>
        {content.tasks.map((item, index) => (
          <button
            key={item.id}
            aria-pressed={taskIndex === index}
            onClick={() => {
              setTaskIndex(index);
              setSelected(null);
            }}
          >
            {index + 1}. {t(item.title)}
          </button>
        ))}
      </div>
      <h3>{t(task.title)}</h3>
      <p>{t(task.body)}</p>
      <p className="reasoning-help">{t("help")}</p>
      <div className="reasoning-columns">
        <div className="reasoning-cards" role="group" aria-label={t("cards")}>
          {task.items.map((item) => (
            <button
              key={item}
              draggable
              aria-pressed={selected === item}
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", item);
                event.dataTransfer.effectAllowed = "move";
                setSelected(item);
              }}
              onDragEnd={() => setSelected(null)}
              onClick={() => setSelected(selected === item ? null : item)}
              className={
                Object.values(placements).includes(item) ? "placed-card" : ""
              }
            >
              {t(item)}
            </button>
          ))}
        </div>
        <div className="reasoning-slots">
          {task.slots.map((slot) => (
            <button
              key={slot}
              className="reasoning-slot"
              onDragOver={(event) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = "move";
              }}
              onDrop={(event) => {
                event.preventDefault();
                place(slot, event.dataTransfer.getData("text/plain"));
              }}
              onClick={() => place(slot, selected)}
            >
              <strong>{t(slot)}</strong>
              <span>{placements[slot] ? t(placements[slot]) : t("empty")}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="quiz-actions">
        <button
          className="primary"
          disabled={!complete}
          onClick={() =>
            setFeedback((previous) => ({
              ...previous,
              [task.id]: evaluateArrangement(placements, solution),
            }))
          }
        >
          {t("check")}
        </button>
        <button
          onClick={() => {
            setAnswers((previous) => ({ ...previous, [task.id]: {} }));
            setSelected(null);
            setFeedback((previous) => {
              const next = { ...previous };
              delete next[task.id];
              return next;
            });
          }}
        >
          {t("reset")}
        </button>
      </div>
      {checked && (
        <div
          className={
            feedback[task.id]
              ? "reasoning-feedback correct"
              : "reasoning-feedback"
          }
          role="status"
        >
          <strong>{t(feedback[task.id] ? "success" : "retry")}</strong>
          <p>{t(task.explanation)}</p>
        </div>
      )}
    </section>
  );
}
