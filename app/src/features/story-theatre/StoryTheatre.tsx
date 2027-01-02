import { LiveMoment,cues } from "../story-theatre/LiveMoment";
import { StudyTools } from "./StudyTools";
import { bridges } from "./bridges";
import { isTeacherPreview } from "../access/teacher-preview";
import { LESSON_SPEEDS, readLessonPosition, saveLessonPosition } from "../narrated-learning/lesson-position";
import { LessonLanguages, useLessonLanguages } from "../narrated-learning/LessonLanguages";
// Plays a lesson as short automatic stories inside the same learning frame as the other lessons. Owner: Majid.
import { markMedia } from "../access/learning-time";
import { NextStepDialog } from "../narrated-learning/NextStepDialog";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import {
  Cancelled,
  Theatre,
  type HudState,
  type Line,
  type Text,
} from "./engine";
import { drawIcon } from "./icons";
import { el } from "./svg";
import { names } from "./cast";
import type { Chapter } from "./registry";
import "./story-theatre.css";

function HudIcon({ name }: { name: NonNullable<HudState>["icon"] }) {
  const ref = useRef<SVGGElement>(null);
  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    g.replaceChildren();
    if (name) drawIcon(name, g);
  }, [name]);
  return (
    <svg viewBox="-28 -28 56 56" width="38" height="38" aria-hidden="true">
      <g ref={ref} />
    </svg>
  );
}

const audioFiles = import.meta.glob<string>(
  "../../../../chapters/ch*/lesson*/theatre/voice/*.mp3",
  {
    eager: true,
    query: "?url",
    import: "default",
  },
);

export function StoryTheatre({
  prefix,
  chapters,
  lines,
  onComplete,
}: {
  prefix: string;
  chapters: Chapter[];
  lines: Line[];
  onComplete: () => boolean | void;
}) {
  const { language } = useInterfaceLanguage();
  const mediaLanguages = useLessonLanguages();
  const { audioLanguage, captionLanguage } = mediaLanguages;
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const host = useRef<HTMLDivElement>(null);
  const theatre = useRef<Theatre | null>(null);
  const run = useRef(0);
  const startAt = useRef(readLessonPosition(prefix, chapters.length));
  const [index, setIndex] = useState(startAt.current);
  const [playing, setPlaying] = useState(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [caption, setCaption] = useState<Line | null>(null);
  const [hud, setHud] = useState<HudState>(null);
  const [steps, setSteps] = useState(0);
  const [live,setLive]=useState(false);
  const seenMoment=useRef(false);
  function enterMoment(){
    seenMoment.current=true;
    theatre.current?.setPaused(true);
    setPlaying(false);
    setLive(true);
  }
  const [done, setDone] = useState<Set<number>>(new Set());
  const [ended, setEnded] = useState(false);
  const [saved, setSaved] = useState<boolean | null>(null);
  const [audioMissing, setAudioMissing] = useState(false);

  useEffect(() => {
    if (playing) setCheckingIn(false);
    markMedia(playing, () => {
      theatre.current?.setPaused(true);
      setPlaying(false);
      setCheckingIn(true);
    });
    return () => markMedia(false);
  }, [playing]);

  const audioUrls = useMemo(() => {
    const out: Record<string, string> = {};
    for (const [path, url] of Object.entries(audioFiles)) {
      const m = /\/theatre\/voice\/(.+)\.mp3$/.exec(path);
      if (m) out[m[1]] = url;
    }
    return out;
  }, []);

  const finish = useCallback(() => {
    const ok = onComplete();
    setSaved(ok !== false);
  }, [onComplete]);

  // Build the stage once.
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const stage = new Theatre(
      node,
      {
        caption: setCaption,
        afterLine:id=>{
          if(!seenMoment.current && id===prefix+"."+cues[prefix] && !stage.paused)enterMoment();
        },
        hud: setHud,
        ribbon: setSteps,
        audioFor: (id, lang) => audioUrls[`${id}.${lang}`],
        names,
      },
      lines,
    );
    theatre.current = stage;
    return () => {
      run.current++;
      stage.destroy();
      theatre.current = null;
    };
  }, [lines, audioUrls]);

  const play = useCallback(
    async (i: number) => {
      const stage = theatre.current;
      if (!stage) return;
      const token = ++run.current;
      setLive(false);
      stage.clearWorld();
      setCaption(null);
      setHud(null);
      setSteps(0);
      setEnded(false);
      setIndex(i);
      saveLessonPosition(prefix, i);
      try {
        await chapters[i].run(stage);
      } catch (error) {
        if (error instanceof Cancelled || token !== run.current) return;
        throw error;
      }
      if (token !== run.current) return;
      setCaption(null);
      setDone((prev) => new Set(prev).add(i));
      if (i < chapters.length - 1) void play(i + 1);
      else {
        setPlaying(false);
        stage.setPaused(true);
        setEnded(true);
        saveLessonPosition(prefix, 0);
        finish();
      }
    },
    [chapters, finish],
  );

  const [zoom,setZoom] = useState(1);
  useEffect(() => setZoom(1), [index]);
  // Language, speed and sound reach the stage; a language change restarts the chapter.
  useEffect(() => {
    const stage = theatre.current;
    if (!stage) return;
    stage.setLang(language);
    stage.audioLanguage = audioLanguage;
    if (started) {
      stage.setPaused(true);
      setPlaying(false);
      void play(index);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language, audioLanguage]);
  useEffect(() => theatre.current?.setSpeed(speed), [speed]);
  useEffect(() => theatre.current?.setMuted(muted), [muted]);
  useEffect(() => {
    if (!caption) return;
    setAudioMissing(!audioUrls[`${caption.id}.${audioLanguage}`]);
  }, [caption, audioLanguage, audioUrls]);

  const toggle = () => {
    setLive(false);
    const stage = theatre.current;
    if (!stage) return;
    if (ended) {
      seenMoment.current=false;
      setSaved(null);
      setDone(new Set());
      stage.setPaused(false);
      setPlaying(true);
      setStarted(true);
      void play(0);
      return;
    }
    if (!started) {
      setStarted(true);
      stage.setLang(language);
      stage.audioLanguage = audioLanguage;
      stage.setPaused(false);
      setPlaying(true);
      void play(startAt.current);
      return;
    }
    stage.setPaused(playing);
    setPlaying(!playing);
  };
  const jump = (i: number) => {
    const stage = theatre.current;
    if (!stage || i < 0 || i >= chapters.length) return;
    setStarted(true);
    setSaved(null);
    stage.setPaused(false);
    setPlaying(true);
    void play(i);
  };

  const who = caption ? (names[caption.who]?.[captionLanguage] ?? caption.who) : "";
  const steps3 = [
    t("Examples", "مثالیں"),
    t("Pattern", "نمونہ"),
    t("Guess", "اندازہ"),
  ];
  void el;

  return (
    <section
      className="story-player story-theatre"
      aria-label={t("Lesson story", "سبق کی کہانی")}
    >
      <StudyTools key={prefix} {...{prefix,chapters,lines,index,jump,zoom}} scale={setZoom} play={()=>{if(!playing)toggle()}}
        pause={()=>{if(playing){theatre.current?.setPaused(true);setPlaying(false)}}} />
      <div className="story-screen theatre-screen" data-playing={playing}>
        {live ? <LiveMoment prefix={prefix} resume={toggle}/> :
          started && !ended && cues[prefix] && <button className="moment-open" onClick={enterMoment}>{t("Try it","خود آزمائیں")}</button>}
        {!started && <div className="study-cover">
          <span>{t("The idea","آج کا سبق")}</span>
          <strong>{bridges[prefix]?.[language==="ur"?1:0]}</strong>
          <button className="story-play" onClick={toggle}>▶ {startAt.current ? t("Continue","جاری رکھیں") : t("Start lesson","سبق شروع کریں")}</button>
        </div>}
        {checkingIn && !playing && !ended && (
          <div className="story-check-in" role="status">
            <button type="button" onClick={toggle}>
              {t("Still watching? Continue story", "ابھی دیکھ رہے ہیں؟ کہانی جاری رکھیں")}
            </button>
          </div>
        )}
        <div className="study-viewport" tabIndex={zoom>1?0:undefined}>
          <div ref={host} className="theatre-host" style={{width:zoom*100+"%",height:zoom*100+"%"}} />
        </div>
        {hud && (
          <div className="theatre-hud" data-tone={hud.tone} aria-live="polite">
            {hud.icon && <HudIcon name={hud.icon} />}
            <div>
              {hud.text && <strong>{(hud.text as Text)[language]}</strong>}
              {hud.dots > 0 && (
                <span className="theatre-dots" aria-hidden="true">
                  {[0, 1, 2].map((d) => (
                    <i key={d} data-on={d < hud.dots} />
                  ))}
                </span>
              )}
            </div>
          </div>
        )}
        {steps > 0 && (
          <ol
            className="theatre-ribbon"
            aria-label={t("Three steps", "تین مراحل")}
          >
            {steps3.map((label, i) => (
              <li key={label} data-on={i < steps}>
                <b>{i + 1}</b> {label}
              </li>
            ))}
          </ol>
        )}
      </div>
      <div
        className="theatre-caption"
        aria-live="polite"
        lang={captionLanguage}
        dir={captionLanguage === "ur" ? "rtl" : "ltr"}
      >
        {live ? <p>{bridges[prefix]?.[language==="ur"?1:0]}</p> : caption ? (
          <>
            <b>{who}</b>
            <p>{caption[captionLanguage]}</p>
          </>
        ) : (
          <p className="theatre-idle">
            {started
              ? ""
              : t(
                  chapters[index].title.en,
                  chapters[index].title.ur,
                )}
          </p>
        )}
      </div>
      {caption && audioMissing && (
        <p className="story-status" role="status">
          {t(
            "This line uses timed captions.",
            "یہ سطر وقت کے مطابق کیپشن سے چلتی ہے۔",
          )}
        </p>
      )}
      <div className="story-controls">
        <div
          className="theatre-progress"
          role="list"
          aria-label={t("Story progress", "کہانی کی پیش رفت")}
        >
          {chapters.map((chapter, i) => (
            <i
              key={chapter.id}
              role="listitem"
              data-on={done.has(i)}
              data-now={index === i && started && !done.has(i)}
            />
          ))}
        </div>
        <div className="story-transport">
          <LessonLanguages {...mediaLanguages} />
          <button
            type="button"
            disabled={index === 0}
            onClick={() => jump(index - 1)}
          >
            {t("Previous scene", "پچھلا منظر")}
          </button>
          <button className="story-play" type="button" onClick={toggle}>
            {playing
              ? t("Pause", "روکیں")
              : ended
                ? t("Replay", "دوبارہ چلائیں")
                : started
                  ? t("Resume", "جاری رکھیں")
                  : t("Play lesson", "سبق چلائیں")}
          </button>
          <button
            type="button"
            disabled={index === chapters.length - 1}
            onClick={() => jump(index + 1)}
          >
            {t("Next scene", "اگلا منظر")}
          </button>
          <label>
            {t("Speed", "رفتار")}{" "}
            <select
              value={speed}
              onChange={(event) => setSpeed(Number(event.target.value))}
            >
              {LESSON_SPEEDS.map((value) => (
                <option key={value} value={value}>
                  {value}×
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            aria-pressed={muted}
            onClick={() => setMuted(!muted)}
          >
            {muted ? t("Sound off", "آواز بند") : t("Sound on", "آواز آن")}
          </button>
        </div>
      </div>

      <NextStepDialog show={ended && saved === true} />
      {ended && !isTeacherPreview() && (
        <p role="status" className="story-status">
          {saved === false
            ? t("Progress could not be saved.", "پیش رفت محفوظ نہیں ہوئی۔")
            : t(
                "Learning complete. Your progress is saved.",
                "سبق مکمل۔ آپ کی پیش رفت محفوظ ہو گئی۔",
              )}
          {saved === false && (
            <button type="button" onClick={finish}>
              {t("Retry saving", "دوبارہ محفوظ کریں")}
            </button>
          )}
        </p>
      )}
      <details className="story-transcript" lang={captionLanguage} dir={captionLanguage === "ur" ? "rtl" : "ltr"}>
        <summary>
          {t("Read the story transcript", "کہانی کا مکمل متن پڑھیں")}
        </summary>
        {chapters.map((chapter, i) => (
          <div key={chapter.id}>
            <h3>{chapter.title[language]}</h3>
            {lines
              .filter((line) => line.id.startsWith(`${prefix}.c${i + 1}.`))
              .map((line) => (
                <p key={line.id}>
                  <strong>{names[line.who]?.[language]}:</strong>{" "}
                  {line[captionLanguage]}
                </p>
              ))}
          </div>
        ))}
      </details>
    </section>
  );
}
