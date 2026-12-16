import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { focusTransition } from "../app/src/features/assessment/focus-policy.ts";
import { taskScore } from "../app/src/features/assessment/types.ts";

const banks = JSON.parse(await readFile(new URL("../app/src/features/assessment/mixed-banks.json", import.meta.url), "utf8"));
const expected = ["1.1","1.2","1.3","2.0","2.1","2.2","2.3","3.1","3.2","3.3","4.1","4.2","4.3"];
assert.deepEqual(Object.keys(banks).sort(),expected.sort());
let total = 0;
for (const [lesson,tasks] of Object.entries(banks)) {
  assert.ok(tasks.length >= 4,lesson);
  assert.deepEqual([...new Set(tasks.map(task=>task.kind))].sort(),["number","order","short","sort"]);
  const ids = new Set();
  for (const task of tasks) {
    assert.ok(!ids.has(task.id)); ids.add(task.id);
    for (const text of [task.stem,task.explanation,...(task.items??[]),...(task.options??[]).map(option=>option.text)]) { assert.ok(text.en?.trim()); assert.ok(/[\u0600-\u06ff]/.test(text.ur)); }
    assert.equal(taskScore(task,task.answer),task.answer.length,task.id);
    assert.equal(taskScore(task,[]),0,task.id);
    if(task.kind==="sort") assert.equal(task.items.length,task.answer.length);
    if(task.kind==="order") assert.equal(new Set(task.answer).size,task.options.length);
    if(task.kind==="order"||task.kind==="sort") { task.answer.forEach(id=>assert.ok(task.options.some(option=>option.id===id))); const partial=[...task.answer]; partial[0]=""; assert.equal(taskScore(task,partial),task.answer.length-1); }
    if(task.kind==="short") { for(const alternative of task.accepted??[])assert.equal(taskScore(task,[alternative]),1); assert.equal(taskScore(task,["completely unrelated"]),0); }
    total++;
  }
}
const number=banks["2.1"].find(task=>task.kind==="number");
assert.equal(taskScore(number,["۱۲"]),1); assert.equal(taskScore(number,["١٢"]),1); assert.equal(taskScore(number,["12.5"]),0);
let state={warnings:0,away:false,submitted:false};
for(let n=1;n<=3;n++) { state=focusTransition(state,"leave"); assert.equal(state.warnings,n); const duplicate=focusTransition(state,"leave"); assert.deepEqual(duplicate,state); assert.equal(state.submitted,n===3); state=focusTransition(state,"return"); }
assert.equal(focusTransition(state,"leave").warnings,3);
console.log(`PASS: ${total} tasks across ${expected.length} bilingual mixed banks; full/partial/empty/Urdu numeric and term scoring; three-warning submission with duplicate blur/hidden protection.`);
