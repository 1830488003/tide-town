import {fur} from './catalog.js';
import * as T from './three.js';
import {swatches,eyes} from './appearance.js';
import {rgb,bell,mixHex,curve} from './shapes.js';
const {sin,cos,sqrt,exp,abs,pow}=Math,pi=Math.PI,tau=2*pi;
import {hairTones,hairMesh} from './hair.js';
export function sculpt(d,hue,level='portrait'){
const male=d.sex===1,race=d.race??0,beast=race>=8,coat=fur[d.coat??2];
const furLight=mixHex(coat,'#fff3cf',.81),furDark=mixHex(coat,'#231d33',.55);
const far=level==='far',fine=level==='portrait';
const f=k=>(d[k]-50)/50,cut=d.cut,hair=hairTones[hue];
const base=new T.Group();base.scale.setScalar(.000858);
function faceInk(){
 const color=beast?coat:swatches[d.skin], blush=mixHex(color,'#ab4141',.31),bright=mixHex(color,'#fff6ee',.15);
 const iris=eyes[d.iris],brow=mixHex(hair,'#2e1726',.4);
 const tex=document.createElement('canvas');tex.width=fine?1024:far?128:256;tex.height=tex.width/2;
 const c=tex.getContext('2d');c.scale(tex.width/296,tex.height/203);c.translate(148,77);
 function ramp(y,Y,stops){const g=c.createLinearGradient(0,y,0,Y);stops.forEach(([q,k])=>g.addColorStop(q,k));return g}
 function oval(x,y,w,h,k,a=0){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,a,0,2*pi);c.fill()}
 function glow(x,y,w,h,k){c.save();c.translate(x,y);c.scale(w,h);const r=c.createRadialGradient(0,0,0,0,0,1);r.addColorStop(0,k);r.addColorStop(1,'rgba(250,135,135,0)');oval(0,0,1,1,r);c.restore()}
 function ink(path,k){c.fillStyle=k;c.fill(new Path2D(path))}
 function line(path,k,w){c.strokeStyle=k;c.lineWidth=w;c.lineCap='round';c.stroke(new Path2D(path))}
 c.fillStyle=ramp(-85,125,[[0,blush],[.46,color],[.68,bright],[1,color]]);c.fillRect(-220,-180,440,320);
 for(let side of [-1,1]){
  c.save();c.scale(side,1);
  if(beast){
    ink('M0 9 Q34 35 85 10 L103 4 L92 20 L130 14 L111 114 L0 135Z',furLight);
    ink('M17 -46 Q43 -68 100 -50 Q66 -50 43 -21Z',furDark);
    if(race===8||race===10)ink('M112 -10 L80 -5 L119 -33 L110 -17 L134 -16 L97 5Z',furDark);
  }
  if(!male&&!beast){glow(69,26,52,22,'#fa797855');glow(60,-10,52,30,'#c4554d6e')}
  c.translate(f('space')*7,0);c.save();c.translate(0,-5*f('brow'));c.transform(1,-.12*f('brow'),0,1,0,5*f('brow'));
  if(male)ink('M18 -24 L55 -40 L95 -38 L55 -31 L24 -17Z',brow);else ink('M22 -27 Q50 -48 88 -33 Q59 -42 29 -26 Q19 -22 22 -27',brow);c.restore();
  c.translate(51,0);c.scale((male?.90:1)*(1+f('eyes')*.13),(male?.68:1)*(1+f('eyes')*.26));c.transform(1,-.19*f('tilt'),0,1,0,0);c.translate(-51,0);
  line('M24 -15 Q50 -36 84 -18','#c7786a',1.1);
  const path='M20 6 C31 -18 59 -25 88 -12 Q86 5 72 12 Q43 22 20 6Z';
  c.save();c.clip(new Path2D(path));
  c.fillStyle=ramp(-16,16,[[0,'#a18291'],[.44,'#fff8ef'],[1,'#fffdf6']]);c.fillRect(10,-30,90,54);
  c.translate(51,0);
  oval(0,0,18.3,21,'#282035');
  oval(0,0,16.3,19.5,ramp(-14,17,[[0,mixHex(iris,'#19152c',.85)],[.37,mixHex(iris,'#1d1029',.44)],[.7,iris],[1,mixHex(iris,'#fffcd4',.58)]]));
  oval(0,2,[1,2,6,8,9].includes(race)?3.6:7.3,11,'#172539');oval(0,4,5,7,'#183b46');
  ink('M-13 6 Q-5 14 12 7 Q3 19 -10 14Z',mixHex(iris,'#fffcd4',.4));
  for(let j=0;j<7;j++)oval(11*cos(.36+j*.4),13*sin(.36+j*.4),.6,1.8,'#ceffcfb0',j*.4-1.1);
  oval(-side*8,-7,4.4,3.8,'#fff');oval(-side*2,-10,1.5,1.35,'#fffffd');oval(10,6,2.1,1.6,'#ddffef');
  c.restore();
  if(male)ink('M17 5 Q38 -20 88 -18 L94 -20 L88 -10 Q44 -16 17 7','#321d30');else ink('M18 7 C28 -16 55 -29 87 -17 L98 -22 L90 -13 L97 -15 L86 -5 L81 2 L82 -10 C65 -20 36 -20 18 7','#321d30');
  if(!male)ink('M72 -18 L81 -26 L78 -18 L87 -24 L83 -16Z','#321d30');
  ink('M59 16 Q80 13 85 1 Q83 15 59 16','#7c3d47');
  line('M28 11 Q34 15 41 16','#b9665d',.9);
  if(!male&&!beast)for(let j=0;j<4;j++)line('M'+(60+j*4)+' 24 l-2 4','#e97c7670',.85);
  oval(70,20,2.8,1.05,'#fff4e5');
  c.restore();
 }
 if(!beast){
 glow(0,31,16,13,'#ec826677');ink('M-3 32 L2 29 L1 36Z','#c47161');oval(-1,26,2,1.5,'#fff8e9');
 c.scale(1+.32*f('mouth'),1);
 if(!male)glow(0,65,24,7,'#f0978475');
 line('M-22 60 Q-11 65 -2 63 M1 63 Q12 65 21 59','#924747',1.95);
 line('M-6 68 Q0 70 5 68','#fff5dc',1.55);
 }
 const map=new T.CanvasTexture(tex);map.colorSpace=T.SRGBColorSpace;return map;
}

function grid(n,m,fn,mat){
 if(!fine){
   const factor=far?.24:.46;
   n=Math.max(5,2*Math.round(n*factor/2));m=Math.max(3,Math.round(m*factor));
 }
 const v=[],cc=[],uv=[],ix=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const [x,y,z,col,a=0,b=0]=fn(i/n,j/m);
  v.push(x,y,z);cc.push(col.r,col.g,col.b);uv.push(a,b);
  const k=j*(n+1)+i;if(i*j)ix.push(k-n-2,k-n-1,k,k-n-2,k,k-1);
 }
 const geo=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',v,3],['color',cc,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 geo.setIndex(ix);geo.computeVertexNormals();
 const obj=new T.Mesh(geo,mat);base.add(obj);return obj;
}
const plain=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true});
const faceMat=new T.MeshBasicMaterial({map:faceInk(),vertexColors:true,side:T.DoubleSide});
const direction={value:0};
faceMat.onBeforeCompile=shader=>{
 shader.uniforms.uSide=direction;
 shader.fragmentShader='uniform float uSide;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 diffuseColor = vec4(vColor.rgb,1.)*texture2D(map,vMapUv,-0.83);
 vec2 xy=(vMapUv-vec2(.5,126./203.))*vec2(296.,203.);
 float u=xy.x*sign(uSide);
 float y=xy.y;
 float edge=145.-111.*abs(uSide)+13.*smoothstep(-52.,-5.,y)-18.*smoothstep(15.,56.,y);
 float eyeZone=(1.-smoothstep(14.,25.,abs(y)))*(1.-smoothstep(32.,44.,abs(u-54.)));
 float mask=smoothstep(edge-3.,edge+3.,u)*(1.-eyeZone*.91);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.957,.714,.717),mask);
 `);
};
const rows=[[-113,1,1,82],[-111,22,21,70],[-105,45,42,59],[-94,68,66,45],[-76,90,90,29],[-51,108,108,15],[-23,118,120,6],[5,121,126,1],[37,122,129,0],[75,114,121,-2],[111,96,101,-6],[140,68,71,-8],[156,36,38,-10],[162,1,1,-10]];
const face=grid(80,48,(u,v)=>{
 const [raw,w,h,o]=curve(rows,v*(rows.length-1)),a=(u*2-1)*pi,ca=cos(a);
 const y=raw-(male?14:0)*Math.max(0,-raw/113)-10*f('chin')*Math.max(0,-raw/113)**2;
 const x=w*sin(a)*(1+(male?.155:beast?.096:0)*bell(raw+73,39)+.075*f('face')*bell(raw+23,66)+.14*f('jaw')*bell(raw+84,36));
 let z=o+h*(ca>0?pow(ca,.74):ca);
 if(y>51 && ca>0)z-=Math.min(14,(y-51)*.46)*Math.min(1,abs(a)*1.3);
 if(ca>0)z+=bell(x,11)*((12+6*f('nose'))*bell(y+29,12)+5*bell(y+16,23))+bell(x,22)*4*bell(y+61,9)-3*bell(abs(x)-52,27)*bell(y,22);
 const value=rgb('#ffffff').lerp(rgb('#e8a19b'),Math.min(1,Math.max(0,(abs(a)-.92)*1.3)));
 const shadeEdge=cut%20===15?94-.002*x*x:41+10*sin(x*.056)-7*cos(x*.094);
 if(ca>0)value.lerp(rgb('#e59b92'),.52*Math.min(1,Math.max(0,(y-shadeEdge+6)*.18)));
 return [x,y,z,value,.5+a*116/296,(raw+126)/203];
},faceMat);

const ink=mixHex(hair,'#1c1028',.45),gold='#ffd88c';
function bead(x,y,z,rx,ry,rz,c,tilt=0,shine=null){
 grid(rx>=65?24:rx>8?12:8,rx>=65?14:rx>8?8:5,(u,v)=>{
 const a=pi*(v-.5),q=u*2*pi,X=rx*sin(q)*cos(a),Y=ry*sin(a),Z=rz*cos(q)*cos(a);
 return [x+X*cos(tilt)-Y*sin(tilt),y+Y*cos(tilt)+X*sin(tilt),z+Z,shine?rgb(c).lerp(rgb(shine),.8*bell(v-.69,.23)*(.5+.5*cos(q+.6))):rgb(c)]
 },plain)
}
for(const s of [-1,1]){
 if(![1,2,3,4,5,8,9,10,11].includes(race))bead(111*s,-26,4,19,d.extra===7?69:32,14,mixHex(swatches[d.skin],'#a54b47',.3),d.extra===7?-.96*s:-.22*s,swatches[d.skin]);
 if(d.extra===3||d.extra===4)bead(125*s,-53,51,6,6,6,'#ad572b',0,'#fff8ae');
 if(d.extra===3){bead(125*s,-74,51,1.3,18,1.4,gold);bead(125*s,-100,51,5,13,5,'#c18245',0,'#ffe899');bead(125*s,-100,55,3,9,3,'#13777c',0,'#bdfbe0')}
 if(d.extra===1||d.extra===2){
  const r=d.extra===2?40:32,col=d.extra===2?'#302432':gold;
  grid(38,6,(u,v)=>{const a=tau*u,b=tau*v;return [s*(52+f('space')*7+(40+2.2*sin(b))*cos(a)),(r+2.2*sin(b))*sin(a),139-13*cos(a)+2.2*cos(b),rgb(col)]},plain);
  bead(0,4,152,15+f('space')*7,2.1,2.1,col);
  grid(6,7,(u,t)=>[s*(90+7*f('space')+(36-7*f('space'))*Math.sin(t*1.57))+2*sin(tau*u),6-18*t+2*cos(tau*u),126-118*t,rgb(col)],plain);
 }
}
// The inner ear and outer rim share the same profile. All parts join the accessory mesh.
function feature(rows,c,inside=null){
 grid(24,18,(u,v)=>{
  const [x,y,z,w,h]=curve(rows,v*(rows.length-1)),a=tau*u;
  const inner=inside&&cos(a)>.59&&v>.12&&v<.91;
  const col=rgb(inner?inside:c).multiplyScalar(.72+.24*cos(a)+.16*v);
  if(!inner)col.lerp(rgb(furDark),v>.85?.25:0);
  return [x+w*sin(a),y,z+h*cos(a)-(inner?6:0),col];
 },plain);
}
for(const s of [-1,1]){
 const ear=(path,c=coat,inner='#efaba0')=>feature(path.map(([x,...rest])=>[s*x,...rest]),c,inner);
 if([1,2,4,8,9,10].includes(race)){
   const fox=race===2||race===9,wolf=race===4||race===10;
   const top=fox?286:wolf?259:233;
   ear([[91,92,14,47,41],[103,139,26,55,42],[118,top*.77,30,37,28],[fox?155:139,top-17,19,14,13],[fox?164:143,top,12,1,1]],coat,fox?'#ffddc2':'#f3a5a7');
   ear([[92,124,57,7,4],[101,143,65,23,7],[118,168,60,11,6],[131,top*.8,57,1,1]],furLight,null);
 }
 if(race===3)ear([[73,107,0,28,29],[87,186,4,34,25],[98,295,12,41,21],[117,363,12,28,19],[127,390,5,2,2]]);
 if(race===11){bead(119*s,130,2,65,62,34,coat,0,furLight);bead(131*s,142,32,41,39,11,furDark,0,'#e69b88')}
 if(race===5){
   ear([[122,-51,3,10,10],[146,-12,5,34,21],[181,20,-3,30,16],[228,65,-21,1,1]],swatches[d.skin],'#db8876');
   bead(s*155,-28,23,6,9,7,gold);
 }
 if(race===6||race===7){
   const devil=race===7;
   ear(devil?[[105,96,14,37,39],[148,132,22,34,31],[169,184,8,21,24],[156,236,-20,10,14],[132,266,-37,1,1]]:
    [[91,103,-19,26,28],[108,170,-38,24,23],[137,208,-61,14,16],[129,241,-86,11,13],[161,294,-115,1,1]],devil?'#562644':'#ebbb70',null);
   if(!devil)ear([[133,203,-65,12,12],[175,219,-65,10,10],[192,258,-63,1,1]],'#f5cb81',null);
   bead(s*(devil?144:104),devil?134:168,devil?22:-37,devil?37:27,7,devil?34:26,gold,-s*.26);
 }
 if(beast){
   for(let j=0;j<3;j++)ear([[97,-68+j*17,37,18,15],[119,-46+j*15,57,26,27],[159+j*4,-68+j*19,49,1,1]],j===0?furLight:coat,null);
 }
}
if(beast){
 const deep=race===10||race===9?45:25;
 bead(0,-59,114,67,43,deep+4,furLight,0,'#fff4df');
 for(const s of [-1,1]){
   bead(22*s,-49,127+deep*.42,35,26,deep*.75,furLight,0,'#fff8e8');
   bead(12*s,-66,130+deep*1.06,13,2,2,furDark,-s*.24);
 }
 bead(0,-33,135+deep,20,13,12,'#231e29',0,'#776577');
 bead(-5,-28,146+deep,5,2,2,'#eee6e2');
}
if(!beast&&d.extra===5)grid(36,8,(u,v)=>{const a=(u-.5)*2.6;const y=-115+v*(36+28*abs(a))-8*f('chin');return [(28+v*60)*sin(a),y,69+(35+v*20)*cos(a),rgb(ink)]},plain);
if(d.extra===6)grid(38,10,(u,v)=>{const a=(u-.5)*pi;return [(74+v*47)*sin(a),-119+v*102-10*abs(a)*v,(117+v*29)*cos(a)+14,rgb('#26334a')]},plain);
if(cut%20===12){
 bead(0,193,-58,172,3,3,'#c48038',.23,'#fff2a1');bead(165,232,-59,13,13,13,'#986029',0,'#ffe4a0');bead(165,232,-51,9,9,9,'#07686b',0,'#8aedce');
}
function jewel(x,y,z,r){
 for(let j=0;j<5;j++){const a=j*pi*.4+.26;bead(x+sin(a)*r*.69,y+cos(a)*r*.69,z,r*.35,r*.61,4,'#c67e53',-a,'#ffe6b1');}
 bead(x,y,z+4,r*.39,r*.39,r*.38,'#0d655f',0,'#91ffe0');
}
// Project pins onto the actual hair triangles, including brim and hood.
const coiffure=hairMesh(cut,hue,d.extra===1||d.extra===2,level);base.add(coiffure);
function mount(x,y){
 const p=coiffure.geometry.attributes.position.array,idx=coiffure.geometry.index.array;
 let depth=-Infinity;
 for(let j=0;j<idx.length;j+=3){
   const a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3;
   const ax=p[a],ay=p[a+1],bx=p[b],by=p[b+1],cx=p[c],cy=p[c+1];
   if(x<Math.min(ax,bx,cx)||x>Math.max(ax,bx,cx)||y<Math.min(ay,by,cy)||y>Math.max(ay,by,cy))continue;
   const det=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);
   if(abs(det)<1e-6)continue;
   const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/det,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/det;
   if(u>=0&&v>=0&&u+v<=1)depth=Math.max(depth,u*p[a+2]+v*p[b+2]+(1-u-v)*p[c+2]);
 }
 return Number.isFinite(depth)?depth:80;
}
if(d.pin===1){
 const z=mount(110,67)+6,b=mount(123,51)+6;
 jewel(110,67,z,18);jewel(123,51,b,11);
 bead(123,29,b,1.4,23,1.4,gold);bead(123,5,b,4,8,4,'#248c82',0,'#82ffe4');
}
if(d.pin===2)for(let j=0;j<4;j++){
 const x=-121+j*10,y=42+j*12;
 bead(x,y,mount(x,y)+4,6,15,6,gold,-.64+j*.36,'#fff4bf');
}
if(d.pin===3){
 const arc=u=>{const x=u*97,y=130-22*u*u;return [x,y,mount(x,y)+4]};
 const path=Array.from({length:17},(_,i)=>arc(i/8-1));
 grid(48,8,(u,v)=>{const [x,y,z]=curve(path,u*16);return [x,y+3*cos(tau*v),z+3*sin(tau*v),rgb(gold)]},plain);
 for(let j=-2;j<=2;j++){
   const [x,y,z]=path[8+3*j];
   bead(x,y+9,z,8,24-4*abs(j),6,gold);bead(x,y+10,z+5,4,11,4,'#36c1b6');
 }
}
// Bake all colored parts into one indexed buffer.
const xyz=[],colors=[],indices=[];
for(const obj of [...base.children])if(obj.material===plain){
 const gg=obj.geometry,k=xyz.length/3;
 xyz.push(...gg.attributes.position.array);colors.push(...gg.attributes.color.array);
 for(const i of gg.index.array)indices.push(i+k);
 base.remove(obj);gg.dispose();
}
const uni=new T.BufferGeometry();
uni.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
uni.setAttribute('color',new T.Uint8BufferAttribute(colors.map(x=>Math.round(255*Math.min(1,Math.max(0,x)))),3,true));uni.setIndex(indices);base.add(new T.Mesh(uni,plain));


return {base,direction,dispose(){coiffure.geometry.dispose();base.removeFromParent();uni.dispose();face.geometry.dispose();faceMat.map.dispose();faceMat.dispose();plain.dispose()}};
}
