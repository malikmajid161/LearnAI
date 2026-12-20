import {readFileSync} from "node:fs";
import {expect,test} from "vitest";
import {assignTable,makeCollection,collectionIssues} from "../../../../app/src/features/dataset-builder/collection";
import {prepareSplit} from "../../../../app/src/features/dataset-builder/quick-import";
import {runNumeric} from "../src/numeric";

test("bundled public projects preserve all attributed UCI examples and support actual models",()=>{
 for(const [id,count] of [["iris",150],["seeds",210],["yacht",308]] as const){
  const table=JSON.parse(readFileSync(new URL(`../../../../app/public/datasets/${id}.json`,import.meta.url),"utf8"));
  expect(table.rows).toHaveLength(count);expect(table.synthetic).toBe(false);expect(table.credit).toContain("UCI");
  expect(table.source).toMatch(/^https:\/\/archive.ics.uci.edu\/dataset\//);
  if(table.task==="classification"){
   const dataset=prepareSplit(assignTable(makeCollection(id,"table"),table.columns,table.rows,table.target));
   expect(collectionIssues(dataset)).toEqual([]);expect(dataset.examples).toHaveLength(count);
  }else{
   const rows=table.rows.map((row:string[])=>row.slice(0,-1).map(Number));
   const result=runNumeric("linear_regression",rows,{target:table.rows.map((row:string[])=>Number(row.at(-1)))});
   expect(result.trainSize!+result.testSize!).toBe(count);expect(result.r2).toBeGreaterThan(.5);
  }
 }
});
