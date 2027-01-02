import {useEffect,useRef} from "react";
import * as T from "three";

// Synthetic depth surface. The demonstration never uses the device camera.
export function ScanScene(){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current!;
  if(!window.WebGL2RenderingContext||!canvas.getContext("webgl2",{alpha:true,antialias:true}))return;
  const gl=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  gl.setSize(480,600,false);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1.25,-1.25,.1,10);
  cam.position.z=5;
  const mesh=new T.SphereGeometry(1,112,112);
  const p=mesh.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const f=(u:number,v:number,w:number,h:number)=>Math.exp(-(((Math.abs(x)-u)/w)**2+((y-v)/h)**2));
   const relief=.25*f(0,-.12,.13,.14)+.18*f(0,.02,.105,.35)-.14*f(.41,.12,.25,.13)
    +.095*f(.4,.26,.34,.085)+.10*f(.44,-.1,.24,.18)+.065*f(.15,-.17,.08,.055)
    +.09*f(0,-.43,.27,.085)-.064*f(0,-.425,.29,.02)+.09*f(0,-.69,.27,.15);
   p.setXYZ(i,x*(.81+Math.min(0,y)*.17),y*1.14,z*.8+(z>0?relief:0));
  }
  mesh.computeVertexNormals();
  const paint=new T.MeshPhysicalMaterial({color:0x3289af,metalness:.33,roughness:.42,clearcoat:.3});
  const head=new T.Mesh(mesh,paint);
  const lines=new T.WireframeGeometry(mesh);
  const ink=new T.LineBasicMaterial({color:0x92f9ff,transparent:true,opacity:.095});
  head.add(new T.LineSegments(lines,ink));
  scene.add(head,new T.HemisphereLight(0x9ddfff,0x154185,1.3));
  const key=new T.DirectionalLight(0xbfffff,3.6),rim=new T.DirectionalLight(0x3b76ff,6);
  key.position.set(-3,4,3);rim.position.set(3,1,-2);scene.add(key,rim);
  const draw=()=>gl.render(scene,cam);
  draw();
  const move=(event:PointerEvent)=>{
   const rect=canvas.getBoundingClientRect();
   head.rotation.y=((event.clientX-rect.left)/rect.width-.5)*.26;
   draw();
  };
  const parent=canvas.parentElement!;
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches)parent.addEventListener("pointermove",move);
  return ()=>{parent.removeEventListener("pointermove",move);mesh.dispose();paint.dispose();lines.dispose();ink.dispose();gl.dispose()};
 },[]);
 return <canvas aria-hidden="true" ref={ref}/>;
}
