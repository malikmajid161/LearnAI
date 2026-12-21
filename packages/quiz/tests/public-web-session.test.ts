// @vitest-environment jsdom
import {afterEach,beforeEach,expect,test,vi} from "vitest";
beforeEach(()=>{vi.resetModules();vi.stubEnv("VITE_PUBLIC_WEB","true");localStorage.clear();sessionStorage.clear();});
afterEach(()=>vi.unstubAllEnvs());

test("public learning resumes its own local progress without creating a school identity",async()=>{
 const {publicLearningSession}=await import("../../../app/src/features/access/public-web");
 const access=await import("../../../app/src/features/access/preview-access");
 const progress=await import("../../../app/src/features/access/course-progress");
 const {datasetOwnerKey}=await import("../../../app/src/features/dataset-builder/store");
 const student={id:"school-student",name:"Example",role:"student" as const,classId:access.readClass().id};
 access.saveAccessSession(student);progress.recordCourseProgress("test-scope",.9);
 const guest=publicLearningSession();access.saveAccessSession(guest);progress.recordCourseProgress("test-scope",.4);
 expect(access.readAccessSession()).toEqual(guest);expect(guest.remote).toBeUndefined();
 expect(progress.courseProgressScore("test-scope",student)).toBe(.9);
 expect(progress.courseProgressScore("test-scope",guest)).toBe(.4);
 expect(datasetOwnerKey(guest)).not.toBe(datasetOwnerKey(student));
 access.clearAccessSession();access.saveAccessSession(publicLearningSession());
 expect(progress.courseProgressScore("test-scope")).toBe(.4);
});

test("a public learner cannot carry server credentials or teacher permissions",async()=>{
 const {publicLearningSession}=await import("../../../app/src/features/access/public-web");
 const {saveAccessSession,readAccessSession}=await import("../../../app/src/features/access/preview-access");
 saveAccessSession({...publicLearningSession(),role:"teacher"});expect(readAccessSession()).toBeNull();
 saveAccessSession({...publicLearningSession(),remote:{server:"https://example.invalid",token:"test"}});expect(readAccessSession()).toBeNull();
});

test("desktop builds do not accept the public learner session",async()=>{
 vi.stubEnv("VITE_PUBLIC_WEB","false");
 const {publicLearningSession}=await import("../../../app/src/features/access/public-web");
 const {saveAccessSession,readAccessSession}=await import("../../../app/src/features/access/preview-access");
 saveAccessSession(publicLearningSession());expect(readAccessSession()).toBeNull();
});
