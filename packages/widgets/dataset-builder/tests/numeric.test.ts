import { describe, expect, test } from "vitest";
import { runNumeric, silhouette, predictRegression } from "../src/numeric";
const separated=Array.from({length:20},(_,i)=>i<10?[i*.01,i*.02]:[10+i*.01,10+i*.02]);
describe("offline numerical algorithms",()=>{
 test("regression predicts held-out linear targets, with actual errors",()=>{
 const rows=Array.from({length:40},(_,i)=>[i]);const result=runNumeric("linear_regression",rows,{target:rows.map(row=>3*row[0]+7)});
 expect(result.mae).toBeLessThan(1e-6);expect(predictRegression(result.model!,[50])).toBeCloseTo(157);expect(()=>predictRegression(result.model!,[NaN])).toThrow("numeric-input");expect(result.r2).toBeCloseTo(1);expect(result.testSize).toBe(12);
 result.predictions!.forEach((value,i)=>expect(value).toBeCloseTo(3*rows[result.testIndices![i]][0]+7));
 const reversed=runNumeric("linear_regression",rows,{target:rows.map((_,i)=>i%2?100:-100)});expect(reversed.mae).toBeGreaterThan(50);
 });
 test("k-means separates known groups and is reproducible",()=>{
 const a=runNumeric("kmeans",separated,{clusters:2});expect(new Set(a.labels!.slice(0,10)).size).toBe(1);expect(a.labels![0]).not.toBe(a.labels![19]);expect(a.silhouette).toBeGreaterThan(.95);expect(runNumeric("kmeans",separated,{clusters:2})).toEqual(a);
 });
 test("DBSCAN finds dense groups and marks an isolated point as noise",()=>{
 const a=runNumeric("dbscan",[...separated,[100,-100]],{epsilon:.1,minimum:3});expect(a.noise).toBe(1);expect(a.labels![20]).toBe(-1);expect(new Set(a.labels!.filter(label=>label>=0)).size).toBe(2);
 expect(runNumeric("dbscan",separated,{epsilon:.00001,minimum:4}).silhouette).toBeNull();
 });
 test("PCA captures a rank-one line without pretending to classify",()=>{
 const a=runNumeric("pca",Array.from({length:20},(_,i)=>[i,2*i,3*i]));expect(a.explained![0]).toBeCloseTo(1);expect(a.explained![1]).toBeCloseTo(0);expect(a.labels).toBeUndefined();expect(a.projection).toHaveLength(20);
 });
 test("degenerate data has defined handling",()=>{
 expect(runNumeric("pca",[[1,1],[1,1],[1,1]]).explained).toEqual([0,0]);
 expect(runNumeric("kmeans",[[1],[1],[1]]).silhouette).toBeNull();
 expect(silhouette([[0],[1],[2]],[0,1,2])).toBeNull();
 expect(runNumeric("linear_regression",[[1],[2],[3],[4]],{target:[5,5,5,5]}).r2).toBeNull();
 });
 test("invalid values and oversized data are refused",()=>{
 for(const rows of [[],[[1],[2]],[[1],[2,3],[4]],[[1],[NaN],[3]],Array.from({length:601},()=>[1])])expect(()=>runNumeric("pca",rows)).toThrow();
 expect(()=>runNumeric("kmeans",separated,{clusters:NaN})).toThrow("numeric-options");
 expect(()=>runNumeric("linear_regression",separated,{target:[1]})).toThrow("numeric-target");
 });
});
