// Lesson 1.2 crossroad, drawn as a Pakistani mohalla chowk in late-afternoon light. Everything here is baked vector art:
// the low sun, long shadows and distance haze are plain gradients and shapes, so there is no live 3D and no filter cost.
// The scene is muted on purpose; the only strong colour is the gold box the "AI" draws round each counted car.
import {cities,type City} from "./cities";
export function Crossing({count,drive,caption,rtl,depth=2,city=cities[0]}:{count:number;drive:boolean;caption?:[string,string];rtl?:boolean;depth?:0|1|2;city?:City}){
 const colours=["#b59c74","#7d8ea0","#a3675d","#d9d3c4"],shops=city.shop,awns=city.awning;
 const cars=Array.from({length:count},(_,i)=>({x:310-75*Math.floor(i/2),y:i%2?105:48,c:colours[i%4],i,k:city.vehicle(i)}));
 return <svg className="cross-road" aria-hidden="true" viewBox="0 0 600 188">
 <defs>
 <linearGradient id="cx-ground" x2="1" y2="1"><stop stopColor={city.ground[0]}/><stop offset="1" stopColor={city.ground[1]}/></linearGradient>
 <linearGradient id="cx-tarmac" x2="0" y2="1"><stop stopColor="#77746f"/><stop offset="1" stopColor="#524f4b"/></linearGradient>
 <linearGradient id="cx-haze" x2="1"><stop stopColor="#f4e2bb" stopOpacity="0"/><stop offset=".55" stopColor="#f4e2bb" stopOpacity=".12"/><stop offset="1" stopColor="#f4e2bb" stopOpacity=".62"/></linearGradient>
 <radialGradient id="cx-sun" cx=".02" cy=".02" r=".9"><stop stopColor="#ffd9a0" stopOpacity=".55"/><stop offset="1" stopColor="#ffd9a0" stopOpacity="0"/></radialGradient>
 <linearGradient id="cx-vignette" x2="0" y2="1"><stop stopColor="#2b2014" stopOpacity=".28"/><stop offset=".25" stopColor="#2b2014" stopOpacity="0"/><stop offset=".8" stopColor="#2b2014" stopOpacity="0"/><stop offset="1" stopColor="#2b2014" stopOpacity=".35"/></linearGradient>
 <g id="cx-car"><rect width="68" height="33" rx="10" fill="currentColor"/>
 <path d="M13 4H45L52 8V25L45 29H13L9 24V9Z" fill="#33414c" opacity=".85"/><rect x="17" y="4" width="23" height="25" rx="5" fill="currentColor"/>
 <path d="M64 5v6m0 11v6" stroke="#fff6d6" strokeWidth="4"/><path d="M3 6v5m0 11v5" stroke="#a7372c" strokeWidth="4"/></g>
 <g id="cx-rick"><rect width="46" height="28" rx="9" fill="currentColor"/><rect x="10" y="3" width="26" height="22" rx="5" fill="#3b3a36"/><path d="M42 6v4m0 8v4" stroke="#fff6d6" strokeWidth="3"/><path d="M3 7v4m0 6v4" stroke="#a7372c" strokeWidth="3"/></g>
 <g id="cx-bus"><rect width="68" height="33" rx="6" fill="currentColor"/><path d="M8 5h50M8 28h50" stroke="#33414c" strokeWidth="5" opacity=".8"/><path d="M12 16h44" stroke="#fff" strokeWidth="2" opacity=".6"/><path d="M64 5v6m0 11v6" stroke="#fff6d6" strokeWidth="4"/><path d="M3 6v5m0 11v5" stroke="#a7372c" strokeWidth="4"/></g>
 <g id="cx-bike"><rect x="0" y="2" width="20" height="5" rx="2.5" fill="currentColor"/><path d="M14 0v9M3 4.5h6" stroke="#3a332b" strokeWidth="1.6"/><circle cx="3" cy="4.5" r="2.4" fill="#2f2a24"/><circle cx="17" cy="4.5" r="2.4" fill="#2f2a24"/></g>
 </defs>
 <rect width="600" height="188" fill="url(#cx-ground)"/>
 {/* shop fronts above and below the road: flat roofs, awnings, water tanks */}
 {[0,1,2,3,4,5].map(i=><g key={"top"+i} transform={"translate("+(i*72-6)+" 0)"}><rect width="70" height="30" fill={shops[i%3]}/><rect y="24" width="70" height="8" fill={awns[i%3]}/><circle cx="16" cy="11" r="6" fill="#7b7268"/></g>)}
 {[0,1,2,3,4,5].map(i=><g key={"bot"+i} transform={"translate("+(i*72+14)+" 158)"}><rect y="6" width="70" height="30" fill={shops[(i+1)%3]}/><rect y="0" width="70" height="8" fill={awns[(i+1)%3]}/><rect x="40" y="16" width="16" height="9" fill="#7b7268"/></g>)}
 {depth>=1&&city.tree&&[0,1,2,3,4,5,6,7].map(i=><circle key={"tr"+i} cx={20+i*76} cy={i%2?180:10} r="11" fill={city.tree} opacity=".9"/>)}
 {depth>=1&&city.arches&&[0,1,2,3,4,5,6,7,8,9].map(i=><path key={"ar"+i} d={"M"+(i*60+4)+" 32a26 16 0 0 1 52 0z"} fill={awns[i%3]} opacity=".85"/>)}
 <path d="M0 94H600M475 0V188" stroke="#e3d6bb" strokeWidth="148"/>
 <path d="M0 94H600M475 0V188" stroke="url(#cx-tarmac)" strokeWidth="116"/>
 <path d="M0 94H408M540 94H600" stroke="#ece3cf" strokeDasharray="24 16" strokeWidth="3"/>
 <path d="M474 0V188" stroke="#e8d3a3" strokeWidth="3" strokeDasharray="16 11"/>
 <path d="M397 38V150" stroke="#f2ead8" strokeWidth="16" strokeDasharray="6 6"/>
 {/* parked motorcycles along the kerb */}
 {depth>=1&&[0,1,2,3,4].map(i=><use key={"pb"+i} href="#cx-bike" x={28+i*26} y="34" color="#8a6f58" transform={i%2?"rotate(4 40 40)":undefined}/>)}
 {depth>=1&&[0,1,2].map(i=><use key={"pc"+i} href="#cx-bike" x={150+i*30} y="148" color="#6b7a82"/>)}
 {/* long low-sun shadows, cast to the lower right */}
 {depth>=1&&<g fill="#2b2014" opacity=".26">
  {[0,1,2,3,4].map(i=><path key={"sb"+i} d={"M"+(28+i*26)+" 36h20l26 12h-20z"}/>)}
  {cars.map(c=><path key={"sc"+c.i} d={"M"+(c.x+6)+" "+(c.y+30)+"h62l44 20h-62z"}/>)}
  <path d="M0 30H600V46L560 30Z"/>
 </g>}
 {cars.map(c=><use className={drive?"drive-car":"road-car"} style={{animationDelay:drive?(Math.floor(c.i/2)*.28)+"s":"0s"}} key={c.i} href={c.k==="rick"?"#cx-rick":c.k==="bus"?"#cx-bus":"#cx-car"} x={c.x} y={c.y} color={c.k==="rick"?"#c9a646":c.c}/>)}
 {!drive&&cars.map(c=><g key={"box"+c.i}><rect x={c.x-3} y={c.y-3} width="74" height="39" rx="6" fill="none" stroke="#ffd23f" strokeWidth="2.5"/><circle cx={c.x+71} cy={c.y-3} r="8" fill="#ffd23f"/><text x={c.x+71} y={c.y} textAnchor="middle" fontSize="10" fontWeight="700" fill="#2b2014">{c.i+1}</text></g>)}
 <rect x="545" y="61" width="29" height="66" rx="10" fill="#2a2f35"/><circle cx="559" cy="77" r="9" fill="#5b2a2a"/><circle cx="559" cy="110" r="10" fill="#7fc98f"/>
 {depth>=1&&<rect width="600" height="188" fill="url(#cx-sun)"/>}
 {depth>=2&&<rect width="600" height="188" fill="url(#cx-haze)"/>}
 {depth>=2&&<rect width="600" height="188" fill="url(#cx-vignette)"/>}
 {caption&&count>0&&<text x="300" y="176" textAnchor="middle" fontSize="19" fontWeight="800" fill="#fff" stroke="#2b2014" strokeWidth="4" paintOrder="stroke" style={{direction:rtl?"rtl":"ltr"}}>{caption[0]}<tspan fill="#ffd23f">{count}</tspan>{caption[1]}</text>}
 </svg>
}
