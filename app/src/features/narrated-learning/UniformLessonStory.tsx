import { useState } from "react";
import type { ChapterWorld } from "./chapter-motion";
import { LectureHeading } from "./LectureHeading";
import { LectureFooter } from "./LectureFooter";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import {
  StoryPlayer,
  type StoryBeat,
  type StoryText,
  type VoiceClip,
} from "./StoryPlayer";
import { guidedLessons } from "../guided-learning/catalog";
import { calculateScene, guidedSettings } from "../guided-learning/scene-state";
import { LessonStage } from "../guided-learning/LessonStage";
import { recordCourseProgress } from "../access/course-progress";
import { markChapterOneLessonComplete } from "../../../../chapters/ch01_what_is_ai/ui/learning-progress";
import { StoryTheatre } from "../story-theatre/StoryTheatre";
import { theatreLessons } from "../story-theatre/registry";
import intro from "../../../../chapters/ch01_what_is_ai/lesson01_01_what_is_ai/introduction.json";
import {
  DemoFace,
  compareDemoFace,
  demoFaces,
} from "../../../../chapters/ch01_what_is_ai/ui/visual-learning/DemoFace";
import {
  cameraPixels,
  predictCamera,
  trainCamera,
} from "../../../../chapters/ch01_what_is_ai/ui/lesson-01-02/visual-learning/traffic";

// Both languages and the common voice profile ship as local assets.
type Script = { id: string; chapters: StoryText[]; scenes: StoryBeat[] };
const stories = import.meta.glob<Script>(
  "../../../../chapters/ch*/lesson*/story.json",
  { eager: true, import: "default" },
);
const manifests = import.meta.glob<{ clips: VoiceClip[]; language?: string }>(
  "../../../../chapters/ch*/lesson*/voice/*manifest.json",
  { eager: true, import: "default" },
);
const assets = import.meta.glob<string>(
  "../../../../chapters/ch*/lesson*/voice/*/*.{mp3,wav}",
  { eager: true, query: "?url", import: "default" },
);

/** The same player and control positions as 2.1, backed by existing lesson models. */
export function UniformLessonStory({
  lesson,
  embedded = false,
}: {
  lesson: string;
  embedded?: boolean;
}) {
  const [finishedLesson,setFinishedLesson]=useState<string>();
  const { language } = useInterfaceLanguage();
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const entry = Object.entries(stories).find(
    ([, story]) => story.id === lesson,
  );
  if (!entry) return null;
  const [path, story] = entry,
    prefix = path.slice(0, path.lastIndexOf("/"));
  const clips = Object.entries(manifests)
    .filter(([p]) => p.startsWith(prefix + "/"))
    .flatMap(([, m]) =>
      m.clips.map((c) => ({
        ...c,
        language: c.language ?? m.language ?? "en",
      })),
    );
  const urls = Object.fromEntries(
    Object.entries(assets)
      .filter(([p]) => p.startsWith(prefix + "/"))
      .map(([p, url]) => [p.split("/voice/")[1], url]),
  );
  const guided = guidedLessons.find((item) => item.id === lesson);
  const title =
    guided?.title[language] ??
    (lesson === "1.1"
      ? intro.ui.title[language]
      : t("AI versus ordinary software", "اے آئی اور عام سافٹ ویئر"));
  const board = (beat: StoryBeat, elapsed: number) => {
    if (guided) {
      const part = guided.sections.findIndex((s) => s.id === beat.id);
      const duration =
        (clips.find((c) => c.id === beat.id && c.language === language)?.end ??
          10) -
        (clips.find((c) => c.id === beat.id && c.language === language)
          ?.start ?? 0);
      return (
        <div className="uniform-model-board">
          <LessonStage
            state={calculateScene(
              guided.kind,
              guidedSettings(guided.kind, part),
              Math.min(1, elapsed / Math.max(1, duration * 0.55)),
            )}
            kind={guided.kind}
            lessonId={guided.id}
            clock={elapsed * 1000}
            duration={duration * 1000}
            title={guided.strings[guided.sections[part].title][language]}
            language={language}
            speaking={false}
            part={part}
            boardOnly
          />
        </div>
      );
    }
    if (lesson === "1.1") {
      const section = intro.sections[beat.chapter];
      if (section.id === "face") {
        const selected = elapsed > 5 ? demoFaces[1] : demoFaces[0];
        const result = compareDemoFace(selected);
        return (
          <>
            <h2>{section.title[language]}</h2>
            <svg
              viewBox="0 0 200 75"
              role="img"
              aria-label={t(
                "Saved face and camera face",
                "محفوظ چہرہ اور کیمرے کا چہرہ",
              )}
            >
              <DemoFace face={demoFaces[0]} markers />
              <g transform="translate(130 0)">
                <DemoFace face={selected} markers />
              </g>
              <path
                d="M80 32h35m-10-8 10 8-10 8"
                fill="none"
                stroke="#1263b7"
                strokeWidth="3"
              />
            </svg>
            <p>
              {t(
                "A simplified comparison of face measurements",
                "چہرے کی پیمائش کا سادہ موازنہ",
              )}
            </p>
            <strong>
              {result
                ? t("Match: open the lock", "مماثلت: تالا کھولیں")
                : t("Different: keep the lock closed", "فرق: تالا بند رکھیں")}
            </strong>
          </>
        );
      }
      return (
        <>
          <h2>{section.title[language]}</h2>
          <div className="uniform-workflow">
            {section.workflow.map((step, i) => (
              <div key={i}>
                <b>{i + 1}</b>
                <span>{step[language]}</span>
              </div>
            ))}
          </div>
        </>
      );
    }
    const busy = beat.chapter >= 4;
    const cars = busy ? [33, 26, 19, 12, 5] : [33];
    const wrongLabels = beat.id === "1.2.8";
    const result = predictCamera(cameraPixels(cars), trainCamera(wrongLabels));
    return (
      <>
        <h2>{story.chapters[beat.chapter][language]}</h2>
        {beat.visual === "rule" ? (
          <div className="uniform-equation">2 + 3 = {2 + 3}</div>
        ) : beat.visual === "learn" ? (
          <div className="uniform-workflow">
            {[
              t("Checked examples", "جانچی مثالیں"),
              t("Learn a pattern", "پہچان سیکھیں"),
              t("Predict, then check", "اندازہ، پھر جانچ"),
            ].map((text, i) => (
              <div key={i}>
                <b>{i + 1}</b>
                <span>{text}</span>
              </div>
            ))}
          </div>
        ) : (
          <>
            <svg
              viewBox="0 0 420 90"
              role="img"
              aria-label={t(`${cars.length} cars on the road`, "سڑک پر گاڑیاں")}
            >
              <rect
                x="0"
                y="8"
                width="420"
                height="70"
                rx="12"
                fill="#42576a"
              />
              {cars.map((_, i) => (
                <g key={i} transform={`translate(${20 + i * 75} 22)`}>
                  <rect width="55" height="30" rx="9" fill="#7cc4ff" />
                  <circle cx="12" cy="32" r="6" fill="#182d40" />
                  <circle cx="43" cy="32" r="6" fill="#182d40" />
                </g>
              ))}
            </svg>
            <div className="uniform-comparison">
              <p>
                {t("Fixed timer", "مقررہ ٹائمر")}
                <strong>12 {t("seconds", "سیکنڈ")}</strong>
              </p>
              <p>
                {t("Learned picture model", "تصویروں سے سیکھا ماڈل")}
                <strong>
                  {result.label === "busy" ? 20 : 12} {t("seconds", "سیکنڈ")}
                </strong>
              </p>
            </div>
            {wrongLabels && (
              <p>
                {t(
                  "The same busy picture, taught with reversed labels: the guess changes.",
                  "وہی زیادہ ٹریفک کی تصویر، مگر الٹے لیبل سے سکھایا: اندازہ بدل جاتا ہے۔",
                )}
              </p>
            )}
            <p>
              {t(
                "The model reads the camera pixels; software uses its guess to choose the green time.",
                "ماڈل کیمرے کے پکسل سے اندازہ لگاتا ہے؛ سافٹ ویئر اس سے سبز بتی کا وقت چنتا ہے۔",
              )}
            </p>
          </>
        )}
      </>
    );
  };
  const Content = embedded ? "div" : "main";
  return (
    <div
      className={embedded ? "uniform-lecture" : "app-shell uniform-lecture"}
      dir={language === "ur" ? "rtl" : "ltr"}
    >
      <Content>
        {!embedded && (
          <LectureHeading
            lesson={lesson}
            title={title}
            description={
              lesson === "1.1"
                ? intro.ui.subtitle[language]
                : t(
                    "Compare fixed instructions with patterns learned from examples.",
                    "مقررہ ہدایات اور مثالوں سے سیکھی پہچان کا فرق سمجھیں۔",
                  )
            }
          />
        )}
        {theatreLessons[lesson] ? (
          <StoryTheatre
            key={lesson}
            prefix={theatreLessons[lesson].prefix}
            chapters={theatreLessons[lesson].chapters}
            lines={theatreLessons[lesson].lines}
            onComplete={() => {
              setFinishedLesson(lesson);
              return guided
                ? recordCourseProgress("section." + story.scenes.at(-1)!.id)
                : markChapterOneLessonComplete(lesson as "1.1" | "1.2");
            }}
          />
        ) : (
          <StoryPlayer
            key={lesson}
            scenes={story.scenes}
            chapters={story.chapters}
            clips={clips}
            urls={urls}
            world={([3, 4, 5, 6, 8, 9, 10].includes(guided?.chapter ?? 0) ? guided?.chapter : 1) as ChapterWorld}
            renderBoard={board}
            onBeatComplete={(i) => {
              if (guided) recordCourseProgress("section." + story.scenes[i].id);
            }}
            onComplete={() => {
              setFinishedLesson(lesson);
              return guided
                ? recordCourseProgress("section." + story.scenes.at(-1)!.id)
                : markChapterOneLessonComplete(lesson as "1.1" | "1.2");
            }}
          />
        )}
        <LectureFooter lesson={lesson} showPractice={finishedLesson===lesson} />
      </Content>
    </div>
  );
}
