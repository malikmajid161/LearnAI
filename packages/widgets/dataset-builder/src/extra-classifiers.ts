import type { Sample, Trained, MlSettings } from "./ml";
export type ExtraClassifier = "decision_tree" | "random_forest" | "svm" | "naive_bayes";
export function seededRandom(seed: number) { let state=seed>>>0||1; return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296); }
const probabilities=(scores:number[])=>{const max=Math.max(...scores);const ex=scores.map(score=>Math.exp(score-max));const sum=ex.reduce((a,b)=>a+b,0);return ex.map(value=>value/sum);};
export function trainExtra(samples:Sample[],classes:number,settings:MlSettings,progress:(step:number,total:number)=>void=()=>{}):Trained {
 const kind=settings.model, dimensions=samples[0].x.length, random=seededRandom(settings.seed);
 if(kind==="naive_bayes") {
  const counts=Array(classes).fill(0),means=Array.from({length:classes},()=>Array(dimensions).fill(0)),variances=Array.from({length:classes},()=>Array(dimensions).fill(0));
  for(const sample of samples){counts[sample.label]++;for(let j=0;j<dimensions;j++)means[sample.label][j]+=sample.x[j];}
  for(let c=0;c<classes;c++)for(let j=0;j<dimensions;j++)means[c][j]/=Math.max(1,counts[c]);
  for(const sample of samples)for(let j=0;j<dimensions;j++)variances[sample.label][j]+=(sample.x[j]-means[sample.label][j])**2;
  for(let c=0;c<classes;c++)for(let j=0;j<dimensions;j++)variances[c][j]=Math.max(1e-5,variances[c][j]/Math.max(1,counts[c]));
  progress(classes,classes);
  const active = means.map((_,c)=>c).filter(c=>counts[c]);
  let feature = 0, spread = -1;
  for(let j=0;j<dimensions;j++){
    const values = active.map(c=>means[c][j]);
    const range = Math.max(...values)-Math.min(...values);
    if(range>spread){feature=j;spread=range;}
  }
  return {kind,classes,graph:{kind,feature,stats:active.map(c=>[c,means[c][feature],Math.sqrt(variances[c][feature])])},predict:x=>probabilities(counts.map((count,c)=>{let value=Math.log((count+1)/(samples.length+classes));for(let j=0;j<dimensions;j++)value-=.5*(Math.log(2*Math.PI*variances[c][j])+(x[j]-means[c][j])**2/variances[c][j]);return value;}))};
 }
 if(kind==="svm") {
  const weights=Array.from({length:classes},()=>new Float64Array(dimensions)),bias=Array(classes).fill(0);const passes=Math.max(40,Math.min(300,settings.epochs));
  for(let epoch=0;epoch<passes;epoch++) {const rate=.04/(1+epoch*.03)/Math.sqrt(Math.max(1,dimensions/8));
   for(const sample of samples)for(let c=0;c<classes;c++){const y=sample.label===c?1:-1;let margin=bias[c];for(let j=0;j<dimensions;j++)margin+=weights[c][j]*(sample.x[j]-.5);const wrong=y*margin<1;
    for(let j=0;j<dimensions;j++)weights[c][j]=weights[c][j]*(1-rate*.001)+(wrong?rate*y*(sample.x[j]-.5):0);if(wrong)bias[c]+=rate*y;}
   progress(epoch+1,passes);
  }
  return {kind,classes,predict:x=>probabilities(weights.map((w,c)=>w.reduce((sum,value,j)=>sum+value*(x[j]-.5),bias[c])))};
 }
 type Node={distribution:number[];feature?:number;threshold?:number;left?:Node;right?:Node};
 const distribution=(rows:Sample[])=>{const out=Array(classes).fill(0);for(const row of rows)out[row.label]++;return out.map(count=>count/rows.length);};
 const featureOrder=Array.from({length:dimensions},(_,j)=>{let mean=0,square=0;for(const row of samples){mean+=row.x[j];square+=row.x[j]**2;}return{j,variance:square/samples.length-(mean/samples.length)**2};}).sort((a,b)=>b.variance-a.variance).slice(0,64).map(item=>item.j);
 const build=(rows:Sample[],depth:number):Node=>{
  const node:Node={distribution:distribution(rows)};if(depth>=8||rows.length<4||Math.max(...node.distribution)===1)return node;
  let features=[...featureOrder];if(kind==="random_forest"){for(let i=features.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[features[i],features[j]]=[features[j],features[i]];}features=features.slice(0,Math.max(1,Math.ceil(Math.sqrt(features.length))));}
  let best=Infinity,choice:{feature:number;threshold:number;left:Sample[];right:Sample[]}|null=null;
  for(const feature of features){
   const sorted=[...rows].sort((a,b)=>a.x[feature]-b.x[feature]);
   const leftCounts=Array(classes).fill(0),rightCounts=Array(classes).fill(0);for(const row of sorted)rightCounts[row.label]++;
   for(let i=0;i<sorted.length-1;i++){
    leftCounts[sorted[i].label]++;rightCounts[sorted[i].label]--;
    const leftSize=i+1,rightSize=sorted.length-leftSize;
    if(leftSize<2||rightSize<2||sorted[i].x[feature]===sorted[i+1].x[feature])continue;
    const leftGini=1-leftCounts.reduce((sum,count)=>sum+(count/leftSize)**2,0),rightGini=1-rightCounts.reduce((sum,count)=>sum+(count/rightSize)**2,0);
    const impurity=(leftSize*leftGini+rightSize*rightGini)/rows.length;
    if(impurity<best){best=impurity;choice={feature,threshold:(sorted[i].x[feature]+sorted[i+1].x[feature])/2,left:sorted.slice(0,leftSize),right:sorted.slice(leftSize)};}
   }
  }
  if(choice){node.feature=choice.feature;node.threshold=choice.threshold;node.left=build(choice.left,depth+1);node.right=build(choice.right,depth+1);}return node;
 };
 const treeCount=kind==="random_forest"?11:1;
 const trees=Array.from({length:treeCount},(_,index)=>{const tree=build(kind==="random_forest"?samples.map(()=>samples[Math.floor(random()*samples.length)]):samples,0);progress(index+1,treeCount);return tree;});
 const diagram = trees.map(root=>{
   const rows: import("./model-graph").TreeRow[]=[];
   function visit(node:Node):number {
     const index=rows.length;
     rows.push([node.feature??-1,node.threshold??0,-1,-1,node.distribution.indexOf(Math.max(...node.distribution))]);
     if(node.left && node.right){
       rows[index][2]=visit(node.left);
       rows[index][3]=visit(node.right);
     }
     return index;
   }
   visit(root);
   return rows;
 });
 return {kind,classes,graph:{kind:kind==="random_forest"?kind:"decision_tree",trees:diagram},predict:x=>{const sum=Array(classes).fill(0);for(let node of trees){while(node.feature!==undefined)node=x[node.feature]<=node.threshold!?node.left!:node.right!;node.distribution.forEach((value,c)=>sum[c]+=value/trees.length);}return sum;}};
}
