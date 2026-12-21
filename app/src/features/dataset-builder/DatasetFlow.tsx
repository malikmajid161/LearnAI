import { downloadCSV } from "./export";
import "../training-lab/algorithm-lab.css";
import { useRef, useState, type DragEvent } from "react";
import { useInterfaceLanguage } from "../../InterfaceLanguage";
import { assignTable, collectionIssues, type Collection } from "./collection";
import { chooseTrainingMode, datasetOwnerKey, saveDataset, selectTrainingDataset } from "./store";
import { datasetMime, sourceMime, importDataFiles, prepareSplit } from "./quick-import";
const practicePhotos = import.meta.glob<string>("./practice-photos/*.jpg", { eager: true, query: "?inline", import: "default" });

export function DatasetFlow({datasets,current,onOpen,onNew}:{datasets:Collection[];current:Collection|null;onOpen:(dataset:Collection)=>void;onNew:()=>void}){
 const {language}=useInterfaceLanguage();const t=(en:string,ur:string)=>language==="ur"?ur:en;
 const [name,setName]=useState(""),[label,setLabel]=useState(""),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[warning,setWarning]=useState(false),[preview,setPreview]=useState(false),[over,setOver]=useState("");const picker=useRef<HTMLInputElement>(null), categoryInput=useRef<HTMLInputElement>(null),lock=useRef(false);
 const types={images:t("Pictures","تصاویر"),table:t("CSV / table","CSV / جدول"),text:t("Text","متن"),audio:t("Sound","آواز")};
 async function update(operation:()=>Promise<Collection>|Collection){if(lock.current)return;lock.current=true;setBusy(true);setMessage("");try{const dataset=await operation();await saveDataset(dataset);onOpen(dataset);setPreview(true);setWarning(false);setMessage(t("Dataset saved. View its data, then drag its card to training.","ڈیٹا سیٹ محفوظ ہے۔ ڈیٹا دیکھیں، پھر اس کا کارڈ ٹریننگ میں لے جائیں۔"));}catch{setWarning(true);setMessage(t("Could not use this data. Check the file type, size and category labels. Nothing was silently skipped.","یہ ڈیٹا استعمال نہیں ہوا۔ فائل کی قسم، سائز اور زمروں کے لیبل دیکھیں۔ کوئی مثال خاموشی سے نہیں چھوڑی گئی۔"));}finally{lock.current=false;setBusy(false);}}
 const photoIds = Array.from({length: 12}, (_, i) => i + 1);
 const [photoStart, setPhotoStart] = useState(() => Math.floor(Math.random() * 12));
 const photoUrl = (id: number) => practicePhotos[`./practice-photos/${id}.jpg`];
 function addPhoto(id: number) {
   if (!label.trim()) {
     setWarning(true);
     setMessage(t("Type a category, then choose or drop the photo again.", "زمرہ لکھیں، پھر تصویر دوبارہ چنیں یا گھسیٹیں۔"));
     categoryInput.current?.focus();
     return;
   }
   if (current && current.kind !== "images") {
     setWarning(true);
     setMessage(t("Select New dataset before adding a photo to this workspace.", "زمرہ لکھیں اور تصویری ڈیٹا سیٹ کھولیں یا نیا بنائیں۔"));
     return;
   }
   const filename = `stock-photo-${id}.jpg`;
   if (current?.examples.some(example => example.name === filename)) {
     setWarning(true);
     setMessage(t("This photo is already in your dataset.", "یہ تصویر پہلے سے ڈیٹا سیٹ میں ہے۔"));
     return;
   }
   void update(async () => {
     const response = await fetch(photoUrl(id));
     if (!response.ok) throw Error("photo");
     const photo = new File([await response.blob()], filename, {type: "image/jpeg"});
     return importDataFiles([photo], name, label, current);
   });
 }
 const receiveFiles=(files:File[])=>update(()=>importDataFiles(files,name,label,current));
 const dragOver=(event:DragEvent,zone:string)=>{event.preventDefault();event.dataTransfer.dropEffect="copy";setOver(zone);};
 function train(dataset:Collection){if((dataset.kind==="table" && dataset.target===undefined) || (dataset.kind!=="table" && collectionIssues(dataset).length)){setWarning(true);setMessage(t("Finish the labels and data checks first. Use at least two categories with five independent examples each; CSV needs an answer column.","پہلے لیبل اور ڈیٹا جانچیں۔ کم از کم دو زمروں میں پانچ الگ مثالیں رکھیں؛ CSV میں جواب کا کالم منتخب کریں۔"));return;}chooseTrainingMode("classification");selectTrainingDataset(dataset.id);window.location.hash="#/image-training";}
 function dropTrain(event:DragEvent){event.preventDefault();setOver("");try{const value=JSON.parse(event.dataTransfer.getData(datasetMime));if(value.owner!==datasetOwnerKey())throw Error("owner");const dataset=datasets.find(item=>item.id===value.id);if(!dataset)throw Error("dataset");train(dataset);}catch{setWarning(true);setMessage(t("Drag one of your saved dataset cards here.","اپنے محفوظ ڈیٹا سیٹ کا کارڈ یہاں لے آئیں۔"));}}
 return <section className="dataset-flow" aria-label={t("Build a dataset by dragging data","ڈیٹا کھینچ کر ڈیٹا سیٹ بنائیں")}>
  <header><h2>{t("Add photos or import a CSV","ڈیٹا ← ڈیٹا سیٹ ← ٹریننگ")}</h2><p>{t("For photos, type a category first. For a CSV, choose the column the model should predict.","اپنی فائلیں ڈیٹا سیٹ باکس میں چھوڑیں۔ محفوظ ڈیٹا سیٹ کو ٹریننگ میں لے جائیں، یا بٹن استعمال کریں۔")}</p></header>
  <div className="dataset-flow-grid">
   <section className="dataset-flow-source"><h3>{t("1 · Your data","۱ · آپ کا ڈیٹا")}</h3><input ref={picker} type="file" multiple accept="image/png,image/jpeg,image/webp,text/csv,.csv,.tsv,.txt,audio/*" hidden onChange={event=>{void receiveFiles(Array.from(event.target.files||[]));event.target.value="";}}/><button type="button" disabled={busy} onClick={()=>picker.current?.click()}>{t("Choose files","فائلیں چنیں")}</button><label>{t("Dataset name (optional)","ڈیٹا سیٹ کا نام (اختیاری)")}<input maxLength={40} value={name} onChange={event=>setName(event.target.value)} placeholder={t("Uses your filename automatically","فائل کا نام خود استعمال ہوگا")}/></label><label>{t("Category for photos, text or sounds","نئی تصاویر، متن یا آوازوں کا زمرہ")}<input ref={categoryInput} maxLength={80} value={label} onChange={event=>setLabel(event.target.value)} placeholder={t("e.g. Healthy leaves","مثلاً صحت مند پتے")}/></label>
   <h4>{t("Add more data", "مزید ڈیٹا شامل کریں")}</h4>
   <p>{t("Enter a category. Then click or drag a stock photo into the dataset to label it.", "زمرہ درج کریں۔ پھر تصویر پر کلک کریں یا اسے ڈیٹا سیٹ میں گھسیٹیں۔")}</p>
   <button type="button" disabled={busy} onClick={() => setPhotoStart(start => (start + 6) % photoIds.length)}>
     {t("Show more photos", "مزید تصاویر دکھائیں")}
   </button>
   <div className="dataset-stock-photos">
     {photoIds.slice(0, 6).map((_, index) => {
       const id = photoIds[(photoStart + index) % photoIds.length];
       return <button key={id} type="button" disabled={busy} draggable={!busy}
         aria-label={t(`Add stock photo ${id}`, `تصویر ${id} شامل کریں`)}
         onDragStart={event => { event.dataTransfer.setData(sourceMime, String(id)); event.dataTransfer.effectAllowed = "copy"; }}
         onClick={() => addPhoto(id)}><img draggable={false} src={photoUrl(id)} alt="" /></button>;
     })}
   </div>
   <p>{t("Try it with everyday objects. Type “Outdoors”, drag a matching photo into the dataset box, then add a photo from your device under a different category such as “Indoors”.", "روزمرہ چیزوں سے آزمائیں۔ باہر کا منظر لکھ کر متعلقہ تصویر ڈیٹا باکس میں گھسیٹیں، پھر اندر کا منظر لکھ کر اپنی تصویر شامل کریں۔ اپنی تصاویر بھی استعمال کر سکتے ہیں۔")}</p>
   <small>{t("Stock photos from Unsplash", "Unsplash سے تصاویر")}</small></section>
   <section className={`dataset-flow-target ${over==="dataset"?"is-dragging":""}`} onDragOver={event=>dragOver(event,"dataset")} onDragLeave={()=>setOver("")} onDrop={event=>{event.preventDefault();setOver("");const source=event.dataTransfer.getData(sourceMime);if (busy) return; if (photoIds.includes(Number(source))) addPhoto(Number(source)); else if (event.dataTransfer.files.length) void receiveFiles(Array.from(event.dataTransfer.files));}}><h3>{t("2 · Dataset box","۲ · ڈیٹا سیٹ باکس")}</h3><p>{t("Drop your files or selected photos here","فائلیں یا منتخب تصاویر یہاں چھوڑیں")}</p>{current?<><article className="dataset-drag-card" draggable={!busy} onDragStart={event=>{event.dataTransfer.setData(datasetMime,JSON.stringify({id:current.id,owner:datasetOwnerKey()}));event.dataTransfer.effectAllowed="copy";}}><strong>{current.name}</strong><span>{types[current.kind]} · {current.examples.length} {t("examples","مثالیں")}</span><small>{t("Drag this card to training →","یہ کارڈ ٹریننگ میں لے جائیں ←")}</small></article><div className="dataset-builder-actions"><button type="button" onClick={()=>setPreview(value=>!value)}>{t("View data","ڈیٹا دیکھیں")}</button><button type="button" disabled={busy} onClick={onNew}>{t("New dataset","نیا ڈیٹا سیٹ")}</button></div></>:<p className="dataset-flow-empty">{t("Your new dataset appears here","آپ کا نیا ڈیٹا سیٹ یہاں آئے گا")}</p>}</section>
   <section className={`dataset-flow-train ${over==="train"?"is-dragging":""}`} onDragOver={event=>dragOver(event,"train")} onDragLeave={()=>setOver("")} onDrop={dropTrain}><h3>{t("3 · Training box","۳ · ٹریننگ باکس")}</h3><p>{t("Drop your dataset card here to start real model training.","اصلی ماڈل ٹرین کرنے کے لیے ڈیٹا سیٹ کا کارڈ یہاں چھوڑیں۔")}</p><button type="button" disabled={!current||busy} onClick={()=>current&&train(current)}>{t("Train this dataset","یہ ڈیٹا سیٹ ٹرین کریں")}</button><p>{t("The displayed results come from the real model. Training is never an animation with a made-up answer.","نتائج اصلی ماڈل سے نکلتے ہیں۔ ٹریننگ میں کوئی بنا بنایا جواب نہیں دکھایا جاتا۔")}</p></section>
  </div>
  {message&&<p className={warning?"dataset-flow-message is-warning":"dataset-flow-message"} role={warning?"alert":"status"}>{warning?"⚠ ":"✓ "}{message}</p>}{busy&&<p role="status">{t("Preparing your data…","آپ کا ڈیٹا تیار ہو رہا ہے…")}</p>}
  {preview&&current&&<section className="dataset-data-preview"><h3>{t("Data preview","ڈیٹا کی جھلک")} · {current.name}</h3>{current.provenance&&<p>{current.provenance.synthetic?t("Synthetic practice data","فرضی مشقی ڈیٹا"):t("Real published data","اصل شائع شدہ ڈیٹا")} · {current.provenance.credit}{current.provenance.source&&<> · <a href={current.provenance.source} target="_blank" rel="noreferrer">{t("Source","ماخذ")}</a></>}</p>}{current.kind==="table"?<><button type="button" onClick={()=>downloadCSV(current)}>{t("Download this CSV", "یہ CSV ڈاؤن لوڈ کریں")}</button><label>{t("Answer / category column for classification","درجہ بندی کے لیے جواب / زمرے کا کالم")}<select value={current.target??-1} onChange={event=>{const target=Number(event.target.value);if(target>=0)void update(()=>prepareSplit(assignTable(current,current.columns!,current.examples.map(example=>example.values!),target)));}}><option value={-1}>{t("Choose the answer column","جواب کا کالم چنیں")}</option>{current.columns?.map((column,index)=><option key={column} value={index}>{column}</option>)}</select></label><div className="dataset-table-scroll"><table><thead><tr>{current.columns?.map(column=><th key={column}>{column}</th>)}</tr></thead><tbody>{current.examples.slice(0,10).map(example=><tr key={example.id}>{example.values?.map((value,index)=><td key={index}>{value}</td>)}</tr>)}</tbody></table></div><p>{t(`Showing ${Math.min(10,current.examples.length)} of ${current.examples.length} rows. All rows are saved.`,`کل ${current.examples.length} میں سے ${Math.min(10,current.examples.length)} قطاریں دکھائی گئی ہیں۔ سب محفوظ ہیں۔`)}</p></>:<div className="dataset-flow-examples">{current.examples.slice(0,8).map(example=><figure key={example.id}>{current.kind==="images"?<img src={example.data} alt={example.name}/>:current.kind==="audio"?<audio controls src={example.data}/>:<p>{example.text}</p>}<figcaption>{example.label} · {example.name}</figcaption></figure>)}</div>}</section>}
  {datasets.length>0&&<section className="dataset-flow-library"><h3>{t("Saved datasets","محفوظ ڈیٹا سیٹ")}</h3><div>{datasets.map(dataset=><button key={dataset.id} type="button" disabled={busy} draggable={!busy} onDragStart={event=>{event.dataTransfer.setData(datasetMime,JSON.stringify({id:dataset.id,owner:datasetOwnerKey()}));event.dataTransfer.effectAllowed="copy";}} onClick={()=>{onOpen(dataset);setPreview(true);}}><strong>{dataset.name}</strong><span>{types[dataset.kind]} · {dataset.examples.length} {t(dataset.kind==="table"?"rows":"examples",dataset.kind==="table"?"قطاریں":"مثالیں")}</span><small>{t("View data","ڈیٹا دیکھیں")} →</small></button>)}</div></section>}
 </section>;
}
