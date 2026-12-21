import { UrduQuestionHelp } from "../assessment/UrduQuestionHelp";
// Renders keyboard-accessible practical task inputs and their review. Owner: Majid.
import { guideText, type Bilingual, type Language } from "./catalog";
export type Task = {
  id: string;
  kind: string;
  difficulty: string;
  stem: Bilingual;
  options: { id: string; text: Bilingual }[];
  items?: Bilingual[];
  answer: string[];
  explanation: Bilingual;
};

export function GuidedTask({
  task,
  index,
  responses,
  submitted,
  language,
  onChange,
  earned,
  reveal = true,
  questionHelp = false,
  interfaceLanguage = language,
}: {
  task: Task;
  index: number;
  responses: Record<string, string[]>;
  submitted: boolean;
  language: Language;
  onChange: (id: string, value: string[]) => void;
  earned: number;
  /** False after a failed chapter attempt: marks are shown, answers are not. */
  reveal?: boolean;
  questionHelp?: boolean;
  interfaceLanguage?: Language;
}) {
  const text = (key: Parameters<typeof guideText>[0]) =>
    guideText(key, interfaceLanguage);
  const respond = onChange;

  const order =
    responses[task.id] ??
    [...task.options].reverse().map((option) => option.id);
  const move = (from: number, to: number) => {
    if (
      submitted ||
      from < 0 ||
      from >= order.length ||
      to < 0 ||
      to >= order.length
    )
      return;
    const next = [...order];
    next.splice(to, 0, next.splice(from, 1)[0]);
    respond(task.id, next);
  };
  return (
    <article className="gl-card" key={task.id} lang={language} dir={language === "en" ? "ltr" : "rtl"}>
      <h2>
        {index + 1}. {task.stem[language]}
      </h2>
      {questionHelp && <UrduQuestionHelp text={task.stem.ur} questionId={task.id}/>}
      {task.kind === "order" ? (
        <>
          <p>{text("arrange")}</p>
          <ol className="gl-order">
            {order.map((id, position) => (
              <li
                key={id}
                draggable={!submitted}
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", String(position))
                }
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const value = event.dataTransfer.getData("text/plain");
                  if (/^\d+$/.test(value)) move(Number(value), position);
                }}
              >
                <span>
                  {
                    task.options.find((option) => option.id === id)?.text[
                      language
                    ]
                  }
                </span>
                <button
                  type="button"
                  disabled={submitted || position === 0}
                  aria-label={`${text("up")} ${position + 1}`}
                  onClick={() => move(position, position - 1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  disabled={submitted || position === order.length - 1}
                  aria-label={`${text("down")} ${position + 1}`}
                  onClick={() => move(position, position + 1)}
                >
                  ↓
                </button>
              </li>
            ))}
          </ol>
          <button
            type="button"
            disabled={submitted}
            onClick={() => respond(task.id, [...order])}
          >
            {text("confirmOrder")}
          </button>
        </>
      ) : task.kind === "sort" ? (
        <>
          <p>{text("sort")}</p>
          <div className="gl-button-row">
            {task.options.map((option) => (
              <span
                className="gl-sort-token"
                key={option.id}
                draggable={!submitted}
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", option.id)
                }
              >
                {option.text[language]}
              </span>
            ))}
          </div>
          <div className="gl-sort-rows">
            {task.items?.map((item, row) => (
              <label
                key={row}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  const value = event.dataTransfer.getData("text/plain");
                  if (
                    !submitted &&
                    task.options.some((option) => option.id === value)
                  ) {
                    const next = Array.from(
                      { length: task.answer.length },
                      (_, i) => responses[task.id]?.[i] ?? "",
                    );
                    next[row] = value;
                    respond(task.id, next);
                  }
                }}
              >
                <span>{item[language]}</span>
                <select
                  disabled={submitted}
                  value={responses[task.id]?.[row] ?? ""}
                  onChange={(event) => {
                    const next = Array.from(
                      { length: task.answer.length },
                      (_, i) => responses[task.id]?.[i] ?? "",
                    );
                    next[row] = event.target.value;
                    respond(task.id, next);
                  }}
                >
                  <option value="">{text("choose")}</option>
                  {task.options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.text[language]}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </>
      ) : (
        <fieldset className="gl-options" disabled={submitted}>
          <legend className="gl-sr">{task.stem[language]}</legend>
          {task.options.map((option) => (
            <label key={option.id}>
              <input
                type="radio"
                name={task.id}
                checked={responses[task.id]?.[0] === option.id}
                onChange={() => respond(task.id, [option.id])}
              />
              <span>{option.text[language]}</span>
            </label>
          ))}
        </fieldset>
      )}
      {submitted && (
        <div className="gl-feedback">
          <p>
            <strong>
              {text("points")}: {earned} / {task.answer.length}
            </strong>
          </p>
          {reveal && <><p>
            {text("correctChoice")}:{" "}
            {task.answer
              .map(
                (id) =>
                  task.options.find((option) => option.id === id)?.text[
                    language
                  ],
              )
              .join(" → ")}
          </p>
          <p>{task.explanation[language]}</p></>}
        </div>
      )}
    </article>
  );
}
