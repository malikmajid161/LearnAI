// @vitest-environment jsdom
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { StoryPlayer } from "../../../app/src/features/narrated-learning/StoryPlayer";
vi.mock("../../../app/src/InterfaceLanguage", () => ({useInterfaceLanguage: () => ({language:"en"})}));
vi.mock("../../../app/src/features/narrated-learning/NextStepDialog", () => ({NextStepDialog: () => null}));
it("changes narration and captions independently of the English interface and keeps preferences", async () => {
 Object.assign(globalThis,{React, IS_REACT_ACT_ENVIRONMENT:true});
 localStorage.clear();
 vi.spyOn(HTMLMediaElement.prototype,"pause").mockImplementation(()=>{});
 vi.spyOn(HTMLMediaElement.prototype,"play").mockResolvedValue();
 const host=document.createElement("div");document.body.append(host); const root=createRoot(host);
 const render=()=>root.render(<StoryPlayer scenes={[{id:"a",speaker:"robo",visual:"",chapter:0,text:{en:"English explanation",ur:"اردو وضاحت"}}]} chapters={[{en:"Chapter",ur:"باب"}]} clips={[{id:"a",language:"en",path:"en.mp3",start:0,end:6},{id:"a",language:"ur",path:"ur.mp3",start:0,end:8}]} urls={{"en.mp3":"/en.mp3","ur.mp3":"/ur.mp3"}} renderBoard={()=>null} onComplete={()=>true}/>);
 await act(async()=>render());
 const selects=host.querySelectorAll("select");
 await act(async()=>{selects[0].value="ur";selects[0].dispatchEvent(new Event("change",{bubbles:true}));});
 expect(host.querySelector("audio")?.getAttribute("src")).toBe("/ur.mp3");
 expect(host.querySelector(".story-captions")?.textContent).toContain("English explanation");
 await act(async()=>{selects[1].value="ur";selects[1].dispatchEvent(new Event("change",{bubbles:true}));});
 expect(host.querySelector(".story-captions")?.textContent).toContain("اردو وضاحت");
 expect(host.querySelector(".story-captions")?.getAttribute("dir")).toBe("rtl");
 expect(host.textContent).toContain("Audio language");
 expect(localStorage.getItem("learnai.audio-language")).toBe("ur");
 expect(localStorage.getItem("learnai.caption-language")).toBe("ur");
 await act(async()=>root.unmount());host.remove();vi.restoreAllMocks();localStorage.clear();
});
