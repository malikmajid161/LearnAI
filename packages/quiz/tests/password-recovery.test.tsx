// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { SchoolTeacherHome } from "../../../app/src/features/access/SchoolTeacherHome";
import { StudentPasswordHelp } from "../../../app/src/features/access/StudentPasswordHelp";
const state=vi.hoisted(()=>({language:"en",reset:vi.fn(async()=>({id:"student-id",name:"Ali",code:"student01",pin:"123456"}))}));
vi.mock("../../../app/src/InterfaceLanguage",()=>({useInterfaceLanguage:()=>({language:state.language}),InterfaceLanguageSwitch:()=>null}));
vi.mock("../../../app/src/features/access/school-server",()=>({ServerError:class extends Error {},teacherApi:{grants:async()=>[],classes:async()=>[{id:"class-id",name:"Class 9",grade:"9",registrationCode:"K7M2-Q9XB",registrationOpen:true,students:[{id:"student-id",name:"Ali",approvalState:"approved",summary:{lessons:1,lessonCount:13,activities:0,quiz:null}}]}],resetStudent:state.reset}}));
it.each(["en","ur"])("shows password recovery instructions for students in %s",language=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});state.language=language;
 const host=document.createElement("div");const root=createRoot(host);
 act(()=>root.render(<StudentPasswordHelp/>));
 expect(host.querySelector("summary")?.textContent).toBe(language==="en"?"Forgot PIN / password?":"PIN یا پاس ورڈ بھول گئے؟");
 host.querySelector("summary")!.click();expect(host.querySelector("details")!.open).toBe(true);
 expect(host.querySelectorAll("li")).toHaveLength(3);
 expect(host.textContent).toContain(language==="en"?"Your teacher can reset":"استاد");
 expect(host.querySelector("input")).toBeNull();act(()=>root.unmount());
});
it("gives the teacher a visible Reset PIN/password action and shows the returned slip",async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});state.language="en";state.reset.mockClear();
 const confirm=vi.spyOn(window,"confirm").mockReturnValue(true);
 const host=document.createElement("div");document.body.append(host);const root=createRoot(host);
 const session={id:"teacher-id",name:"Teacher",role:"teacher" as const,classId:"",remote:{token:"test-token",server:"http://127.0.0.1:18312"}};
 try {
  await act(async()=>root.render(<SchoolTeacherHome session={session} onCourse={()=>{}} onLeave={()=>{}} onSessionChange={()=>{}}/>));
  const reset=[...host.querySelectorAll("button")].find(button=>button.textContent==="Reset PIN / password");
  expect(reset).toBeDefined();await act(async()=>reset!.click());
  expect(state.reset).toHaveBeenCalledWith(session,"student-id");
  expect(confirm.mock.calls[0][0]).toContain("Saved progress is kept");
  expect(host.querySelector('[data-testid="slip-pin"]')?.textContent).toBe("123456");
  expect(host.querySelector('[data-testid="slip-code"]')?.textContent).toBe("student01");
 } finally {await act(async()=>root.unmount());host.remove();confirm.mockRestore();}
});
