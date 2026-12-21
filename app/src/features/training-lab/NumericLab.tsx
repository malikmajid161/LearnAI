import NumericWorker from "./numeric-worker.ts?worker&inline";
import { finishLab } from "./workspace-scroll";
import "./numeric-lab.css";
import { ResultCharts } from "./ResultCharts";
import { TrainingTrace, type TrainingEvent } from "./TrainingTrace";
import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import type { Collection } from "../dataset-builder/collection";
import type { NumericAlgorithm, NumericResult } from "../../../../packages/widgets/dataset-builder/src/numeric";
import { predictRegression } from "../../../../packages/widgets/dataset-builder/src/numeric";
import { algorithms } from "./algorithms";
export function NumericLab({dataset,preferredKind="kmeans"}:{dataset:Collection|null;preferredKind?:NumericAlgorithm}) {
 const {language}=useInterfaceLanguage();const t=(en:string,ur:string)=>language==="ur"?ur:en;
 const [newValues,setNewValues]=useState<Record<number,string>>({}),[prediction,setPrediction]=useState<number|null>(null);
 const [events,setEvents]=useState<TrainingEvent[]>([]);
 const [kind,setKind]=useState<NumericAlgorithm>(preferredKind),[features,setFeatures]=useState<number[]>([]),[target,setTarget]=useState(-1);
 const [clusters,setClusters]=useState(2),[epsilon,setEpsilon]=useState(.6),[minimum,setMinimum]=useState(4),[components,setComponents]=useState(2);
 const [result,setResult]=useState<NumericResult|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const worker=useRef<Worker|null>(null),revision=useRef(0);
 const columns=dataset?.kind==="table"?dataset.columns??[]:[];
 function reset(){revision.current++;worker.current?.terminate();worker.current=null;setBusy(false);setResult(null);setError("");setEvents([]);setNewValues({});setPrediction(null);}
 useEffect(()=>{reset();setKind(preferredKind);setFeatures(dataset?.kind==="table"?(dataset.featureColumns??(dataset.columns??[]).map((_,index)=>index).filter(index=>index!==dataset.target&&dataset.examples.every(example=>!!example.values?.[index]?.trim()&&Number.isFinite(Number(example.values[index]))))).slice(0,12):[]);setTarget(dataset?.target??-1);return()=>{revision.current++;worker.current?.terminate();};},[dataset?.id,dataset?.version,preferredKind]);
 const numericColumn=(index:number)=>!!dataset?.examples.length&&dataset.examples.every(example=>!!example.values?.[index]?.trim()&&Number.isFinite(Number(example.values[index])));
 const choices=features.filter(index=>numericColumn(index)&&(kind!=="linear_regression"||index!==target));
 function run(){if(!dataset||busy)return;reset();const token=revision.current;
 try {
  if(dataset.kind!=="table"||dataset.examples.length<3||dataset.examples.length>600||!choices.length||choices.length>12)throw Error("data");
  const number=(value:string|undefined)=>{if(value===undefined||!value.trim()||!Number.isFinite(Number(value)))throw Error("value");return Number(value);};
  const rows=dataset.examples.map(example=>choices.map(index=>number(example.values?.[index])));
  if(kind==="linear_regression"&&target<0)throw Error("target");
  const answers=kind==="linear_regression"?dataset.examples.map(example=>number(example.values?.[target])):undefined;
  const active=new NumericWorker();worker.current=active;setBusy(true);
  const failed=()=>{if(token!==revision.current)return;setBusy(false);setError(t("Could not compute. Check numeric values, non-empty columns and settings.","حساب نہیں ہوا۔ درست اعداد، خالی کالم اور ترتیبات جانچیں۔"));active.terminate();};
  active.onerror=failed;active.onmessage=event=>{if(token!==revision.current)return;if(event.data.type==="trace"){setEvents(items=>[...items,event.data].slice(-150));return;}if(event.data.type!=="done"){failed();return;}setResult(event.data.result);setBusy(false);active.terminate();};
  active.postMessage({kind,rows,options:{target:answers,clusters,epsilon,minimum,components,seed:42}});
 }catch{setError(t("Choose 1–12 numeric input columns and 3–600 rows. Regression also needs a numeric answer column. Empty or non-numeric cells must be fixed; no rows are silently skipped.","۱ تا ۱۲ عددی ان پٹ کالم اور ۳ تا ۶۰۰ قطاریں چنیں۔ ریگریشن میں عددی جواب بھی ضروری ہے۔ خالی یا غیر عددی خانے درست کریں؛ کوئی قطار خاموشی سے نہیں چھوڑی جاتی۔"));}}
 const fmt=(value:number|undefined|null)=>value==null?t("Undefined","غیر متعین"):Number.isFinite(value)?value.toFixed(4):t("Undefined","غیر متعین");
 return <section className="algorithm-lab dataset-panel numeric-lab"><h2>{t("Numeric regression & unsupervised learning","عددی ریگریشن اور غیر نگرانی میں سیکھنا")}</h2>
 <p>{t("Uses your selected CSV dataset. Labels and saved classification splits are not needed for unsupervised learning. Select only meaningful measurements; leave out IDs and answer columns. Limits: 600 rows, 12 inputs.","منتخب CSV استعمال ہوتا ہے۔ غیر نگرانی کے لیے لیبل اور درجہ بندی کی تقسیم ضروری نہیں۔ صرف متعلقہ پیمائش چنیں؛ شناختی نمبر اور جواب شامل نہ کریں۔ حد: ۶۰۰ قطاریں، ۱۲ ان پٹ۔")}</p>
 {!columns.length?<p>{t("Choose a CSV dataset above, or make one in Dataset Builder.","اوپر CSV ڈیٹا سیٹ چنیں یا ڈیٹا سیٹ بلڈر میں بنائیں۔")}</p>:<>
 <p><strong>{dataset?.name}</strong> · {dataset?.examples.length} {t("rows","قطاریں")}</p>
 <label>{t("Algorithm","الگورتھم")}<select value={kind} onChange={event=>{reset();setKind(event.target.value as NumericAlgorithm);}}>{algorithms.filter(item=>item.family!=="classification").map(item=><option key={item.id} value={item.id}>{item.name[language]}</option>)}</select></label>
 <p>{algorithms.find(item=>item.id===kind)?.explanation[language]}</p>
 {kind==="linear_regression"&&<label>{t("Numeric answer column","عددی جواب کا کالم")}<select value={target} onChange={event=>{reset();setTarget(Number(event.target.value));}}><option value={-1}>{t("Choose answer","جواب چنیں")}</option>{columns.map((column,index)=>numericColumn(index)?<option key={index} value={index}>{column}</option>:null)}</select></label>}
 <fieldset className="numeric-measurements"><legend>{t("Input measurements","ان پٹ پیمائش")}</legend><div className="algorithm-features">{columns.map((column,index)=><label key={index}><input type="checkbox" checked={choices.includes(index)} disabled={(kind==="linear_regression"&&index===target)||!numericColumn(index)} onChange={event=>{reset();setFeatures(values=>event.target.checked?[...values,index]:values.filter(value=>value!==index));}}/>{column}</label>)}</div></fieldset>
 {kind==="kmeans"&&<label>{t("Number of groups (k)","گروہوں کی تعداد (k)")}<input type="number" min={2} max={12} value={clusters} onChange={event=>{reset();setClusters(Number(event.target.value));}}/></label>}
 {kind==="dbscan"&&<><label>{t("Neighbourhood radius (standardised units)","پڑوس کا فاصلہ (معیاری اکائیاں)")}<input type="number" min={.01} step={.1} value={epsilon} onChange={event=>{reset();setEpsilon(Number(event.target.value));}}/></label><label>{t("Minimum neighbours (including self)","کم از کم پڑوسی (خود سمیت)")}<input type="number" min={2} value={minimum} onChange={event=>{reset();setMinimum(Number(event.target.value));}}/></label></>}
 {kind==="pca"&&<label>{t("Components to keep","محفوظ کمپوننٹ")}<input type="number" min={1} max={12} value={components} onChange={event=>{reset();setComponents(Number(event.target.value));}}/></label>}
 <p className="lab-action-hint">{t("Predict what will happen, then compute. Change one input or setting and compare.","پہلے نتیجے کا اندازہ لگائیں، پھر حساب کریں۔ ایک ان پٹ یا ترتیب بدل کر موازنہ کریں۔")}</p>
 <button className="numeric-compute primary" type="button" disabled={busy||!choices.length} onClick={run}>{busy?t("Computing…","حساب ہو رہا ہے…"):t("Compute real results","اصل نتائج نکالیں")}</button>{busy&&<button type="button" onClick={reset}>{t("Cancel","منسوخ کریں")}</button>}
 </>}
 <TrainingTrace events={events} busy={busy} />
 {error&&<p role="alert">⚠ {error}</p>}
 {result&&<div className="numeric-results" role="status"><h3>{t("Computed results","حساب شدہ نتائج")}</h3>
 <ResultCharts result={result} inputs={choices.map(index=>columns[index])}/>
 {result.kind==="linear_regression"?<><p>{t("Seeded 70% training / 30% unseen test split. Scaling is fitted on training rows only.","مقررہ سیڈ سے ۷۰٪ ٹریننگ اور ۳۰٪ نیا ٹیسٹ ڈیٹا۔ پیمانہ صرف ٹریننگ سے سیکھا جاتا ہے۔")} {result.trainSize} / {result.testSize}</p><p>MAE: {fmt(result.mae)} · MSE: {fmt(result.mse)} · R²: {fmt(result.r2)}</p><div className="dataset-table-scroll"><table><thead><tr><th>{t("Data row","ڈیٹا قطار")}</th><th>{t("Actual answer","اصل جواب")}</th><th>{t("Prediction","پیش گوئی")}</th></tr></thead><tbody>{result.predictions?.slice(0,30).map((value,index)=><tr key={index}><td>{(result.testIndices?.[index]??index)+1}</td><td>{fmt(result.actual?.[index])}</td><td>{fmt(value)}</td></tr>)}</tbody></table></div></>:result.kind==="pca"?<><p>{t("Explained variance per component (standardised inputs)","ہر کمپوننٹ میں وضاحت شدہ تغیر (معیاری ان پٹ)")}: {result.explained?.map(value=>(value*100).toFixed(2)+"%").join(" · ")}</p><p>{t("PCA coordinates are a projection, not predicted categories.","PCA کے نقاط نئی جہتوں میں ڈیٹا ہیں، پیش گوئی کیے گئے زمرے نہیں۔")}</p></>:<><p>{t("Groups found","ملنے والے گروہ")}: {new Set(result.labels?.filter(label=>label>=0)).size} · {t("Noise rows","شور والی قطاریں")}: {result.noise??0}</p><p>{result.inertia!==undefined&&<>Inertia: {fmt(result.inertia)} · </>}Silhouette: {fmt(result.silhouette)}</p><p>{t("Silhouette ranges from −1 to 1; larger means better separation. Noise is excluded. It is undefined with fewer than two groups or all singleton groups. This is not accuracy.","سلہوٹ منفی ۱ سے ۱ تک ہے؛ بڑا اسکور بہتر علیحدگی بتاتا ہے۔ شور شامل نہیں۔ دو سے کم گروہوں یا سب اکیلے گروہوں پر یہ غیر متعین ہے۔ یہ درستگی نہیں۔")}</p></>}
 {result.projection&&<div className="dataset-table-scroll"><table><thead><tr><th>{t("Data row","ڈیٹا قطار")}</th>{result.labels&&<th>{t("Computed group (−1 = noise)","حساب شدہ گروہ (−۱ = شور)")}</th>}<th>{result.kind==="pca"?t("Component coordinates","کمپوننٹ نقاط"):t("First two standardised inputs","پہلے دو معیاری ان پٹ")}</th></tr></thead><tbody>{result.projection.slice(0,30).map((row,index)=><tr key={index}><td>{index+1}</td>{result.labels&&<td>{result.labels[index]}</td>}<td>{row.map(value=>fmt(value)).join(", ")}</td></tr>)}</tbody></table></div>}
 {result.model&&<section className="next-step-card"><h3>{t("Next: predict a new number", "اگلا قدم: نئے نمبر کی پیش گوئی کریں")}</h3><p>{t("Enter measurements for a new example. The trained regression model computes the answer.","نئی مثال کی پیمائش دیں۔ ٹرین کردہ ریگریشن ماڈل جواب نکالتا ہے۔")}</p>{choices.map(index=><label key={index}>{columns[index]}<input type="number" step="any" value={newValues[index]??""} placeholder={t("Enter a new measurement", "نئی پیمائش لکھیں")} onChange={event=>{setNewValues(values=>({...values,[index]:event.target.value}));setPrediction(null);}}/></label>)}<button type="button" onClick={()=>{try{const values=choices.map(index=>{if(!newValues[index]?.trim())throw Error();return Number(newValues[index]);});setPrediction(predictRegression(result.model!,values));}catch{setError(t("Enter a valid number for every measurement.","ہر پیمائش کے لیے درست نمبر دیں۔"));}}}>{t("Predict a number", "نمبر کی پیش گوئی کریں")}</button>{prediction!==null&&<p role="status">{t("Model prediction", "ماڈل کی پیش گوئی")}: <strong>{fmt(prediction)}</strong></p>}</section>}
 <button type="button" className="primary numeric-done" onClick={finishLab}>{t("Done", "مکمل")}</button><p>{t("Tables show the first 30 results; metrics use every applicable row.","جدول پہلے ۳۰ نتائج دکھاتے ہیں؛ پیمائش میں تمام متعلقہ قطاریں شامل ہیں۔")}</p></div>}
 </section>;
}
