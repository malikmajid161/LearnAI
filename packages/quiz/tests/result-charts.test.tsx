// @vitest-environment jsdom
import React from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,test,vi} from "vitest";
import {ResultCharts} from "../../../app/src/features/training-lab/ResultCharts";
import {runNumeric} from "../../widgets/dataset-builder/src/numeric";
vi.mock("../../../app/src/InterfaceLanguage",()=>({useInterfaceLanguage:()=>({language:"en"})}));
Object.assign(globalThis,{React});
test("regression plots include every unseen prediction, with finite coordinates even for constant answers",()=>{
 const result=runNumeric("linear_regression",Array.from({length:20},(_,i)=>[i]),{target:Array(20).fill(7)});
 const node=document.createElement("div");node.innerHTML=renderToStaticMarkup(<ResultCharts result={result} inputs={["length"]}/>);
 expect(node.querySelectorAll("circle")).toHaveLength(result.testSize!*2);
 expect(node.textContent).toContain("Residuals");expect(node.innerHTML).not.toMatch(/NaN|Infinity/);
});
test("DBSCAN labels noise without presenting cluster numbers as accuracy",()=>{
 const result=runNumeric("dbscan",[[0,0],[0,.1],[.1,0],[10,10]],{epsilon:.2,minimum:2});
 const html=renderToStaticMarkup(<ResultCharts result={result} inputs={["width","height"]}/>);
 expect(html).toContain("Noise");expect(html).toContain("identifiers, not known answers");expect(html).not.toMatch(/NaN|Infinity/);
});
