import { useRef, useState } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { assignTable, makeCollection, type Collection } from "../dataset-builder/collection";
import { saveDataset, chooseTrainingMode, selectTrainingDataset, type TrainingMode } from "../dataset-builder/store";
import { prepareSplit } from "../dataset-builder/quick-import";
import { projectDataset } from "./project-datasets";
import "./algorithm-lab.css";
export function ProjectLibrary({onSaved}:{onSaved:(dataset:Collection)=>void}){
 const {language}=useInterfaceLanguage();const t=(en:string,ur:string)=>language==="ur"?ur:en;
 const [busy,setBusy]=useState(""),[message,setMessage]=useState("");
 const lock=useRef(false);
 const projects=[{id:"iris",mode:"classification" as TrainingMode,title:t("Recognise a flower","پھول پہچانیں"),goal:t("Learn from real flower measurements, then predict its species.","پھول کی اصل پیمائش سے سیکھیں، پھر قسم بتائیں۔"),steps:t("150 rows · 4 measurements · classification","۱۵۰ قطاریں · ۴ پیمائش · درجہ بندی"),source:"https://archive.ics.uci.edu/dataset/53/iris"},{id:"seeds",mode:"clustering" as TrainingMode,title:t("Discover seed groups","بیجوں کے گروہ ڈھونڈیں"),goal:t("Group wheat seeds by their shape. Compare groups with the known varieties afterwards.","گندم کے بیج شکل سے بانٹیں۔ بعد میں اصل اقسام سے موازنہ کریں۔"),steps:t("210 rows · 7 measurements · clustering","۲۱۰ قطاریں · ۷ پیمائش · گروہ بندی"),source:"https://archive.ics.uci.edu/dataset/236/seeds"},{id:"yacht",mode:"regression" as TrainingMode,title:t("Predict boat resistance","کشتی کی مزاحمت بتائیں"),goal:t("Use real boat experiments to predict water resistance. Check how far predictions miss.","کشتی کے اصل تجربات سے پانی کی مزاحمت بتائیں۔ پیش گوئی کی غلطی جانچیں۔"),steps:t("308 rows · 6 measurements · regression","۳۰۸ قطاریں · ۶ پیمائش · ریگریشن"),source:"https://archive.ics.uci.edu/dataset/243/yacht+hydrodynamics"}];
 async function start(id: string, mode: TrainingMode) {
   if (lock.current) return;
   lock.current = true;
   setBusy(id);
   setMessage("");
   try {
     const table = projectDataset(id);
     const base = makeCollection(table.title ?? id, "table");
     const data = mode === "classification"
       ? prepareSplit(assignTable(base, table.columns, table.rows, table.target))
       : {
           ...base,
           columns: table.columns,
           target: table.target,
           featureColumns: table.columns.map((_, index) => index).filter(index => index !== table.target),
           examples: table.rows.map((values, index) => ({ id: crypto.randomUUID(), name: String(index + 1), label: "", values })),
         };
     const dataset = { ...data, provenance: { source: table.source, credit: table.credit, synthetic: false, changes: table.changes } };
     await saveDataset(dataset);
     chooseTrainingMode(mode);
     selectTrainingDataset(dataset.id);
     onSaved(dataset);
     window.location.hash = "#/image-training";
   } catch {
     setMessage(t("Could not save this project on this device. Check available storage and try again.", "پروجیکٹ محفوظ نہیں ہوا۔ خالی جگہ چیک کریں اور دوبارہ کوشش کریں۔"));
   } finally {
     lock.current = false;
     setBusy("");
   }
 }
 return <details className="project-library" open><summary>{t("Start a real mini-project","اصل چھوٹا پروجیکٹ شروع کریں")}</summary><p>{t("Choose a project to open Training Lab with its example data. These projects work offline.","ایک کلک سے ڈیٹا ورک اسپیس میں آتا ہے۔ کوڈ یا الگ ویب سائٹ ضروری نہیں۔ محفوظ ہونے کے بعد آف لائن ٹرین کریں۔")}</p><div className="project-cards">{projects.map(project=><article key={project.id}><span className="project-mascot" aria-hidden="true">{project.id==="iris"?"✿":project.id==="seeds"?"❋":"◒"}</span><h3>{project.title}</h3><p>{project.goal}</p><small>{project.steps}</small><button type="button" disabled={!!busy} onClick={()=>void start(project.id,project.mode)}>{busy===project.id?t("Bringing your data…","آپ کا ڈیٹا آ رہا ہے…"):t("Get data & start","ڈیٹا لائیں اور شروع کریں")}</button><a href={project.source} target="_blank" rel="noreferrer">{t("UCI source · CC BY 4.0","UCI ماخذ · CC BY 4.0")}</a></article>)}</div>{message&&<p role="alert">{message}</p>}</details>;
}
