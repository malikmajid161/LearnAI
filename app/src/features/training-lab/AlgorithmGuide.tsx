import { ModelDiagram } from "../image-training/ModelDiagram";
import DemoWorker from "./demo-worker.ts?worker&inline";
import { NetworkGraph } from "./NetworkGraph";
import type { NetworkDiagram } from "../../../../packages/widgets/dataset-builder/src/ml";
import { useEffect, useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { algorithms, type AlgorithmId } from "./algorithms";
import type { NumericResult } from "../../../../packages/widgets/dataset-builder/src/numeric";
import "./algorithm-lab.css";
type Demo={graph?:import("../../../../packages/widgets/dataset-builder/src/model-graph").ModelGraph;numeric?:NumericResult;accuracy?:number;scores?:number[];network?:NetworkDiagram;loss?:number[]};
export function AlgorithmGuide({family}:{family?:"supervised"|"unsupervised"}){
 const {language}=useInterfaceLanguage();const t=(en:string,ur:string)=>language==="ur"?ur:en;
 const shown=algorithms.filter(item=>!family||(family==="supervised"?item.family!=="unsupervised":item.family==="unsupervised"));
 const [id,setId]=useState<AlgorithmId>(shown[0].id),[input,setInput]=useState(2),[result,setResult]=useState<Demo|null>(null),[busy,setBusy]=useState(false),[failed,setFailed]=useState(false);
 const worker=useRef<Worker|null>(null),revision=useRef(0);
 const example=useRef<HTMLElement>(null);
 function reset(){revision.current++;worker.current?.terminate();worker.current=null;setResult(null);setBusy(false);setFailed(false);}
 useEffect(()=>()=>{revision.current++;worker.current?.terminate();},[]);
 function compute(selected: AlgorithmId) {
   reset();
   const token = revision.current;
   const fail = () => {
     if (token !== revision.current) return;
     worker.current?.terminate();
     worker.current = null;
     setBusy(false);
     setFailed(true);
   };
   setBusy(true);
   try {
     const active = new DemoWorker();
     worker.current = active;
     active.onerror = fail;
     active.onmessageerror = fail;
     active.onmessage = event => {
       if (token !== revision.current) return;
       if (event.data.type !== "done") return fail();
       active.terminate();
       worker.current = null;
       setBusy(false);
       setResult(event.data);
     };
     active.postMessage({ id: selected, input });
   } catch {
     fail();
   }
 }
 function choose(selected: AlgorithmId) {
   setId(selected);
   compute(selected);
   example.current?.scrollIntoView?.({ block: "start" });
   example.current?.focus({ preventScroll: true });
 }
 const fmt=(value:number|undefined|null)=>value==null?t("Undefined","غیر متعین"):value.toFixed(4);
 return <details className="algorithm-guide"><summary>{t("Learn the algorithms · explanations & live examples","الگورتھم سیکھیں · وضاحت اور عملی مثالیں")}</summary>
 <p>{t("Supervised learning uses known answers: classification predicts a category, regression predicts a number. Unsupervised learning explores inputs without answer labels. Each example below runs the same offline algorithms as the training workspace.","نگرانی میں سیکھنے میں معلوم جواب ملتے ہیں: درجہ بندی زمرہ اور ریگریشن نمبر بتاتی ہے۔ غیر نگرانی میں جواب کے لیبل نہیں ہوتے۔ نیچے ہر مثال ٹریننگ ورک اسپیس والا اصل آف لائن الگورتھم چلاتی ہے۔")}</p>
 <div className="algorithm-cards">{shown.map(item=><article key={item.id}><h3>{item.name[language]}</h3><p><strong>{item.family==="classification"?t("Supervised · category","نگرانی · زمرہ"):item.family==="regression"?t("Supervised · number","نگرانی · نمبر"):t("Unsupervised","غیر نگرانی")}</strong></p><p>{item.explanation[language]}</p><p>{item.example[language]}</p><p>{item.caution[language]}</p><button type="button" onClick={()=>choose(item.id)}>{t("Choose for live example","عملی مثال کے لیے چنیں")}</button></article>)}</div>
 <section className="algorithm-example" ref={example} tabIndex={-1}><h3>{t("Try a computed example","حساب والی مثال آزمائیں")}</h3>
 <label>{t("Example algorithm","مثال کا الگورتھم")}<select value={id} onChange={event=>{reset();setId(event.target.value as AlgorithmId);}}>{shown.map(item=><option key={item.id} value={item.id}>{item.name[language]}</option>)}</select></label>
 <p>{t("Synthetic practice data: small measurements form group A, large measurements form group B. Classifiers learn from 32 labelled examples and test on two unseen examples. Regression uses a numeric answer y = 2x + 3; clustering and PCA receive only measurements. These are tiny demonstrations, not evidence of general performance.","فرضی مشقی ڈیٹا: چھوٹی پیمائش گروہ A اور بڑی گروہ B بناتی ہے۔ درجہ بندی میں ۳۲ لیبل والی مثالوں سے سیکھ کر دو نئی مثالوں پر ٹیسٹ ہوتا ہے۔ ریگریشن کا جواب y = 2x + 3 ہے؛ گروہ بندی اور PCA کو صرف پیمائش ملتی ہے۔ یہ چھوٹی مثالیں ہیں، عمومی کارکردگی کا ثبوت نہیں۔")}</p>
 <label>{t("Measurement to try (0–10)","آزمانے کی پیمائش (۰ تا ۱۰)")}<input type="range" min={0} max={10} step={.1} value={input} onChange={event=>{reset();setInput(Number(event.target.value));}}/><output>{input}</output></label>
 <p>{t("Predict the result first. Then run it, change the measurement and run again. For numeric algorithms this changes the first data row; for classifiers it changes the new example to predict.","پہلے نتیجے کا اندازہ لگائیں۔ پھر چلائیں، پیمائش بدلیں اور دوبارہ چلائیں۔ عددی الگورتھم میں پہلی قطار بدلتی ہے؛ درجہ بندی میں نئی مثال بدلتی ہے۔")}</p>
 <button type="button" disabled={busy} onClick={()=>compute(id)}>{busy?t("Computing…","حساب ہو رہا ہے…"):t("Run real example","اصل مثال چلائیں")}</button>
 {failed&&<p role="alert">{t("Computation failed. Try again.","حساب نہیں ہوا۔ دوبارہ کوشش کریں۔")}</p>}
 {result?.graph && <ModelDiagram graph={result.graph} labels={["A","B"]} ur={language==="ur"} features={[{name:t("Input","ان پٹ"),minimum:0,scale:10}]} />}
 {result?.network && <NetworkGraph network={result.network} labels={["A", "B"]} loss={result.loss} />}
 {result&&<div role="status">{result.scores?<><p>{t("New example prediction","نئی مثال کی پیش گوئی")}: {result.scores[0]>=result.scores[1]?"A":"B"}</p><p>{t("Model scores (not guarantees)","ماڈل اسکور (ضمانت نہیں)")}: A {fmt(result.scores[0])} · B {fmt(result.scores[1])}</p><p>{t("Measured accuracy on two unseen examples","دو نئی مثالوں پر ناپی گئی درستگی")}: {((result.accuracy??0)*100).toFixed(0)}%</p></>:result.numeric?.kind==="linear_regression"?<><p>MAE {fmt(result.numeric.mae)} · R² {fmt(result.numeric.r2)}</p><p>{t("First held-out actual / predicted answer","پہلا ٹیسٹ جواب / پیش گوئی")}: {fmt(result.numeric.actual?.[0])} / {fmt(result.numeric.predictions?.[0])}</p></>:result.numeric?.kind==="pca"?<><p>{t("Explained variance","وضاحت شدہ تغیر")}: {result.numeric.explained?.map(value=>(value*100).toFixed(2)+"%").join(" · ")}</p><p>{t("First row projection","پہلی قطار کے نئے نقاط")}: {result.numeric.projection?.[0].map(value=>fmt(value)).join(", ")}</p></>:<><p>{t("Groups found","ملنے والے گروہ")}: {new Set(result.numeric?.labels?.filter(value=>value>=0)).size} · {t("Noise rows","شور والی قطاریں")}: {result.numeric?.noise??0}</p><p>Silhouette: {fmt(result.numeric?.silhouette)}</p><p>{t("First row group (−1 means noise)","پہلی قطار کا گروہ (−۱ شور ہے)")}: {result.numeric?.labels?.[0]}</p></>}</div>}
 <a href="#/image-training">{t("Train with your own dataset","اپنے ڈیٹا سیٹ پر ٹرین کریں")}</a></section></details>;
}
