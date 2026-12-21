import { readAccessSession } from "../access/preview-access";
export type OnlineTable={quality?:{rows:number;categories:Record<string,number>;uniqueRows:number;missingCells:number};title?:string;columns:string[];rows:string[][];target:number;task:"classification"|"regression";synthetic:boolean;source?:string;credit:string;changes?:string};
export async function onlineRequest<T>(path:string,body?:unknown,signal?:AbortSignal):Promise<T>{
 const session=readAccessSession();if(!session?.remote)throw Error("server-required");
 const response=await fetch(session.remote.server+"/online/"+path,{method:body===undefined?"GET":"POST",headers:{Authorization:"Bearer "+session.remote.token,...(body===undefined?{}:{"Content-Type":"application/json"})},body:body===undefined?undefined:JSON.stringify(body),signal:signal??AbortSignal.timeout(65_000)});
 if(!response.ok){const value=await response.json().catch(()=>({}));throw Error(typeof value.detail==="string"?value.detail:"online-failed");}return response.json();
}
