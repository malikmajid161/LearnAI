// Learning layout implementation. Owner: Majid.
import { useState } from "react";
import { ObjectArt } from "@learnai/stage/classroom";
import { predict, type Example } from "@learnai/widgets-sim/recognizer";
import scene from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/scene.json";
import { text } from "../../../runtime";

/** Lesson Sections at this module boundary. */
export function LessonSections({
  active,
  onSelect,
}: {
  active: number;
  onSelect: (index: number) => void;
}) {
  return (
    <aside className="lesson-section-list" aria-label="Lesson 1.1 sections">
      <h2>In this lesson</h2>
      {Array.from({ length: 12 }, (_, i) => i + 1).map((number) => {
        const index = scene.beats.findIndex((beat) =>
          beat.animation.actions.some(
            (action) =>
              action.target === "lab" &&
              action.name === "scene" &&
              "args" in action &&
              action.args &&
              "number" in action.args &&
              action.args.number === number,
          ),
        );
        return (
          <button
            key={number}
            aria-current={active === number ? "step" : undefined}
            disabled={index < 0}
            onClick={() => onSelect(index)}
          >
            <span>{String(number).padStart(2, "0")}</span>
            {text(`scene.${number}`)}
          </button>
        );
      })}
    </aside>
  );
}
/** Lesson Transcript at this module boundary. */
export function LessonTranscript({
  onSelect,
  lang,
}: {
  onSelect: (index: number) => void;
  lang: "en" | "ur";
}) {
  return (
    <details className="lesson-transcript">
      <summary>Read the lesson transcript</summary>
      {scene.beats.map((beat, index) => (
        <p key={beat.id}>
          <button
            onClick={() => onSelect(index)}
            aria-label={`Go to narration ${index + 1}`}
          >
            {index + 1}
          </button>
          <span>{text(beat.narration.string, lang)}</span>
        </p>
      ))}
    </details>
  );
}
const query = [0.46, 0.86] as const;
const examples: Example[] = [
  { id: "metal", features: [0.88, 0.94], label: "usb" },
  { id: "compact", features: query, label: "usb" },
];
const variants = [
  {
    name: "One design",
    examples: examples.slice(0, 1),
    explanation:
      "Only the long metal design is available. The compact USB is too far from that example under this model’s distance limit.",
  },
  {
    name: "Add a different design",
    examples,
    explanation:
      "The compact design now has a nearby labelled example. The model has evidence that supports calling it a USB drive.",
  },
  {
    name: "Use an incorrect label",
    examples: examples.map((e) =>
      e.id === "compact" ? { ...e, label: "mouse" as const } : e,
    ),
    explanation:
      "The same compact example is now incorrectly labelled mouse. Its supplied label changes the model’s prediction.",
  },
];
/** Learning What If at this module boundary. */
export function LearningWhatIf({ onOpen }: { onOpen: () => void }) {
  const [open, setOpen] = useState(false),
    [selected, setSelected] = useState(0);
  const variant = variants[selected],
    result = predict(variant.examples, query);
  return (
    <section className="learning-what-if">
      <header>
        <p className="eyebrow">Explore cause and effect</p>
        <h2>What if Robo sees different examples?</h2>
        <p>
          Keep the test object the same. Change the teaching evidence and
          inspect the computed prediction.
        </p>
      </header>
      <button
        aria-expanded={open}
        aria-controls="lesson-one-what-if"
        onClick={() => {
          if (!open) onOpen();
          setOpen(!open);
        }}
      >
        {open ? "Close experiment" : "Try a change →"}
      </button>
      {open && (
        <div id="lesson-one-what-if">
          <div className="learning-what-if-options">
            {variants.map((variant, i) => (
              <button
                key={variant.name}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
              >
                {variant.name}
              </button>
            ))}
          </div>
          <div className="learning-evidence-comparison">
            <div>
              <small>Same test object</small>
              <svg
                viewBox="-45 -35 90 70"
                role="img"
                aria-label="Compact USB drive"
              >
                <ObjectArt kind="usb-compact" />
              </svg>
              <h3>Compact USB drive</h3>
            </div>
            <div>
              <small>Available teaching examples</small>
              {variant.examples.map((e) => (
                <p key={e.id}>
                  {e.id === "metal" ? "Long metal design" : "Compact design"}
                  <strong>{e.label === "usb" ? "USB drive" : "Mouse"}</strong>
                </p>
              ))}
              <small>Robo predicts</small>
              <h3 aria-live="polite">
                {result.label === "usb"
                  ? "USB drive"
                  : result.label === "mouse"
                    ? "Mouse"
                    : "I do not know yet"}
              </h3>
            </div>
          </div>
          <p className="learning-what-if-explanation">{variant.explanation}</p>
          <small>
            This classroom recogniser compares supplied shape measurements. It
            does not inspect a real photograph.
          </small>
        </div>
      )}
    </section>
  );
}
