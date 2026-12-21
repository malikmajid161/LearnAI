import { runNumeric, type NumericAlgorithm } from "../../../../packages/widgets/dataset-builder/src/numeric";
const scope=self as unknown as {onmessage:((event:MessageEvent)=>void)|null;postMessage:(value:unknown)=>void};
scope.onmessage=event=>{try{scope.postMessage({type:"done",result:runNumeric(event.data.kind as NumericAlgorithm,event.data.rows,event.data.options,(stage,current,total,value)=>scope.postMessage({type:"trace",stage,current,total,value}))});}catch(error){scope.postMessage({type:"error",reason:error instanceof Error?error.message:"failed"});}};
