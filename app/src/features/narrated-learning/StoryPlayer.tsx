import {jawAt} from "./jaw";
import { LiveMoment } from "../story-theatre/LiveMoment";
import { StudyTools } from "../story-theatre/StudyTools";
import { bridges } from "../story-theatre/bridges";
import { isTeacherPreview } from "../access/teacher-preview";
import { LESSON_SPEEDS, readLessonPosition, saveLessonPosition } from "./lesson-position";
import { LessonLanguages, useLessonLanguages } from "./LessonLanguages";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  useMemo,
} from "react";
import { chapterWorlds } from "./chapter-worlds";
import { storyProp, type ChapterWorld } from "./chapter-motion";
import { NextStepDialog } from "./NextStepDialog";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import cast from "../../../../chapters/ch01_what_is_ai/lesson01_03_ai_in_everyday_life/assets/sana-robo.webp?url";
import "./story-player.css";
const ThreeCharacterScene = lazy(() => import("./ThreeCharacterScene"));

export type StoryText = { en: string; ur: string };
export type StoryBeat = {
  id: string;
  speaker: string;
  visual: string;
  chapter: number;
  text: StoryText;
};
export type VoiceClip = {
  text?: string;
  profile?: string;
  id: string;
  language?: string;
  path: string;
  start: number;
  end: number;
  words?: { text: string; start: number; end: number }[];
};
const stamp = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

/** Live character scene, whose visual time follows the bundled recording clock. */
const FRAME_MS = 1000 / 24 - 2;

export function StoryPlayer({
  scenes,
  chapters,
  clips,
  urls,
  renderBoard,
  onBeatComplete,
  onComplete,
  world,
}: {
  scenes: readonly StoryBeat[];
  chapters: readonly StoryText[];
  clips: readonly VoiceClip[];
  urls: Record<string, string>;
  renderBoard: (beat: StoryBeat, elapsed: number) => ReactNode;
  onBeatComplete?: (index: number) => void;
  onComplete: () => boolean;
  world?: ChapterWorld;
}) {
  const { language } = useInterfaceLanguage();
  const mediaLanguages = useLessonLanguages();
  const { audioLanguage, captionLanguage } = mediaLanguages;
  const t = (en: string, ur: string) => (language === "ur" ? ur : en);
  const [scale,setScale]=useState(1);
  const lessonKey = scenes[0]?.id ?? "story";
  const [index, setIndex] = useState(() =>
    readLessonPosition(lessonKey, scenes.length),
  );
  const [revision, setRevision] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);
  const [live,setLive]=useState(false);
  const tried=useRef(false);
  const [ended, setEnded] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const diagram = useRef<HTMLDialogElement>(null);
  const zoomButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (expanded) diagram.current?.showModal();
  }, [expanded]);
  function closeDiagram() {
    diagram.current?.close();
    setExpanded(false);
    zoomButton.current?.focus();
  }
  const audio = useRef<HTMLAudioElement>(null);
  const offset = useRef(0);
  const viewed = useRef(new Map<number, number>());
  const completed = useRef(new Set<number>());
  const completionCallback = useRef(onComplete);
  const beatCallback = useRef(onBeatComplete);
  completionCallback.current = onComplete;
  beatCallback.current = onBeatComplete;
  const beat = scenes[index];
  const prefix = "l" + lessonKey.split(".").slice(0,2).join("");
  const tools = useMemo(()=>({
    chapters: chapters.map((title,i)=>({id:"c"+(i+1),title})),
    lines: scenes.map((scene,i)=>({...scene.text,who:scene.speaker,id:prefix+".c"+(scene.chapter+1)+"."+i})),
  }),[chapters,scenes,prefix]);
  // Looked up once per lesson and language, not on every animation frame.
  const voices = useMemo(() => {
    const ordered = [...clips].sort(
      (a, b) =>
        (b.profile === "natural-microsoft-v2" ? 2 : Number(b.profile === "uniform-v1")) -
        (a.profile === "natural-microsoft-v2" ? 2 : Number(a.profile === "uniform-v1")),
    );
    return scenes.map((scene) =>
      ordered.find(
        // A recording of older wording is never played over new text; the line falls back to timed captions.
        (clip) =>
          clip.id === scene.id &&
          (clip.language ?? "en") === audioLanguage &&
          (!clip.text || clip.text === scene.text[audioLanguage]),
      ),
    );
  }, [scenes, clips, audioLanguage]);
  const voiceFor = (i: number) => voices[i];
  const durationFor = (i: number) => {
    const clip = voiceFor(i);
    return clip
      ? clip.end - clip.start
      : Math.max(5, scenes[i].text[audioLanguage].split(/\s+/).length / 2.2);
  };
  const voice = voiceFor(index);
  const duration = durationFor(index);
  const src = voice ? urls[voice.path] : undefined;
  const total = scenes.reduce((sum, _, i) => sum + durationFor(i), 0);
  const before = scenes
    .slice(0, index)
    .reduce((sum, _, i) => sum + durationFor(i), 0);

  function select(next: number, at = 0) {
    setLive(false);
    offset.current = at;
    setRevision((value) => value + 1);
    setIndex(next);
    saveLessonPosition(lessonKey, next);
    setElapsed(at);
    setEnded(false);
    setError(false);
    if (next === index && audio.current && voice)
      audio.current.currentTime = voice.start + at;
  }
  useEffect(() => {
    setPlaying(false);
    setElapsed(0);
    offset.current = 0;
  }, [audioLanguage]);
  useEffect(() => {
    const player = audio.current;
    if (!player || !voice || !src) return;
    player.currentTime = voice.start + offset.current;
    offset.current = 0;
    setError(false);
  }, [index, audioLanguage, src, revision]);
  useEffect(() => {
    const player = audio.current;
    if (!player || !src) return;
    player.playbackRate = speed;
    player.muted = muted;
    if (playing && !error)
      void player.play().catch((failure: unknown) => {
        if (!(
          failure instanceof DOMException && failure.name === "AbortError"
        )) {
          setPlaying(false);
          setError(true);
        }
      });
    else player.pause();
    return () => player.pause();
  }, [playing, speed, muted, src, index, audioLanguage, error, revision]);
  useEffect(() => {
    if (!playing) return;
    let frame = 0,
      previous = 0,
      painted = -Infinity,
      lastAudioTime = elapsed;
    const tick = (now: number) => {
      const delta = previous
        ? Math.min((now - previous) / 1000, 0.15) * speed
        : 0;
      previous = now;
      const current =
        src && voice && !error
          ? audio.current?.ended
            ? duration
            : Math.max(
                0,
                (audio.current?.currentTime ?? voice.start) - voice.start,
              )
          : lastAudioTime + delta;
      const played = Math.max(
        0,
        Math.min(0.2 * speed, current - lastAudioTime),
      );
      viewed.current.set(index, (viewed.current.get(index) ?? 0) + played);
      lastAudioTime = current;
      // Audio is tracked on every frame; the stage is redrawn at most ~24 times
      // a second, which looks the same and halves the work on a slow laptop.
      if (now - painted >= FRAME_MS || current >= duration - 0.025) {
        painted = now;
        setElapsed(Math.min(duration, current));
      }
      if (current >= duration - 0.025) {
        audio.current?.pause();
        if (
          (viewed.current.get(index) ?? 0) >= duration * 0.8 &&
          !completed.current.has(index)
        ) {
          completed.current.add(index);
          beatCallback.current?.(index);
        }
        if (index < scenes.length - 1) {
          offset.current = 0;
          setElapsed(0);
          setIndex(index + 1);
          if(bridges[prefix] && !tried.current && index===Math.min(2,scenes.length-2)){
            tried.current=true; setPlaying(false); setLive(true);
          }
        } else {
          setPlaying(false);
          setEnded(true);
          saveLessonPosition(lessonKey, 0);
          if (completed.current.size === scenes.length) {
            const ok = completionCallback.current();
            setSaved(ok);
            setSaveError(!ok);
          }
        }
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, index, audioLanguage, speed, src, error, revision]);
  const clock = elapsed * 1000;
  const captionWords = captionLanguage === audioLanguage ? voice?.words : undefined;
  const word =
    captionWords?.findIndex(
      (entry) => entry.end >= (voice?.start ?? 0) + elapsed,
    ) ?? -1;
  const fallbackWords = beat.text[captionLanguage].split(/\s+/);
  const fallbackStart =
    Math.floor(
      Math.min(0.999, elapsed / duration) *
        Math.ceil(fallbackWords.length / 10),
    ) * 10;
  const caption = captionWords?.length
    ? captionWords
        .slice(
          Math.floor(
            Math.max(0, word < 0 ? captionWords.length - 1 : word) / 10,
          ) * 10,
          Math.floor(
            Math.max(0, word < 0 ? captionWords.length - 1 : word) / 10,
          ) *
            10 +
            10,
        )
        .map((entry) => entry.text)
        .join(" ")
    : fallbackWords.slice(fallbackStart, fallbackStart + 10).join(" ");

  return (
    <section
      className={bridges[prefix] ? "story-player study-player" : "story-player"}
      aria-label={t(
        "Narrated character lesson",
        "کرداروں کے ساتھ بیان کیا گیا سبق",
      )}
    >
      {bridges[prefix] ? <>
        <StudyTools key={prefix} {...tools} prefix={prefix} index={beat.chapter} play={()=>{setLive(false);if(ended)select(0);setError(false);setPlaying(true)}} pause={()=>setPlaying(false)}
          zoom={scale} scale={setScale} jump={i=>{
            const target=scenes.findIndex(scene=>scene.chapter===i);
            if(target>=0){select(target);setPlaying(true);setScale(1)}
          }}/>
        {!playing && !elapsed && !ended && <p className="study-root">{bridges[prefix][language==="ur"?1:0]}</p>}
      </> : <nav
        className="story-chapters"
        aria-label={t("Story chapters", "کہانی کے حصے")}
      >
        {chapters.map((chapter, i) => (
          <button
            type="button"
            key={i}
            aria-current={beat.chapter === i ? "step" : undefined}
            onClick={() =>
              select(scenes.findIndex((scene) => scene.chapter === i))
            }
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {chapter[language]}
          </button>
        ))}
      </nav>}
      <div
        className="story-screen"
        data-speaker={beat.speaker}
        data-playing={playing}
        data-world={world}
      >
        {live ? <LiveMoment prefix={prefix} resume={()=>{setLive(false);setPlaying(true)}}/> :
          bridges[prefix] && !ended && (playing||elapsed>0||index>0) && <button className="moment-open" onClick={()=>{tried.current=true;setPlaying(false);setLive(true)}}>{t("Try it","خود آزمائیں")}</button>}
        <button
          ref={zoomButton}
          className="story-diagram-zoom"
          type="button"
          aria-label={t("Enlarge lesson diagram", "سبق کا خاکہ بڑا کریں")}
          title={t("Enlarge lesson diagram", "سبق کا خاکہ بڑا کریں")}
          onClick={() => {
            setPlaying(false);
            setExpanded(true);
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="6.5" />
            <path d="m15 15 6 6M10 7v6M7 10h6" />
          </svg>
        </button>
        <div className="study-viewport" tabIndex={scale>1?0:undefined}>
        <div style={{position:"relative", width:scale*100+"%",height:scale*100+"%"}}>
        <div
          className="story-room"
          style={
            world
              ? {
                  backgroundImage: `url(${chapterWorlds[world].room})`,
                  backgroundSize: "cover",
                  backgroundPosition: "center",
                }
              : undefined
          }
          aria-hidden="true"
        >
          <div className="story-window" />
          <div className="story-shelf" />
          <div className="story-floor" />
        </div>
        <div className="story-scene-label">
          {chapters[beat.chapter][language]}
        </div>
        {!world && (
          <div
            className="story-actor story-sana"
            style={{
              backgroundImage: `url(${cast})`,
              transform: `translateY(${playing && beat.speaker === "sana" ? Math.sin(clock / 190) * 2 : 0}px) rotate(${playing && beat.speaker === "sana" ? Math.sin(clock / 380) * 0.5 : 0}deg)`,
            }}
            role="img"
            aria-label={t("Sana, the student", "ثنا، طالبہ")}
          >
            <span>{t("Sana", "ثنا")}</span>
          </div>
        )}
        <div
          className="story-board"
          dir={language === "ur" ? "rtl" : "ltr"}
          key={beat.visual}
        >
          {renderBoard(beat, elapsed)}
        </div>
        {world && (
          <Suspense fallback={null}>
            <ThreeCharacterScene
              chapter={world}
              clock={clock}
              duration={duration * 1000}
              speaking={playing && !ended}
              jaw={src && !error && !audio.current?.paused ? jawAt(beat.id+"."+audioLanguage,elapsed) : 0}
              speaker={beat.speaker === "sana" ? "human" : "robot"}
              prop={storyProp(beat.visual)}
            />
          </Suspense>
        )}
        {world && (
          <div
            className="story-world-method"
            aria-label={t("Investigation steps", "تحقیق کے مراحل")}
          >
            {chapterWorlds[world].method.map((step, i) => (
              <span key={i}>
                {i + 1} · {step[language]}
              </span>
            ))}
          </div>
        )}
        {!world && (
          <div
            className="story-actor story-robo"
            style={{
              backgroundImage: `url(${cast})`,
              transform: `translateY(${playing && beat.speaker === "robo" ? Math.sin(clock / 180) * 3 : 0}px) rotate(${playing && beat.speaker === "robo" ? Math.sin(clock / 350) * 0.7 : 0}deg)`,
            }}
            role="img"
            aria-label={t("Robo, the guide", "روبو، رہنما")}
          >
            <span>{t("Robo", "روبو")}</span>
          </div>
        )}
        </div></div>
        <div className="story-captions" lang={captionLanguage} dir={captionLanguage === "ur" ? "rtl" : "ltr"}>
          <b>
            {beat.speaker === "sana"
              ? world
                ? chapterWorlds[world].human[language]
                : t("Sana", "ثنا")
              : t("Robo", "روبو")}
          </b>
          <p>{caption}</p>
        </div>
      </div>
      {(!src || error) && (
        <p className="story-status" role="status">
          {error
            ? t(
                "Audio could not play. Press Play to retry, or follow the timed captions.",
                "آواز نہیں چلی۔ دوبارہ چلائیں، یا وقت کے مطابق کیپشن پڑھیں۔",
              )
            : t(
                "This recording is not available yet. This line uses timed captions.",
                "یہ ریکارڈنگ ابھی دستیاب نہیں۔ یہ سطر وقت کے مطابق کیپشن سے چلتی ہے۔",
              )}
        </p>
      )}
      <div className="story-controls">
        <label className="story-timeline">
          <span>{t("Lesson timeline", "سبق کی ٹائم لائن")}</span>
          <input
            type="range"
            min={0}
            max={total}
            step={0.1}
            value={Math.min(total, before + elapsed)}
            onChange={(event) => {
              let target = Number(event.target.value);
              let i = 0;
              while (i < scenes.length - 1 && target >= durationFor(i)) {
                target -= durationFor(i);
                i++;
              }
              select(i, target);
            }}
          />
          <span dir="ltr">
            {stamp(before + elapsed)} / {stamp(total)}
          </span>
        </label>
        <div className="story-transport">
          <LessonLanguages {...mediaLanguages} />
          <button
            type="button"
            disabled={index === 0}
            onClick={() => select(index - 1)}
          >
            {t("Previous scene", "پچھلا منظر")}
          </button>
          <button
            className="story-play"
            type="button"
            onClick={() => {
              if (ended) select(0);
              setError(false);
              setLive(false);setPlaying(!playing);
            }}
          >
            {playing
              ? t("Pause", "روکیں")
              : ended
                ? t("Replay", "دوبارہ چلائیں")
                : t("Play lesson", "سبق چلائیں")}
          </button>
          <button
            type="button"
            disabled={index === scenes.length - 1}
            onClick={() => select(index + 1)}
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

      <NextStepDialog show={ended && saved} />
      {ended && !isTeacherPreview() && (
        <p role="status" className="story-status">
          {saved
            ? t(
                "Learning complete. Your progress is saved.",
                "سبق مکمل۔ آپ کی پیش رفت محفوظ ہو گئی۔",
              )
            : saveError
              ? t("Progress could not be saved.", "پیش رفت محفوظ نہیں ہوئی۔")
              : t(
                  "You reached the end. Watch all scenes to save lesson completion.",
                  "آپ آخر تک پہنچ گئے۔ سبق کی تکمیل محفوظ کرنے کے لیے تمام مناظر دیکھیں۔",
                )}
          {saveError && (
            <button
              type="button"
              onClick={() => {
                const ok = onComplete();
                setSaved(ok);
                setSaveError(!ok);
              }}
            >
              {t("Retry saving", "دوبارہ محفوظ کریں")}
            </button>
          )}
        </p>
      )}
      <details className="story-transcript" lang={captionLanguage} dir={captionLanguage === "ur" ? "rtl" : "ltr"}>
        <summary>
          {t("Read the story transcript", "کہانی کا مکمل متن پڑھیں")}
        </summary>
        {scenes.map((scene, i) => (
          <p key={scene.id}>
            <button type="button" onClick={() => select(i)}>
              {i + 1} ·{" "}
              {scene.speaker === "sana"
                ? world
                  ? chapterWorlds[world].human[language]
                  : t("Sana", "ثنا")
                : t("Robo", "روبو")}
            </button>{" "}
            {scene.text[captionLanguage]}
          </p>
        ))}
      </details>
      {expanded && (
        <dialog
          ref={diagram}
          className="story-expanded-diagram"
          aria-label={t("Lesson diagram", "سبق کا خاکہ")}
          onCancel={(event) => {
            event.preventDefault();
            closeDiagram();
          }}
        >
          <header>
            <h2>{chapters[beat.chapter][language]}</h2>
            <button type="button" autoFocus onClick={closeDiagram}>
              {t("Close diagram", "خاکہ بند کریں")} ×
            </button>
          </header>
          <div
            className="story-expanded-board"
            dir={language === "ur" ? "rtl" : "ltr"}
          >
            {renderBoard(beat, elapsed)}
          </div>
        </dialog>
      )}
      <audio
        ref={audio}
        src={src}
        preload="auto"
        onError={() => {
          setError(true);
        }}
      />
    </section>
  );
}
