import {useEffect,useRef} from "react";
import * as T from "three";

// A studio illustration. The experiment's specified sensor reading is not sampled from the display.
function setup(canvas:HTMLCanvasElement){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setSize(640,256,false);
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;
 const world=new T.Scene(),camera=new T.OrthographicCamera(-3,3,1.2,-1.2,.1,16);
 camera.position.z=6;
 const key=new T.DirectionalLight(0xfff3ce,2);
 key.position.set(-2,3,5);
 key.castShadow=true;
 key.shadow.mapSize.set(512,512);
 key.shadow.normalBias=.008;
 key.shadow.radius=3;
 const fill=new T.HemisphereLight(0xc9eeff,0x5f7953,1);
 world.add(key,fill);
 // Procedural sky gradient lit into the scene. It is not a photographed HDRI, so it is called a sky here and nowhere else.
 const sky=new T.Scene(),dome=new T.SphereGeometry(10,24,12),colours=[] as number[],tint=new T.Color();
 for(let i=0;i<dome.attributes.position.count;i++){tint.set(0xcfe9ff).lerp(new T.Color(0xfff1c9),Math.max(0,-dome.attributes.position.getY(i)/10)).lerp(new T.Color(0x5aa0e6),Math.max(0,dome.attributes.position.getY(i)/10));colours.push(tint.r,tint.g,tint.b)}
 dome.setAttribute("color",new T.Float32BufferAttribute(colours,3));
 const skyMesh=new T.Mesh(dome,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide}));
 sky.add(skyMesh);
 const pmrem=new T.PMREMGenerator(renderer),env=pmrem.fromScene(sky,.04);
 world.environment=env.texture;
 world.fog=new T.Fog(0xe3f3ff,5.5,8.5);
 const dustSeed=(i:number)=>((i*9301+49297)%233280)/233280;
 const dustGeometry=new T.BufferGeometry();
 dustGeometry.setAttribute("position",new T.Float32BufferAttribute(Array.from({length:120},(_,i)=>[(dustSeed(i)-.5)*5.6,(dustSeed(i+300)-.5)*2.2,.8+dustSeed(i+700)*.8]).flat(),3));
 const dust=new T.Points(dustGeometry,new T.PointsMaterial({color:0xfff6d6,size:.025,transparent:true,opacity:.7,depthWrite:false}));
 world.add(dust);
 const texture=(draw:(c:CanvasRenderingContext2D)=>void)=>{
   const image=document.createElement("canvas");
   image.width=image.height=256;
   draw(image.getContext("2d")!);
   return new T.CanvasTexture(image);
 };
 const grain=texture(c=>{
   const data=c.createImageData(256,256);
   let seed=8;
   for(let i=0;i<data.data.length;i+=4){
     seed=(seed*16807)%2147483647;
     const v=95+seed%135;
     data.data.set([v,v,v,255],i);
   }
   c.putImageData(data,0,0);
 });
 const contact=texture(c=>{
   const g=c.createRadialGradient(128,128,5,128,128,108);
   g.addColorStop(0,"#333");g.addColorStop(1,"white");c.fillStyle=g;c.fillRect(0,0,256,256);
 });
 const ground=new T.Mesh(new T.PlaneGeometry(6.2,2.6,96,40),new T.MeshStandardMaterial({
   color:0xc9ac76,displacementMap:grain,displacementScale:.06,roughnessMap:grain,aoMap:contact,bumpMap:grain,bumpScale:.05
 }));
 ground.receiveShadow=true;
 world.add(ground);
 const surface=texture(c=>{
   c.beginPath();c.moveTo(4,130);c.bezierCurveTo(63,5,195,0,253,125);
   c.bezierCurveTo(200,244,66,263,4,130);c.closePath();c.clip();
   const g=c.createLinearGradient(0,30,0,230);
   g.addColorStop(0,"#bae55b");g.addColorStop(.5,"#509335");g.addColorStop(1,"#256330");
   c.fillStyle=g;c.fillRect(0,0,256,256);
   c.strokeStyle="#e2fda890";
   for(const sign of [-1,1])for(let x=18;x<235;x+=19){
     c.beginPath();c.moveTo(x,128);c.quadraticCurveTo(x+35,128+30*sign,x+45,128+89*sign);c.stroke();
   }
   c.fillStyle="#d4ed8d";c.fillRect(0,126,255,4);
 });
 surface.colorSpace=T.SRGBColorSpace;
 const blade=new T.PlaneGeometry(3.45,2.1,44,20);
 const pos=blade.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setZ(i,.25*Math.cos(pos.getX(i)*1.7)-.2*Math.abs(pos.getY(i)));
 blade.computeVertexNormals();
 const leaf=new T.Mesh(blade,new T.MeshPhysicalMaterial({
   map:surface,alphaTest:.45,roughness:.85,roughnessMap:grain,clearcoat:.16,clearcoatRoughness:.55
 }));
 leaf.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:surface,alphaTest:.45});
 leaf.position.z=.55;leaf.rotation.z=.25;leaf.castShadow=true;
 world.add(leaf);
 const border=new T.InstancedMesh(blade,leaf.material,8);
 const transform=new T.Object3D();
 for(let i=0;i<8;i++){
   transform.position.set((i%2?1:-1)*(2.75+.18*Math.sin(i)),Math.floor(i/2)*.79-1.2,.32);
   transform.rotation.z=i*1.7;transform.scale.setScalar(.47);transform.updateMatrix();
   border.setMatrixAt(i,transform.matrix);
 }
 world.add(border);
 return {render(n:number){
    key.intensity=2.6*(1-n/5);fill.intensity=1.1-.15*n;
    world.environmentIntensity=.55*(1-n/6);renderer.toneMappingExposure=1.05-.07*n;(dust.material as T.PointsMaterial).opacity=.75*(1-n/5);
    renderer.render(world,camera);
   },dispose(){
    for(const resource of [env,pmrem,dome,skyMesh.material,dustGeometry,dust.material,key.shadow,grain,contact,surface,ground.geometry,ground.material,blade,leaf.material,leaf.customDepthMaterial,border,renderer])resource?.dispose();
   }};
}
export default function LeafLight({shade}:{shade:number}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const view=useRef<ReturnType<typeof setup>|null>(null);
 useEffect(()=>{
   const el=canvas.current!;
   if(!window.WebGL2RenderingContext||!el.getContext("webgl2",{alpha:true,antialias:true})){el.hidden=true;return}
   try{view.current=setup(el)}catch{el.hidden=true}
   return ()=>{view.current?.dispose();view.current=null};
 },[]);
 useEffect(()=>view.current?.render(shade),[shade]);
 return <canvas ref={canvas} aria-hidden="true" style={{width:"100%",maxWidth:580,aspectRatio:"5/2",borderRadius:14}}/>;
}
