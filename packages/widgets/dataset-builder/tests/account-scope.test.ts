/// <reference types="vite/client" />
// @vitest-environment jsdom
import { expect, it } from "vitest";
import { datasetOwnerKey } from "../../../../app/src/features/dataset-builder/store";
const student = { id: "one", classId: "class", role: "student" as const, name: "Test", remote: { server: "http://192.168.1.2:8100", token: "test" } };
it("isolates datasets by student and class, while retaining them when the school IP changes", () => {
 expect(datasetOwnerKey(student)).not.toBe(datasetOwnerKey({...student,id:"two"}));
 expect(datasetOwnerKey(student)).not.toBe(datasetOwnerKey({...student,classId:"another"}));
 expect(datasetOwnerKey(student)).not.toBe(datasetOwnerKey(null));
 expect(datasetOwnerKey(student)).toBe(datasetOwnerKey({...student,remote:{server:"http://192.168.1.9:8100",token:"renewed"}}));
});
