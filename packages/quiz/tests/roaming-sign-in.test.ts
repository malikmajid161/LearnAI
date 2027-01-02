// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { saveServer, studentSignIn } from "../../../app/src/features/access/school-server";
afterEach(()=>{vi.unstubAllGlobals();localStorage.clear();});
it("loads server progress into a fresh computer during normal student sign-in",async()=>{
 localStorage.clear();saveServer("http://192.168.1.50:8100");
 const progress={"dash.lesson.1.1":JSON.stringify({at:1000}),"dash.activity.1.1":JSON.stringify({score:1,at:2000})};
 const fetcher=vi.fn(async(input: string,init?:RequestInit)=>{
  if(input.endsWith("/login")) {
   expect(JSON.parse(init!.body as string)).toEqual({classCode:"K7M2-Q9XB",studentId:"student01",pin:"student-password"});
   return new Response(JSON.stringify({token:"test-token",role:"student",id:"student-uuid",name:"Ali",classId:"class-uuid"}));
  }
  if(input.endsWith("/me/grants")) return new Response(JSON.stringify([["chapter","5"]]));
  expect(input).toBe("http://192.168.1.50:8100/me/progress");
  expect(init?.method).toBe("GET");
  return new Response(JSON.stringify({version:1,data:progress}));
 });
 vi.stubGlobal("fetch",fetcher);
 const result=await studentSignIn("K7M2-Q9XB","student01","student-password");
 expect(result.session.remote?.server).toBe("http://192.168.1.50:8100");
 const prefix='learnai.dashboard.v1.["class-uuid","student","student-uuid"].';
 expect(localStorage.getItem(prefix+"lesson.1.1")).toBe(progress["dash.lesson.1.1"]);
 expect(localStorage.getItem(prefix+"activity.1.1")).toBe(progress["dash.activity.1.1"]);
 expect(localStorage.getItem('learnai.grants.v1.["class-uuid","student-uuid"]')).toBe('[["chapter","5"]]');
 expect(fetcher).toHaveBeenCalledTimes(3);
});
