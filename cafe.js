import {companion} from './appointment.js';
import {items} from './design.js';
import * as T from './three.js';
import {roomPlan,walkable} from './rooms.js';
import {furnish} from './design.js';
import {goods} from './market.js';
import {Batch,prop} from './art.js';
import {citizen} from './citizen.js';
import {clamp,dist} from './world.js';

export const bar={x:0,z:-2.42};
export function coffeeRoom(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.05,60),b=new Batch(scene),p=b.part.bind(b);
 let wall='#26433c';const oak='#9c6245',pale='#f1d7b1',dark='#292b2e',brass='#e5b46d';
 scene.background=new T.Color('#23363c');
 const sun=new T.DirectionalLight('#ffdfaa',1.45);sun.position.set(-2,6,3);scene.add(sun,new T.HemisphereLight('#fff1dd','#d39162',1.64));
 const lamp=new T.PointLight('#fdb16b',10,7);lamp.position.set(0,2.7,-2);scene.add(lamp);
 let plan;
 function furnishRoom(shop,lot,lore){
   plan=roomPlan(shop,lot,lore);
   const {half,front,key,lounge,accent,pieces,seed}=plan;
   b.clear();wall=plan.wall;
   const trim=['#dca65f','#b98855','#eac58b','#c88157'][seed%4];
   const box=(...a)=>p('box',...a);
   const length=front+7.45,mid=(front-1.05)/2;
   box(0,-.14,mid,half*2+.16,.2,length,'#533b2c');
   const wood=key==='clinic'?['#b7d1cb','#c4dad1']:key==='cinema'?['#55323d','#573541']:[['#987156','#a87c5b'],['#a48162','#b39072'],['#83634e','#916d57']][seed%3];
   for(let j=0;j<28;j++)box(half*((j+.5)/14-1),-.04,mid,half/14-.004,.08,length,wood[j%2]);
   box(0,2.38,-4.23,half*2+.23,4.8,.21,wall);
   box(0,1.22,-4.1,half*2,.055,.08,trim);
   box(0,2.43,-4.1,3.26,1.46,.065,trim);
   box(0,.009,1.29,1.82,.012,4.44,wall);
   for(const s of [-1,1]){
     box(s*.81,.019,1.29,.04,.008,4.27,trim);
     box(0,.019,1.29+s*2.116,1.62,.008,.04,trim);
     box(s*half,2.37,mid,.14,4.74,length,pale);
     for(let j=0;j<4;j++){
       const z=-2.89+j*1.91;
       box(s*(half-.093),2.08,z,.07,2.54,1.72,wall);
       for(const i of [-1,1])for(const v of [-1,1])box(s*(half-.14),2.08+i*.596,z+v*.398,.05,1.14,.74,i>0?'#9fd3dc':'#76a4ac');
       box(s*(half-.17),.79,z,.23,.09,1.75,oak);
     }
     const x=s*(half-1.18);
     box(x,2.51,-3.87,1.72,.076,.47,trim);
     for(let j=-1;j<=1;j++)furnish(b,[96,174,197,204,97,25,175,208][(seed+j+9+(s>0?3:0))%8],pale,x+j*.56,-3.86,2.55);
     p('round',s*1.73,3.45,-1.93,.032,1.1,.032,dark);
     p('roof',s*1.73,2.97,-1.93,.68,.39,.68,trim);
     p('ball',s*1.73,2.76,-1.93,.19,.19,.19,'#fff6ab');
   }
   if(lounge){
     if(key==='cinema'||key==='school'){
       box(0,2.43,-4.101,5.45,1.99,.04,trim);
       box(0,2.43,-4.077,5.28,1.86,.019,key==='school'?'#203e39':'#ead9c1');
     }
     if(key==='cinema')for(const s of [-1,1])for(let j=0;j<5;j++)p('round',s*(2.62+j*.153),1.99,-3.91,.23,3.96,.25,j%2?'#8c2840':'#691e3b');
     if(key!=='cinema')for(const s of [-1,1]){
       const x=1.16*s;
       box(x,.41,-1.98,.62,.82,.55,oak);box(x,.84,-1.98,.71,.065,.64,trim);
       furnish(b,s===plan.flip?accent:96,pale,x,-1.98,.876);
     }
   }else{
     box(0,.52,-1.92,3.16,1.04,.85,wall);box(0,1.08,-1.92,3.34,.12,.91,pale);
     for(let j=-11;j<=11;j++)box(j*.135,.52,-1.47,.07,.98,.045,oak);
     furnish(b,accent,trim,1.11,-1.92,1.14);
     if(key==='cafe'){
       box(-1.12,1.46,-1.91,.91,.62,.65,dark);box(-1.12,1.56,-1.53,.84,.22,.21,'#c9bfb0');
       for(let x of [-1.33,-.91])p('round',x,1.88,-1.91,.32,.23,.32,brass);
     }else furnish(b,key==='book'?101:25,pale,-1.14,-1.92,1.14);
   }
   for(const o of plan.solids)p('shade',o.x,.025,o.z,o.w*1.14,.005,o.d*1.16,'#311e1c');
   for(const q of pieces){
     b.at(q.x,q.y,q.z,q.r);
     (q.id<6?prop:furnish)(b,q.id,[oak,wall,trim][q.tone]);
     b.frame=null;
   }
   b.end();
 }
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=320;const ctx=canvas.getContext('2d');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const sign=new T.Mesh(new T.PlaneGeometry(3.08,1.3),new T.MeshBasicMaterial({map}));sign.position.set(0,2.43,-4.06);scene.add(sign);b.end();
 
 function artwork(){
   const {key,seed}=plan;
   ctx.fillStyle=key==='school'?'#203e39':'#213958';ctx.fillRect(0,0,768,320);
   if(key==='school'){
     ctx.strokeStyle='#f9f2d8';ctx.lineWidth=4;
     ctx.beginPath();ctx.moveTo(97,237);ctx.lineTo(97,68);ctx.lineTo(322,237);ctx.closePath();ctx.stroke();
     ctx.strokeRect(97,208,29,29);
     ctx.font='italic 52px Georgia';ctx.fillStyle='#f9f2d8';ctx.fillText('a² + b² = c²',537,173);
     return;
   }
   const night=['tower','cinema','inn'].includes(key);
   const sky=ctx.createLinearGradient(0,0,0,320);
   sky.addColorStop(0,night?'#14254d':'#508894');sky.addColorStop(1,night?'#736296':'#ffca91');
   ctx.fillStyle=sky;ctx.fillRect(0,0,768,320);
   if(night)for(let j=1;j<=70;j++){ctx.fillStyle='#fce9ab';ctx.fillRect((j*331+seed)%766,(j*j*7+seed)%193,3,3)}
   ctx.fillStyle='#ffe1a1';ctx.beginPath();ctx.arc(seed%2?212:548,106,52,0,Math.PI*2);ctx.fill();
   for(let j=0;j<3;j++){
     ctx.beginPath();ctx.moveTo(0,320);
     for(let u=0;u<=786;u+=18)ctx.lineTo(u,167+j*51+33*Math.sin(u*.014+seed+j*4)+17*Math.sin(u*.039+j));
     ctx.lineTo(768,320);ctx.fillStyle=['#537788','#31576b','#173848'][j];ctx.fill();
   }
 }
 const guest={x:0,z:3.58};let seated=false,angle=Math.PI,step=0,staff,index=-1;
 let friend,friendId=-1;
 let blend=0,sequence=null,stand,sittingAt;
 const parcel=new T.Group(),delivery=new Batch(parcel);
 scene.add(parcel);parcel.visible=false;
 function enter(shop,i,lot,lore){
   release();index=i;blend=0;seated=false;angle=Math.PI;Object.assign(guest,{x:0,z:3.58});
   furnishRoom(shop,lot,lore);
   ctx.fillStyle=wall;ctx.fillRect(0,0,768,320);ctx.fillStyle='#f9d99d';ctx.font='36px Georgia';ctx.textAlign='center';
   ctx.fillText(plan.label,384,70);
   ctx.font='bold 72px Microsoft YaHei';ctx.fillText(shop.name,384,183,684);ctx.font='29px Georgia';ctx.fillText('T I D E    /    T O W N',384,262);
   if(plan.lounge)artwork();
   map.needsUpdate=true;
 }
 function deliver(id,sell){
   if(index<0)return;
   const kind=goods[id][2];seated=false;
   sequence={t:0,sell,start:{...guest}};
   delivery.clear();furnish(delivery,kind===17?21:kind,'#d78048');delivery.end();
   parcel.scale.setScalar(kind===21||kind===17?.55:1);
   parcel.visible=false;
 }
 function render(renderer,hero,app,x,z,dt,time){
   const moving=!sequence&&Math.hypot(x,z)>.12;
   if(moving){if(seated)Object.assign(guest,stand);seated=false;angle=Math.atan2(x,z);step+=dt*8;
    const nx=guest.x+x*dt*2.9,nz=clamp(guest.z+z*dt*2.9,-1.18,plan.front-.31);
    if(walkable(plan,nx,guest.z))guest.x=nx;
    if(walkable(plan,guest.x,nz))guest.z=nz;
   }
   if(index>=0&&!staff){staff=citizen(app.t.people[index],index);scene.add(staff.root)}

   const id=companion(app.t);
   if(friendId!==id){friend?.dispose();friend=null;friendId=id}
   if(id>=0&&id!==index){
      if(!friend){
         friend=citizen(app.t.people[id],id);
         friend.pos={x:.76,z:3.05};scene.add(friend.root);
      }
      const q=friend.pos;
      const goalZ=clamp(guest.z-.45,.35,plan.front-.65);
      const targetX=guest.x>.15?-.78:.78;
      const dx=targetX-q.x,dz=goalZ-q.z,d=Math.hypot(dx,dz);
      const move=Math.min(1,dt*1.85/Math.max(.001,d));
      if(d>.08&&walkable(plan,q.x+dx*move,q.z+dz*move)){
         q.x+=dx*move;q.z+=dz*move;
      }
      friend.pose(q.x,q.z,d>.12?Math.atan2(dx,dz):Math.atan2(guest.x-q.x,guest.z-q.z),d>.12?time*6:0,time);
   }
   blend=clamp(blend+(seated?1:-1)*dt*2.8,0,1);
   const smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
   let u=0;
   if(sequence){
      sequence.t+=dt;u=sequence.t;
      const f=smooth(u/.55);
      guest.x=sequence.start.x*(1-f)+.22*f;guest.z=sequence.start.z*(1-f)-1.18*f;angle=Math.PI;
   }
   const roam=sequence?0:smooth((guest.z-.76)/2.5);
   const phase=time*.74+index,offset=Math.sin(phase)*.76*roam;
   const face=Math.atan2(guest.x+.22-offset,guest.z+2.68);
   staff?.pose(-.22+offset,-2.68,sequence?0:face*(1-roam)+.69*Math.cos(phase)*roam,roam>.1&&Math.abs(Math.cos(phase))>.18?time*5:0,time);
   if(hero){
      if(hero.root.parent!==scene)scene.add(hero.root);
      const weight=smooth(blend),from=seated?stand:guest;
      const hx=weight?from.x+(sittingAt.x-from.x)*weight:guest.x;
      const hz=weight?from.z+(sittingAt.z-from.z)*weight:guest.z;
      hero.pose(hx,hz,angle,moving||sequence&&u<.5?step+u*10:0,time,weight);
      if(sequence){
         const give=smooth((u-.46)/.52)*(1-smooth((u-1.17)/.55));
         const take=smooth((u-.72)/.53)*(1-smooth((u-1.6)/.53));
         const a=staff.reach(sequence.sell?take:give),q=hero.reach(sequence.sell?give:take);
         
         const mix=smooth((u-1.01)/.33);
         parcel.visible=u>.44&&u<1.79;
         parcel.position.copy(sequence.sell?q:a).lerp(sequence.sell?a:q,mix);parcel.position.y=Math.max(1.145,parcel.position.y+.065*Math.sin(Math.PI*mix));
         if(u>=2.15){parcel.visible=false;sequence=null}
      }
   }
   const close=sequence?smooth(u/.7)*(1-smooth((u-1.66)/.49)):0;
   camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth<600?65:52;camera.updateProjectionMatrix();
   const side=guest.x>0?-1:1;
   camera.position.set(guest.x*.65,3.32,guest.z+4.57).lerp(new T.Vector3(guest.x+side*2.35,1.73,guest.z-.74),smooth(blend)).lerp(new T.Vector3(innerWidth<600?3.6:2.46,1.97,-.83),close);
   camera.lookAt(guest.x*(.88+.12*blend)*(1-close),1.03+.12*close-.14*blend,(guest.z-1.18+.96*blend)*(1-close)-1.9*close);renderer.render(scene,camera);
 }
 function action(){
   if(sequence)return {name:'交接中…',run(){}};
   if(seated)return {name:'起身',run(){Object.assign(guest,stand);seated=false}};
   const chair=plan.seats.filter(s=>dist(s,guest)<1.36).sort((a,b)=>dist(a,guest)-dist(b,guest))[0];
   if(chair)return {name:'坐下',run(){stand={...guest};sittingAt=chair;Object.assign(guest,chair);seated=true;angle=Math.PI}};
   if(index>=0&&guest.z<.74&&Math.abs(guest.x)<1.42)return {name:'交易 / 交谈',kind:'order',index};
   const piece=plan.pieces.filter(q=>q.z>=-1.4&&dist(q,guest)<1.8).sort((a,b)=>dist(a,guest)-dist(b,guest)||b.y-a.y)[0];
   if(piece)return {name:'查看 · '+items[piece.id],object:items[piece.id],kind:'inspect'};
   return {name:'离开建筑',kind:'leave'};
 }
 function refresh(){staff?.dispose();staff=null;friend?.dispose();friend=null;friendId=-1}
 function release(){refresh();sequence=null;parcel.visible=false}
 return {enter,render,action,scene,release,refresh,deliver,get index(){return index}};
}
