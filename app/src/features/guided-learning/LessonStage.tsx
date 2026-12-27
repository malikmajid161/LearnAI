// Composes concrete animated demonstrations from computed state. Owner: Majid.
import {
  GuidedCharacter,
  LearningObject,
  presenterAt,
  assistantAt,
  type MouthPose,
} from "@learnai/stage/classroom";
import { type CalculatedScene } from "./scene-state";
import { guideText, type Language } from "./catalog";
import { BallScene, BookScene } from "./ObjectScenes";
import { FruitScene, GardenScene } from "./InspectionScenes";
import { directionAt } from "./direction";
import { NeuralScene } from "./NeuralScene";
import { VisionScene } from "./VisionScene";
import { LanguageScene } from "./LanguageScene";
import { GenerativeScene } from "./GenerativeScene";
import { ResponsibleScene } from "./ResponsibleScene";

/** Scene props use one narration clock; the surrounding Urdu layout never mirrors the stage. */
export function LessonStage({
  state,
  kind,
  clock,
  title,
  language,
  speaking,
  part = 0,
  experiment = false,
  mouth = "rest",
  duration = 10000,
  boardOnly = false,
  lessonId = "6.1",
}: {
  state: CalculatedScene;
  kind: string;
  clock: number;
  title: string;
  language: Language;
  speaking: boolean;
  part?: number;
  experiment?: boolean;
  mouth?: MouthPose;
  duration?: number;
  boardOnly?: boolean;
  lessonId?: string;
}) {
  const text = (key: string) =>
    guideText(key as Parameters<typeof guideText>[0], language);
  const direction = directionAt(clock, duration, experiment);
  const props = {
    state,
    clock: direction.motionClock,
    language,
    part,
    experiment,
  };
  const presenter = presenterAt(Math.min(9900, direction.motionClock));
  const propKind =
    kind === "clusters"
      ? "book"
      : kind === "complexity"
        ? "plant"
        : ["accuracy", "matrix"].includes(kind)
          ? "fruit"
          : "ball";
  return (
    <svg
      className={boardOnly ? "guided-stage-board" : "guided-stage course-stage"}
      viewBox={boardOnly ? "160 25 750 445" : "0 0 1000 600"}
      role="img"
      aria-label={text("learningObjects")}
    >
      <rect width="1000" height="600" rx="24" fill="#e7e5f4" />
      <rect y="480" width="1000" height="120" fill="#d3d9e7" />
      <path
        d="M0 480H1000M0 545H1000M180 480L145 600M500 480V600M820 480L850 600"
        stroke="#b8c2d6"
        strokeWidth="2"
      />
      <rect x="28" y="38" width="108" height="282" rx="20" fill="#b7dce0" />
      <path d="M82 40V318M30 178H134" stroke="#f9fafc" strokeWidth="9" />
      <circle cx="106" cy="84" r="17" fill="#ffe4a0" />
      <rect x="164" y="30" width="742" height="440" rx="24" fill="#42536d" />
      <rect x="174" y="40" width="722" height="420" rx="16" fill="#f9f8fd" />
      <rect x="174" y="40" width="722" height="48" rx="16" fill="#eee7f7" />
      <text
        x="535"
        y="71"
        textAnchor="middle"
        fill="#291b3e"
        fontSize="20"
        fontWeight="700"
      >
        {title}
      </text>
      {kind === "generative" ? (
        <GenerativeScene lesson={lessonId} part={part} language={language} clock={direction.motionClock} />
      ) : kind === "responsible" ? (
        <ResponsibleScene lesson={lessonId} part={part} language={language} clock={direction.motionClock} />
      ) : kind === "language" ? (
        <LanguageScene lesson={lessonId} part={part} language={language} clock={direction.motionClock} />
      ) : kind === "vision" ? (
        <VisionScene lesson={lessonId} part={part} language={language} clock={direction.motionClock} />
      ) : kind === "neural" ? (
        <NeuralScene part={part} language={language} clock={direction.motionClock} />
      ) : kind === "perceptron" ? (
        <BallScene {...props} />
      ) : kind === "split" ? (
        <BallScene {...props} split />
      ) : kind === "clusters" ? (
        <BookScene {...props} />
      ) : kind === "accuracy" ? (
        <FruitScene {...props} />
      ) : kind === "matrix" ? (
        <FruitScene {...props} matrix />
      ) : (
        <GardenScene {...props} />
      )}
      {!boardOnly && (
        <>
          <rect x="121" y="473" width="48" height="8" rx="4" fill="#9c829f" />
          <path d="M128 481V535M163 481V535" stroke="#927e9d" strokeWidth="5" />
          <GuidedCharacter
            actor={presenter.actor}
            clock={clock}
            speaking={speaking}
            mouth={mouth}
          />
          <LearningObject
            kind={propKind}
            x={presenter.prop.x}
            y={presenter.prop.y}
            size={24}
          />
          <GuidedCharacter
            actor={assistantAt(Math.min(9900, direction.motionClock))}
            clock={clock}
            speaking={false}
          />
          <g fill="#291b3e" fontSize="17" textAnchor="middle">
            <text x="80" y="580">
              {text("teacher")}
            </text>
            <text x="920" y="580">
              {text("robot")}
            </text>
          </g>
        </>
      )}
      <rect x="240" y="494" width="580" height="52" rx="16" fill="#f6f3fb" />
      {state.metrics.slice(0, 2).map((metric, i) => (
        <text
          key={metric.key}
          x={385 + i * 290}
          y="525"
          fill="#483557"
          fontSize="16"
          textAnchor="middle"
        >
          {text(metric.key)}: {metric.value}
        </text>
      ))}
    </svg>
  );
}
