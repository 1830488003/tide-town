import {skyPose} from './sky-path.js';
import {afloat} from './banks.js';
import {elevation} from './piers.js';
import * as T from './three.js';
import {citizen} from './citizen.js';
import {near} from './world.js';

// Different enter/exit distances keep small movements from triggering rebuilds.
export const useNear=(distance,wasNear)=>wasNear?distance<=12:distance<9;

export function residentsView(parent){
 const models=new Map(),point=new T.Vector3(),visible=[];
 function reset(){
   for(const a of models.values())a.dispose();
   models.clear();
 }
 function draw(app,camera,crowd,player,elapsed,shade){
   camera.updateMatrixWorld();
   const low=app.low,limit=low?12:22,nearLimit=low?3:6;
   const ty=Math.tan(camera.fov*Math.PI/360),tx=ty*camera.aspect;
   const marginX=1.35*Math.hypot(1,tx),marginY=1.35*Math.hypot(1,ty);
   visible.length=0;
   for(const a of models.values())a.root.visible=false;
   for(let i=0;i<crowd.length;i++){
     if(app.t.passenger?.id===i)continue;
     const rider=app.sky?.id===i?skyPose(app.sky.u,app.sky.side,true):app.sail?.id===i?afloat(app.sail.u,elapsed):null;
     const n=crowd[i],x=rider?rider.x:near(n.x,player.x),z=rider?rider.z-(app.sky?0:.58):near(n.z,player.z);
     const d=Math.hypot(x-player.x,z-player.z);
     if(d>(low?19:31))continue;
     // Test a padded sphere around the complete figure in camera space.
     const level=rider?rider.y+(app.sky?0:.15):elevation(app.t,n.x,n.z);
     point.set(x,1+level,z).applyMatrix4(camera.matrixWorldInverse);
     const depth=-point.z;
     if(depth< -1.35||Math.abs(point.x)>depth*tx+marginX||Math.abs(point.y)>depth*ty+marginY)continue;
     const actor=models.get(i);
     visible.push({i,x,z,d,level,actor,priority:rider||i===app.talking?-1:d-(actor?.selected ? .55 : 0)});
   }
   visible.sort((a,b)=>a.priority-b.priority);
   if(visible.length>limit)visible.length=limit;
   let built=false,nearCount=0;
   for(const v of visible){
     const {i,d,x,z}=v,n=crowd[i];
     let a=v.actor;
     const detailed=nearCount<nearLimit&&useNear(d,a?.level==='near');
     if(detailed)nearCount++;
     const level=detailed?'near':'far';
     // At most one build per frame. Keep the current mesh until its replacement is ready.
     if(!built&&a?.level!==level){
       const next=citizen(app.t.people[i],i,level);
       a?.dispose();models.set(i,a=next);parent.add(a.root);built=true;
     }
     if(!a)continue;
     a.root.visible=true;a.lastSeen=elapsed;
     if(app.sky?.id===i){const {u,side}=app.sky,r=skyPose(u,side,true);a.pose(x,z,u===.5?Math.PI:r.angle,r.walking&&u!==.5?u*91:0,elapsed,false,false);}
     else if(app.flight?.id===i)a.pose(x,z,Math.PI,0,elapsed,false,false);
     else if(app.sail?.id===i)a.pose(x,z,0,0,elapsed,true);else a.pose(x,z,n.ang,n.walking?n.walk:0,elapsed,false,false,app.talking===i);
     a.root.position.y+=v.level;
     if(app.sky?.id!==i&&app.sail?.id!==i)shade.part('shade',x,.03+v.level,z,.76,.012,.52,'#121826');
   }
   // A small warm cache makes camera pans cheap, but driving cannot accumulate a town's worth of meshes.
   const idle=[];
   for(const [i,a] of models){
     a.selected=a.root.visible;
     if(!a.selected)idle.push([i,a]);
   }
   idle.sort((a,b)=>b[1].lastSeen-a[1].lastSeen);
   idle.forEach(([i,a],k)=>{
     if(k>=(low?3:6)||elapsed-a.lastSeen>7){a.dispose();models.delete(i)}
   });
 }
 return {draw,reset,forget(i){models.get(i)?.dispose();models.delete(i)},shown:i=>!!models.get(i)?.root.visible};
}
