import {districtType,dress} from './facades.js';
import * as T from './three.js';
import {colors,plots,bridges,deck} from './world.js';
const shape={
    box:new T.BoxGeometry(), round:new T.CylinderGeometry(.5,.5,1,12), leaf:new T.IcosahedronGeometry(.57,0),
    ball:new T.SphereGeometry(.5,10,7),roof:new T.ConeGeometry(.5,1,10), trunk:new T.CylinderGeometry(.4,.5,1,8),
    shade:new T.CylinderGeometry(.5,.5,1,14)
};
const matte=new T.MeshLambertMaterial();
const shadow=new T.MeshBasicMaterial({transparent:true,opacity:.18,depthWrite:false,color:0xffffff});
const dummy=new T.Object3D(), tint=new T.Color();
export class Batch {
    constructor(root){this.root=root; this.list={};this.clear();}
    clear(){this.frame=null;for(const m of Object.values(this.list))m.count=0;}
    at(x,y,z,r=0){this.frame={x,y,z,s:Math.sin(r),c:Math.cos(r),r};}
    part(k,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
        let m=this.list[k];
        if(!m||m.count===m.instanceMatrix.count){
            const next=new T.InstancedMesh(shape[k],k==='shade'?shadow:matte,m?m.count*2:128);
            next.frustumCulled=false;next.count=m?.count||0;
            if(m){next.instanceMatrix.array.set(m.instanceMatrix.array);next.setColorAt(0,tint);next.instanceColor.array.set(m.instanceColor.array);m.removeFromParent();m.dispose();}
            this.list[k]=m=next;this.root.add(m);
        }
        let f=this.frame;
        if(f)dummy.position.set(f.x+x*f.c+z*f.s,y+f.y,f.z+z*f.c-x*f.s);
        else dummy.position.set(x,y,z);
        dummy.rotation.set(rx,ry+(f?.r||0),rz,'YXZ');
        dummy.scale.set(w,h,d);dummy.updateMatrix();
        m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,tint.set(c));
    }
    end(){for(const m of Object.values(this.list)){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}}
}
const cream='#fff2cc', slate='#294054', sea='#2b7286', wood='#93553b';
function sign(parent,str,x,y,z,w,h,bg,r=0){
    const c=document.createElement('canvas');c.width=512;c.height=96;
    const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,96);
    g.strokeStyle='#ffffffaa';g.lineWidth=2;g.strokeRect(6,6,500,84);
    g.fillStyle='#fff9e5';g.font='bold 54px "Microsoft Yahei",sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(str,256,50,466);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    plane.position.set(x,y,z);plane.rotation.y=r;parent.add(plane);
}
export function prop(b,k,c,x=0,z=0){
    const p=b.part.bind(b);
    p('shade',x,.029,z,1.35,.007,.76,slate);
    if(k===0){
        for(const s of [-1,1])p('box',x+.81*s,.32,z,.11,.62,.64,slate);
        for(let a=0;a<3;a++)p('box',x,.58,z-.25+a*.24,2.16,.13,.21,c);
        for(let a=0;a<2;a++)p('box',x,.87+a*.24,z-.32,2.16,.2,.12,c);
        for(let s of [-1,1])p('box',x+.81*s,.84,z-.35,.11,.77,.1,slate);
    }else if(k===1){
        p('round',x,1.52,z,.103,3,.103,slate);p('round',x,.25,z,.3,.5,.3,c);
        p('ball',x,3.09,z,.51,.65,.51,'#fff2a1');p('roof',x,3.53,z,.72,.36,.72,c);
    }else if(k===2){
        p('round',x,.29,z,.77,.58,.77,c);p('round',x,.59,z,.89,.16,.89,c);
        for(let i=0;i<6;i++)p('leaf',x+Math.sin(i)*.27,.85+i%2*.16,z+Math.cos(i)*.24,.5,.64,.5,i%2?'#679f52':'#9db837');
    }else if(k===3){
        p('round',x,1.24,z,.095,2.48,.095,cream);p('roof',x,2.56,z,3.26,.84,3.26,c);
        p('round',x,2.14,z,3.24,.12,3.24,cream);p('ball',x,3,z,.18,.18,.18,cream);
    }else if(k===4){
        p('round',x,.54,z,.15,1.08,.15,slate);p('box',x,1.25,z,.64,.61,.58,c);
        p('box',x,1.39,z+.298,.45,.08,.04,slate);p('box',x,1.59,z,.75,.11,.68,c);
    }else{
        p('round',x,.43,z,.15,.86,.15,slate);p('round',x,.91,z,1.44,.15,1.44,c);
    }
}
// A curved, split palm frond. One shared mesh for the entire district.
function leafMesh(){
 const pos=[],index=[];
 for(let j=0;j<=25;j++){
    const t=j/25,y=t*1.75-t*t*2.08,w=.134*Math.pow(Math.sin(t*Math.PI),.68)*(j%3===0?.58:1);
    pos.push(-w,y-w,t,0,y,t,w,y-w,t);
    if(j)for(let k=0;k<2;k++){const a=j*3+k;index.push(a-3,a,a-2,a-2,a,a+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(index);g.computeVertexNormals();return g;
}
shape.frond=leafMesh();shape.glass=shape.box;shape.light=shape.box;shape.wall=shape.box;
shape.gable=new T.ConeGeometry(.707,1,4).rotateY(Math.PI/4);
const dark='#1a2a36',linen='#f1e4ce',gold='#e49553',oak='#955736',steel='#456171';
const walls=['#ae6043','#e6ded2','#b9cac0','#f4bd7d','#344457','#e2ccb3','#ece4d8','#a03e39'];
const accents=['#25504b','#047d80','#41653d','#ae4d35','#e05144','#327788','#d9a661','#30435a'];
export const door=i=>({x:plots[i][0],z:plots[i][1]+(plots[i][1]>0?-6.65:6.65)});
export function style(h,i){
 if(/咖啡|茶馆|甜品|cafe/i.test(h.name)&&h.kind===5)return 1;
 const override={school:0,market:5,stationery:2,arcade:4,mall:6,cinema:4,sport:5,aquarium:6,club:4,lane:8}[districtType(h)];
 return override??(h.kind===5&&i%3===0?8:h.kind);
}
function block(b,t,labels,i){
 const p=b.part.bind(b),[x,z]=plots[i],h=t.shops[i],k=style(h,i),n=h.floors,rot=z>0?Math.PI:0;
 const c=colors[h.color],base=walls[k]||'#e4cbaa',trim=accents[k]||'#256c69',W=[9.4,9.95,8.35,8.9,9.9,9.2,10,9.6,8.7][k],H=n*3.04;
 b.at(x,0,z,rot);
 const box=(...args)=>p('box',...args),light=(...args)=>p('light',...args);
 const glass=(a,y,d,w,height,side=1)=>{
    box(a,y,d,w+.135,height+.145,.095,dark);
    p('glass',a,y,d+side*.065,w,height,.06,i%2?'#376476':'#294657');
    box(a,y,d+side*.104,.048,height,.05,linen);
 };
 // A street-floor shopfront with recessed entry and two display bays.
 p('wall',0,1.52,0,W,3.04,10.2,k===4?dark:base);
 for(let s of [-1,1]){
  const front=s*5.15;
  for(const a of [-1,1]){
   const bay=a*(W/4+.47);
   glass(bay,1.36,front,W/2-1.42,1.97,s);
   box(bay,.28,s*5.28,W/2-1.18,.36,.33,trim);
   light(bay,2.25,s*5.277,W/2-1.53,.036,.035,'#ffb464');
   if(k===0||k===3||k===7)for(let j=0;j<7;j++)box(bay+(j-3)*.286,1.48,s*5.28,.046,1.93,.06,k===0?oak:linen);
  }
  box(0,1.24,front,1.97,2.48,.21,dark);p('glass',0,1.27,s*5.28,1.57,2.25,.078,'#456671');
  box(0,1.25,s*5.34,.075,2.5,.1,trim);box(.19,1.14,s*5.4,.052,.56,.042,gold);
  box(0,2.76,s*5.28,W+.2,.65,.36,trim);
  if(k===1||k===6||k===4){
    box(0,2.61,s*5.65,W+.15,.14,1.37,dark);light(0,2.61,s*6.35,W,.076,.054,k===4?'#eb5d83':'#ffb552');
  }else if(k!==5&&k!==8){
    for(let j=-8;j<=8;j++){
     const tx=j*(W-.15)/17,cloth=j%2?linen:c;
     box(tx,2.43,s*5.71,(W-.14)/17,.09,.86,cloth,s*.33);
     box(tx,2.2,s*6.1,(W-.14)/17,.23,.074,cloth);
    }
  }
  const dir=s*(z>0?-1:1);
  sign(labels,h.name,x,2.936,z+dir*5.504,Math.min(W-.3,Math.max(3.9,h.name.length*.65)),.68,trim,dir===1?0:Math.PI);
 }
 for(let j=1;j<n;j++){
  const y=3.04*j,offset=k===1&&j===n-1?.89:k===6?.54:0,ww=W-offset*1.5;
  p('wall',0,y+1.52,0,ww,3.04,10.2-offset*2,base);
  box(0,y+.045,0,W+.18,.18,10.47,k===4?dark:linen);
  for(let s of [-1,1]){
   const d=s*(5.14-offset);
   if(k===1||k===6){
     glass(0,y+1.56,d,ww-.44,2.53,s);
     for(let q=-3;q<=3;q++)box(q*ww/8,y+1.55,d+s*.12,.088,2.64,.18,linen);
   }else{
     const bays=k===8||k===3?2:3;
     for(let j=0;j<bays;j++){
      const a=ww*((j+.5)/bays-.5);
      glass(a,y+1.56,d,ww/bays*(k===0?.53:.68),k===0?2.05:1.75,s);
      box(a,y+.57,d+s*.12,ww/bays*.75,.112,.44,linen);
      if(k===0||k===8)for(let side of [-1,1])box(a+side*ww/bays*.384,y+1.56,d+s*.12,.39,1.93,.124,trim);
      if(k===4)light(a,y+2.66,d+s*.11,1.99,.052,.04,'#55d5e0');
     }
   }
   if([1,5,6,8].includes(k)){
    box(0,y+.08,s*5.21,W+.16,.17,1.11,linen);
    box(0,y+.99,s*5.73,W,.061,.064,dark);
    for(let q=-7;q<=7;q++)box(q*(W-.22)/14,y+.55,s*5.73,.038,.86,.038,dark);
   }
  }
 }
 // Side facades, external stairs / AC, pergolas and distinctive roof lines.
 for(let s of [-1,1]){
  for(let j=0;j<n;j++)for(let q of [-3.45,-1.15,1.15,3.45]){
   const edge=s*(W/2+.033-(j>0?(k===6?.405:k===1&&j===n-1?.6675:0):0));
   p('glass',edge,1.55+j*3.04,q,.095,j===0?2.21:1.82,k===1?2.18:1.52,'#395365');
   box(edge+s*.076,.58+j*3.04,q,.31,.12,1.87,linen);
   box(edge+s*.065,1.55+j*3.04,q,.075,1.87,.06,linen);
   if(j===1&&q===-1.15)box(edge+s*.21,3.45,q,.42,.58,.96,'#a4a59e');
  }
  if(k===1||k===4)for(let j=-5;j<=5;j++)box(s*(W/2+.16),1.53,j*.79,.28,3.06,.104,oak);
  if(k===2||k===0||k===8)prop(b,2,trim,3.84*s,6.03);
 }
 box(0,H+.05,0,W+.34,.23,10.56,linen);
 if([0,2,3,7,8].includes(k)&&districtType(h)!=='school'){
  const rise=k===3?2.5:1.5;
  for(let s of [-1,1])box(s*W/4,H+rise/2,0,Math.hypot(W/2,rise)+.38,.21,10.68,k===8?steel:k===2?trim:'#9f472e',0,0,-s*Math.atan2(rise,W/2));
  for(let s of [-1,1])for(let q=0;q<7;q++)box(0,H+.09+q*rise/7,s*5.055,W*(1-q/7),rise/7+.01,.13,base);
  box(0,H+rise,0,.24,.14,10.83,dark);box(2.6,H+1.21,-2.8,.74,2.42,.84,base);
 }else{
  box(-1.5,H+.56,-1,3.64,1.13,3.61,steel);
  for(let a of [-1,1])box(0,H+.29,a*5.12,W+.19,.39,.19,c);
  if(k===6||k===1){for(let a of [-1,1])for(let q of [-1,1])box(2.8*a,H+1,3.7*q,.12,2,.12,oak);
    for(let j=-8;j<=8;j++)box(.4*j,H+2,0,.21,.17,8.64,oak);}
  if(k===4&&!districtType(h)){p('round',0,H+1.06,4.92,2.38,.25,2.38,dark,Math.PI/2);p('round',0,H+1.06,5.08,.94,.18,.94,c,Math.PI/2);}
 }
 if((k===6||k===4||k===1)&&!districtType(h)){
   const sy=H*.65;
   box(-W/2+.36,sy,5.65,.91,H*.63,.42,trim);
   for(let q=0;q<5;q++)light(-W/2+.36,sy+(q-2)*.52,5.88,.5,.18,.055,'#ffcb71');
 }
 dress(b,h,i,W,H,(text,y,d,w,height,bg)=>{const dir=(z>0?-1:1)*Math.sign(d);sign(labels,text,x,y,z+dir*Math.abs(d),w,height,bg,dir>0?0:Math.PI)});
 b.frame=null;
}
function palm(b,x,z,j){
 const p=b.part.bind(b),h=5.75+1.34*Math.sin(j*13),a=Math.sin(j*33)*.113;
 for(let l=0;l<10;l++)p('trunk',x-a*(l+.5)*h/10,(l+.5)*h/10,z,.42-.019*l,h*.109,.4-.018*l,l%3?'#765339':'#987455',0,0,a);
 for(let q=0;q<18;q++){
  const size=2.16+Math.sin(j*23+q)*.52;
  p('frond',x-a*h,h,z,size,size,size,q%3?'#315937':'#718533',.45-q*.066,2.4*q+j);
 }
 for(let q=0;q<4;q++)p('ball',x-a*h+Math.sin(q*2)*.24,h-.18,z+Math.cos(q*2)*.24,.27,.39,.27,'#69502b');
}
export function scenery(b,t,labels){
 b.clear();const p=b.part.bind(b);
 for(const m of [...labels.children]){labels.remove(m);m.material.map.dispose();m.material.dispose();m.geometry.dispose();}
 plots.forEach((v,i)=>block(b,t,labels,i));
 for(let x of [-43,-36,-29,-22,-15,-8,8,15,22,29,36,43]){
   palm(b,x,-23.25,x);if(x%2===0)palm(b,x,3.24,x+4);
   for(let z of [16.8,23.2])if(x%2)palm(b,x,z,x+z);
 }
 for(let x of [-5,5])for(let z of [-14,-6,6,14,26,34])palm(b,x,z,2*z+x);
 for(let z of [0,20,-19.35])for(let x of [-40,-26,-12,12,26,40]){
   for(let s of [-1,1]){
    const edge=z+s*(z<0?3.03:2.55);
    p('box',x,.031,edge,9.74,.117,.17,'#bdb5a8');
    if(z<0&&s===1)continue;
    p('round',x+3.1,2.05,edge,.084,4.1,.084,dark);
    p('box',x+3.1,4.08,edge-.5*s,.1,.11,1.08,dark);
    p('light',x+3.1,4.05,edge-.93*s,.32,.115,.54,'#ffde94');
   }
 }
 // Continuous waterfront. Both banks have railings only between bridge mouths.
 for(const z of [-26.2,42.6]){
    for(let j=0;j<bridges.length;j++){
       const a=bridges[j],b=bridges[j+1]??48;
       const start=a+deck(a),end=b-deck(b),count=Math.ceil((end-start)/2);
       for(let k=0;k<=count;k++)p('box',start+k*(end-start)/count,.48,z,.09,.98,.09,steel);
       for(const y of [.37,.91])p('box',(start+end)/2,y,z,end-start,.054,.068,linen);
    }
 }
 for(const a of bridges)for(const side of [-1,1]){
    const x=a+side*deck(a);
    for(let i=0;i<=14;i++)p('box',x,.48,-26.2-i*27.2/14,.11,.99,.11,steel);
    for(const y of [.37,.91])p('box',x,y,-39.8,.076,.065,27.2,linen);
    p('box',x,.075,-39.8,.16,.15,27.2,steel);
    for(const z of [-28,-51.6]){
       p('round',x,1.96,z,.14,3.92,.14,steel);
       p('light',x,3.97,z,.35,.64,.35,'#ffe5ab');
       p('box',x,4.32,z,.51,.08,.51,steel);
    }
 }
 for(let i=0;i<5;i++){
    b.at([-40,-26,11,26,40][i],0,-35-i%3*5,i*.33);p('trunk',0,-.32,0,5,.9,1.86,linen);p('box',0,.23,0,2,.67,1.46,steel);
    p('round',0,2.7,0,.059,5.6,.059,linen);p('roof',.68,3,0,2.77,4.36,.16,i===1?'#e98856':linen,0,0,.25);
 }
 b.at(-11,0,-35);p('leaf',0,-.61,0,8,2,8,steel);
 for(let i=0;i<5;i++)p('trunk',0,1+2*i,0,3.72-i*.36,2,3.72-i*.36,i%2?'#bc3f32':linen);
 p('round',0,10,0,2.98,.31,2.98,dark);p('round',0,10.9,0,1.86,1.62,1.86,'#ffdc84');
 for(let i=0;i<8;i++)p('round',Math.sin(.785*i)*.96,10.9,Math.cos(.785*i)*.96,.08,1.6,.08,dark);
 p('roof',0,12,0,2.76,1.05,2.76,'#b44637');b.frame=null;
 for(const pin of t.lore?.pins||[]){
    // Road-center coordinates in old books remain the logical meeting points.
    let {x,z}=pin;
    if(Math.abs(x)<4)x=5.45;
    for(const lane of [-33,-19,19,33])if(Math.abs(x-lane)<2.5)x=lane+(x<lane?-2.65:2.65);
    if(Math.abs(z+19.35)<3)z=-22.89;
    else if(Math.abs(z)<2.45)z=3.12;
    else if(Math.abs(z-20)<2.45)z=16.95;
    p('box',x,1.08,z,.08,2.16,.08,slate);sign(labels,pin.name,x,2.27,z,3.8,.72,'#13776d');
 }
 for(const a of t.props)prop(b,a.kind,colors[a.color],a.x,a.z);
 b.end();
}
