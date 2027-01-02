import { LessonVoice } from "../lesson-voice/LessonVoice";
import { useEffect, useRef, useState } from "react";
import { readAccessSession } from "../access/preview-access";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import type { Line } from "./engine";
import type { Chapter } from "./registry";
import { names } from "./cast";
import { bridges } from "./bridges";
import "./study-tools.css";

const paths = {
  parts: "M4 6h2m4 0h10M4 12h2m4 0h10M4 18h2m4 0h10",
  notes: "M5 3h10l4 4v14H5zM14 3v6h5M9 13h6M9 17h4",
  map: "M3 9h6v6H3zM15 3h6v6h-6zM15 15h6v6h-6zM9 12h3V6h3M12 12v6h3",
  text: "M4 5h16M4 10h11M4 15h16M4 20h8",
  link: "M10 14l4-4M8 11l-2 2a4 4 0 0 0 6 6l2-2M16 13l2-2a4 4 0 0 0-6-6l-2 2",
  full: "M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6",
  ask: "M3 4h18v13H10l-5 4v-4H3zM8 10h8",
};
function Icon({id}: {id:keyof typeof paths}) {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[id]}/></svg>;
}
type Panel = "parts" | "notes" | "map" | "text" | "ask";
export function StudyTools({prefix, chapters, lines, index, jump, play, pause, zoom, scale}: {
  prefix:string; chapters:Pick<Chapter,"id"|"title">[]; lines:Line[]; index:number;
  jump:(i:number)=>void; play:()=>void; pause:()=>void; zoom:number; scale:(n:number)=>void;
}) {
  const {language:lang}=useInterfaceLanguage();
  const t=(en:string,ur:string)=>lang==="ur"?ur:en;
  const [panel,setPanel]=useState<Panel>("parts");
  const dialog=useRef<HTMLDialogElement>(null);
  const session=readAccessSession();
  const storage=()=>session && !session.guest ? localStorage : sessionStorage;
  const key="learnai.notes.v1."+JSON.stringify([session?.remote?.server,session?.classId,session?.role,session?.id,prefix]);
  const [note,setNote]=useState(()=>{try{return storage().getItem(key)??""}catch{return ""}});
  const [saved,setSaved]=useState<boolean>();
  const [voice,setVoice]=useState(false);
  const [query,setQuery]=useState("");
  const [full,setFull]=useState(false);
  const [link,setLink]=useState("");
  const [copied,setCopied]=useState(false);
  const titles={parts:t("Parts","حصے"),notes:t("Notes","نوٹس"),map:t("Mind map","خاکہ"),text:t("Transcript","تحریر"),ask:t("Ask","سوال")};
  function open(id:Panel){
    pause();setPanel(id);setQuery("");dialog.current?.showModal();
    requestAnimationFrame(()=>dialog.current?.querySelector<HTMLElement>("input,textarea")?.focus());
    dialog.current?.scrollTo(0,0);
  }
  function go(i:number){dialog.current?.close();jump(i)}
  useEffect(()=>{
    const sync=()=>setFull(Boolean(document.fullscreenElement));
    function escape(event: KeyboardEvent) {
      if(event.key==="Escape" && !dialog.current?.open) {
        dialog.current?.closest("section")?.classList.remove("study-expanded");
        sync();
      }
    }
    document.addEventListener("keydown",escape);
    document.addEventListener("fullscreenchange",sync);
    return ()=>{document.removeEventListener("fullscreenchange",sync);document.removeEventListener("keydown",escape)};
  },[]);
  useEffect(()=>{
    if(!copied)return;
    const timer=setTimeout(()=>setCopied(false),2400);
    return ()=>clearTimeout(timer);
  },[copied]);
  const lesson=prefix.slice(1,-1)+"."+prefix.slice(-1);
  async function copy(){
    const url=window.location.protocol==="file:"
      ? "learnai://lesson/"+lesson
      : window.location.origin+window.location.pathname+"#/lesson/"+lesson;
    try{await navigator.clipboard.writeText(url);setLink("");setCopied(true)}
    catch{setLink(url)}
  }
  const words=query.toLowerCase().match(/[\p{L}\p{N}]+/gu)?.filter(w=>w.length>1&&!["what","why","how","the","are","does","can","this","and","for","hai","kya","کی","ہے","کیا"].includes(w))??[];
  const hits=panel==="ask" && words.length ? lines.map(line=>{
    const terms=new Set((line.en+" "+line.ur).toLowerCase().match(/[\p{L}\p{N}]+/gu));
    return {line,score:words.filter(w=>terms.has(w)).length};
  }).filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,3) : [];
  const label=t("Copy lesson link","سبق کا لنک کاپی کریں");
  const screen=full?t("Exit full screen","پوری اسکرین بند کریں"):t("Full screen","پوری اسکرین");
  return <>
    <div className="study-tools">
      <div>
        <button type="button" onClick={()=>open("parts")}><Icon id="parts"/>{titles.parts} <bdi>{index+1}/{chapters.length}</bdi></button>
        <div className="study-scale">
          <button disabled={zoom<=1} aria-label={t("Zoom out","چھوٹا کریں")} onClick={()=>scale(zoom-.25)}>−</button>
          <button onClick={()=>scale(1)} title={t("Fit scene","پورا منظر")}>{zoom===1?t("Fit","پورا"):zoom*100+"%"}</button>
          <button disabled={zoom>=2} aria-label={t("Zoom in","بڑا کریں")} onClick={()=>scale(zoom+.25)}>+</button>
        </div>
        <button aria-label={screen} title={screen} onClick={async e=>{
          const player=e.currentTarget.closest("section")!;
          if(document.fullscreenElement) await document.exitFullscreen();
          else try{await player.requestFullscreen()}catch{player.classList.toggle("study-expanded");setFull(player.classList.contains("study-expanded"))}
        }}><Icon id="full"/></button>
      </div>
      <div>
        {(["notes","map","text","ask"] as const).map(id=><button key={id} title={titles[id]} aria-label={titles[id]} onClick={()=>open(id)}><Icon id={id}/><span>{titles[id]}</span></button>)}
        <button onClick={copy} title={label} aria-label={label}><Icon id="link"/></button>
      </div>
    </div>
    {copied && <small role="status">{t("Lesson link copied","سبق کا لنک کاپی ہو گیا")}</small>}
    {link && <input readOnly aria-label={label} value={link} onFocus={e=>e.target.select()}/>}
    <dialog onClose={()=>setVoice(false)} ref={dialog} className="study-dialog" dir={lang==="ur"?"rtl":"ltr"} aria-label={titles[panel]}>
      <header><h2>{titles[panel]} · <bdi>{lesson}</bdi></h2><button onClick={()=>dialog.current?.close()} aria-label={t("Close","بند کریں")}>×</button></header>
      {panel==="notes" && <>
        <p>{t("Private to this profile on this device.","اس ڈیوائس پر اسی پروفائل کے لیے۔")}</p>
        <textarea value={note} aria-label={titles.notes} placeholder={t("What would you explain to a friend?","دوست کو یہ بات کیسے سمجھائیں گے؟")} onChange={e=>{
          const value=e.target.value;setNote(value);
          try{storage().setItem(key,value);setSaved(true)}catch{setSaved(false)}
        }}/>
        {saved!==undefined && <p role="status">{saved?t("Saved here","محفوظ ہو گیا"):t("Could not save. Copy your notes before leaving.","نوٹس محفوظ نہیں ہوئے۔ جانے سے پہلے کاپی کریں۔")}</p>}
      </>}
      {panel==="map" && <p className="study-root">{bridges[prefix]?.[lang==="ur"?1:0]}</p>}
      <nav hidden={panel!=="parts"&&panel!=="map"} className={panel==="map"?"story-chapters study-map":"story-chapters"}>
        {chapters.map((part,i)=><button key={part.id} aria-current={index===i?"step":undefined} onClick={()=>go(i)}><span>{i+1}</span>{part.title[lang]}</button>)}
      </nav>
      {panel==="ask" && <>
        <p>{t("Ask a question to find the closest explanations in this lesson.","سبق کی متعلقہ وضاحت تلاش کرنے کے لیے سوال لکھیں۔")}</p>
        <button type="button" aria-expanded={voice} onClick={()=>setVoice(!voice)}>
          {voice?t("Type instead","لکھیں"):t("Voice controls & questions","آواز سے کنٹرول اور سوال")}
        </button>
        {voice ? <LessonVoice language={lang} onCommand={command=>{
          setVoice(false);
          dialog.current?.close();
          if(command==="play") play();
          else if(command==="pause") pause();
          else {
            const target=index+(command==="next"?1:command==="previous"?-1:0);
            if(target>=0 && target<chapters.length) jump(target);
          }
        }} onPrompt={text=>{setQuery(text);setVoice(false)}}/> : <input type="text" inputMode="search" value={query} onChange={e=>setQuery(e.target.value)} aria-label={titles.ask} placeholder={t("What is a prediction?","اندازہ کیا ہے؟")}/>}
        {!query.trim() && <p>{bridges[prefix]?.[lang==="ur"?1:0]}</p>}
        {query.trim() && !hits.length && <p>{t("No matching passage. Try a key word or open the transcript.","متعلقہ عبارت نہیں ملی۔ اہم لفظ لکھیں یا تحریر دیکھیں۔")}</p>}
      </>}
      {(panel==="text" || panel==="ask") && (panel==="text"?lines:hits.map(x=>x.line)).map(line=>{
        const i=chapters.findIndex(x=>line.id.split(".")[1]===x.id);
        return <div key={line.id} className="study-line">
          <strong>{names[line.who]?.[lang]??line.who}</strong>
          <p>{line[lang]}</p>
          {i>=0&&<button onClick={()=>go(i)}>▶ {chapters[i].title[lang]}</button>}
        </div>;
      })}
    </dialog>
  </>;
}
