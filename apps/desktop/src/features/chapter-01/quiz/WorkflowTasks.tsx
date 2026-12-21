// Provides drag, tap and keyboard controls for practical quiz tasks. Owner: Majid.
import { ObjectArt } from "@learnai/stage/classroom";
import workflow from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/quiz-workflow.json";

type Text = (key: string) => string;

/** A card can be moved between groups; click-then-place is the keyboard equivalent. */
export function SortQuizTask({
  placements,
  selected,
  onSelect,
  onPlace,
  text,
}: {
  placements: Record<string, string>;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onPlace: (card: string, target: string) => void;
  text: Text;
}) {
  return (
    <>
      <h2>{text("sortTitle")}</h2>
      <p>{text("sortHelp")}</p>
      <div className="qwf-cards" role="group" aria-label={text("cards")}>
        {workflow.cards.map((card) => (
          <button
            type="button"
            key={card.id}
            draggable
            data-card={card.id}
            aria-pressed={selected === card.id}
            onClick={() => onSelect(selected === card.id ? null : card.id)}
            onDragStart={(event) => {
              event.dataTransfer.setData(
                "application/x-learnai-quiz-card",
                card.id,
              );
              onSelect(card.id);
            }}
            onDragEnd={() => onSelect(null)}
          >
            <svg viewBox="-45 -35 90 70" aria-hidden="true">
              <ObjectArt kind={card.art} />
            </svg>
            <strong>{text(card.name)}</strong>
            <small>
              {placements[card.id]
                ? text(placements[card.id])
                : text("unassigned")}
            </small>
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {selected
          ? text("selectedCard").replace("{card}", text(selected))
          : text("remaining").replace(
              "{count}",
              String(workflow.cards.length - Object.keys(placements).length),
            )}
      </p>
      <div className="qwf-buckets">
        {workflow.destinations.map((target) => (
          <section
            key={target}
            className="qwf-bucket"
            aria-label={text(target)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              onPlace(
                event.dataTransfer.getData("application/x-learnai-quiz-card"),
                target,
              );
            }}
          >
            <h3>{text(target)}</h3>
            <button
              type="button"
              disabled={!selected}
              onClick={() => selected && onPlace(selected, target)}
            >
              {text("placeIn").replace("{group}", text(target))}
            </button>
            <ul>
              {workflow.cards
                .filter((card) => placements[card.id] === target)
                .map((card) => (
                  <li key={card.id}>{text(card.name)}</li>
                ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

/** Reordering uses identical source/destination indices for drag and arrow buttons. */
export function OrderQuizTask({
  order,
  onMove,
  text,
}: {
  order: string[];
  onMove: (from: number, to: number) => void;
  text: Text;
}) {
  return (
    <>
      <h2>{text("orderTitle")}</h2>
      <p>{text("orderHelp")}</p>
      <ol className="qwf-order">
        {order.map((card, index) => (
          <li
            key={card}
            draggable
            onDragStart={(event) =>
              event.dataTransfer.setData(
                "application/x-learnai-quiz-order",
                card,
              )
            }
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              onMove(
                order.indexOf(
                  event.dataTransfer.getData(
                    "application/x-learnai-quiz-order",
                  ),
                ),
                index,
              );
            }}
          >
            <span className="qwf-number" aria-hidden="true">
              {index + 1}
            </span>
            <strong>{text(card)}</strong>
            <div>
              <button
                type="button"
                disabled={index === 0}
                aria-label={text("moveUp").replace("{card}", text(card))}
                onClick={() => onMove(index, index - 1)}
              >
                ↑
              </button>
              <button
                type="button"
                disabled={index === order.length - 1}
                aria-label={text("moveDown").replace("{card}", text(card))}
                onClick={() => onMove(index, index + 1)}
              >
                ↓
              </button>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

/** The answer display receives a real prediction, independently of the grading key. */
export function RepairQuizTask({
  name,
  prediction,
  onName,
  onRun,
  text,
}: {
  name: "usb" | "mouse";
  prediction: string;
  onName: (name: "usb" | "mouse") => void;
  onRun: () => void;
  text: Text;
}) {
  return (
    <>
      <h2>{text("repairTitle")}</h2>
      <p>{text("repairHelp")}</p>
      <div className="qwf-repair">
        <svg viewBox="-45 -35 90 70" role="img" aria-label={text("compact")}>
          <ObjectArt kind="usb-compact" />
        </svg>
        <label>
          {text("suppliedName")}
          <select
            value={name}
            onChange={(event) => onName(event.target.value as "usb" | "mouse")}
          >
            <option value="mouse">{text("mouse")}</option>
            <option value="usb">{text("usb")}</option>
          </select>
        </label>
        <button type="button" className="primary" onClick={onRun}>
          {text("run")}
        </button>
      </div>
      <div className="qwf-computed" role="status">
        <span>{text("computedAnswer")}</span>
        <strong>{text(prediction)}</strong>
      </div>
      <p className="qwf-caption">{text("modelLimit")}</p>
    </>
  );
}
