import {lazy,Suspense,useState} from "react";
import {useInterfaceLanguage} from "../../InterfaceLanguage";
import {experiments,isolateNumbers} from "./experiments";
import {CurveChart,RulerChart} from "./ExperimentView";
import {sceneDepth} from "./scene-depth";
import {cities} from "./cities";
import {inspectFruit} from "./LessonLab";
import {WorkedExample} from "./WorkedExample";
import {Crossing} from "./Crossing";
import "./moment.css";
const Scan=lazy(()=>import("./ScanScene").then(x=>({default:x.ScanScene})));
const Leaf=lazy(()=>import("./LeafLight"));
export const cues:Record<string,string>={l11:"c1.5",l12:"c1.6",l13:"c2.2",l20:"c3.2",l21:"c3.2",l22:"c3.2",l23:"c1.2",l31:"c3.1",l32:"c3.1",l33:"c3.1",l41:"c4.1",l42:"c6.1",l43:"c6.1"};
const points=[[50,15],[30,31],[70,31],[22,48],[78,48],[50,52],[34,66],[66,66],[50,80],[50,35]];
export const targets:Record<string,[number,string,string]>={
 l11:[3,"Hide three clues. The scanner needs eight visible points.","تین نشان چھپائیں۔ شناخت کے لیے آٹھ نظر آنے چاہئیں۔"],
 l12:[7,"Build a queue that first reaches the 20 second limit.","اتنی گاڑیاں لائیں کہ پہلی بار بیس سیکنڈ کی حد پوری ہو۔"],
 l13:[4,"Balance the two topics in eight views.","آٹھ ویڈیوز میں دونوں موضوع برابر کریں۔"],
 l20:[6,"Count enough visitors to forecast 18 in half an hour.","اتنے لوگ گنیں کہ آدھے گھنٹے کا اندازہ 18 بنے۔"],
 l21:[1,"Choose the field you can total.","وہ خانہ چنیں جس کی قدریں جمع کر سکتے ہیں۔"],
 l22:[0,"Label the silver drinks can by container type.","مشروب کے ڈبے کو قسم کے مطابق لیبل دیں۔"],
 l23:[3,"Find the first shade level that hides the leaf from the detector.","سائے کی پہلی سطح ڈھونڈیں جہاں مشین پتّا نہ پہچانے۔"],
 l31:[6,"Find a ball equally near both trays.","دونوں ٹرے سے برابر فاصلے والی گیند تلاش کریں۔"],
 l32:[0,"Replace every repeated pair with fresh test photos.","ہر دہرائی جوڑی کو نئی تصاویر سے بدلیں۔"],
 l33:[4,"Find a page midway between both groups.","دونوں گروہوں کے درمیان والا صفحہ چنیں۔"],
 l41:[45,"Catch all damage with only one false alarm.","صرف ایک اچھا آم روک کر تمام خراب آم پکڑیں۔"],
 l42:[55,"Pass every good mango and miss just one damaged one.","سب اچھے آم گزاریں اور صرف ایک خراب گزرنے دیں۔"],
 l43:[0,"Find the lowest dashed validation error.","ٹوٹی لکیر کی سب سے کم غلطی تلاش کریں۔"],
 l51:[2,"Open the valve with the smallest weight.","کم ترین وزن سے پانی کھولیں۔"],
 l52:[5,"Reach four in one step.","ایک قدم میں چار تک پہنچیں۔"],
 l61:[80,"Blend the centre into its neighbours.","درمیانی خانہ باقی جیسا کریں۔"],
 l62:[40,"Remove the edge by matching brightness.","چمک برابر کر کے کنارہ مٹائیں۔"],
 l81:[4,"Make both words equally likely.","دونوں لفظوں کا امکان برابر کریں۔"],
 l82:[2,"Find the day without evidence.","وہ دن تلاش کریں جس کی اطلاع نہیں۔"],
 l91:[9,"Find the rarest word ticket.","سب سے کم آنے والے لفظ کی پرچی چنیں۔"],
 l92:[3,"Complete the invitation brief.","دعوت کی ہدایات مکمل کریں۔"],
 l93:[3,"Repair both parts of the poster.","پوسٹر کے دونوں حصے درست کریں۔"],
 l101:[9,"Close the accuracy gap.","درستگی کا فرق ختم کریں۔"],
 l102:[3,"Remove all private fields.","ذاتی معلومات ہٹائیں۔"],
 l103:[3,"Find an independent source.","آزاد ماخذ تلاش کریں۔"]
};
export function LiveMoment({prefix:id,resume}:{prefix:string;resume:()=>void}){
 const {language}=useInterfaceLanguage(),ur=language==="ur";
 const t=(e:string,u:string)=>ur?u:e;
 const [v,set]=useState<number>();
 const [locked,lock]=useState(false);
 const [mask,hide]=useState<number[]>([]);
 const [drive,run]=useState(0);
 const [mode,show]=useState<"play"|"help"|"quiz">("play");
 const [cityId,setCity]=useState(cities[0].id),city=cities.find(c=>c.id===cityId)??cities[0];
 const build=experiments[id],fruit=id==="l41"||id==="l42";
 const n=v??(fruit?46:id==="l11"?0:id==="l22"?1:id==="l43"?1:build(0,t).start);
 const data=build?.(n,t);
 const [goal,en,u]=targets[id];
 const values=data?.curves?.[1].values;
 const scan=id==="l11";
 const win=scan?locked&&n===2:v!==undefined&&(values?values[n-1]===Math.min(...values):n===goal);
 const mango=fruit?inspectFruit(n):null;
 const pick=(a:number,label:string|number,style?:React.CSSProperties)=><button type="button" key={a} style={style} aria-pressed={a===n} onClick={()=>set(a)}>{label}</button>;
 const pair=(minus:string,plus:string)=><><button disabled={!n} onClick={()=>{run(0);set(n-1)}}>− {minus}</button><strong>{n}</strong><button disabled={n===data.max} onClick={()=>{run(0);set(n+1)}}>+ {plus}</button></>;
 const step=win?t("The phone unlocked again!","فون دوبارہ کھل گیا!"):locked?t("Tap an orange dot to bring it back.","ایک نارنجی نشان دبا کر واپس لائیں۔"):t("Tap "+(3-n)+" glowing "+(n===2?"dot":"dots")+" to hide them.",(3-n)+" روشن نشان دبا کر چھپائیں۔");
 const feedback=win?t("8 clues are visible again. That’s enough to unlock.","آٹھ نشان دوبارہ نظر آئے۔ فون کھلنے کے لیے اتنے کافی ہیں۔"):locked?t("Only "+(10-n)+" clues visible. The phone needs 8 to unlock.","صرف "+(10-n)+" نشان نظر آ رہے ہیں۔ فون کھولنے کے لیے 8 چاہئیں۔"):t("The phone is unlocked. It needs at least 8 visible clues.","فون کھلا ہے۔ کم از کم 8 نشان نظر آنے چاہئیں۔");
 const result=mango?t("Correct ","درست ")+mango.correct+"/10 · "+t("False alarms ","غلط روک ")+mango.falseAlarms+" · "+t("Missed ","رہ گئے ")+mango.missed:data.result;
 return <div className="moment" data-lesson={id} role="group" aria-label={t("Live experiment","عملی تجربہ")} dir={ur?"rtl":"ltr"} onKeyDown={e=>{e.stopPropagation();if(e.key==="Escape")resume()}}>
 <div className="moment-top"><button onClick={()=>show(mode==="play"?"help":"play")}>{mode==="play"?t("How it works","طریقہ"):t("Back","واپس")}</button>
 <button className="moment-next" onClick={resume}>{t("Continue","جاری رکھیں")} ▶</button></div>
 {mode==="quiz"?<WorkedExample prefix={id}/>:mode==="help"?<div className="moment-help"><strong>{data?.title??t("Mango inspection","آموں کی جانچ")}</strong><p>{data?.lesson??t("Brown marks mean damage. Fruit at or above the selected score is stopped. Compare mistakes on both sides.","بھورا نشان خرابی ہے۔ چنی ہوئی حد یا زیادہ پر آم رکتا ہے۔ دونوں طرف غلطیاں دیکھیں۔")}</p><p>{data?.why}</p></div>:<>
 <strong className="moment-goal" data-win={win||undefined}>{scan?step:win?"★ "+t("Challenge complete","مقصد پورا ہوا"):ur?u:en}</strong>
 <div className="moment-scene">
 {win&&<span className="moment-burst" aria-hidden="true">{Array.from({length:18},(_,i)=><i key={i} style={{"--a":i*20+"deg","--d":58+(i%3)*24+"px","--c":["#ffd23f","#3ddc97","#4da3ff"][i%3]} as React.CSSProperties}/>)}</span>}
 {id==="l11"?<div className="scan-unit" dir="ltr"><div className="scan-face">
 <Suspense fallback={null}><Scan/></Suspense>
 {points.map(([x,y],i)=><button key={i} aria-label={t("Clue ","نشان ")+(i+1)} disabled={win||(locked&&!mask.includes(i))} aria-pressed={mask.includes(i)} style={{left:x+"%",top:y+"%"}} onClick={()=>{
 const next=mask.includes(i)?mask.filter(a=>a!==i):[...mask,i];hide(next);set(next.length);if(next.length>=3)lock(true)
 }}/>)}</div><strong>{10-n}/10</strong></div>:
 id==="l12"?<Crossing key={drive+"-"+n} count={n} drive={drive>0} rtl={ur} depth={sceneDepth(id)} city={city} caption={[t("AI counts ","اے آئی کی گنتی: "),t(" vehicles"," گاڑیاں")]}/>:
 id==="l23"?<Suspense fallback={null}><Leaf shade={n}/></Suspense>:
 data?.ruler?<div className="ruler-stack"><RulerChart ruler={data.ruler} t={t}/></div>:data?.curves?<CurveChart curves={data.curves} at={n-1} t={t}/>:
 mango?<div className="mango-batch">{mango.rows.map(r=><span key={r.score} data-bad={r.damaged} data-stop={r.flag}>{r.score}</span>)}</div>:
 data?.pixels?<div className="live-pixels" dir="ltr">{data.pixels.map((x,i)=><span key={i} style={{background:"rgb("+[x,x,x]+")",color:x>118?"black":"white"}}>{x}</span>)}</div>:
 data?.line?<svg viewBox="0 0 300 120"><path d="M10 60H290" stroke="white" strokeDasharray="4 4"/><polyline fill="none" stroke="#4ce5d3" strokeWidth="3" points={data.line.map((x,i)=>[12+46*i,80-5*x].join(",")).join(" ")}/></svg>:
 id==="l20"?<div><div className="crowd">{Array.from({length:n},(_,i)=><i key={i}/>)}</div>{t("Visitors · ","افراد · ")}{n}</div>:
 data?.bars?<div className="moment-bars">{data.bars.map(([s,x,m])=><div key={s}>{s} · {x}<i style={{width:100*x/m+"%"}}/></div>)}</div>:<div className="moment-paper">{result}</div>}
 </div>
 {id==="l12"&&<div className="city-bar"><div className="city-pick" role="group" aria-label={t("Choose a city","شہر چنیں")}>{cities.map(c=><button key={c.id} type="button" aria-pressed={c.id===cityId} onClick={()=>{setCity(c.id);run(0)}}>{ur?c.ur:c.en}</button>)}</div><p className="city-story">{ur?city.storyUr:city.storyEn}</p></div>}
 <div className="moment-action">
 {id==="l11"?null:data?.options?data.options.map((x,i)=>pick(i,x)):
 id==="l12"?<>{pair(t("Car","گاڑی"),t("Car","گاڑی"))}<button disabled={!n} onClick={()=>{set(n);run(d=>d+1)}}>{t("Run light","سگنل چلائیں")} ▶</button></>:
 id==="l31"||id==="l33"?<div className="pick-tray" dir="ltr">{Array.from({length:data.max+1},(_,i)=>pick(i,i))}</div>:
 id==="l20"?pair(t("Undo","واپس"),t("Visitor","فرد")):
 id==="l23"?[0,1,2,3,4,5].map(i=>pick(i,i+(i===0?" ☀":i===5?" ☁":""))):
 id==="l32"?pair(t("Replace pair","نئی جوڑی"),t("Duplicate","نقل")):
 id==="l102"?pair(t("Restore","واپس"),t("Redact","ہٹائیں")):
 id==="l92"?pair(t("Undo","واپس"),t("Add detail","تفصیل")):
 id==="l61"||id==="l62"?[0,40,80,150,200,255].map(x=>pick(x,x,{background:"rgb("+[x,x,x]+")",color:x>118?"black":"white"})):
 fruit?[30,45,46,55,73].map(x=>pick(x,"≥ "+x)):
 id==="l13"||id==="l81"?Array.from({length:8},(_,i)=><button key={i} aria-label={t("Swap choice ","انتخاب بدلیں ")+(i+1)} onClick={()=>{
 const next=mask.includes(i)?mask.filter(a=>a!==i):[...mask,i];
 hide(next);set(Array.from({length:8},(_,j)=>j).filter(j=>(j<data.start)!==next.includes(j)).length)
 }}>{(i<data.start)!==mask.includes(i)?(id==="l13"?"🏏":"9"):(id==="l13"?"🎨":"10")}</button>):
 id==="l91"?Array.from({length:10},(_,i)=>pick(i,i)):
 id==="l51"?[0,1,2,3,4,5].map(i=>pick(i,"×"+i)):
 <label>{data.control} · {n}<input type="range" min={data.min??0} max={data.max} value={n} dir="ltr" onChange={e=>set(+e.target.value)}/></label>}
 </div>
 <div className="moment-feedback" dir={id==="l12"||id==="l20"?"ltr":undefined} role="status">{scan?feedback:<>{win?t("✓ Solved · ","✓ کامیاب · "):""}{id==="l23"?t("Brightness ","چمک ")+(180-30*n)+t(" · Minimum 100 · "," · کم از کم 100 · "):""}{data?.bars||data?.ruler||data?.line||data?.pixels||mango?isolateNumbers(result,ur):win?t("Goal reached","ہدف پورا ہوا"):v!==undefined?t("Try another choice","دوسرا انتخاب آزمائیں"):""}</>}</div>
 {v!==undefined&&<div className="moment-bottom"><button onClick={()=>{set(undefined);hide([]);run(0);lock(false)}}>↺ {t("Reset","دوبارہ")}</button>{(!scan||win)&&<button onClick={()=>show("quiz")}>{t("Quick question","مختصر سوال")} →</button>}</div>}
 </>}
 </div>
}
