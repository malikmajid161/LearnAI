import { lazy, Suspense, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { experiments, isolateNumbers } from "./experiments";
import "./experiments.css";

const LeafLight=lazy(()=>import("./LeafLight"));
const NearestWorld=lazy(()=>import("./NearestWorld"));
export function ExperimentView({prefix,change}:{prefix:string;change:()=>void}){
 const {language}=useInterfaceLanguage();
 const t=(en:string,ur:string)=>language==="ur"?ur:en;
 const build=experiments[prefix];
 const [value,set]=useState<number>();
 if(!build)return null;
 const n=value??build(0,t).start;
 const {title,lesson,control,min=0,max,options,result,why,bars,pixels,line,curves,at=0,ruler}=build(n,t);
 function update(next:number){change();set(next)}
 return <section className="live-demo" dir={language==="ur"?"rtl":"ltr"}>
   <h3>{title}</h3><p>{isolateNumbers(lesson,language==="ur")}</p>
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
     {curves&&<CurveChart curves={curves} at={at} t={t}/>}
     {ruler&&<RulerChart ruler={ruler} t={t}/>}
     <output aria-live="polite"><bdi>{isolateNumbers(result,language==="ur")}</bdi></output>
   </div>
   {options?<fieldset><legend>{control}</legend>{options.map((item,i)=><button key={i} type="button" aria-pressed={n===i} onClick={()=>update(i)}>{item}</button>)}</fieldset>:
    <label>{control} <bdi>{n}</bdi><input dir="ltr" type="range" min={min} max={max} value={n} onChange={e=>update(Number(e.target.value))}/></label>}
   <p>{isolateNumbers(why,language==="ur")}</p>
 </section>
}

export function CurveChart({curves,at,t}:{curves:{label:string;values:number[]}[];at:number;t:(e:string,u:string)=>string}){
 const top=Math.max(...curves.flatMap(c=>c.values))||1,len=curves[0].values.length;
 const x=(i:number)=>12+276*i/Math.max(1,len-1),y=(v:number)=>108-96*v/top;
 const text=curves.map(c=>c.label+" "+c.values[at].toFixed(5)).join(", ");
 return <svg className="live-curves" style={{direction:"ltr"}} viewBox="0 0 300 120" role="img" aria-label={t("Error for each k. Now: ","ہر k کی غلطی۔ اب: ")+text}>
   <path d="M12 108H288" stroke="currentColor" opacity=".35"/>
   <line x1={x(at)} x2={x(at)} y1="8" y2="108" stroke="currentColor" strokeDasharray="4 3" opacity=".6"/>
   {curves.map((c,j)=><g key={c.label}>
     <polyline fill="none" stroke={j===0?"var(--story-accent, #4285ee)":"currentColor"} strokeWidth="2" strokeDasharray={j===0?undefined:"6 3"} points={c.values.map((v,i)=>x(i)+","+y(v)).join(" ")}/>
     <circle cx={x(at)} cy={y(c.values[at])} r="4.5" fill={j===0?"var(--story-accent, #4285ee)":"currentColor"}/>
   </g>)}
 </svg>
}

export function RulerChart({ruler,t}:{ruler:NonNullable<ReturnType<(typeof experiments)[string]>["ruler"]>;t:(e:string,u:string)=>string}){
 const x=(v:number)=>16+268*v/ruler.max;
 const near=ruler.nearest[0];
 return <><Suspense fallback={null}><NearestWorld ruler={ruler}/></Suspense><svg className="live-ruler" style={{direction:"ltr"}} viewBox="0 0 300 70" role="img"
   aria-label={t("Number line. Examples at ","نمبر لائن۔ مثالیں ")+ruler.marks.map(m=>m[1]+" "+m[0]).join(", ")+t(". New value ",". نئی قدر ")+ruler.now+(near===undefined?t(". Tie",". برابری"):t(". Nearest ",". قریب ترین ")+near)}>
   <path d="M16 40H284" stroke="currentColor" opacity=".4"/>
   {near!==undefined&&<line x1={x(ruler.now)} x2={x(near)} y1="40" y2="40" stroke="var(--story-accent, #4285ee)" strokeWidth="4" className="live-link"/>}
   {ruler.marks.map(([v,label,g])=><g key={v}>
     {g===0?<circle cx={x(v)} cy="40" r="7" fill="currentColor"/>:<rect x={x(v)-7} y="33" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5"/>}
     <text x={x(v)} y="64" textAnchor="middle" fontSize="11" fill="currentColor">{label}</text>
   </g>)}
   <path className="live-pointer" d={"M"+(x(ruler.now)-6)+" 19h12l-6 12z"} fill="var(--story-accent, #4285ee)"/>
   <text x={x(ruler.now)} y="14" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">{ruler.now}</text>
 </svg></>
}
