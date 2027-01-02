export function Crossing({count,drive}:{count:number;drive:boolean}){
 return <svg className="cross-road" aria-hidden="true" viewBox="0 0 600 188">
 <defs>
 <linearGradient id="tarmac" x2="0" y2="1"><stop stopColor="#536579"/><stop offset="1" stopColor="#243044"/></linearGradient>
 <linearGradient id="bodywork" x2=".2" y2="1"><stop stopColor="white"/><stop offset=".25" stopColor="currentColor"/><stop offset=".8" stopColor="currentColor"/><stop offset="1" stopColor="#151d30"/></linearGradient>
 <radialGradient id="tree" cx=".3" cy=".2" r=".8"><stop stopColor="#acd973"/><stop offset="1" stopColor="#126453"/></radialGradient>
 <g id="carTop"><rect x="1" y="4" width="68" height="34" rx="11" fill="#101523" opacity=".54"/>
 <rect width="68" height="33" rx="10" fill="currentColor"/>
 <path d="M13 4H45L52 8V25L45 29H13L9 24V9Z" fill="#162e44"/><rect x="17" y="4" width="23" height="25" rx="5" fill="currentColor"/>
 <path d="M20 7h16M54 6h6M54 25h6" stroke="#fff" strokeWidth="2.5" opacity=".62"/>
 <path d="M64 5v6m0 11v6" stroke="#fcffc9" strokeWidth="4"/><path d="M3 6v5m0 11v5" stroke="#ff4934" strokeWidth="4"/></g>
 </defs>
 <rect width="600" height="188" fill="#80a677"/>
 <path d="M0 94H600M475 0V188" stroke="#d6d4c6" strokeWidth="148"/>
 <path d="M0 94H600M475 0V188" stroke="url(#tarmac)" strokeWidth="116"/>
 <path d="M0 94H408M540 94H600" stroke="#e4e8ef" strokeDasharray="24 16" strokeWidth="3"/>
 <path d="M418 37H532V151H418Z" fill="#3d5164" opacity=".6"/>
 <path d="M474 0V188" stroke="#ffe0a2" strokeWidth="3" strokeDasharray="16 11"/>
 <path d="M0 39H404M0 149H404" stroke="#fff1b8" strokeWidth="2"/>
 <path d="M397 38V150" stroke="white" strokeWidth="16" strokeDasharray="6 6"/>
 {[0,1,2,3,4,5].map(i=><g key={i} transform={"translate("+(30+64*i)+" "+(i%2?175:10)+")"}><circle cx="6" cy="5" r="22" fill="#18362a66"/><circle r="22" fill="url(#tree)"/></g>)}
 {Array.from({length:count},(_,i)=><use className={drive?"drive-car":"road-car"} style={{animationDelay:drive?(Math.floor(i/2)*.28)+"s":"0s"}} key={i} href="#carTop" x={310-75*Math.floor(i/2)} y={i%2?105:48} color={["#ffbf39","#5093ff","#ef6b60","#edf6ff"][i%4]}/>)}
 <rect x="545" y="61" width="29" height="66" rx="10" fill="#101b2b"/><circle cx="559" cy="77" r="9" fill="#66242e"/><circle cx="559" cy="110" r="10" fill="#34f2a0"/>
 </svg>
}
