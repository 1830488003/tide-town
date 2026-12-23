import * as T from './three.js';
import {Batch,block,prop} from './art.js';
import {blueprints} from './quarters.js';
import {colors} from './world.js';

// One tiny reusable drawing surface, with the same mesh builders as the street.
let stage;
function studio(){
 const canvas=document.createElement('canvas');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
 renderer.setSize(208,176,false);
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(24,208/176,.01,180);
 const sun=new T.DirectionalLight('#fff1d2',2.2);
 sun.position.set(-3,6,5);
 const batch=new Batch(new T.Group());
 scene.add(batch.root,new T.HemisphereLight('#fffdf6','#edddcc',1.9),sun);
 const matrix=new T.Matrix4(),point=new T.Vector3(),min=new T.Vector3(),max=new T.Vector3();
 return (out,shop,id)=>{
   batch.clear();
   if(shop){
      const v=blueprints[id];
      block(batch,{shops:[{...v,model:id,color:id%12}]},null,0,[0,0],[v.w,v.d]);
   }else prop(batch,id,colors[id%12]);
   batch.end();
   min.setScalar(Infinity);max.setScalar(-Infinity);
   for(const [key,m] of Object.entries(batch.list)){
     m.visible=key!=='shade'&&m.count>0;
     if(!m.visible)continue;
     const g=m.geometry;if(!g.boundingBox)g.computeBoundingBox();
     const {min:a,max:b}=g.boundingBox;
     for(let i=0;i<m.count;i++){
       m.getMatrixAt(i,matrix);
       for(let j=0;j<8;j++){
         point.set(j&1?a.x:b.x,j&2?a.y:b.y,j&4?a.z:b.z).applyMatrix4(matrix);
         min.min(point);max.max(point);
       }
     }
   }
   const center=min.clone().lerp(max,.5),size=max.clone().sub(min);
   const r=Math.max(.04,(size.x*.87+size.z*.5)*176/208,size.y*.93+(size.x*.5+size.z*.87)*.37);
   camera.position.set(.49,.41,.89).normalize().multiplyScalar(r*2.93).add(center);
   camera.lookAt(center);renderer.render(scene,camera);
   out.width=208;out.height=176;out.getContext('2d').drawImage(canvas,0,0);
   out.dataset.ready='1';
 };
}
export function previews(root,shop){
 const queue=new Set();
 let frame=0;
 function paint(){
   frame=0;
   if(!queue.size)return;
   const item=queue.values().next().value;queue.delete(item);
   if(item.isConnected){
      try{stage??=studio();stage(item,shop,+item.dataset.id)}
      catch(e){console.warn('素材缩略图不可用',e);observer.disconnect();queue.clear();return}
   }
   if(queue.size)frame=requestAnimationFrame(paint);
 }
 const observer=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.isIntersecting&&e.target.dataset.ready!=='1')queue.add(e.target);
      else {
        queue.delete(e.target);
        if(!e.isIntersecting&&e.target.dataset.ready){
           e.target.width=e.target.height=1;delete e.target.dataset.ready;
        }
      }
    }
    if(queue.size&&!frame)frame=requestAnimationFrame(paint);
 },{root,rootMargin:'140px'});
 return {add(btn,id){
    const canvas=document.createElement('canvas');
    canvas.dataset.id=id;canvas.width=canvas.height=1;canvas.setAttribute('aria-hidden','true');
    btn.querySelector('i').replaceWith(canvas);observer.observe(canvas);
 },clear(){observer.disconnect();queue.clear();cancelAnimationFrame(frame);frame=0}};
}
