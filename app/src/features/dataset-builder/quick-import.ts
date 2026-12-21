import CsvWorker from "./csv-worker.ts?worker&inline";
import { fileProblem } from "../../../../packages/widgets/dataset-builder/src/index";
import { assignTable, changeCollection, collectionIssues, CSV_BYTES, EXAMPLE_LIMIT, makeCollection, parseCSV, practiceCSV, splitCollection, type Collection, type DataKind, type Example } from "./collection";
import { makeSample, shrink } from "./store";
import { readSound } from "./audio";
export const sourceMime="application/x-learnai-source", datasetMime="application/x-learnai-dataset", exampleMime="application/x-learnai-example";
export function prepareSplit(dataset:Collection){return collectionIssues(dataset).every(issue=>issue==="split")?splitCollection(dataset):dataset;}
export function generatedDataset(kind:"shapes"|"patterns"|"table",name:string):Collection {
 if(kind==="table"){const parsed=parseCSV(practiceCSV(90));return prepareSplit(assignTable(makeCollection(name,"table"),parsed.columns,parsed.rows,2));}
 const generated=makeSample(kind);return prepareSplit({...makeCollection(name,"images"),categories:generated.categories,examples:generated.images});
}
function parseFile(file:File):Promise<ReturnType<typeof parseCSV>> {
 return new Promise((resolve,reject)=>{const worker=new CsvWorker();
 worker.onmessage=event=>{worker.terminate();if(event.data.type==="parsed")resolve(event.data);else reject(Error(event.data.reason));};
 worker.onerror=()=>{worker.terminate();reject(Error("csv-file"));};worker.postMessage(file);});
}
export async function importDataFiles(files:File[],name:string,label:string,current:Collection|null=null):Promise<Collection>{
 if(!files.length)throw Error("no-files");
 const kind:DataKind=/\.(csv|tsv)$/i.test(files[0].name)?"table":/\.txt$/i.test(files[0].name)?"text":/^audio\//.test(files[0].type)?"audio":"images";
 const datasetName=(name.trim()||files[0].name.replace(/\.[^.]+$/,"")).slice(0,40);
 if(kind==="table"){
  if(files.length!==1||files[0].size>CSV_BYTES)throw Error("csv-size");const parsed=await parseFile(files[0]);
  const target=parsed.columns.findIndex(column=>/^(label|category|class|target|answer)$/i.test(column.trim()));
  const base=makeCollection(datasetName,"table");
  const answers=target<0?[]:[...new Set(parsed.rows.map(row=>row[target]))];
  if(target>=0&&answers.length>=2&&answers.length<=20&&answers.every(answer=>answer.trim()&&answer.length<=80))return prepareSplit(assignTable(base,parsed.columns,parsed.rows,target));
  return{...base,columns:parsed.columns,examples:parsed.rows.map((values,index)=>({id:crypto.randomUUID(),name:String(index+1),label:"",values}))};
 }
 const base=current?.kind===kind?current:makeCollection(datasetName,kind);
 const added:Example[]=[];
 for(const file of files){
  const folder=(file.webkitRelativePath||"").split("/").slice(-2,-1)[0];const category=label.trim()||folder||"Unlabelled";
  if(category.length>80)throw Error("category");
  if(kind==="images"){if(fileProblem(file))throw Error("file");const data=await shrink(file);if(!data)throw Error("file");added.push({id:crypto.randomUUID(),name:file.name.slice(0,60),label:category,data});}
  else if(kind==="audio")added.push({id:crypto.randomUUID(),name:file.name.slice(0,60),label:category,...await readSound(file)});
  else {if(!/\.txt$/i.test(file.name)||file.size>8_000_000)throw Error("file");const lines=(await file.text()).split(/\r?\n/).map(line=>line.trim()).filter(Boolean);if(lines.some(line=>line.length>2000))throw Error("text-size");added.push(...lines.map(text=>({id:crypto.randomUUID(),name:text.slice(0,60),label:category,text})));}
  if(base.examples.length+added.length>EXAMPLE_LIMIT)throw Error("example-limit");
 }
 const categories=[...new Set([...base.categories,...added.map(example=>example.label)])];if(categories.length>20)throw Error("categories");
 return prepareSplit(changeCollection(base,{categories,examples:[...base.examples,...added]}));
}
