import { lazy, Suspense, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { experiments } from "./experiments";
import "./experiments.css";

const LeafLight=lazy(()=>import("./LeafLight"));
export function ExperimentView({prefix,change}:{prefix:string;change:()=>void}){
 const {language}=useInterfaceLanguage();
 const t=(en:string,ur:string)=>language==="ur"?ur:en;
 const build=experiments[prefix];
 const [value,set]=useState<number>();
 if(!build)return null;
 const n=value??build(0,t).start;
 const {title,lesson,control,min=0,max,options,result,why,bars,pixels,line}=build(n,t);
 function update(next:number){change();set(next)}
 return <section className="live-demo" dir={language==="ur"?"rtl":"ltr"}>
   <h3>{title}</h3><p>{lesson}</p>
   <div className="live-board">
     {prefix==="l23" && <Suspense fallback={null}><LeafLight shade={n}/></Suspense>}
     {bars?.map(([label,x,limit])=><div className="live-row" key={label}>
       <span>{label}</span><bdi>{x}</bdi><div><i style={{width:100*x/limit+"%"}}/></div>
     </div>)}
     {pixels&&<div className="live-pixels" dir="ltr" aria-hidden="true">
       {pixels.map((v,i)=><span key={i} style={{background:"rgb("+[v,v,v].join(",")+")",color:v>118?"black":"white"}}>{v}</span>)}
     </div>}
     {line&&<svg viewBox="0 0 300 120" role="img" aria-label={t("Weights by step","ہر قدم کا وزن")+" "+line.map(x=>x.toFixed(2)).join(", ")}>
       <path d="M10 60H290" stroke="currentColor" strokeDasharray="5 4"/>
       <polyline fill="none" stroke="var(--story-accent, #4285ee)" strokeWidth="2" points={line.map((x,i)=>[12+46*i,80-5*x].join(",")).join(" ")}/>
       {line.map((x,i)=><circle key={i} cx={12+46*i} cy={80-5*x} r="3" fill="currentColor"/>)}
     </svg>}
     <output aria-live="polite"><bdi>{result}</bdi></output>
   </div>
   {options?<fieldset><legend>{control}</legend>{options.map((item,i)=><button key={i} type="button" aria-pressed={n===i} onClick={()=>update(i)}>{item}</button>)}</fieldset>:
    <label>{control} <bdi>{n}</bdi><input dir="ltr" type="range" min={min} max={max} value={n} onChange={e=>update(Number(e.target.value))}/></label>}
   <p>{why}</p>
 </section>
}
