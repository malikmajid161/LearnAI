import tracks from "./jaw.json";

// Each nibble measures 40 ms of the actual recording. Sample on the media
// clock so seeking, pauses and playback speed cannot drift from the sound.
export function jawAt(id:string,seconds:number){
 const values=(tracks as Record<string,string>)[id];
 if(!values||seconds<0||!Number.isFinite(seconds))return 0;
 const position=Math.max(0,seconds*25-.5),i=Math.floor(position);
 const a=parseInt(values[i]??"0",16),b=parseInt(values[i+1]??"0",16);
 return (a+(b-a)*(position-i))/15;
}
