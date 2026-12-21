import type { Collection } from "./collection";
export function collectionCSV(dataset:Collection){
 if(dataset.kind!=="table"||!dataset.columns?.length)throw Error("not-table");
 const quote=(input:string)=>{const text=/^[=+@-]/.test(input)&&!Number.isFinite(Number(input))?"'"+input:input;return '"'+text.replaceAll('"','""')+'"';};
 return [dataset.columns,...dataset.examples.map(example=>example.values??[])].map(row=>row.map(quote).join(",")).join("\r\n");
}
export function downloadCSV(dataset:Collection){const url=URL.createObjectURL(new Blob([collectionCSV(dataset)],{type:"text/csv;charset=utf-8"}));const anchor=document.createElement("a");anchor.href=url;anchor.download=(dataset.name.replace(/[^\p{L}\p{N}_-]/gu,"-")||"dataset")+".csv";anchor.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
