import {millBank} from './mill-art.js';
import {flyingGreen} from './flight-art.js';
import {skyArcade} from './sky-art.js';
import {musicWay} from './chime-art.js';
import {reedBank} from './reed-art.js';
import {fort} from './fort.js';
import {cloister} from './campus-art.js';
import {arcade,moonLamp} from './moon-art.js';
import {transferDeck} from './transfer.js';
import {royalRoad,roadside} from './highlands.js';
import {rails,piers,elevation} from './piers.js';
import {pierArt} from './pier-art.js';
import {skylineBlock,crossing} from './city-art.js';
import {landmarkBlock} from './massing.js';
import {grove} from './grove.js';
import {roadsideObjects} from './avenue.js';
import {plazas} from './plazas.js';
import {waterfront} from './waterfront.js';
import {front,quarters,blueprints,borough} from './quarters.js';
import {structure} from './structures.js';
import {sizes,skyline,paintWall,district,furnish} from './design.js';
import {districtType,dress} from './facades.js';
import * as T from './three.js';
import {colors,plots,bridges,deck} from './world.js';
const shape={
    box:new T.BoxGeometry(), round:new T.CylinderGeometry(.5,.5,1,12), leaf:new T.IcosahedronGeometry(.57,0),
    ball:new T.SphereGeometry(.5,10,7),roof:new T.ConeGeometry(.5,1,10), trunk:new T.CylinderGeometry(.4,.5,1,8),
    dart:new T.ConeGeometry(.707,1,4).rotateY(Math.PI/4).rotateX(-Math.PI/2),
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
        let f=this.frame; if(f?.depth){z*=f.depth;d*=f.depth;}
        if(f)dummy.position.set(f.x+x*f.c+z*f.s,y+f.y,f.z+z*f.c-x*f.s);
        else dummy.position.set(x,y,z);
        if(this.origin){dummy.position.x+=this.origin[0];dummy.position.z+=this.origin[1];}
        dummy.rotation.set(rx,ry+(f?.r||0),rz,'YXZ');
        dummy.scale.set(w,h,d);dummy.updateMatrix();
        m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,tint.set(c));
    }
    end(){for(const m of Object.values(this.list)){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;}}
}
const cream='#fff2cc', slate='#294054', sea='#2b7286', wood='#93553b';
function sign(parent,str,x,y,z,w,h,bg,r=0){
    const c=document.createElement('canvas');c.width=256;c.height=48;
    const g=c.getContext('2d');g.scale(.5,.5);g.fillStyle=bg;g.fillRect(0,0,512,96);
    g.strokeStyle='#ffffffaa';g.lineWidth=2;g.strokeRect(6,6,500,84);
    g.fillStyle='#fff9e5';g.font='bold 54px "Microsoft Yahei",sans-serif';g.textAlign='center';g.textBaseline='middle';
    g.fillText(str,256,50,466);
    const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
    const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
    plane.position.set(x,y,z);plane.rotation.y=r;parent.add(plane);
}
export function prop(b,k,c,x=0,z=0){
    if(k>=6)return furnish(b,k,c,x,z);
    const p=b.part.bind(b);
    p('shade',x,.029,z,1.35,.007,.76,slate);
    if(k===0){
        for(const s of [-1,1])p('box',x+.81*s,.2,z,.11,.4,.64,slate);
        for(let a=0;a<3;a++)p('box',x,.405,z-.25+a*.24,2.16,.11,.21,c);
        for(let a=0;a<2;a++)p('box',x,.66+a*.22,z-.32,2.16,.2,.12,c);
        for(let s of [-1,1])p('box',x+.81*s,.68,z-.35,.11,.77,.1,slate);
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
        p('round',x,.36,z,.15,.72,.15,slate);p('round',x,.715,z,1.2,.07,1.2,c);
    }
}
// Cache local bounds for each component, including rotated and user-placed assets.
const paperBounds=new Map();
function partsForFlight(kind){
 if(paperBounds.has(kind))return paperBounds.get(kind);
 const bounds=[],obj=new T.Object3D();
 prop({part(type,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
   if(type==='shade')return;
   const geometry=shape[type];if(!geometry.boundingBox)geometry.computeBoundingBox();
   obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz,'YXZ');obj.updateMatrix();
   const box=geometry.boundingBox.clone().applyMatrix4(obj.matrix);
   bounds.push({box,round:!rx&&!rz&&w===d&&['round','roof','ball','trunk'].includes(type)});
 }},kind,'#ffffff');
 paperBounds.set(kind,bounds);return bounds;
}
export function intersectsPaper(q,p,wing,r){
 const x=p.x-q.x,z=p.z-q.z;
 if(Math.abs(x)>7||Math.abs(z)>7)return false;
 const width=wing ? .59 : .41,depth=wing ? .44 : .53;
 const h=.085+Math.abs(Math.sin(r.roll))*width+Math.abs(Math.sin(r.pitch))*depth;
 const dx=width+Math.abs(Math.sin(r.yaw))*depth+.035,dz=depth+Math.abs(Math.sin(r.yaw))*width+.13;
 for(const {box:{min,max},round} of partsForFlight(q.kind)){
    // Reserve room to pick up the plane at rest, including beneath a bench seat.
    if((r.z<13.96&&p.y+h<min.y)||p.y-h>max.y||x+dx<min.x||x-dx>max.x||z+dz<min.z||z-dz>max.z)continue;
    if(!round||Math.hypot(Math.max(0,Math.abs(x-(min.x+max.x)/2)-dx),Math.max(0,Math.abs(z-(min.z+max.z)/2)-dz))<=(max.x-min.x)/2)return true;
 }
 return false;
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
export const door=i=>({x:plots[i][0],z:plots[i][1]+front(i)*(sizes[i][1]/2+1.55)});
export function style(h,i){
 if(/咖啡|茶馆|甜品|cafe/i.test(h.name)&&h.kind===5)return 1;
 const override={school:0,market:5,stationery:2,arcade:4,mall:6,cinema:4,sport:5,aquarium:6,club:4,lane:8}[districtType(h)];
 return override??(h.kind===5&&i%3===0?8:h.kind);
}
export function block(b,t,labels,i,center=plots[i],size=sizes[i]){
 const p=b.part.bind(b),[x,z]=center,h=t.shops[i],k=style(h,i),n=h.floors,rot=front(i)<0?Math.PI:0;
 const [W,D]=size,theme=district(h,i,t.lore?.name),c=colors[h.color],base=paintWall(theme),trim=c,H=n*3.04;
 b.at(x,0,z,rot);b.frame.depth=D/10.2;
 if(t.atlas&&skylineBlock(b,h,i,W,H,(y,d,w,col,s)=>{
   const dir=front(i)*s;
   if(labels)sign(labels,h.name,x,y,z+dir*d*b.frame.depth,w,.67,col,dir>0?0:Math.PI);
 })){b.frame=null;return;}
 if((h.model==null||blueprints[h.model].f===0||i%3!==1)&&landmarkBlock(b,h,t.lore,i,W,H,base,c,(d,y,w,col)=>{
   if(labels)sign(labels,h.name,x,y,z+front(i)*d*b.frame.depth,w,.68,col,d<0?rot+Math.PI:rot);
 })){b.frame=null;return;}
 const box=(...args)=>p('box',...args),light=(...args)=>p('light',...args);
 const glass=(a,y,d,w,height,side=1)=>{
    box(a,y,d,w+.135,height+.145,.095,dark);
    p('glass',a,y,d+side*.065,w,height,.06,i%2?'#376476':'#294657');
    box(a,y,d+side*.104,.048,height,.05,linen);
 };
 // A street-floor shopfront with recessed entry and two display bays.
 p('wall',0,1.52,0,W,3.04,10.2,base);
 for(let s of [-1,1]){
  const front=s*5.15;
  for(const a of [-1,1]){
   const bay=a*(W/4+.47);
   glass(bay,1.36,front,W/2-1.42,1.97,s);
   box(bay,.28,s*5.28,W/2-1.18,.36,.33,trim);
   light(bay,2.25,s*5.277,W/2-1.53,.036,.035,'#ffb464');
   if(k===0||k===3||k===7)for(let j=0;j<7;j++)box(bay+(j-3)*Math.min(.286,(W/2-1.48)/6),1.48,s*5.28,.046,1.93,.06,k===0?oak:linen);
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
  const dir=s*(rot?-1:1);
  if(labels)sign(labels,h.name,x,2.936,z+dir*5.504*b.frame.depth,Math.min(W-.3,Math.max(3.9,h.name.length*.65)),.68,trim,dir===1?0:Math.PI);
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
  if(k===2||k===0||k===8)prop(b,2,trim,(W/2-.56)*s,6.03);
 }
 box(0,H+.05,0,W+.34,.23,10.56,linen);
 if(h.model!=null)structure(b,blueprints[h.model],W,H,c);
 else skyline(b,theme,W,H);
 if(labels)dress(b,h,i,W,H,(text,y,d,w,height,bg)=>{const dir=front(i)*Math.sign(d);sign(labels,text,x,y,z+dir*Math.abs(d)*b.frame.depth,w,height,bg,dir>0?0:Math.PI)});
 b.frame=null;
}
function palm(b,x,z,j){
 const p=b.part.bind(b),h=5.75+1.34*Math.sin(j*13),a=Math.sin(j*33)*.113;
 if(b.origin[0]||b.origin[1]){
    const k=Math.abs(b.origin[0]/96+3*b.origin[1]/96);
    p('trunk',x,1.68,z,.3,3.4,.3,'#774429');
    if(k%2)for(let j=0;j<3;j++)p('roof',x,2.9+j*1.06,z,2.71-j*.61,2.67,2.71-j*.61,k===1?'#477860':'#304953');
    else for(let j=0;j<4;j++)p('leaf',x+.7*Math.sin(j*2),3.51+.63*Math.sin(j*9),z+.76*Math.cos(j*2),2.44,2.56,2.51,k===2?'#ba6d52':'#578347');
    return;
 }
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
 if(t.atlas){flyingGreen(b,t);skyArcade(b,t);arcade(b,t,plots,sizes);cloister(b,t,plots,sizes);}
 for(const [zone,[dx,dz]] of quarters.entries()){
 b.origin=[dx,dz];
 if(t.atlas&&zone===4)millBank(b);
 if(t.atlas&&zone===8)reedBank(b);
 if(t.atlas&&zone===6)fort(b);
 if(t.atlas)musicWay(b,zone);
 if(t.atlas)crossing(b,zone,(...args)=>sign(labels,...args));
 for(const {x,z,type,seed,side} of roadsideObjects(t,zone)){
   if(t.atlas&&zone===4&&Math.abs(x+5.85)<3.8&&z>1.3&&z<19)continue;
   if(t.atlas&&zone===5&&(z<-20||type===7))moonLamp(b,x,z);
   else if(t.atlas&&zone===3&&z<-20){
     p('box',x,1.88,z,.29,3.76,.34,'#1b475d');
     p('light',x,2.24,z+.19,.13,2.85,.06,'#5fe9f3');
     p('box',x,4.14,z+.64,.35,.26,1.68,'#def4ee',-.52);
     p('light',x,4.48,z+1.32,.56,.14,.72,'#90fdf8');
   }else if(t.atlas&&z<-20&&(zone===1||zone===7)){
     roadside(b,zone,x,z,seed);
   }else if(t.atlas&&zone===6&&z<-20&&type!==7){
     p('box',x,1.3,z,.43,2.6,.47,'#454e54');
     for(let k=0;k<4;k++)p('box',x,.4+k*.46,z,.48,.21,.53,'#edae39',0,0,.24);
     p('box',x,2.58,z,1.44,.45,.57,'#793929');
     for(let j=-1;j<=1;j++)p('light',x+j*.4,2.58,z+.29,.23,.21,.08,j?'#fb9647':'#ffc662');
   }else if(t.atlas&&zone===8&&z<-20&&type!==7){
     p('round',x,1.8,z,.18,3.6,.18,wood);
     p('round',x,3.12,z,.1,2.78,.1,wood,0,0,Math.PI/2);
     for(let k=-3;k<=3;k++){
       const u=x+k*.34;
       p('round',u,2.54,z,.03,1.16,.03,wood);
       p('leaf',u,2.04+.18*Math.cos(k*2),z,.25,.74,.19,k%2?'#579699':'#f09a61');
     }
   }else if(t.atlas&&type===7&&zone){
     const shade=['','#a82625','#975728','#1d475c','#823a2c','#513775','#4b4d43','#145c4d','#835632'][zone];
     const h=[0,3.8,2.6,4.6,3.8,3.1,2.6,2.2,2.3][zone];
     p('round',x,h/2,z,.135,h,.135,shade);
     if(zone===1||zone===4){p('box',x,h+.01,z,.84,.12,.84,shade);p('ball',x,h-.5,z,.59,.78,.59,zone===1?'#e8331c':'#fff0c8')}
     else if(zone===3||zone===2){for(let j=0;j<4;j++)p('round',x,h-.29*j,z,.37,.14,.37,zone===3?'#5be9ff':'#e9ad55')}
     else if(zone===7||zone===5){p('leaf',x,h+.42,z,.58,1.1,.58,zone===7?'#8dedcd':'#bb87f2')}
     else{p('box',x,h,z,.56,.47,.56,zone===8?'#efcb8c':'#ea8a42');p('roof',x,h+.36,z,.83,.33,.83,shade)}
   }
   else if(type===6)palm(b,x,z,seed);
   else if(type<6)grove(b,x,z,seed,type);
   else if(zone===1||zone===2||zone===5||zone===7)prop(b,1,zone===1?'#943928':'#ad7647',x,z);
   else{
     const h=3.6+seed%4*.28;
     p('round',x,h/2,z,.11,h,.11,dark);
     p('box',x,h,z-.48*side,.11,.1,1.1,dark);
     p('light',x,h-.09,z-.92*side,.31,.12,.54,'#ffde94');
   }
 }
 // Continuous waterfront. Both banks have railings only between bridge mouths.
 for(const z of [-26.2,42.6]){
    for(let j=0;j<bridges.length;j++){
       const a=bridges[j],b=bridges[j+1]??48;
       for(const [start,end] of rails(t.atlas&&zone,z,a+deck(a),b-deck(b))){
       const count=Math.ceil((end-start)/2);
       for(let k=0;k<=count;k++)p('box',start+k*(end-start)/count,.48,z,.09,.98,.09,t.atlas?['#445565','#a13321','#a16131','#329bba','#783521','#553077','#584337','#436655','#935438'][zone]:steel);
       for(const y of [.37,.91])p('box',(start+end)/2,y,z,end-start,.054,.068,linen);
       }
    }
 }
 if(t.atlas&&piers[zone]){
    if(zone===2||zone===3)transferDeck(b,piers[zone]);else if(zone===1||zone===7)royalRoad(b,piers[zone]);else pierArt(b,piers[zone]);
 }
 waterfront(b,plazas[zone],()=>prop(b,0,'#b5784d'),t.atlas);
 if(zone!==0)continue;
 for(let i=0;i<5;i++){
    if(t.atlas&&(i===1||i===2)){
       b.at(i===1?-26:8,0,i===1?-42:-49);
       p('trunk',0,-.23,0,6.1,1.28,2.45,'#1c4055');
       p('box',0,.52,0,4.34,.42,1.81,linen);
       p('round',0,4,0,.105,7.9,.105,dark);
       for(const d of [-1,1]){
          const w=d===1?2.59:1.85;
          for(let j=0;j<16;j++){
             const a=w*(1-j/16);
             p('box',d*(a/2+.14),1.17+j*(d===1?.40:.32),0,a,.43,.18,j===1?'#ea6b42':linen);
          }
       }
       p('box',.53,7.69,0,.99,.49,.11,'#d45537');
       continue;
    }
    b.at([-40,-26,11,26,40][i],0,-35-i%3*5,i*.33);p('trunk',0,-.32,0,5,.9,1.86,linen);p('box',0,.23,0,2,.67,1.46,steel);
    p('round',0,2.7,0,.059,5.6,.059,linen);p('roof',.68,3,0,2.77,4.36,.16,i===1?'#e98856':linen,0,0,.25);
 }
 b.at(-11,0,-35);p('leaf',0,-.61,0,8,2,8,steel);
 for(let i=0;i<5;i++)p('trunk',0,1+2*i,0,3.72-i*.36,2,3.72-i*.36,i%2?'#bc3f32':linen);
 p('round',0,10,0,2.98,.31,2.98,dark);p('round',0,10.9,0,1.86,1.62,1.86,'#ffdc84');
 for(let i=0;i<8;i++)p('round',Math.sin(.785*i)*.96,10.9,Math.cos(.785*i)*.96,.08,1.6,.08,dark);
 p('roof',0,12,0,2.76,1.05,2.76,'#b44637');b.frame=null;
 }
 b.origin=null;
 for(const pin of t.lore?.pins||[]){
    // Road-center coordinates in old books remain the logical meeting points.
    let {x,z}=pin;
    const [ox,oz]=t.atlas?quarters[borough(x,z)]:[0,0];x-=ox;z-=oz;
    if(Math.abs(x)<4)x=5.45;
    for(const lane of [-33,-19,19,33])if(Math.abs(x-lane)<2.5)x=lane+(x<lane?-2.65:2.65);
    if(Math.abs(z+19.35)<3)z=-22.89;
    else if(Math.abs(z)<2.45)z=3.12;
    else if(Math.abs(z-20)<2.45)z=16.95;
    x+=ox;z+=oz;
    const y=elevation(t,x,z);
    p('box',x,1.08+y,z,.08,2.16,.08,slate);sign(labels,pin.name,x,2.27+y,z,3.8,.72,'#13776d');
 }
 for(const a of t.props){
    const y=elevation(t,a.x,a.z);
    if(y)b.at(0,y,0);
    prop(b,a.kind,colors[a.color],a.x,a.z);
    b.frame=null;
 }
 b.end();
}
