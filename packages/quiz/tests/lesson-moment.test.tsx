// @vitest-environment jsdom
import React,{act} from "react";
import {createRoot} from "react-dom/client";
import {it,expect,vi} from "vitest";
import {bridges} from "../../../app/src/features/story-theatre/bridges";
import {LiveMoment,cues} from "../../../app/src/features/story-theatre/LiveMoment";
import {theatreLessons} from "../../../app/src/features/story-theatre/registry";
let language="en";
vi.mock("../../../app/src/InterfaceLanguage",()=>({useInterfaceLanguage:()=>({language})}));
vi.mock("../../../app/src/features/story-theatre/LeafLight",()=>({default:()=>null}));
vi.mock("../../../app/src/features/story-theatre/ScanScene",()=>({ScanScene:()=>null}));
it("cues refer to an actual spoken explanation",()=>{
 for(const {lines,prefix} of Object.values(theatreLessons)){
  expect(lines.some(x=>x.id===prefix+"."+cues[prefix]),prefix).toBe(true);
 }
});
it.each(["en","ur"])("all inline challenges lead to feedback, retry and continuation in %s",async lang=>{
 language=lang;
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});
 const node=document.createElement("div");
 document.body.appendChild(node);
 const root=createRoot(node);
 for(const prefix of Object.keys(bridges)){
  const resume=vi.fn();
  await act(async()=>root.render(<LiveMoment key={prefix} prefix={prefix} resume={resume}/>));
  expect(node.querySelector(".study-example")).toBeNull();
  const input=node.querySelector("input");
  const click=(selector:string)=>act(()=>node.querySelector<HTMLButtonElement>(selector)!.click());
  if(input)act(()=>{
   Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")!.set!.call(input,input.max);
   input.dispatchEvent(new Event("input",{bubbles:true}));
  });
  else click(".scan-face button,.moment-action button:not(:disabled)");
  if(prefix==="l11"){
   click(".scan-face button[aria-pressed=false]");
   click(".scan-face button[aria-pressed=false]");
   expect(node.querySelector(".moment-bottom button:nth-child(2)")).toBeNull();
   click(".scan-face button[aria-pressed=true]");
  }
  expect(node.querySelector(".moment-feedback")?.textContent?.length,prefix).toBeGreaterThan(0);
  click(".moment-bottom button:last-child");
  click(".study-example button");
  click(".study-example button:last-child");
  click(".moment-top button");
  click(".moment-bottom button");
  expect(node.querySelector(".moment-bottom")).toBeNull();
  click(".moment-next");
  expect(resume).toHaveBeenCalledOnce();
 }
 act(()=>root.unmount());
 node.remove();
});
