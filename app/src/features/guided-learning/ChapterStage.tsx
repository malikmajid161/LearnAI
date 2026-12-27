import { lazy, Suspense } from "react";
import { LessonStage } from "./LessonStage";
import { chapterWorlds } from "../narrated-learning/chapter-worlds";
import type {
  ChapterWorld,
  SceneProp,
} from "../narrated-learning/chapter-motion";
import { guideText, type Language } from "./catalog";
import type { CalculatedScene } from "./scene-state";
import type { MouthPose } from "@learnai/stage/classroom";
import "./chapter-stage.css";

const ThreeCharacterScene = lazy(
  () => import("../narrated-learning/ThreeCharacterScene"),
);
export function ChapterStage({
  chapter,
  state,
  kind,
  clock,
  duration,
  title,
  language,
  speaking,
  part,
  experiment,
  mouth,
  lessonId,
}: {
  lessonId?: string;
  chapter: number;
  state: CalculatedScene;
  kind: string;
  clock: number;
  duration: number;
  title: string;
  language: Language;
  speaking: boolean;
  part: number;
  experiment: boolean;
  mouth: MouthPose;
}) {
  const world = chapterWorlds[chapter as ChapterWorld];
  const prop: SceneProp =
    kind === "clusters"
      ? "book"
      : kind === "complexity"
        ? "leaf"
        : ["neural", "vision", "language", "generative", "responsible"].includes(kind)
          ? "card"
        : chapter === 4
          ? "fruit"
          : "ball";
  const record =
    state.records?.[Math.min(part, (state.records?.length ?? 1) - 1)];
  const outcome = record ? record.prediction === record.reference : undefined;
  return (
    <div
      className={`chapter-stage chapter-stage-${chapter}`}
      data-world={chapter}
    >
      <div
        className="chapter-stage-room"
        style={{ backgroundImage: `url(${world.room})` }}
        aria-hidden="true"
      />
      <div className="chapter-stage-title">{world.title[language]}</div>
      <div className="chapter-stage-board">
        <LessonStage
          state={state}
          kind={kind}
          clock={clock}
          duration={duration}
          title={title}
          language={language}
          speaking={speaking}
          part={part}
          experiment={experiment}
          mouth={mouth}
          boardOnly
          lessonId={lessonId}
        />
      </div>
      <Suspense fallback={null}>
        <ThreeCharacterScene
          chapter={chapter as ChapterWorld}
          clock={clock}
          duration={duration}
          speaking={speaking}
          speaker="human"
          prop={prop}
          outcome={outcome}
        />
      </Suspense>
      <div
        className="chapter-stage-cast"
        aria-label={
          language === "ur" ? "اس باب کے کردار" : "This chapter's characters"
        }
      >
        <span>{world.human[language]}</span>
        <span>{language === "ur" ? "روبو" : "Robo"}</span>
      </div>
      <div className="chapter-stage-metrics">
        {state.metrics.slice(0, 2).map((metric) => (
          <span key={metric.key}>
            {guideText(metric.key as Parameters<typeof guideText>[0], language)}
            : <b>{metric.value}</b>
          </span>
        ))}
      </div>
    </div>
  );
}
