// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { TeacherPicker } from "../../../app/src/features/access/TeacherPicker";
import { forgetTeacher, rememberedTeacher, rememberTeacher } from "../../../app/src/features/access/teacher-connection";
const state = vi.hoisted(() => ({language:"en", connect:vi.fn(async()=>{}), list:vi.fn()}));
vi.mock("../../../app/src/InterfaceLanguage",()=>({useInterfaceLanguage:()=>({language:state.language})}));
vi.mock("../../../app/src/features/access/school-server",()=>({connectServer:state.connect,listPublicTeachers:state.list}));
const teacher={id:"teacher-stable-id",name:"Teacher Ali",school:"School A",server:"http://192.168.1.20:8100"};
let root: ReturnType<typeof createRoot>;
let node: HTMLDivElement;
const connected=vi.fn();
beforeEach(()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});
 localStorage.clear();sessionStorage.clear();vi.clearAllMocks();state.language="en";
 node=document.createElement("div");root=createRoot(node);
 window.learnaiDesktop={findSchoolServer:async()=>null,findSchoolServers:vi.fn(async()=>[teacher.server])};
});
afterEach(async()=>{await act(async()=>root.unmount());vi.useRealTimers();delete window.learnaiDesktop;localStorage.clear();sessionStorage.clear();});
it.each(["en","ur"])("remembers a manual choice across a new app session, then reconnects in %s",async language=>{
 state.language=language;state.list.mockResolvedValue([teacher]);
 await act(async()=>root.render(<TeacherPicker autoConnect onConnected={connected}/>));
 expect(connected).not.toHaveBeenCalled();
 const choose=[...node.querySelectorAll("button")].find(button=>button.textContent?.includes(teacher.name))!;
 await act(async()=>choose.click());
 expect(rememberedTeacher()).toEqual(teacher);
 await act(async()=>root.unmount());sessionStorage.clear();root=createRoot(node);connected.mockClear();state.connect.mockClear();
 await act(async()=>root.render(<TeacherPicker autoConnect onConnected={connected}/>));
 expect(connected).toHaveBeenCalledOnce();
 expect(state.connect.mock.calls[0][0]).toBe(teacher.server);
 expect(JSON.parse(sessionStorage.getItem("learnai.selected-teacher")!).id).toBe(teacher.id);
 expect(localStorage.getItem("learnai.remembered-teacher.v1")).not.toContain("password");
});
it("finds the same teacher after an address change, ignoring another teacher at the old address",async()=>{
 rememberTeacher(teacher);const newServer="http://192.168.1.50:8100";
 window.learnaiDesktop!.findSchoolServers=vi.fn(async()=>[teacher.server,newServer]);
 state.list.mockImplementation(async(server:string)=>server===newServer?[teacher]:[{...teacher,id:"another-teacher",name:"Teacher Sara"}]);
 await act(async()=>root.render(<TeacherPicker autoConnect onConnected={connected}/>));
 expect(state.connect).toHaveBeenCalledOnce();expect(state.connect.mock.calls[0][0]).toBe(newServer);
 expect(rememberedTeacher()?.server).toBe(newServer);expect(connected).toHaveBeenCalledOnce();
});
it("waits for the remembered teacher and retries when their server starts later",async()=>{
 vi.useFakeTimers();rememberTeacher(teacher);let running=false;
 state.list.mockImplementation(async()=>running?[teacher]:[{...teacher,id:"other",name:"Teacher Sara"}]);
 await act(async()=>root.render(<TeacherPicker autoConnect onConnected={connected}/>));
 expect(connected).not.toHaveBeenCalled();expect(state.connect).not.toHaveBeenCalled();
 running=true;await act(async()=>vi.advanceTimersByTimeAsync(10000));
 expect(connected).toHaveBeenCalledOnce();expect(state.connect.mock.calls[0][0]).toBe(teacher.server);
});
it("allows explicit teacher switching without reconnecting to the old choice",async()=>{
 rememberTeacher(teacher);state.list.mockResolvedValue([teacher]);
 await act(async()=>root.render(<TeacherPicker onConnected={connected}/>));
 expect(connected).not.toHaveBeenCalled();expect(state.connect).not.toHaveBeenCalled();
 forgetTeacher();expect(rememberedTeacher()).toBeNull();expect(sessionStorage.getItem("learnai.selected-teacher")).toBeNull();
});
it("does not reconnect after leaving the student screen",async()=>{
 rememberTeacher(teacher);let finish!: (value:unknown[])=>void;
 state.list.mockReturnValue(new Promise(resolve=>{finish=resolve;}));
 await act(async()=>root.render(<TeacherPicker autoConnect onConnected={connected}/>));
 await act(async()=>root.unmount());root=createRoot(node);
 await act(async()=>finish([teacher]));expect(connected).not.toHaveBeenCalled();expect(state.connect).not.toHaveBeenCalled();
});
