import assert from "node:assert/strict";
import {createServer} from "vite";
const server=await createServer({root:new URL('../app',import.meta.url).pathname.replace(/^\/(\w:)/,'$1'),configFile:false,server:{middlewareMode:true,hmr:false}});
try {
 const {practiceActivities}=await server.ssrLoadModule('/src/features/chapter-practice/catalog.ts');
 const {calculatePractice}=await server.ssrLoadModule('/src/features/chapter-practice/calculate.ts');
 const {directionOf}=await server.ssrLoadModule('/src/features/chapter-practice/types.ts');
 const ids=new Set();
 for(const activity of practiceActivities){
  assert.ok(!ids.has(activity.id));ids.add(activity.id);
  for(const field of ['title','goal','input','metric','why']){assert.ok(activity[field].en.trim());assert.ok(/[\u0600-\u06ff]/.test(activity[field].ur));}
  const initial=calculatePractice(activity,activity.initial),changed=calculatePractice(activity,activity.suggested);
  for(let value=activity.min;value<=activity.max+1e-7;value=Number((value+activity.step).toFixed(8))){
   const result=calculatePractice(activity,value);assert.ok(Number.isFinite(result.value),activity.id);assert.ok(result.bars.every(bar=>Number.isFinite(bar.value)&&bar.label.en&&bar.label.ur));
  }
  for(const invalid of [NaN,Infinity,activity.min-activity.step,activity.max+activity.step])assert.throws(()=>calculatePractice(activity,invalid),RangeError);
  assert.deepEqual(calculatePractice(activity,activity.initial),initial,'deterministic replay');
  assert.ok(['up','down','same'].includes(directionOf(initial.value,changed.value)));
  if(activity.id==='traffic-demand'){assert.equal(initial.value,12);assert.equal(changed.value,20);}
  if(activity.model==='pixels'){assert.equal(initial.value,activity.initial**2);assert.equal(changed.value,activity.suggested**2);}
  if(activity.model==='average'){assert.equal(initial.value,(12+activity.initial)/3);assert.equal(changed.value,(12+activity.suggested)/3);}
  if(activity.model==='split'){assert.equal(initial.bars.reduce((sum,b)=>sum+b.value,0),24);assert.equal(changed.bars.reduce((sum,b)=>sum+b.value,0),24);}
  if(activity.model==='groups'||activity.model==='iterations')assert.equal(changed.bars.reduce((sum,b)=>sum+b.value,0),24);
  console.log(`PASS ${activity.id}: ${initial.value.toFixed(4)} -> ${changed.value.toFixed(4)}; all valid inputs, invalid boundaries and replay.`);
 }
 if(process.argv.includes('--complete')){assert.equal(practiceActivities.length,20);for(let chapter=1;chapter<=4;chapter++)assert.equal(practiceActivities.filter(a=>a.chapter===chapter).length,5);}
} finally {await server.close();}
