import { afterEach, expect, test, vi } from "vitest";
import { importDataFiles, prepareSplit } from "../../../../app/src/features/dataset-builder/quick-import";
import { makeCollection, parseCSV, practiceCSV } from "../../../../app/src/features/dataset-builder/collection";
class CSVWorker {
 onmessage:((event:{data:unknown})=>void)|null=null;
 onerror:(()=>void)|null=null;
 terminate(){}
 async postMessage(file:File){try{this.onmessage?.({data:{type:"parsed",...parseCSV(await file.text())}});}catch(error){this.onmessage?.({data:{type:"error",reason:(error as Error).message}});}}
}
afterEach(()=>vi.unstubAllGlobals());
test("CSV target header becomes a classification answer and all rows are retained",async()=>{
 vi.stubGlobal("Worker",CSVWorker);const file=new File([practiceCSV(90)],"plants.csv",{type:"text/csv"});
 const data=await importDataFiles([file],"","",null);expect(data.name).toBe("plants");expect(data.examples).toHaveLength(90);expect(data.target).toBe(2);expect(data.categories).toHaveLength(2);expect(data.examples.every(row=>row.split)).toBe(true);
});
test("numeric target with many values is preserved for regression without forcing categories",async()=>{
 vi.stubGlobal("Worker",CSVWorker);const csv="day,target\n"+Array.from({length:30},(_,i)=>`${i},${2*i+3}`).join("\n");
 const data=await importDataFiles([new File([csv],"growth.csv")],"Growth","",null);expect(data.name).toBe("Growth");expect(data.examples).toHaveLength(30);expect(data.target).toBeUndefined();expect(data.examples[29].values).toEqual(["29","61"]);expect(data.categories).toEqual([]);
});
test("CSV without a recognised target remains previewable without changing values",async()=>{
 vi.stubGlobal("Worker",CSVWorker);const data=await importDataFiles([new File(["height,width\n1,2\n3,4\n5,6"],"measurements.csv")],"","",null);expect(data.examples.map(row=>row.values)).toEqual([["1","2"],["3","4"],["5","6"]]);expect(data.examples.every(row=>row.label==="")).toBe(true);
});
test("malformed CSV, mixed table files and empty imports are rejected",async()=>{
 vi.stubGlobal("Worker",CSVWorker);await expect(importDataFiles([],"","")).rejects.toThrow("no-files");
 await expect(importDataFiles([new File(["x,y\n1"],"bad.csv")],"","")).rejects.toThrow();
 await expect(importDataFiles([new File(["x,y\n1,2"],"a.csv"),new File(["x,y\n3,4"],"b.csv")],"","")).rejects.toThrow("csv-size");
});
test("unready collections are never split just because they were imported",()=>{
 const data=makeCollection("Empty","text");expect(prepareSplit(data)).toBe(data);
});
