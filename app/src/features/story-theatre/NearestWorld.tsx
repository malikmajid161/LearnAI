import {useEffect,useRef} from "react";
import * as T from "three";

export type Ruler={max:number;marks:[number,string,0|1][];now:number;nearest:number[]};

// A lit stage for the number-line labs. It only draws the lab's own numbers; it never decides the nearest example.
function setup(canvas:HTMLCanvasElement,calm:boolean){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
 renderer.setSize(640,256,false);
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 const world=new T.Scene(),camera=new T.PerspectiveCamera(36,640/256,.1,40);
 world.fog=new T.Fog(0xcfe3f7,7,14);
 const key=new T.DirectionalLight(0xfff0cf,2.4);
 key.position.set(-3,5,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
 key.shadow.camera.left=-4;key.shadow.camera.right=4;key.shadow.camera.top=3;key.shadow.camera.bottom=-3;key.shadow.normalBias=.02;
 world.add(key,new T.HemisphereLight(0xc9e6ff,0x4a5a44,1.1));
 // Procedural sky gradient for reflections (not a photographed HDRI).
 const sky=new T.Scene(),dome=new T.SphereGeometry(10,24,12),shades=[] as number[],tint=new T.Color();
 for(let i=0;i<dome.attributes.position.count;i++){const y=dome.attributes.position.getY(i)/10;tint.set(0xd6ebff).lerp(new T.Color(0xfff0cc),Math.max(0,-y)).lerp(new T.Color(0x4f95e0),Math.max(0,y));shades.push(tint.r,tint.g,tint.b)}
 dome.setAttribute("color",new T.Float32BufferAttribute(shades,3));
 const skyMat=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide});
 sky.add(new T.Mesh(dome,skyMat));
 const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(sky,.04);
 world.environment=env.texture;world.environmentIntensity=.7;
 const floorMat=new T.MeshStandardMaterial({color:0x5d7fae,roughness:.5,metalness:.2});
 const floor=new T.Mesh(new T.PlaneGeometry(16,9),floorMat);
 floor.rotation.x=-Math.PI/2;floor.position.y=-.01;floor.receiveShadow=true;world.add(floor);
 const railMat=new T.MeshPhysicalMaterial({color:0xe8eef7,roughness:.3,clearcoat:.6,clearcoatRoughness:.2});
 const rail=new T.Mesh(new T.BoxGeometry(6.2,.06,.22),railMat);rail.position.y=.03;rail.receiveShadow=true;world.add(rail);
 const items=new T.Group();world.add(items);
 const mats=[new T.MeshPhysicalMaterial({color:0x3b82f6,roughness:.25,clearcoat:1,clearcoatRoughness:.12,emissive:0x000000}),
             new T.MeshPhysicalMaterial({color:0xf59e0b,roughness:.3,clearcoat:.8,clearcoatRoughness:.2,emissive:0x000000})];
 const ballGeo=new T.SphereGeometry(.22,32,20),boxGeo=new T.BoxGeometry(.4,.4,.4);
 const pointerMat=new T.MeshStandardMaterial({color:0xffffff,emissive:0x5eead4,emissiveIntensity:.9,roughness:.3});
 const pointer=new T.Mesh(new T.ConeGeometry(.2,.5,24),pointerMat);pointer.rotation.x=Math.PI;pointer.castShadow=true;world.add(pointer);
 const beamMat=new T.MeshBasicMaterial({color:0x5eead4,transparent:true,opacity:.85});
 const beam=new T.Mesh(new T.CylinderGeometry(.045,.045,1,12),beamMat);beam.rotation.z=Math.PI/2;world.add(beam);
 const glow=new T.PointLight(0x5eead4,0,3.2);world.add(glow);
 const dustGeo=new T.BufferGeometry(),seed=(i:number)=>((i*9301+49297)%233280)/233280;
 dustGeo.setAttribute("position",new T.Float32BufferAttribute(Array.from({length:90},(_,i)=>[(seed(i)-.5)*7,.2+seed(i+300)*2.2,(seed(i+700)-.5)*2.6]).flat(),3));
 const dustMat=new T.PointsMaterial({color:0xffffff,size:.03,transparent:true,opacity:.55,depthWrite:false});
 const dust=new T.Points(dustGeo,dustMat);world.add(dust);
 let current:Ruler|null=null,px=0,tx=0,raf=0,clock=0,last=0;
 const X=(v:number,max:number)=>-2.8+5.6*v/max;
 const build=(r:Ruler)=>{
   items.clear();
   for(const [v,,g] of r.marks){
     const m=new T.Mesh(g===0?ballGeo:boxGeo,mats[g].clone());
     m.position.set(X(v,r.max),g===0?.27:.23,0);m.castShadow=true;m.userData.v=v;items.add(m);
   }
 };
 let visible=true;const watch=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(e=>{visible=e[0]?.isIntersecting??true;if(visible&&!calm&&!raf&&current)raf=requestAnimationFrame(frame)}):null;watch?.observe(canvas);
 const frame=(time:number)=>{raf=0;if(!visible)return;
   const dt=Math.min(.05,(time-last)/1000||.016);last=time;clock+=dt;
   if(current){
     px+=(tx-px)*Math.min(1,dt*9);
     pointer.position.set(px,.95+(calm?0:Math.sin(clock*3)*.04),0);
     const near=current.nearest[0];
     beam.visible=near!==undefined;glow.intensity=near!==undefined?1.6:0;
     if(near!==undefined){
       const a=px,b=X(near,current.max);beam.scale.y=Math.max(.001,Math.abs(b-a));beam.position.set((a+b)/2,.7,0);glow.position.set(b,1.1,.6);
     }
     for(const m of items.children as T.Mesh[]){
       const hit=current.nearest.includes(m.userData.v);
       const mat=m.material as T.MeshPhysicalMaterial;mat.emissive.setHex(hit?0x5eead4:0);mat.emissiveIntensity=hit?.5+.25*Math.sin(clock*5):0;
       m.scale.setScalar(hit?1.18:1);m.rotation.y=calm?0:clock*(hit?1.5:.3);
     }
   }
   const sway=calm?0:Math.sin(clock*.5)*.2;
   camera.position.set(Math.sin(sway)*4.6,1.7,Math.cos(sway)*4.6);camera.lookAt(0,.5,0);
   dust.rotation.y=calm?0:clock*.02;
   renderer.render(world,camera);
   if(!calm)raf=requestAnimationFrame(frame);
 };
 return {set(r:Ruler){
    if(!current||current.marks.length!==r.marks.length||current.marks.some((m,i)=>m[0]!==r.marks[i][0]||m[2]!==r.marks[i][2])){build(r);px=X(r.now,r.max)}
    current=r;tx=X(r.now,r.max);
    if(calm){px=tx;frame(performance.now())}
    else if(!raf)raf=requestAnimationFrame(frame);
   },dispose(){
    watch?.disconnect();cancelAnimationFrame(raf);raf=0;
    for(const resource of [env,pmrem,dome,skyMat,floor.geometry,floorMat,rail.geometry,railMat,ballGeo,boxGeo,pointer.geometry,pointerMat,beam.geometry,beamMat,dustGeo,dustMat,key.shadow,...mats,renderer])resource?.dispose();
    for(const m of items.children as T.Mesh[])(m.material as T.Material).dispose();
   }};
}
// Weak hardware and data-saver users keep the plain 2D number line, so the defence machine and cheap phones never pay for the 3D stage.
export function lowPower(){
 const n=navigator as Navigator&{deviceMemory?:number;connection?:{saveData?:boolean}};
 return Boolean(n.connection?.saveData)||(n.deviceMemory!==undefined&&n.deviceMemory<=2)||(n.hardwareConcurrency!==undefined&&n.hardwareConcurrency<=2);
}
export default function NearestWorld({ruler}:{ruler:Ruler}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const view=useRef<ReturnType<typeof setup>|null>(null);
 useEffect(()=>{
   const el=canvas.current!;
   if(lowPower()||!window.WebGL2RenderingContext||!el.getContext("webgl2",{alpha:true,antialias:true})){el.hidden=true;return}
   const calm=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false;
   try{view.current=setup(el,calm)}catch{el.hidden=true}
   return ()=>{view.current?.dispose();view.current=null};
 },[]);
 useEffect(()=>view.current?.set(ruler),[ruler]);
 return <canvas className="live-world" ref={canvas} aria-hidden="true"/>;
}
