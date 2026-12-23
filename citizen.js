import * as T from './three.js';
import {recipe} from './appearance.js';
import {sculpt} from './face.js';
import {sew} from './tailor.js';
export {looks,styleOf} from './appearance.js';

const clamp=t=>Math.max(0,Math.min(1,t));

// Bind by pattern piece: a wide sleeve can overlap a skirt without acquiring leg weights.
function rig(mesh,lift,frame){
 const bones=[],joints={};
 function joint(name,x,y,z,parent=mesh){
   const b=new T.Bone();
   b.name=name;b.position.set(x,y,z);parent.add(b);
   b.slot=bones.length;bones.push(b);joints[name]=b;
   return b;
 }
 const hip=joint('hip',0,.91+lift,0);
 const chest=joint('chest',0,.12,0,hip);
 joint('head',0,.46,0,chest);
 const legScale=1+lift/.91;
 for(const s of [-1,1]){
   const thigh=joint('thigh'+s,s*.08,0,0,hip);
   const shin=joint('shin'+s,s>0?-.007:-.019,-.41*legScale,s>0?.042:.005,thigh);
   joint('foot'+s,s>0?-.01:-.027,-.39*legScale,s>0?-.005:-.044,shin);
   const arm=joint('arm'+s,s*.161*(1+.17*frame),.351,0,chest);
   joint('elbow'+s,s*(.056-.024*frame),-.26,-.01,arm);
 }
 const g=mesh.geometry,p=g.attributes.position,sections=mesh.userData.sections;
 const ids=new Uint8Array(p.count*4),weights=new Uint8Array(p.count*4);
 function bind(i,a,b=a,t=0){
    const k=i*4,w=Math.round(clamp(t)*255);
    ids[k]=a.slot;ids[k+1]=b.slot;weights[k]=255-w;weights[k+1]=w;
 }
 for(let j=0;j<sections.length;j++){
   const {part,side:s,start}=sections[j],end=sections[j+1]?.start??p.count;
   for(let i=start;i<end;i++){
     const h=p.getY(i),y=h<hip.position.y?h/legScale:h-lift;
     if(part==='tail')bind(i,hip);
     else if(part==='arm')bind(i,joints['arm'+s],joints['elbow'+s],(1.175-y)/.11);
     else if(part==='leg'){
       if(y<.19)bind(i,joints['shin'+s],joints['foot'+s],(.16-y)/.075);
       else if(y>.82)bind(i,joints['thigh'+s],hip,(y-.82)/.13);
       else bind(i,joints['thigh'+s],joints['shin'+s],(.56-y)/.12);
     }else if(part==='hem'&&y<.95){
       // Let the skirt bridge both thighs instead of splitting at the centre.
       const x=p.getX(i),follow=clamp((.95-y)/.16)*clamp((p.getZ(i)+.32)/.26);
       const k=i*4;
       bind(i,hip,joints.thigh1,follow*clamp(.5+x/.25));
       ids[k+2]=joints['thigh-1'].slot;
       weights[k+2]=Math.round(follow*255)-weights[k+1];weights[k]-=weights[k+2];
     }else bind(i,hip,chest,(y-1.01)/.13);
   }
 }
 delete mesh.userData.sections;
 g.setAttribute('skinIndex',new T.Uint8BufferAttribute(ids,4));
 g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weights,4,true));
 mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));
 // The crowd manager already tests moving bounds before posing or drawing.
 mesh.frustumCulled=false;
 return joints;
}

// Only the seated player needs a cloth correction. Work in the deformed
// sagittal plane, then invert the blended thigh rotation for the skin shader.
function seatFold(mesh,lift){
 const range=mesh.userData.sections,hip=.91+lift;
 const first=range.find(r=>r.part==='hem').start,belt=range.find(r=>r.part==='belt').start,last=range.find(r=>r.part==='tail').start;
 const {position:p}=mesh.geometry.attributes;
 let rest,previous=0;
 return amount=>{
    if(previous===amount)return;
    previous=amount;
    const w=mesh.geometry.attributes.skinWeight;
    rest??=p.array.slice(first*3,last*3);
    if(!amount)p.array.set(rest,first*3);
    else{
       const sn=Math.sin(1.49*amount),cs=Math.cos(1.49*amount),mix=amount*amount*(3-2*amount);
       for(let i=first;i<last;i++){
         const n=(i-first)*3,y=rest[n+1]-hip,z=rest[n+2];
         if(y>.15)continue;
         const weight=i<belt?w.getY(i)+w.getZ(i):0,a=1-weight*(1-cs),b=weight*sn;
         const h=a*y+b*z,d=a*z-b*y;
         // Gather fabric on the seat, then let it fall beyond the knees.
         const depth=Math.max(-.202,Math.min(.54,d));
         const height=Math.max(-.085-.35*clamp((depth-.375)/.14),h-Math.max(0,d-.46)*.8);
         const k=mix/(a*a+b*b);
         p.setXYZ(i,rest[n],hip+y+k*(a*(height-h)-b*(depth-d)),z+k*(b*(height-h)+a*(depth-d)));
       }
    }
    p.needsUpdate=true;
 };
}
export function citizen(person,i,level='near'){
 const p=recipe(person,i),d=p.dna;
 const height=.985+.057*d.sex+.112*(d.height-50)/50,lift=.084*(d.legs-50)/50;
 const root=new T.Group(),suit=sew(d,p.look,p.color,level);
 const fold=i===-1?seatFold(suit,lift):null;
 const joints=rig(suit,lift,(d.frame-50)/50+1.55*d.sex);
 const head=sculpt(d,p.ink,level);
 joints.head.add(head.base);head.base.position.y=.147;
 root.add(suit);root.scale.y=height;
 const phase=i*.49;
 function pose(x,z,angle,stride,time,sit=false,run=false,chat=false,bend=0){
   const seated=+sit;fold?.(seated);root.position.set(x,(.56-(.91+lift)*height)*seated-.24*bend,z);root.rotation.y=angle;
   head.direction.value=Math.sin(angle+.45)*.81;
   const w=Math.sin(stride),a=run?.68:.43,motion=stride!==0;
   joints.hip.position.y=.91+lift+(motion?.036*Math.abs(w):.003*Math.sin(phase+time*2.7));
   joints.chest.rotation.set(bend*.65+(run?.155:.012),motion?w*.085:.012*Math.sin(phase+time),0);
   joints.head.rotation.set(bend*.34+.019*Math.sin(time*2.2),chat?.11*Math.sin(time*.95)+.07:motion?-.055*w:.105*Math.sin(phase+time*.9),.012*Math.cos(time));
   for(const s of [-1,1]){
     const knee=motion?Math.max(0,s*Math.cos(stride)):0;
     joints['thigh'+s].rotation.x=-1.49*seated+-w*s*a-knee*.22-.91*bend;
     joints['shin'+s].rotation.x=1.49*seated+1.04*bend+.025*(1-seated)+knee*(run?1.12:.63);
     joints['foot'+s].rotation.x=(1-seated)*w*s*a*.35;
     joints['arm'+s].rotation.set(-.64*seated+w*s*a+.09-.79*bend,0,s*(.068*seated+.012));
     joints['elbow'+s].rotation.x=run?-.97:-.54*seated-.1-.21*Math.max(0,-s*w);
   }
 }
 function reach(v){
   joints.arm1.rotation.x-=1.18*v;
   joints.elbow1.rotation.x-=.52*v;
   joints.chest.rotation.x+=.15*v;
   return joints.elbow1.localToWorld(new T.Vector3(.025,-.29,0));
 }
 return {root,pose,reach,level,height,eye:(1.637+lift)*height,dispose(){
   root.removeFromParent();head.dispose();suit.skeleton.dispose();suit.geometry.dispose();
 }};
}
