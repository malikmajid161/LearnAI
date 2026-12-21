// @vitest-environment jsdom
import React,{act} from "react";
import {createRoot} from "react-dom/client";
import {afterEach,expect,test,vi} from "vitest";
import {GroqSetup} from "../../../app/src/features/training-lab/GroqSetup";
const fake=vi.hoisted(()=>({request:vi.fn(),remember:vi.fn()}));
vi.mock("../../../app/src/InterfaceLanguage",()=>({useInterfaceLanguage:()=>({language:"en"})}));
vi.mock("../../../app/src/features/access/preview-access",()=>({readAccessSession:()=>({id:"teacher",role:"teacher",remote:{server:"http://127.0.0.1:8100",token:"test"}})}));
vi.mock("../../../app/src/features/training-lab/online",()=>({onlineRequest:fake.request}));
afterEach(()=>{vi.clearAllMocks();delete window.learnaiDesktop;});
test("typing or pasting a key never connects until the teacher clicks Connect key",async()=>{
 Object.assign(globalThis,{React,IS_REACT_ACT_ENVIRONMENT:true});fake.request.mockImplementation(async(path:string)=>path==="status"?{groq:false}:{configured:true});fake.remember.mockResolvedValue({persistent:true});
 window.learnaiDesktop={groq:{remember:fake.remember}} as unknown as Window["learnaiDesktop"];
 const node=document.createElement("div");document.body.append(node);const root=createRoot(node);
 try{await act(async()=>root.render(<GroqSetup/>));const input=node.querySelector('input')!;
 await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")!.set!.call(input,"gsk_example_for_tests_only_123456789");input.dispatchEvent(new Event("input",{bubbles:true}));});
 await act(async()=>window.dispatchEvent(new Event("focus")));expect(fake.request).toHaveBeenCalledTimes(1);expect(input.value).toContain("gsk_");expect(node.textContent).not.toContain("Paste & connect");
 await act(async()=>node.querySelector<HTMLButtonElement>('.groq-connect')!.click());expect(fake.request).toHaveBeenCalledWith("configure",{key:"gsk_example_for_tests_only_123456789"});expect(fake.remember).toHaveBeenCalled();expect(node.textContent).toContain("Key configured");
 }finally{act(()=>root.unmount());node.remove();}
});
