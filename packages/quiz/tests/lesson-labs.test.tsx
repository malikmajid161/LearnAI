// @vitest-environment jsdom
import React,{act} from "react";
import {createRoot} from "react-dom/client";
import {it,expect,vi} from "vitest";
import {experiments} from "../../../app/src/features/story-theatre/experiments";
import {bridges} from "../../../app/src/features/story-theatre/bridges";
import {LessonLab,inspectFruit} from "../../../app/src/features/story-theatre/LessonLab";
let language="en";
vi.mock("../../../app/src/InterfaceLanguage",()=>({useInterfaceLanguage:()=>({language})}));
const en=(x:string)=>x;
it("covers all lessons with bounded data and localized copy",()=>{
 expect(Object.keys(bridges)).toHaveLength(25);
 expect([...Object.keys(experiments),"l41","l42"].sort()).toEqual(Object.keys(bridges).sort());
 for(const build of Object.values(experiments)){
  const {start,max}=build(0,en);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(start).toBeLessThanOrEqual(max);
  for(let i=0;i<=max;i++){
   const x=build(i,en),y=build(i,(_,ur)=>ur);
   expect(JSON.stringify([x,y])).not.toMatch(/undefined|NaN|Infinity/);
   expect(y.lesson).toMatch(/[ء-ے]/);
   if(x.options)expect(x.options.length).toBe(max+1);
   for(const [,v,m] of x.bars??[])expect(v>=0&&v<=m).toBe(true);
   for(const v of x.pixels??[])expect(v>=0&&v<=255).toBe(true);
   expect(x.line?.every(Number.isFinite)??true).toBe(true);
  }
 }
});
it("handles thresholds, ties, leakage, convergence and absent evidence",()=>{
 const get=(id:string,n:number)=>experiments[id](n,en);
 expect(get("l11",2).result).toContain("accepted");
 expect(get("l11",3).result).not.toContain("accepted");
 expect(get("l12",10).bars?.[1][1]).toBe(20);
 expect(get("l23",3).result).toContain("missed");
 expect(get("l31",6).result).toContain("Tie");
 expect(get("l32",5).bars?.[0][1]).toBe(0);
 expect(get("l33",4).result).toContain("Equal");
 expect(inspectFruit(45)).toMatchObject({correct:9,falseAlarms:1,missed:0});
 expect(inspectFruit(46).correct).toBe(8);
 expect(inspectFruit(55)).toMatchObject({correct:9,falseAlarms:0,missed:1});
 expect(get("l52",5).line).toEqual([0,4,4,4,4,4,4]);
 expect(get("l52",10).line).toEqual([0,8,0,8,0,8,0]);
 expect(get("l62",40).result).toContain("= 0");
 expect(get("l81",6).bars?.[0][1]).toBe(75);
 expect(get("l82",2).result).toContain("No matching");
 expect(get("l101",5).bars?.[2][1]).toBe(76.7);
 expect(get("l102",3).result).not.toContain("[");
 expect(get("l103",2).result).toContain("1 distinct");
});
it.each(["en","ur"])("teaches first, pauses, then accepts a retry in %s",lang=>{
 language=lang;
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});
 const node=document.createElement("div");
 document.body.appendChild(node);
 const root=createRoot(node);
 for(const prefix of Object.keys(bridges)){
  const pause=vi.fn();
  act(()=>root.render(<LessonLab key={prefix} prefix={prefix} finished={false} pause={pause}/>));
  expect(node.querySelector("h3")).toBeTruthy();
  expect(node.querySelector(".study-example")).toBeNull();
  const input=node.querySelector("input");
  act(()=>{
    if(input){
     Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")!.set!.call(input,input.max);
     input.dispatchEvent(new Event("input",{bubbles:true}));
    }else node.querySelector<HTMLButtonElement>("fieldset button:last-child")!.click();
  });
  expect(pause).toHaveBeenCalled();
  const answers=node.querySelectorAll<HTMLButtonElement>(".study-example button");
  expect(answers).toHaveLength(2);
  for(const answer of answers){
    act(()=>answer.click());
    expect(answer.getAttribute("aria-pressed")).toBe("true");
    expect(node.querySelector('[role="status"]')?.textContent?.length).toBeGreaterThan(10);
  }
 }
 act(()=>root.unmount());
 node.remove();
});
