import * as T from "three";
import {character} from "../narrated-learning/ThreeCharacterScene";
import type {Actor} from "./engine";

// Match the scripted SVG coordinate system so 2D cards stay at the actor's hand.
export function stageActors(layer:SVGGElement){
 const canvas=document.createElement("canvas");
 if(!window.WebGL2RenderingContext||!canvas.getContext("webgl2",{alpha:true,antialias:true}))return;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 renderer.setSize(1152,648,false);
 canvas.style.cssText="width:100%;height:100%;display:block";
 const pane=document.createElementNS("http://www.w3.org/2000/svg","foreignObject");
 pane.setAttribute("width","960");pane.setAttribute("height","540");
 pane.style.pointerEvents="none";pane.append(canvas);layer.append(pane);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(0,960,540,0,1,2000);
 camera.position.z=900;
 const key=new T.DirectionalLight(0xffeedc,2.25),rim=new T.DirectionalLight(0xc6e5ff,1.6);
 key.position.set(-3,6,5);rim.position.set(3,2,-2);
 scene.add(key,rim,new T.HemisphereLight(0xfff8ed,0xc9d6e6,1.75));
 const cache=new Map<string,ReturnType<typeof character>>();
 const shadows=new Map<string,T.Mesh>();
 function build(a:Actor){
   const teacher=a.id==="rabia";
   const rig=character(teacher?4:a.id==="ali"?2:1,a.robot,undefined,teacher);
   if(a.id==="sana"){
    const hair=new T.Mesh(new T.SphereGeometry(.22,16,12),new T.MeshStandardMaterial({color:0x362b37}));
    hair.position.set(-.31,0,-.29);hair.scale.y=1.7;rig.head.add(hair);
   }
   for(const leg of rig.legs)if(!a.robot)leg.children[0].scale.y=1.17;
   if(teacher){
    const hair=new T.Mesh(new T.SphereGeometry(.21,16,12),new T.MeshStandardMaterial({color:0x322432}));
    hair.position.set(0,.49,-.15);rig.head.add(hair);
    for(const side of [-1,1]){
     const glasses=new T.Mesh(new T.TorusGeometry(.134,.013,6,30),new T.MeshStandardMaterial({color:0x322432}));
     glasses.position.set(.151*side,.045,.425);rig.head.add(glasses);
    }
   }
   const shadow=new T.Mesh(new T.CircleGeometry(1,36),new T.MeshBasicMaterial({color:0x253448,transparent:true,opacity:.19,depthWrite:false}));
   scene.add(rig.root,shadow);shadows.set(a.id,shadow);cache.set(a.id,rig);
   return rig;
 }
 let last=-Infinity,wasPaused=false;
 return {
  paint(actors:Record<string,Actor>,time:number,paused:boolean){
   if(paused===wasPaused&&time-last<32&&Object.values(actors).every(a=>a.rig.root.style.visibility==="hidden"))return;
   last=time;wasPaused=paused;
   for(const [id,rig] of cache){rig.root.visible=false;shadows.get(id)!.visible=false}
   for(const a of Object.values(actors)){
    const rig=cache.get(a.id)??build(a);
    const {root,head}=rig,scale=a.sc*(a.robot?59:47);
    root.visible=true;
    const step=Math.sin(a.phase)*a.walkAmt;
    root.position.set(a.x,540-a.y+a.jump+Math.abs(step)*3-(a.robot?.085:.18)*scale,0);
    root.scale.setScalar(scale);
    root.rotation.y=T.MathUtils.lerp(root.rotation.y,a.flip*(.16+.51*a.walkAmt),.24);
    head.rotation.y=a.flip*(a.talk?.04:.16);
    head.rotation.z=-a.headRot*Math.PI/180;
    head.rotation.x=(a.talk?.035*Math.sin(a.t*4):0)+.03*step;
    for(const eye of rig.eyes)eye.scale.y=a.blink;
    const smile=head.getObjectByName("smile");
    if(smile)smile.visible=a.jaw<.09;
    rig.mouth.scale.y=.08+.95*a.jaw;
    rig.mouth.scale.x=1+.24*a.jaw;
    for(let i=0;i<2;i++){
     const side=i?1:-1,arm=a.rig.arms[a.flip===1?i:1-i];
     const shoulder=rig.arms[i],elbow=rig.forearms[i];
     const factor=a.sc/scale;
     const rest=a.robot?1.23:2.16;
     const reach=Math.min(1,Math.abs(arm.a1)*.85);
     shoulder.position.set(a.flip*arm.sx*factor,rest,0);
     const upper=(arm.U*factor-(a.robot?.11:.22))*(.9+.1*reach);
     const lower=arm.F*factor*(.74+.26*reach);
     const length=a.robot?.35:.44;
     shoulder.children[1].position.y=-upper/2;
     shoulder.children[1].scale.y=upper/length;
     elbow.position.y=-upper;
     elbow.children[1].position.y=-lower/2;
     elbow.children[1].scale.y=lower/length;
     rig.hands[i].position.y=-lower;
     shoulder.rotation.z=-a.flip*arm.a1+step*side*.24;
     elbow.rotation.z=-a.flip*arm.a2;
     shoulder.rotation.x=-.08+side*step*.32;
     rig.legs[i].rotation.x=side*step*.48;
     rig.legs[i].rotation.z=side*step*.25;
     rig.legs[i].position.y=(a.robot?.63:1.4)+Math.max(0,side*Math.cos(a.phase))*a.walkAmt*.09;
    }
    const shadow=shadows.get(a.id)!;
    shadow.visible=true;shadow.position.set(a.x,540-a.y,-90);shadow.scale.set(33*a.sc,6*a.sc,1);
    a.rig.root.style.visibility="hidden";
   }
   renderer.render(scene,camera);
  },
  dispose(){
   pane.remove();
   scene.traverse(m=>{if(m instanceof T.Mesh){m.geometry.dispose();for(const mat of [m.material].flat())mat.dispose()}});
   renderer.dispose();
  }
 };
}
