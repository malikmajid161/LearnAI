import { LiveMoment,cues } from "../story-theatre/LiveMoment";
import { StudyTools } from "./StudyTools";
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
  const settings=useRef<HTMLDialogElement>(null);
  const [cc,setCC]=useState(true);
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
    if (!started) {
      // Render the opening scene with the animation clock stopped. Do not record progress.
      stage.clearWorld();
      void chapters[startAt.current].run(stage).catch(error=>{
        if (!(error instanceof Cancelled)) console.error(error);
      });
    } else {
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
      void play(startAt.current);
      stage.setPaused(false);
      setPlaying(true);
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
    void play(i);
    stage.setPaused(false);
    setPlaying(true);
  };

  const full=()=>host.current?.closest(".story-theatre")?.querySelector<HTMLButtonElement>(".study-tools>div:first-child>button:last-child")?.click();
  const playLabel=playing?t("Pause","روکیں"):ended?t("Replay","دوبارہ چلائیں"):t("Resume","جاری رکھیں");
  const partLines=lines.filter(x=>x.id.split(".")[1]===chapters[index].id);
  const row=partLines.findIndex(x=>x.id===caption?.id);
  const openSettings=()=>{
    if(playing)toggle();
    settings.current?.showModal();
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
      tabIndex={0}
      onKeyDown={e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||e.repeat||(e.target as Element).closest("button,dialog,select,input,textarea,.moment"))return;
        switch(e.key.toLowerCase()){
          case " ":case "k":e.preventDefault();toggle();break;
          case "m":setMuted(!muted);break;
          case "f":full();break;
          case "c":setCC(!cc);break;
        }
      }}
      aria-label={t("Lesson story", "سبق کی کہانی")}
    >
      <StudyTools key={prefix} {...{prefix,chapters,lines,index,jump,zoom}} scale={setZoom} play={()=>{if(!playing)toggle()}}
        pause={()=>{if(playing){theatre.current?.setPaused(true);setPlaying(false)}}} />
      <div className="story-screen theatre-screen" data-playing={playing}>
        {live ? <LiveMoment prefix={prefix} resume={toggle}/> :
          started && !ended && cues[prefix] && <button className="moment-open" onClick={enterMoment}>{t("Try it","خود آزمائیں")}</button>}
        {!started && <div className="study-cover">
          <button className="story-play" onClick={toggle}>▶ {startAt.current ? t("Continue","جاری رکھیں") : t("Start lesson","سبق شروع کریں")}</button>
        </div>}
        {checkingIn && !playing && !ended && (
          <div className="story-check-in" role="status">
            <button type="button" onClick={toggle}>
              {t("Still watching? Continue story", "ابھی دیکھ رہے ہیں؟ کہانی جاری رکھیں")}
            </button>
          </div>
        )}
        <div className="study-viewport" onClick={()=>{if(started&&zoom===1)toggle()}} tabIndex={zoom>1?0:undefined}>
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
      {cc && started && !live && caption && <div className="theatre-caption" aria-live="polite" lang={captionLanguage} dir={captionLanguage==="ur"?"rtl":"ltr"}>
        <b>{who}</b> <p>{caption[captionLanguage]}</p>
      </div>}
      {started && caption && audioMissing && (
        <p className="story-status" role="status">
          {t(
            "This line uses timed captions.",
            "یہ سطر وقت کے مطابق کیپشن سے چلتی ہے۔",
          )}
        </p>
      )}
      <div className="film-bar" dir="ltr">
        <div className="film-track" aria-label={t("Jump to a part","حصہ چنیں")}>
        {chapters.map((chapter,i)=><button key={chapter.id} title={chapter.title[language]} aria-label={chapter.title[language]} aria-current={index===i?"step":undefined}
          onClick={()=>jump(i)}><i style={{width:(i===index&&!ended?Math.max(0,row+1)/Math.max(1,partLines.length):done.has(i)?1:0)*100+"%"}}/></button>)}
        </div>
        <div className="film-row">
        {started&&<button className="story-play" onClick={toggle} title={playLabel} aria-label={playLabel}><svg viewBox="0 0 24 24"><path d={playing?"M6 4h4v16H6zM14 4h4v16h-4z":"M6 3l15 9-15 9z"}/></svg></button>}
        <button disabled={index===0} onClick={()=>jump(index-1)} aria-label={t("Previous scene","پچھلا منظر")}><svg viewBox="0 0 24 24"><path d="M4 5h3v14H4zM20 5L8 12l12 7z"/></svg></button>
        <button disabled={index===chapters.length-1} onClick={()=>jump(index+1)} aria-label={t("Next scene","اگلا منظر")}><svg viewBox="0 0 24 24"><path d="M17 5h3v14h-3zM4 5l12 7-12 7z"/></svg></button>
        <button aria-label={muted?t("Unmute","آواز کھولیں"):t("Mute","خاموش کریں")} onClick={()=>setMuted(!muted)}><svg viewBox="0 0 24 24"><path d="M2 9h4l6-5v16l-6-5H2z"/><path fill="none" stroke="currentColor" strokeWidth="2" d={muted?"M15 9l6 6m0-6-6 6":"M15 8q4 4 0 8m3-11q7 7 0 14"}/></svg></button>
        <span dir="auto">{chapters[index].title[language]}</span>
        <button aria-label={t("Captions","کیپشن")} aria-pressed={cc} onClick={()=>setCC(!cc)}>CC</button>
        <button aria-label={t("Playback settings","پلے بیک کی ترتیبات")} onClick={openSettings}><svg viewBox="0 0 24 24" style={{fill:"none",stroke:"currentColor",strokeWidth:2}}><circle cx="12" cy="12" r="3"/><path d="M10 2h4l1 3 2 1 3-.4 2 3.6-2 2v2l2 2-2 3.6-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5-2-3.6 2-2v-2l-2-2 2-3.6 3 .4 2-1z"/></svg></button>
        <button aria-label={t("Toggle full screen","پوری اسکرین")} onClick={full}><svg viewBox="0 0 24 24"><path d="M3 10V3h7v2H5v5zm11-7h7v7h-2V5h-5zm7 11v7h-7v-2h5v-5zM3 14h2v5h5v2H3z"/></svg></button>
        </div>
      </div>
      <dialog ref={settings} className="study-dialog film-settings" dir={language==="ur"?"rtl":"ltr"}>
        <header><h2>{t("Playback settings","پلے بیک کی ترتیبات")}</h2><button onClick={()=>settings.current?.close()} aria-label={t("Close","بند کریں")}>×</button></header>
        <LessonLanguages {...mediaLanguages}/>
        <label>{t("Speed","رفتار")}<select value={speed} onChange={e=>setSpeed(+e.target.value)}>{LESSON_SPEEDS.map(v=><option key={v} value={v}>{v}×</option>)}</select></label>
        <label>{t("Zoom","زوم")}<select value={zoom} onChange={e=>setZoom(+e.target.value)}>{[1,1.25,1.5,1.75,2].map(v=><option key={v} value={v}>{v*100}%</option>)}</select></label>
      </dialog>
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
    </section>
  );
}
