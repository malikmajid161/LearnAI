import { modelGraph } from "../../../../packages/widgets/dataset-builder/src/model-graph";
import { trainAndReport, type ModelKind } from "../../../../packages/widgets/dataset-builder/src/ml";
import { runNumeric, type NumericAlgorithm } from "../../../../packages/widgets/dataset-builder/src/numeric";
const scope=self as unknown as {onmessage:((event:MessageEvent)=>void)|null;postMessage:(value:unknown)=>void};
scope.onmessage=async event=>{try{
 const {id,input}=event.data as {id:string;input:number};
 const rows=Array.from({length:36},(_,i)=>{const group=i<18?0:1;const x=group*8+(i%18)/20;return[x,x*.8+(i%3)*.04];});
 if(["linear_regression","kmeans","dbscan","pca"].includes(id)){
 const changed=rows.map(row=>row.slice());changed[0]=[input,input*.8];
 const result=runNumeric(id as NumericAlgorithm,changed,{target:changed.map(row=>2*row[0]+3),clusters:2,epsilon:.6,minimum:4,components:2,seed:42});scope.postMessage({type:"done",numeric:result});
 }else{
 const sample=(value:number,label:number,i:number)=>({id:String(i),label,x:Float32Array.from([value/10])});
 const parts={train:Array.from({length:32},(_,i)=>sample(i<16?(i+1)/20:7+(i-16)/20,i<16?0:1,i)),validation:[],test:[sample(.5,0,40),sample(8,1,41)]};
 const {model,report}=await trainAndReport(parts,2,{model:id as ModelKind,epochs:100,hidden_units:8,neighbours:3,seed:42});
 const scores=model.predict(Float32Array.from([input/10]));scope.postMessage({type:"done",accuracy:report.accuracy.test,scores,graph:modelGraph(model,parts),network:model.network,loss:report.loss});
 }
}catch{scope.postMessage({type:"error"});}};
