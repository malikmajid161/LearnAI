// Pick-a-city backdrops for the 1.2 crossroad. Generic streets only: no real shop names, brands or logos.
// Every city counts exactly the same way; only the look and the kinds of vehicle change.
export type Vehicle="car"|"rick"|"bus";
export interface City{id:string;en:string;ur:string;ground:[string,string];shop:[string,string,string];awning:[string,string,string];tree?:string;arches?:boolean;vehicle:(i:number)=>Vehicle;storyEn:string;storyUr:string}
export const cities:City[]=[
 {id:"wah",en:"Wah Cantt",ur:"واہ کینٹ",ground:["#d2cdb0","#b9b596"],shop:["#a8a08a","#b5ae98","#9a947f"],awning:["#7d8f6c","#b08d4a","#7b8794"],tree:"#7f9468",vehicle:()=>"car",
  storyEn:"Tree-lined avenue at school time. The light gives every road the same 20 seconds. How long a queue can wait?",storyUr:"اسکول کے وقت درختوں والی سڑک۔ سگنل ہر سڑک کو بیس سیکنڈ دیتا ہے۔ قطار کتنی لمبی ہو تو انتظار کرنا پڑے؟"},
 {id:"lahore",en:"Lahore",ur:"لاہور",ground:["#d9c3a0","#bfa27c"],shop:["#a9826b","#b99275","#9b7a64"],awning:["#b5533f","#c59a3b","#8f4a4a"],arches:true,vehicle:i=>i%3===0?"rick":"car",
  storyEn:"Evening near the old bazaar. Rickshaws and cars share the road, and the AI counts each one as a vehicle.",storyUr:"شام کا وقت، پرانے بازار کے قریب۔ رکشے اور گاڑیاں ایک ہی سڑک پر ہیں، اور اے آئی ہر ایک کو گنتا ہے۔"},
 {id:"karachi",en:"Karachi",ur:"کراچی",ground:["#cfd6d2","#aebcbc"],shop:["#9aa7a8","#a8b3b0","#8e9b9c"],awning:["#3f7f8c","#c08a3d","#a35a4c"],tree:"#6f9a7a",vehicle:i=>i%3===1?"bus":"car",
  storyEn:"A sea-breeze morning on a busy road. Minibuses join the queue and the timer still does not care.",storyUr:"سمندری ہوا والی صبح، مصروف سڑک۔ منی بسیں بھی قطار میں ہیں اور ٹائمر پھر بھی وہی رہتا ہے۔"},
 {id:"islamabad",en:"Islamabad",ur:"اسلام آباد",ground:["#c5cba6","#a9b486"],shop:["#a7a993","#b3b4a1","#999b88"],awning:["#6f8a6a","#a3905a","#7a8a99"],tree:"#6f8d58",vehicle:()=>"car",
  storyEn:"A wide green road under the hills. Fewer cars now, but the same rule: count first, then decide.",storyUr:"پہاڑوں کے نیچے کھلی سبز سڑک۔ گاڑیاں کم ہیں، مگر اصول وہی: پہلے گنیں، پھر فیصلہ کریں۔"}
];
