// Deterministic numerical algorithms for the offline learning workspace.
import { seededRandom } from "./extra-classifiers";
export type NumericAlgorithm="linear_regression"|"kmeans"|"dbscan"|"pca";
export type RegressionModel={weights:number[];mean:number[];scale:number[]};
export function predictRegression(model:RegressionModel,row:number[]){if(row.length!==model.mean.length||row.some(value=>!Number.isFinite(value)))throw Error("numeric-input");return model.weights[0]+row.reduce((sum,value,j)=>sum+(value-model.mean[j])/model.scale[j]*model.weights[j+1],0);}
export type NumericResult={model?:RegressionModel;kind:NumericAlgorithm;labels?:number[];centres?:number[][];inertia?:number;silhouette?:number|null;noise?:number;projection?:number[][];explained?:number[];predictions?:number[];actual?:number[];mae?:number;mse?:number;r2?:number|null;trainSize?:number;testIndices?:number[];testSize?:number};
const distance2=(a:number[],b:number[])=>a.reduce((sum,value,j)=>sum+(value-b[j])**2,0);
export function standardize(rows:number[][]){const dimensions=rows[0].length;const mean=Array.from({length:dimensions},(_,j)=>rows.reduce((sum,row)=>sum+row[j],0)/rows.length);const scale=mean.map((value,j)=>Math.sqrt(rows.reduce((sum,row)=>sum+(row[j]-value)**2,0)/rows.length)||1);return rows.map(row=>row.map((value,j)=>(value-mean[j])/scale[j]));}
export function silhouette(rows:number[][],labels:number[]):number|null {
 const groups=[...new Set(labels.filter(label=>label>=0))];if(groups.length<2||groups.length>=labels.filter(label=>label>=0).length)return null;
 let total=0,count=0;
 for(let i=0;i<rows.length;i++){if(labels[i]<0)continue;const own=rows.map((_,j)=>j).filter(j=>j!==i&&labels[j]===labels[i]);if(!own.length){count++;continue;}
  const a=own.reduce((sum,j)=>sum+Math.sqrt(distance2(rows[i],rows[j])),0)/own.length;
  const b=Math.min(...groups.filter(group=>group!==labels[i]).map(group=>{const members=rows.map((_,j)=>j).filter(j=>labels[j]===group);return members.reduce((sum,j)=>sum+Math.sqrt(distance2(rows[i],rows[j])),0)/members.length;}));
  total+=(b-a)/Math.max(a,b,1e-12);count++;
 }
 return count?total/count:null;
}
function valid(rows:number[][]){if(rows.length<3||rows.length>600||!rows[0]?.length||rows[0].length>12||rows.some(row=>row.length!==rows[0].length||row.some(value=>!Number.isFinite(value))))throw Error("numeric-data");}
export function runNumeric(kind:NumericAlgorithm,raw:number[][],options:{clusters?:number;epsilon?:number;minimum?:number;components?:number;target?:number[];seed?:number}={},progress:(stage:string,current:number,total?:number,value?:number)=>void=()=>{}):NumericResult {
 valid(raw);progress("encode",raw.length);
 if(Object.values(options).some(value=>typeof value==="number"&&!Number.isFinite(value)))throw Error("numeric-options");
 const random=seededRandom(options.seed??42);
 if(kind==="linear_regression"){
  const target=options.target;if(!target||target.length!==raw.length||target.some(value=>!Number.isFinite(value)))throw Error("numeric-target");
  const order=raw.map((_,i)=>i);for(let i=order.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  const training=order.slice(0,Math.max(2,Math.floor(order.length*7/10))),test=order.slice(training.length);if(!test.length)throw Error("numeric-data");
  const dimensions=raw[0].length,mean=Array.from({length:dimensions},(_,j)=>training.reduce((sum,i)=>sum+raw[i][j],0)/training.length),scale=mean.map((value,j)=>Math.sqrt(training.reduce((sum,i)=>sum+(raw[i][j]-value)**2,0)/training.length)||1);
  const encode=(row:number[])=>[1,...row.map((value,j)=>(value-mean[j])/scale[j])];
  const width=dimensions+1,matrix=Array.from({length:width},()=>Array(width+1).fill(0));
  for(const index of training){const row=encode(raw[index]);for(let j=0;j<width;j++){for(let k=0;k<width;k++)matrix[j][k]+=row[j]*row[k];matrix[j][width]+=row[j]*target[index];}}
  for(let j=1;j<width;j++)matrix[j][j]+=1e-8;
  for(let j=0;j<width;j++){let pivot=j;for(let k=j+1;k<width;k++)if(Math.abs(matrix[k][j])>Math.abs(matrix[pivot][j]))pivot=k;[matrix[j],matrix[pivot]]=[matrix[pivot],matrix[j]];const divisor=matrix[j][j];if(Math.abs(divisor)<1e-12)throw Error("singular-data");for(let k=j;k<=width;k++)matrix[j][k]/=divisor;for(let i=0;i<width;i++)if(i!==j){const factor=matrix[i][j];for(let k=j;k<=width;k++)matrix[i][k]-=factor*matrix[j][k];}}
  const predictions=test.map(index=>encode(raw[index]).reduce((sum,value,j)=>sum+value*matrix[j][width],0)),actual=test.map(index=>target[index]);const residual=actual.map((value,i)=>value-predictions[i]),meanY=actual.reduce((a,b)=>a+b,0)/actual.length,sse=residual.reduce((sum,value)=>sum+value*value,0),total=actual.reduce((sum,value)=>sum+(value-meanY)**2,0);
  progress("evaluated",test.length);
  return{kind,model:{weights:matrix.map(row=>row[width]),mean,scale},predictions,actual,mae:residual.reduce((sum,value)=>sum+Math.abs(value),0)/actual.length,mse:sse/actual.length,r2:total>1e-12?1-sse/total:null,trainSize:training.length,testIndices:test,testSize:test.length};
 }
 const rows=standardize(raw);
 if(kind==="kmeans"){
  const k=Math.max(2,Math.min(Math.floor(options.clusters??2),Math.min(rows.length-1,12)));const centres=[rows[Math.floor(random()*rows.length)].slice()];
  while(centres.length<k){const weights=rows.map(row=>Math.min(...centres.map(centre=>distance2(row,centre))));const sum=weights.reduce((a,b)=>a+b,0);let position=random()*sum,index=0;while(index<rows.length-1&&(position-=weights[index])>0)index++;centres.push(rows[index].slice());}
  let labels=rows.map(()=>-1);
  for(let iteration=0;iteration<100;iteration++){const next=rows.map(row=>{const distances=centres.map(centre=>distance2(row,centre));return distances.indexOf(Math.min(...distances));});const unchanged=next.every((label,i)=>label===labels[i]);labels=next;
   for(let c=0;c<k;c++){const members=rows.filter((_,i)=>labels[i]===c);if(members.length)centres[c]=centres[c].map((_,j)=>members.reduce((sum,row)=>sum+row[j],0)/members.length);}
   progress("iteration",iteration+1,100,rows.reduce((sum,row,i)=>sum+distance2(row,centres[labels[i]]),0));
   if(unchanged)break;
  }
  labels=rows.map(row=>{const distances=centres.map(centre=>distance2(row,centre));return distances.indexOf(Math.min(...distances));});
  return{kind,labels,centres,inertia:rows.reduce((sum,row,i)=>sum+distance2(row,centres[labels[i]]),0),silhouette:silhouette(rows,labels),projection:rows.map(row=>[row[0],row[1]??0])};
 }
 if(kind==="dbscan"){
  const epsilon=Math.max(.000001,options.epsilon??.6),minimum=Math.max(2,Math.floor(options.minimum??4)),labels=rows.map(()=>-2);let cluster=0;
  const neighbours=(i:number)=>rows.map((row,j)=>distance2(row,rows[i])<=epsilon*epsilon?j:-1).filter(j=>j>=0);
  for(let i=0;i<rows.length;i++){if(labels[i]!==-2)continue;const near=neighbours(i);if(near.length<minimum){labels[i]=-1;continue;}labels[i]=cluster;const queue=[...near],queued=new Set(queue);
   for(let n=0;n<queue.length;n++){const j=queue[n];if(labels[j]===-1)labels[j]=cluster;if(labels[j]!==-2)continue;labels[j]=cluster;const extra=neighbours(j);if(extra.length>=minimum)for(const index of extra)if(!queued.has(index)){queued.add(index);queue.push(index);}}
   cluster++;progress("groups",cluster,undefined,labels.filter(label=>label>=0).length);
  }
  return{kind,labels,noise:labels.filter(label=>label===-1).length,silhouette:silhouette(rows,labels),projection:rows.map(row=>[row[0],row[1]??0])};
 }
 const dimensions=rows[0].length,covariance=Array.from({length:dimensions},(_,j)=>Array.from({length:dimensions},(_,k)=>rows.reduce((sum,row)=>sum+row[j]*row[k],0)/Math.max(1,rows.length-1)));const total=covariance.reduce((sum,row,j)=>sum+row[j],0),vectors:number[][]=[],eigenvalues:number[]=[];
 const components=Math.min(dimensions,Math.max(1,Math.floor(options.components??2)));
 for(let c=0;c<components;c++){let vector=Array.from({length:dimensions},()=>random()-.5);const normalize=(values:number[])=>{for(const previous of vectors){const dot=values.reduce((sum,value,j)=>sum+value*previous[j],0);values=values.map((value,j)=>value-dot*previous[j]);}const norm=Math.sqrt(values.reduce((sum,value)=>sum+value*value,0));return norm>1e-12?values.map(value=>value/norm):values.map(()=>0);};vector=normalize(vector);
  for(let iteration=0;iteration<150;iteration++)vector=normalize(covariance.map(row=>row.reduce((sum,value,j)=>sum+value*vector[j],0)));
  const eigenvalue=Math.max(0,vector.reduce((sum,value,j)=>sum+value*covariance[j].reduce((inner,entry,k)=>inner+entry*vector[k],0),0));vectors.push(vector);eigenvalues.push(eigenvalue);progress("projection",c+1,components,total>0?eigenvalue/total:0);
 }
 return{kind,projection:rows.map(row=>vectors.map(vector=>row.reduce((sum,value,j)=>sum+value*vector[j],0))),explained:eigenvalues.map(value=>total>0?value/total:0)};
}
