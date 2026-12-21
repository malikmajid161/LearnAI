// Presents Lesson 1.1 navigation, transcript and computed example comparisons. Owner: Majid.
import { useState } from "react";
import { ObjectArt } from "@learnai/stage/classroom";
import { predict, type Example } from "@learnai/widgets-sim/recognizer";
import scene from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/scene.json";
import introduction from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/introduction.json";
import { text } from "../../../runtime";
import { useInterfaceLanguage } from "../../../InterfaceLanguage";
import dictionary from "../../../../../../content/chapters/ch01_what_is_ai/lesson01_01_what_is_ai/interface.json";

/** Resolve interface text without changing the student's selected narration language. */
function useLessonInterface() {
  const { language } = useInterfaceLanguage();
  return (key: keyof typeof dictionary) => dictionary[key][language];
}

/** Lesson Sections at this module boundary. */
export function LessonSections({
  active,
  onSelect,
}: {
  active: number;
  onSelect: (index: number) => void;
}) {
  const ui = useLessonInterface();
  return (
    <aside className="lesson-section-list" aria-label={ui("sectionsLabel")}>
      <h2>{ui("sectionsTitle")}</h2>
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
const introductionLines = introduction.sections.flatMap((section) =>
  section.lines.map((line, index) => ({
    id: `intro.${section.id}.${index}`,
    text: line.text,
  })),
);

export function LessonTimeline({
  beatId,
  soundEnabled,
  onSelect,
  onToggleSound,
}: {
  beatId: string;
  soundEnabled: boolean;
  onSelect: (index: number) => void;
  onToggleSound: () => void;
}) {
  const ui = useLessonInterface();
  const index = Math.max(
    0,
    introductionLines.findIndex((line) => line.id === beatId),
  );
  return (
    <div className="introduction-timeline">
      <label>
        <span>{ui("timeline")}</span>
        <span>
          {index + 1} / {introductionLines.length}
        </span>
        <input
          aria-label={ui("timeline")}
          type="range"
          min={1}
          max={introductionLines.length}
          value={index + 1}
          onChange={(event) => onSelect(Number(event.target.value) - 1)}
        />
      </label>
      <button type="button" aria-pressed={soundEnabled} onClick={onToggleSound}>
        {ui(soundEnabled ? "soundOn" : "soundOff")}
      </button>
    </div>
  );
}

/** Transcript for the dialogue played by the introduction player. */
export function LessonTranscript({
  onSelect,
  lang,
}: {
  onSelect: (index: number) => void;
  lang: "en" | "ur";
}) {
  const ui = useLessonInterface();
  return (
    <details className="lesson-transcript">
      <summary>{ui("transcript")}</summary>
      {introductionLines.map((line, index) => (
        <p key={line.id}>
          <button
            onClick={() => onSelect(index)}
            aria-label={ui("goToNarration").replace(
              "{number}",
              String(index + 1),
            )}
          >
            {index + 1}
          </button>
          <span>{line.text[lang]}</span>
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
    name: "oneDesign",
    examples: examples.slice(0, 1),
    explanation: "oneDesignExplanation",
  },
  {
    name: "differentDesign",
    examples,
    explanation: "differentDesignExplanation",
  },
  {
    name: "incorrectLabel",
    examples: examples.map((e) =>
      e.id === "compact" ? { ...e, label: "mouse" as const } : e,
    ),
    explanation: "incorrectLabelExplanation",
  },
] satisfies {
  name: keyof typeof dictionary;
  examples: Example[];
  explanation: keyof typeof dictionary;
}[];
/** Compare the same query against changed evidence using the existing recognizer. */
export function LearningWhatIf({
  onOpen,
  onChange,
}: {
  onOpen: () => void;
  onChange?: (examples: Example[]) => void;
}) {
  const ui = useLessonInterface();
  const [open, setOpen] = useState(false),
    [selected, setSelected] = useState(0);
  const variant = variants[selected],
    result = predict(variant.examples, query);
  return (
    <section className="learning-what-if">
      <header>
        <p className="eyebrow">{ui("causeEffect")}</p>
        <h2>{ui("experimentTitle")}</h2>
        <p>{ui("experimentInstructions")}</p>
      </header>
      <button
        aria-expanded={open}
        aria-controls="lesson-one-what-if"
        onClick={() => {
          if (!open) {
            onOpen();
            onChange?.(variants[selected].examples);
          }
          setOpen(!open);
        }}
      >
        {ui(open ? "closeExperiment" : "openExperiment")}
      </button>
      {open && (
        <div id="lesson-one-what-if">
          <div className="learning-what-if-options">
            {variants.map((variant, i) => (
              <button
                key={variant.name}
                aria-pressed={selected === i}
                onClick={() => {
                  setSelected(i);
                  onChange?.(variant.examples);
                }}
              >
                {ui(variant.name)}
              </button>
            ))}
          </div>
          <div className="learning-evidence-comparison">
            <div>
              <small>{ui("sameObject")}</small>
              <svg
                viewBox="-45 -35 90 70"
                role="img"
                aria-label={ui("compactUsb")}
              >
                <ObjectArt kind="usb-compact" />
              </svg>
              <h3>{ui("compactUsb")}</h3>
            </div>
            <div>
              <small>{ui("availableExamples")}</small>
              {variant.examples.map((e) => (
                <p key={e.id}>
                  {ui(e.id === "metal" ? "metalDesign" : "compactDesign")}
                  <strong>{ui(e.label === "usb" ? "usb" : "mouse")}</strong>
                </p>
              ))}
              <small>{ui("prediction")}</small>
              <h3 aria-live="polite">
                {ui(
                  result.label === "usb"
                    ? "usb"
                    : result.label === "mouse"
                      ? "mouse"
                      : "unknown",
                )}
              </h3>
            </div>
          </div>
          <p className="learning-what-if-explanation">
            {ui(variant.explanation)}
          </p>
          <small>{ui("measurementLimit")}</small>
        </div>
      )}
    </section>
  );
}
