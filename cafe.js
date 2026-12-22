import * as T from './three.js';
import {Batch,prop} from './art.js';
import {citizen} from './citizen.js';
import {clamp,dist} from './world.js';
const seats=[{x:-3,z:.5},{x:3,z:.5},{x:-3,z:2.7},{x:3,z:2.7}];
export const bar={x:0,z:-2.42};
export function coffeeRoom(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.05,60),b=new Batch(scene),p=b.part.bind(b);
 const wall='#26433c',oak='#9c6245',pale='#f1d7b1',dark='#292b2e',brass='#e5b46d';
 scene.background=new T.Color('#23363c');
 const sun=new T.DirectionalLight('#ffdfaa',1.45);sun.position.set(-2,6,3);scene.add(sun,new T.HemisphereLight('#fff1dd','#d39162',1.64));
 const lamp=new T.PointLight('#fdb16b',10,7);lamp.position.set(0,2.7,-2);scene.add(lamp);
 p('box',0,-.14,0,12,.13,15,'#74452c');
 for(let x=-15;x<=15;x++)p('box',x*.34,-.065,0,.336,.13,9.5,x%2?'#9c7355':'#ad8062');
 p('box',0,2.4,-4.23,10.8,4.8,.21,wall);
 for(let s of [-1,1]){
  p('box',s*5,1.8,0,.165,3.6,9.4,pale);
  for(let j=0;j<4;j++){
   p('box',s*4.89,1.92,-2.62+j*1.92,.1,2.51,1.63,'#7eb4bc');
   p('box',s*4.78,.65,-2.62+j*1.92,.22,.11,1.76,oak);
  }
  prop(b,2,brass,4.14*s,-2.88);prop(b,2,wall,4.23,3.22);
  for(let y of [1.32,1.95,2.58]){
   p('box',s*3.13,y,-3.96,2.91,.094,.36,oak);
   for(let j=0;j<7;j++)p('round',s*(1.9+j*.39),y+.21,-3.86,.24,.31,.24,[brass,'#365963',pale][j%3]);
  }
 }
 p('box',0,.52,-1.92,5.6,1.04,.85,wall);p('box',0,1.08,-1.92,5.86,.12,1.02,pale);
 for(let j=-20;j<=20;j++)p('box',j*.135,.52,-1.47,.07,.98,.045,oak);
 p('box',-1.69,1.46,-1.91,1.32,.62,.65,dark);p('box',-1.69,1.56,-1.53,1.16,.22,.21,'#c9bfb0');
 for(let x of [-1.96,-1.48])p('round',x,1.88,-1.91,.35,.23,.35,brass);
 for(let j=0;j<6;j++)p('trunk',1.25+j*.2,1.26,-1.8,.14,.23,.14,pale);
 for(let x of [-2,2]){p('round',x,3.28,-1.93,.032,1.19,.032,dark);p('roof',x,2.74,-1.93,.68,.39,.68,brass);p('ball',x,2.53,-1.93,.19,.19,.19,'#fff6ab');}
 for(const a of seats){
  prop(b,5,oak,a.x,a.z-.8);p('box',a.x,.465,a.z,.78,.172,.72,wall);p('box',a.x,.79,a.z+.33,.78,.64,.12,wall);
  for(let x of [-.3,.3])p('box',a.x+x,.216,a.z,.079,.43,.69,oak);
  p('round',a.x,1.05,a.z-.8,.158,.17,.158,pale);
 }
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=320;const ctx=canvas.getContext('2d');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(3.08,1.3),new T.MeshBasicMaterial({map}));sign.position.set(0,2.43,-4.06);scene.add(sign);b.end();
 const guest={x:0,z:3.58};let seated=false,angle=Math.PI,step=0,staff,index=-1;
 function enter(name,person,i){
   seated=false;angle=Math.PI;Object.assign(guest,{x:0,z:3.58});index=i;staff?.dispose();staff=null;
   ctx.fillStyle='#153830';ctx.fillRect(0,0,768,320);ctx.fillStyle='#f9d99d';ctx.font='36px Georgia';ctx.textAlign='center';ctx.fillText('T I D E   /   C O F F E E',384,70);ctx.font='bold 72px Microsoft YaHei';ctx.fillText(name,384,183,684);ctx.font='32px Georgia';ctx.fillText('ESPRESSO    •    LATTE    •    TEA',384,262);map.needsUpdate=true;
 }
 function render(renderer,hero,app,x,z,dt,time){
   const moving=Math.hypot(x,z)>.12;
   if(moving){seated=false;angle=Math.atan2(x,z);step+=dt*8;
    const nx=clamp(guest.x+x*dt*2.9,-4.46,4.46),nz=clamp(guest.z+z*dt*2.9,-1.06,4.13);
    if(!seats.some(q=>Math.hypot(nx-q.x,nz-q.z+.8)<.83)){guest.x=nx;guest.z=nz;}
   }
   if(!staff){staff=citizen(app.t.people[index],index);if(staff)scene.add(staff.root);}
   staff?.pose(0,-2.95,0,0,time);
   if(hero){scene.add(hero.root);hero.pose(guest.x,guest.z,angle,moving?step:0,time,seated);}
   camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<600?65:52;camera.updateProjectionMatrix();
   camera.position.set(guest.x*.65,3.32,guest.z+4.57);camera.lookAt(guest.x*.88,1.03,guest.z-1.18);renderer.render(scene,camera);
 }
 function action(){
   if(seated)return {name:'起身',run(){seated=false}};
   const chair=seats.find(s=>dist(s,guest)<1.36);
   if(chair)return {name:'坐下',run(){Object.assign(guest,chair);seated=true;angle=Math.PI}};
   if(guest.z<.74&&Math.abs(guest.x)<2.95)return {name:'点单 / 交谈',kind:'order',index};
   return {name:'离开店铺',kind:'leave'};
 }
 return {enter,render,action,scene,get index(){return index}};
}
