/// <reference types="vite/client" />
// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { MixedLessonQuiz } from "../../../app/src/features/assessment/MixedLessonQuiz";
const save=vi.hoisted(()=>vi.fn(()=>true));
vi.mock("../../../app/src/InterfaceLanguage",()=>({ useInterfaceLanguage:()=>({language:"en"}) }));
vi.mock("../../../app/src/features/access/preview-access",()=>({readAccessSession:()=>null}));
vi.mock("../../../app/src/features/access/course-progress",()=>({recordCourseProgress:save,quizResultKey:()=>"practice-test"}));
it("keeps practice untimed and does not submit or award chapter progress on focus changes",()=>{
  Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});
  localStorage.clear();sessionStorage.clear();
  const host=document.createElement("div");document.body.append(host);const root=createRoot(host);
  act(()=>root.render(<MixedLessonQuiz lesson="1.1"/>));
  const start=Array.from(host.querySelectorAll("button")).find(b=>b.textContent?.includes("Start practice check"))!;
  expect(start).toBeTruthy();act(()=>start.click());
  expect(host.querySelector('[role="timer"]')).toBeNull();
  act(()=>{ for(let i=0;i<3;i++){window.dispatchEvent(new Event("blur"));window.dispatchEvent(new Event("focus"));} });
  expect(save).not.toHaveBeenCalled();expect(host.querySelector('[role="alertdialog"]')).toBeNull();
  act(()=>root.unmount());host.remove();
});
