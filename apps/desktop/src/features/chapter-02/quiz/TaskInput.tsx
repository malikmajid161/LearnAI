// Task input implementation. Owner: Majid.
import { type Language, ui } from "../content";
import type { Task } from "./tasks";
/** Task Input at this module boundary. */
export function TaskInput({
  task,
  answer = [],
  onChange,
  lang,
  disabled = false,
}: {
  task: Task;
  answer?: string[];
  onChange: (a: string[]) => void;
  lang: Language;
  disabled?: boolean;
}) {
  const options = [...task.options].sort(
    (a, b) => ((+a.id * 7 + 3) % 11) - ((+b.id * 7 + 3) % 11),
  );
  if (task.kind === "choice")
    return (
      <fieldset className="c2-options" disabled={disabled}>
        <legend className="c2-sr">{task.stem[lang]}</legend>
        {options.map((o) => (
          <label key={o.id} className={answer[0] === o.id ? "selected" : ""}>
            <input
              type="radio"
              name={task.id}
              checked={answer[0] === o.id}
              onChange={() => onChange([o.id])}
            />
            <span>{o.text[lang]}</span>
          </label>
        ))}
      </fieldset>
    );
  if (task.kind === "sort")
    return (
      <div>
        <p>{ui("sortHelp", lang)}</p>
        <div className="c2-sort-targets">
          {options.map((o) => (
            <div
              key={o.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const i = Number(e.dataTransfer.getData("text/plain"));
                if (
                  !disabled &&
                  Number.isInteger(i) &&
                  i >= 0 &&
                  i < task.items.length
                ) {
                  const next = [...answer];
                  next[i] = o.id;
                  onChange(next);
                }
              }}
            >
              <strong>{o.text[lang]}</strong>
              {task.items.map((item, i) =>
                answer[i] === o.id ? <span key={i}>{item[lang]}</span> : null,
              )}
            </div>
          ))}
        </div>
        {task.items.map((item, i) => (
          <label
            className="c2-sort-row"
            key={i}
            draggable={!disabled}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
          >
            <span>{item[lang]}</span>
            <select
              disabled={disabled}
              value={answer[i] ?? ""}
              onChange={(e) => {
                const next = [...answer];
                next[i] = e.target.value;
                onChange(next);
              }}
            >
              <option value="">{ui("choose", lang)}</option>
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.text[lang]}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
    );
  const order =
    answer.length === task.options.length ? answer : options.map((o) => o.id);
  function swap(a: number, b: number) {
    const next = [...order];
    [next[a], next[b]] = [next[b], next[a]];
    onChange(next);
  }
  return (
    <div>
      <p>{ui("orderHelp", lang)}</p>
      {order.map((id, i) => (
        <div
          className="c2-order-row"
          key={id}
          draggable={!disabled}
          onDragStart={(e) => e.dataTransfer.setData("text/plain", String(i))}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const from = Number(e.dataTransfer.getData("text/plain"));
            if (!disabled && from >= 0 && from < order.length) swap(from, i);
          }}
        >
          <b>{i + 1}</b>
          <span>{task.options.find((o) => o.id === id)?.text[lang]}</span>
          <button
            disabled={disabled || i === 0}
            onClick={() => swap(i, i - 1)}
            aria-label={`${ui("up", lang)} ${i + 1}`}
          >
            ↑
          </button>
          <button
            disabled={disabled || i === order.length - 1}
            onClick={() => swap(i, i + 1)}
            aria-label={`${ui("down", lang)} ${i + 1}`}
          >
            ↓
          </button>
        </div>
      ))}
      <button disabled={disabled} onClick={() => onChange([...order])}>
        {lang === "ur" ? "یہ ترتیب محفوظ کریں" : "Confirm this order"}
      </button>
    </div>
  );
}
