import {themeOf,fur} from './catalog.js';
import * as T from './three.js';
import {rgb,bell,curve,mixHex} from './shapes.js';
import {swatches as skinTones} from './appearance.js';
import {colors} from './world.js';
const {sin,cos,abs,exp,sqrt,pow}=Math,pi=Math.PI;
const silks=new T.ShaderMaterial({
 side:T.DoubleSide,vertexColors:true,
 vertexShader:`
 #include <skinning_pars_vertex>
 attribute float kind; varying float tag;varying vec3 dye,normalV,eyeV;
 void main(){
   #include <beginnormal_vertex>
   #include <skinbase_vertex>
   #include <skinnormal_vertex>
   #include <begin_vertex>
   #include <skinning_vertex>
   vec4 p=modelViewMatrix*vec4(transformed,1.);
   normalV=normalMatrix*objectNormal;eyeV=-p.xyz;tag=kind;dye=color;
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 varying float tag;varying vec3 dye,normalV,eyeV;
 void main(){
   vec3 N=normalize(normalV),E=normalize(eyeV);
   if(dot(N,E)<0.)N=-N;
   vec3 K=normalize(vec3(-.57,.79,.77));
   float l=dot(N,K),r=clamp(1.-dot(N,E),0.,1.);
   float lit=.64*smoothstep(-.09,.025,l)+.36*smoothstep(.03,.93,l);
   vec3 shade=tag>1.5?vec3(.99,.63,.61):vec3(.51,.49,.68);
   vec3 c=dye*mix(shade,vec3(1.,.992,1.),lit);
   float spec=pow(max(0.,dot(N,normalize(E+K))),20.);
   if(tag>.5&&tag<1.5)c=dye*mix(vec3(.48,.26,.18),vec3(1.28,1.16,1.),smoothstep(-.25,.25,l))+.28*spec;
   else c+=dye*spec*.074;
   c+=vec3(.15,.26,.34)*pow(r,3.)*max(0.,N.x+.3*N.y);
   c*=1.-.33*smoothstep(.74,.97,r);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`
});

// Profile dimensions are millimetres. Join the panels into one mesh before rendering.
export function sew(d,look,color,level='portrait'){
const far=level==='far',rigged=level!=='portrait';
const sections=[];
function section(part,side=0){
 if(rigged)sections.push({part,side,start:vertices.length/3});
}
const adjust=k=>(d[k]-50)/50;
const paletteSets=[
 ['#17213e','#30385f','#12647a','#1aa59f','#83f4db','#fff5de','#c1cce3','#edaa50','#ffdf97','#34234c','#ff8469'],
 ['#2c1633','#582749','#9f2845','#e44956','#ffc890','#ffefe0','#ffe3e5','#ffc76e','#fff3c9','#421e38','#77e5d9'],
 ['#171633','#403665','#56468c','#8974d4','#e4bcff','#f9f4ff','#cec9f1','#e1d7fe','#fffaff','#271933','#69e6fa']
];
const [N,B,D,A,L,W,I,G,H,V,C]=paletteSets[0];
const male=d.sex===1,theme=themeOf(look),variant=look%8,coat=fur[d.coat??2];
const peach=d.race>=8?coat:skinTones[d.skin],rose=mixHex(peach,'#9b3641',.28),sole='#17152a';
let clothGeo;
const tone=colors[color];
const ornate=(look>=20&&look<24)||[11,14,19].includes(look);
paletteSets.push([mixHex('#101125',tone,.05),mixHex('#1b1a34',tone,.23),mixHex('#141740',tone,.55),tone,mixHex(tone,'#fff6f5',.58),'#fff7ef',mixHex('#bbbada',tone,.36),'#f4bd75','#ffe8af','#2d2742','#88dfd7']);
const vec=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,t)=>a+(b-a)*t,lim=t=>Math.max(0,Math.min(1,t));
const vertices=[],swatches=[],tri=[],kinds=[],banks=[];
const coldef=(a,b=a,t=0,m=1)=>[a,b,t,m];
function makeDyes(i){
 const tmpColors=new Uint8Array(swatches.length*3);
 const byte=x=>Math.round(255*Math.min(1,Math.max(0,x)));
 const p=paletteSets[i],cache=new Map();
 function get(c){if(!cache.has(c)){const k=paletteSets[0].indexOf(c);cache.set(c,rgb(k<0?c:p[k]))}return cache.get(c)}
 for(let j=0;j<swatches.length;j++){
  const [a,b,t,m]=swatches[j],c=get(a),d=get(b);
  tmpColors[3*j]=byte(lerp(c.r,d.r,t)*m);tmpColors[3*j+1]=byte(lerp(c.g,d.g,t)*m);tmpColors[3*j+2]=byte(lerp(c.b,d.b,t)*m);
 }
 return tmpColors;
}
function sheet(n,m,fn,paint,closed=false){
 if(rigged){
  // Preserve the endpoints of trims and each panel, even on distant figures.
  n=Math.min(n,Math.max(closed? (far?4:6):1,Math.round(n*(far?.24:.5))));
  m=Math.max(1,Math.round(m*(far?.33:.58)));
 }
 const start=vertices.length/3,step=closed?n:n+1;
 for(let j=0;j<=m;j++)for(let i=0;i<step;i++){
  const u=i/n,v=j/m,q=fn(u,v),k=start+j*step+i;
  const c=typeof paint==='function'?paint(u,v,q):paint;
  const s=typeof c==='string'?coldef(c):c;
  vertices.push(q[0],q[1],q[2]);swatches.push(s);kinds.push(s[0]===G||s[0]===H?1:s[0]===peach||s[0]===rose?2:0);
  if(j&&(closed||i<n)){
    const r=(i===n-1&&closed)?k-i:k+1;
    tri.push(k-step,r-step,r,k-step,r,k);
  }
 }
}
const tau=2*pi;
function sweep(rows,c,n=26,slices=2,mod=null){
 sheet(n,(rows.length-1)*slices,(u,t)=>{
  const [y,rx,rz,x=0,z=0]=curve(rows,t*(rows.length-1)),a=tau*u;
  const q=[x+rx*sin(a),y,z+rz*cos(a)];
  return mod?mod(q,a,t):q
 },c,true);
}
function ribbon(points,c,n=4,steps=3){
 // relaxed panel following a spline, explicit width directions
 sheet(n,steps*(points.length-1),(u,v)=>{
  const [x,y,z,wx,wy,wz,bump=0]=curve(points,v*(points.length-1)),r=u*2-1;
  return [x+r*wx,y+r*wy,z+r*wz+bump*(1-r*r)]
 },c)
}
function cord(path,c,r=2,n=5,m=2){
 if(far&&r<4)return;
 const pts=path.map(q=>[q[0],q[1],q[2],q[3]??r]);
 let last;
 sheet(n,(pts.length-1)*m,(u,v)=>{
  const t=v*(pts.length-1),[x,y,z,w]=curve(pts,t);
  if(u===0){
   const a=curve(pts,Math.max(0,t-.005)),b=curve(pts,Math.min(t+.005,pts.length-1));
   const dir=vec(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
   let out=last?.out||vec(0,0,1);
   if(abs(dir.dot(out))>.98)out=vec(1,0,0);
   const cross=dir.clone().cross(out).normalize();out=cross.clone().cross(dir).normalize();
   last={out,cross};
  }
  const d=last.out.clone().multiplyScalar(w*cos(u*tau)).addScaledVector(last.cross,w*sin(u*tau));
  return [x+d.x,y+d.y,z+d.z];
 },c,true)
}
function pearl(x,y,z,w,h,d,c,rot=0,n=8){
 if(far&&w<10&&h<10)return;
 sheet(n,n>9?6:4,(u,v)=>{
  const a=pi*(v-.5),l=w*cos(a)*sin(tau*u),k=h*sin(a);
  return [x+l*cos(rot)+k*sin(rot),y+k*cos(rot)-l*sin(rot),z+d*cos(a)*cos(tau*u)]
 },c,true)
}
function cutgem(x,y,z,w,h,depth,c=A,metal=G){
 const gem=(w,h,z,d,c)=>sheet(8,3,(u,v)=>{
   const a=tau*u,e=[0,.92,1,0][Math.round(v*3)];
   return [x+w*e*sin(a)*(.8+.2*abs(sin(a))),y+h*e*cos(a)*(1-.32*abs(sin(a))),z+d*v]
 },c,true);
 gem(w+3,h+4,z,depth,metal);gem(w,h,z+depth*.62,depth,c);
 pearl(x-w*.26,y+h*.38,z+depth*1.52,w*.16,h*.13,1.4,H,0,6);
}
function blossom(x,y,z,r,dir=1,metal=G,stone=A){
 if(far){pearl(x,y,z,r,r,5,stone);return}
 for(let j=0;j<5;j++){
  const a=dir*(tau*j/5+.1);
  pearl(x+.6*r*sin(a),y+.6*r*cos(a),z,r*.29,r*.57,3,metal,a,8);
  pearl(x+.58*r*sin(a),y+.58*r*cos(a),z+2,r*.18,r*.44,2,H,a,8);
 }
 cutgem(x,y,z+1,.32*r,.42*r,6,stone,metal);
}
function piping(R,c=G,w=3,n=32){
 const [y,x,z,cx=0,cz=0]=R;
 sweep([[y-w/2,x,z,cx,cz],[y+w/2,x,z,cx,cz]],c,n,1);
}
section('torso');
// Continuous bodice, high standing collar and a curved shoulder line.
const torso=[[958,143,96,0,-6],[1015,121,85,0,-2],[1076,110,79,0,0],[1143,119,86,0,3],[1202,137,94,0,7],[1255,151,108,0,15],[1300,155,111,0,15],[1341,155,101,0,9],[1372,164,88,0,5],[1405,179,73,0,0],[1425,156,64,0,-2],[1444,107,57,0,-6],[1460,52,48,0,-6]];
const cut=(q,a,t)=>{q[2]-=bell(q[0],23)*bell(q[1]-1282,46)*Math.max(0,cos(a))*7;return q};
const light=[1,3,4,7,8,11,15,17,20,21].includes(look);
sweep(torso,(u,v,q)=>coldef(light?I:B,light?W:A,lim(.78-abs(sin(tau*u))*.61-.29*bell(q[1]-1190,49)-.29*bell(q[1]-1440,60)+.08*cos(12*tau*u))),48,3,cut);
sweep([[1432,66,53,0,-7],[1472,42,45,0,-5],[1510,39,42,0,-3],[1565,47,51,0,1]],(u,t)=>coldef(peach,rose,lim((t-.3)*2)),32);
if([3,4].includes(d.collar)){
sweep([[1445,91,63,0,-4],[1469,54,51,0,-3],[1502,48,49,0,-3],[1508,50,51,0,-3]],(u,t)=>coldef(N,D,.52*t),32);
piping([1506,51,52,0,-3],G,4);piping([1498,50,51,0,-3],A,2);
}else if(d.collar===2){
 sweep([[1404,117,96],[1440,136,97],[1471,99,75],[1499,71,68],[1499,46,45]],D,36);
 piping([1440,138,98],A,9);piping([1463,111,85],G,4);
 ribbon([[-61,1450,85,39,2,7,5],[-77,1360,99,36,5,14,9],[-46,1210,132,34,10,9,7],[-88,1090,118,36,-8,17,11]],D);
}else piping([1455,74,56,0,-5],D,14);
function chest(x,y,front=1,raise=0){
 let j=0;while(j<torso.length-2&&torso[j+1][0]<y)j++;
 const [_,w,h,xx,z]=curve(torso,j+lim((y-torso[j][0])/(torso[j+1][0]-torso[j][0])));
 return z+front*(h*sqrt(Math.max(0,1-(x/w)**2))+raise)-(front>0?bell(x,23)*bell(y-1282,46)*7:0)
}
function seam(points,c,r=2,offset=5,f=1){
 const pp=[];for(let i=0;i<=(points.length-1)*4;i++){
 const [x,y,w]=curve(points,i/4);pp.push([x,y,chest(x,y,f,offset),w??r]);}
 cord(pp,c,r,5,1)
}
function lapel(points,c,offset,f=1){
 sheet(7,(points.length-1)*5,(u,t)=>{
 const [x,y,w,dy]=curve(points,t*(points.length-1)),a=u*2-1,X=x+w*a,Y=y+dy*a;
 return [X,Y,chest(X,Y,f,offset+3*(1-a*a))];
 },c);
}
for(const s of [-1,1]){
 const at=pts=>pts.map(([x,...rest])=>[x*s,...rest]);
 if(d.collar===4){
 const band=at([[43,1459,13*s,5],[76,1435,21*s,8],[91,1400,24*s,1],[76,1348,25*s,-6],[44,1294,22*s,-9],[4,1249,20*s,-14],[-44,1202,19*s,-11],[-77,1144,12*s,-5]]);
 lapel(band,(u,t)=>coldef(N,D,.45+.25*cos(u*5)),s>0?7:3);
 for(const [a,c,r] of [[-1,G,2.1],[-.7,A,1.8],[1,G,2.5]])seam(band.map(([x,y,w,d])=>[x+w*a,y+d*a]),c,r,s>0?10:5);
 seam(at([[133,1363],[118,1312],[108,1251],[91,1198],[77,1142]]),D,2);
 seam(at([[145,1382],[129,1315],[120,1276],[106,1238]]),G,1.6);
 lapel(at([[49,1454,12*s,4],[101,1434,22*s,8],[121,1393,22*s,-2],[85,1334,22*s,-9],[0,1264,16*s,-11]]),D,3,-1);
 seam(at([[61,1458],[122,1440],[143,1391],[103,1327],[0,1243]]),G,2,5,-1);
 }else if(d.collar===1){
 const l=at([[59,1455,14*s,4],[97,1411,35*s,17],[72,1377,23*s,1],[84,1365,31*s,-8],[40,1299,19*s,-4],[0,1255,2*s,1]]);
 lapel(l,light?D:W,6); seam(l.map(([x,y,w,dy])=>[x+w,y+dy]),G,2.4,10);
 }else if(d.collar===5){
 lapel(at([[52,1459,20*s,6],[91,1424,63*s,11],[95,1386,79*s,17],[85,1338,65*s,15],[33,1307,30*s,27]]),N,14);
 seam(at([[12,1326],[72,1340],[159,1356]]),G,4,19);
 }else if(d.collar===3){
 seam(at([[72,1443],[65,1355],[60,1210],[38,1130]]),G,3);
 }else seam(at([[55,1457],[66,1430],[40,1403],[0,1390]]),D,7);
}
if(d.pattern===3)for(let y=1167;y<1390;y+=44)for(const x of [-32,32])pearl(x,y,chest(x,y)+7,7,7,5,G);
if(d.pattern===1)for(const s of [-1,1])for(const x of [88,101])seam([[s*(x+33),1395],[s*x,1282],[s*(x-19),1130]],light?D:W,3);
if(d.pattern===2)for(let j=2;j<9;j++){const [y,w,h,x,z]=torso[j];piping([y,w+2,h+2,x,z],j%2?N:B,17)}
if(look===5)lapel([[-125,1427,18,3],[-81,1369,17,7],[0,1285,18,8],[100,1180,18,6]],N,18);
if(look===1||look===3)lapel([[0,1340,72,0],[0,1280,82,0],[0,1135,84,0]],W,7);

// Additional pattern pieces are bound to clothing, independent of wearables.
if(look===0){
 sweep([[977,105,49,0,-141],[1036,148,69,0,-149],[1301,131,62,0,-142],[1356,97,46,0,-133],[1358,1,1,0,-130]],B,28);
 for(const s of [-1,1])lapel([[s*117,1436,20,1],[s*120,1352,22,1],[s*98,1210,14,1],[s*96,1140,12,1]],B,16);
}
if(look===13){
 for(const s of [-1,1]){
 lapel([[s*144,1414,26,6],[s*103,1354,34,4],[s*74,1309,28,2],[s*94,1211,21,3],[s*79,1153,19,0]],N,10);
 seam([[s*121,1407],[s*67,1360],[0,1325]],'#91ffeb',6,18);
 }
}
if(look===17){
 for(const s of [-1,1])pearl(s*26,1340,126,37,19,12,'#b52f45',s*.34);
 cutgem(0,1343,133,12,15,7,'#8e1733');
}
if([12,19].includes(look)){
 sheet(48,20,(u,t)=>{const a=(u-.5)*3.94,w=139+265*t+16*t*sin(u*32);return [w*sin(a),1442-t*(look===19?970:668)+24*t*cos(9*u),-65-354*t*t-w*.66*cos(a)]},(u,t)=>t>.95?G:coldef(N,D,.52+.48*sin(32*u)));
}
if(d.jewel===1){
// A braided neckpiece echoes the hairpin.
for(const s of [-1,1]){
 cord([[s*43,1492,21],[s*51,1460,48],[s*43,1422,78],[0,1390,95]],G,2);
 cord([[s*52,1458,48],[s*69,1442,54],[s*54,1396,86],[0,1350,114]],G,1.5);
 for(let i=1;i<=3;i++)pearl(s*13*i,1393+8*i,96-4*i,3,3,3,H,0,6);
}
cord([[0,1391,98],[0,1355,115]],G,1.8);blossom(0,1391,98,19,1,'#ffb74e','#21b9aa');cutgem(0,1355,115,8,15,7,'#21b9aa','#ffb74e');

}else if(d.jewel===2){
 for(let j=-10;j<=10;j++){const a=j*.15,x=69*sin(a),y=1449-94*cos(a);pearl(x,y,chest(x,y,1,18),6,6,6,'#fff4ef')}
}else if(d.jewel===3){
 for(const s of [-1,1])seam([[s*58,1450],[s*51,1396],[0,1346]],'#fbc45a',2,19);
 for(let j=0;j<5;j++){const a=j*tau/5;pearl(14*sin(a),1346+14*cos(a),137,6,17,4,'#ffcb71',a)}
 cutgem(0,1346,141,7,11,4,'#66cadd');
}
if(d.pattern>=3){
// A small embroidered star at the nape, trailing into a spine seam.
for(const s of [-1,1]){
 const Q=rows=>rows.map(([x,y,r])=>[x*s,y,r]);
 seam(Q([[0,1431,1],[16,1396,2],[42,1383,1],[14,1371,2],[0,1325,.5]]),G,2,6,-1);
 seam(Q([[0,1424,1],[7,1395,2],[24,1383,3],[6,1374,1],[0,1331,.3]]),A,2,6,-1);
 seam(Q([[0,1231,1],[22,1196,2],[17,1172,1],[0,1154,1]]),G,1,6,-1);
}
pearl(0,1383,-91,7,12,6,A);seam([[0,1336],[0,1268],[0,1164]],G,1,6,-1);

}
function sewn(n,m,fn,paint,bands,wrap=true){
 // Split the actual cloth at each piping boundary, keeping the very same edge vertices.
 const steps=new Set([0,1]);
 for(const [a,b] of bands){steps.add(a);steps.add(b)}
 for(let j=1;j<m;j++)if(!bands.some(([a,b])=>j/m>=a&&j/m<=b))steps.add(j/m);
 const vs=[...steps].sort((a,b)=>a-b);
 let first=0;
 function lookup(v){const c=bands.find(([a,b])=>v>=a&&v<=b);return c?c[2]:paint}
 while(first<vs.length-1){
   let last=first+1,c=lookup((vs[first]+vs[last])*.5);
   while(last+1<vs.length&&lookup(.5*(vs[last]+vs[last+1]))===c)last++;
   const t=v=>vs[first+Math.round(v*(last-first))];
   sheet(n,last-first,(u,v)=>fn(u,t(v)),typeof c==='function'?(u,v,q)=>c(u,t(v),q):c,wrap);
   first=last;
 }
}


// Knife-pleated underskirt. Separate scalloped overskirt and long swallow tails.
const skirted=d.bottom>0&&d.bottom<5;
const hem=[870,690,470,235,560,695][d.bottom]-65*adjust('length');
function skirt(a,t,extra=0){
 const y=lerp(1030,hem,t)+pow(t,3)*(7*cos(16*a)+10*cos(3*a)-26*(1-cos(a)));
 const f=pow(t,.65)*(1+adjust('flare')*.28+(d.bottom===3?.64:0)),pleat=(10*cos(16*a)+4*sin(32*a))*t*(d.bottom===1?1:.27);
 return [(118+125*f+pleat+extra)*sin(a),y,(91+108*f+pleat+extra)*cos(a)-12*t];
}
section('hem');
if(skirted)sewn(112,12,(u,t)=>skirt(tau*u,t),(u,t)=>coldef(N,look===20?B:A,.52+.37*sin(16*tau*u)-.12*cos(32*tau*u),.8+.22*t),[[.923,.935,G],[.953,.989,D],[.989,1,L]]);
if(!skirted)sweep([[810,162,100],[900,171,108],[973,151,108],[1020,127,99]],N,36);
for(const s of [-1,1]){
 if(skirted&&ornate&&d.pattern!==0){
 // Ivory hip panels edged with teal inlay.
 function petal(u,t,e=0){
  const a=s*(.12+u*1.72+.35*t),f=t*(.55+.28*sin(pi*u)+.07*u);
  const [x,y,z]=skirt(a,f,8+t*14+e);
  return [x,y+24*(1-t),z]
 }
 sewn(30,14,petal,(u,t)=>coldef(W,I,.18+.6*t*t+.13*sin(5*pi*u)),[[.876,.894,A],[.9,.98,D],[.98,1,G]],false);
 for(const u of [0,1])cord(Array.from({length:11},(_,i)=>petal(u,i/10,2)),G,2,5,1);
// A branching tide motif sits on the curved overskirt.
 function vine(path,color,radius=1){
  const pts=[];
  for(let i=0;i<=(path.length-1)*4;i++){
   const [u,v,w]=curve(path,i/4);pts.push([...petal(u,v,3),w??radius])
  }
  cord(pts,color,radius,4,1)
 }
 vine([[.32,.08,.2],[.29,.21,1.1],[.18,.38,1.6],[.26,.55,2],[.48,.69,2],[.64,.63,1.4],[.59,.53,.9],[.51,.56,.15]],D);
 vine([[.23,.23,.1],[.13,.37,1],[.2,.56,1.5],[.45,.75,1.5],[.56,.74,.1]],G);
 vine([[.09,.77,.1],[.22,.72,1.1],[.34,.74,1.5],[.44,.8,.2]],A);
 for(const [a,b,du,dv,r,c] of [[.25,.55,-.03,-.21,.04,A],[.29,.58,.022,-.18,.033,G],[.33,.62,.094,-.12,.036,D],[.38,.66,.097,-.045,.025,A],[.42,.755,-.16,.045,.02,D],[.18,.39,-.07,-.125,.029,G]]){
  sheet(2,7,(u,t)=>petal(a+du*t+r*sin(pi*t)*(u*2-1),b+dv*t-r*.64*sin(pi*t)*(u*2-1),4),c)
 }
 for(const v of [.42,.59,.78]){
  const u=.073+.044*sin(v*16);
  sheet(2,2,(a,b)=>petal(u+.024*(2*a-1)*(1-abs(b*2-1)),v+(b-.5)*.084,4),G)
 }
 }
 if([20,22].includes(look)){
 function tail(u,t,e=0){
  const a=.87+.12*sin(5*t)+u*(2.15-.37*t);
  const drop=497+262*pow(sin(pi*u),1.6)+74*u;
  const r=136+228*pow(t,.78)+15*sin(16*u+3*t)*t+56*t*t;
  const y=1034-drop*t;
  return [s*(r+e)*sin(a),y,(r*.77+e)*cos(a)-45-193*t*t];
 }
 sewn(42,19,tail,(u,t)=>coldef(D,L,.06+.83*t*t,.83+.14*cos(16*u+3*t)),[[.83,.842,D],[.88,.89,H],[.89,.96,N],[.96,.972,G],[.99,1,W]],false);
 for(const u of [0,1]){
  cord(Array.from({length:21},(_,i)=>tail(u,i/20,1)),G,3,6,1);
  cord(Array.from({length:21},(_,i)=>tail(abs(u-.025),i/20,3)),L,1.7,5,1);
 }
 for(let i=0;i<6;i++){
  const u=(i+1)/7,t=.805;
  for(const a of [-1,1])cord([tail(u,t+.07,5),tail(u+a*.044,t+.01,5),tail(u,t-.05,5)],H,1.85,5,2);
  cord([tail(u,t-.035,5),tail(u,t-.11,5),[...tail(u,t-.18,5),.1]],G,1.6,5,2)
 }
}
}
section('belt');
// Shaped obi, inset bands, knotted cords, jade brooch, silk tassels.
const belt=[[990,141,100,0,-1],[1015,133,98,0,1],[1063,118,88,0,2],[1106,119,90,0,3],[1140,126,94,0,5],[1153,130,97,0,5]];
if(d.pattern===4||look===22&&d.pattern===3){
sweep(belt,(u,v)=>coldef(N,B,.5+.28*cos(tau*8*u)),48);
for(const [id,c,w] of [[0,G,6],[1,A,3],[3,A,4],[5,G,6]]){
 const [y,a,b,x,z]=belt[id];piping([y,a+2,b+2,x,z],c,w,48)
}
sweep([[1029,134,100],[1060,125,94],[1090,126,93]],(u,t)=>coldef(A,D,.25+.65*cos(u*tau)**2),48,2,(q,a)=>[q[0],q[1]+13*sin(a),q[2]]);
for(let s of [-1,1]){
 cord([[0,1094,101],[66*s,1073,86],[118*s,1074,42],[125*s,1088,-11],[84*s,1094,-74],[0,1081,-95]],G,3);
 cord([[0,1079,103],[67*s,1057,91],[119*s,1068,45],[128*s,1084,-10]],H,1.3);
 for(let j=0;j<3;j++){
  const x=s*(22+j*28),z=104-3*j-6*j*j;
  const wire=a=>7+97*sqrt(1-(a/124)**2); cord([[x-12,1127,wire(x-12)],[x,1136,wire(x)],[x+12,1127,wire(x+12)],[x,1118,wire(x)],[x-12,1127,wire(x-12)]],G,1.6,5,1)
 }
 if(!skirted)continue;
 // Back bow.
 ribbon([[0,1064,-110,0,15,0,-3],[s*73,1091,-149,6,36,3,-12],[s*150,1112,-145,8,50,5,-11],[s*167,1091,-132,4,43,0,-8],[s*120,1076,-122,0,32,1,-2],[0,1062,-106,0,20,0,-3]],(u,t)=>coldef(D,A,.4+.4*sin(4*pi*u+t)),8);
 for(const a of [-1,1])cord([[0,1064+a*15,-113],[s*73,1091+a*36,-151],[s*150,1112+a*50,-148],[s*167,1091+a*43,-134]],G,2);
 const bowTail=[[s*22,1064,-134,17,0,0,-5],[s*118,920,-212,30,0,10*s,-12],[s*135,735,-342,36,0,11*s,-9],[s*214,560,-446,38,12*s,22*s,-9],[s*187,452,-499,33,-29*s,0,-3]];
 ribbon(bowTail,(u,t)=>coldef(B,D,t),6,5);
 const offsetEnd=(u,t)=>{
  const [x,y,z,wx,wy,wz,bump]=curve(bowTail,4*t);
  return [x+wx*u,y+wy*u,z+wz*u+bump*(1-u*u)-2];
 };
 for(const h of [1,.951])cord([-1,-.5,0,.5,1].map(u=>offsetEnd(u,h)),G,2.4,6,1);
 cord([offsetEnd(-.92,.87),offsetEnd(0,.84),offsetEnd(.92,.87),offsetEnd(0,.911),offsetEnd(-.92,.87)],H,2,5,2);
 
 for(const side of [-1,1])cord(bowTail.map(([x,y,z,wx,wy,wz])=>[x+side*wx,y+side*wy,z+side*wz]),G,2.2,5,5);
}
if(skirted){
pearl(0,1060,-152,42,38,30,D);
pearl(0,1060,-177,21,30,8,G);
}
cord([[24,1071,116],[24,1007,138]],G,3);blossom(24,1071,116,43,1);cutgem(24,1007,138,14,26,10,A);
if(skirted)for(let s of [-1,1]){
 const x=24+s*37;
 cord([[24,1050,128],[x,1014,124],[x+s*14,922,156],[x+s*38,860,190],[x+s*36,808+28*s,206]],G,2.1);
 pearl(x+s*36,810+28*s,206,8,14,8,C);
 sweep([[737+28*s,13,9,x+s*42,229],[774+28*s,10,7,x+s*40,214],[797+28*s,6,5,x+s*36,206]],(u,t)=>coldef(D,L,1-t),14);
 piping([794+28*s,9,7,x+s*36,207],G,14,12);
}


}else{
 sweep(belt,light?W:D,36);piping([1016,136,101],N,39);piping([1034,134,102],G,3);
 pearl(0,1016,104,28,21,5,G);pearl(0,1016,108,19,14,3,N);
}
// Theme-specific pattern pieces are added before rigging. They use the same dyes as the base garment.
if(theme){
 const edge=theme===11?'#71fcff':theme===9?'#dbb1d6':theme===8?'#d9e7f4':G;
 const trim=variant%2?W:A;
 const drop=[510,680,372,820,596,420,755,622][variant];
 const cape=(length,spread,c,split=0)=>{
   sheet(38,18,(u,t)=>{
     const q=2*u-1,f=abs(q);
     return [q*(159+spread*pow(t,.7)),1413-51*f-(length-66*f*f-split*exp(-q*q*52))*t,
       -76-115*t-149*t*t+37*f+12*cos(29*u)*t];
   },(u,t)=>t>.94||u<.035||u>.965?edge:c);
 };
 const sash=(s,w,c)=>ribbon([[s*117,1445,82,w,0,0],[s*52,1321,139,w,0,0],[-s*38,1182,113,w,0,0],[-s*113,1073,64,w,0,0]],c);
 const tie=(c,w=17)=>ribbon([[0,1451,71,12,0,0],[0,1379,106,w,0,0],[0,1260,141,w+4,0,0],[0,1165,117,w*1.5,0,0],[0,1132,111,0,0,0]],c);
 const bow=(y,z,c)=>{
   for(const s of [-1,1])ribbon([[0,y,z,0,9,0],[s*43,y+5,z+9,0,27,5],[s*76,y+11,z+3,0,36,1],[s*79,y+10,z-6,0,19,1]],c);
   cutgem(0,y,z+14,15,18,9,A,edge);
 };
 const plates=(s,c,n)=>{
   for(let j=0;j<n;j++){
     const x=s*(181+17*j),y=1365-j*35,w=91-5*j;
     sweep([[y-20,w,88,x],[y,w+3,88,x],[y+36,w*.86,80,x-s*10],[y+71,27,24,x-s*19]],(u,t)=>t<.18?edge:c,20);
     pearl(x,y+15,88,9,9,4,G);
   }
 };
 if(theme===1||theme===2){
   if([1,2,4,5].includes(variant))theme===2?bow(1393,117,D):tie(A);
   else if(variant===0||variant===7)cape(drop-144,46,D,116);
   else sash(1,13,N);
   if(theme===2)for(const s of [-1,1])ribbon([[s*36,1461,64,12,0,0],[s*122,1429,68,26,0,0],[s*11,1356,113,9,0,0]],N);
 }
 if([3,4,5,6].includes(theme)){
   if(theme===4||variant===4)sash(-1,20,N);
   if(theme===5||theme===3&&variant===7)cape(drop+180,201,I,330);
   sweep([[986,145,109],[1005,147,112],[1090,131,102],[1120,138,101]],(u,t)=>t<.12||t>.9?edge:theme===6?A:N,42);
   if(theme===6){
     for(const s of [-1,1])pearl(s*89,1054,-138,112,73,55,D,s*.17,18);
     pearl(0,1051,-179,55,54,49,A);
   }
   for(const s of [-1,1]){
     const x=s*(47+variant*6);
     ribbon([[x,1070,122,19,0,0],[x,930,160,24,0,0],[x+s*42,791,207,19,0,0],[x+s*69,965-drop*.69,265,10,0,0]],s>0?trim:D);
     if(theme===5)ribbon([[s*121,1411,-53,26,0,0],[s*247,1327,-121,27,3,0],[s*341,1189,-205,38,0,0],[s*282,891,-293,24,0,0],[s*391,425,-374,0,0,0]],L);
   }
   cutgem(0,1048,112,25,32,12,C,edge);
 }
 if(theme===7||theme===9){
   if(variant%3===0||variant===4)cape(drop,164,theme===9?N:D,variant===4?200:0);
   for(let j=0;j<3;j++){
     const y=1456-j*19;
     sweep([[y,117+9*j,91+j*7],[y+14,78,66],[y+32,55,57]],theme===9?N:W,48,3,(p,a,t)=>[p[0],p[1]+9*sin(18*a)*(1-t),p[2]]);
   }
   bow(1386,122,theme===9?'#832343':A);
   if(skirted)for(let j=0;j<3;j++)sheet(64,6,(u,v)=>{
     const a=tau*u,t=(.23+j*.23)+.20*v+.046*sin(9*a)*v;
     return skirt(a,t,10+16*v);
   },(u,t)=>t>.77?trim:theme===9?N:D,true);
   for(let j=0;j<4;j++)for(const s of [-1,1])cord([[s*46,1250-j*44,136-j*7],[-s*46,1206-j*44,128-j*7]],edge,3);
 }
 if(theme===8||theme===11){
   if(theme===8){
     cape(drop+143,170,D,variant*21);
     sweep([[1047,136,99],[1143,145,110],[1262,175,142],[1352,176,136],[1408,151,96],[1442,75,72]],(u,t)=>t<.07||t>.95?G:I,36,3);
     for(const s of [-1,1])ribbon([[s*78,1060,115,65,0,0],[s*103,924,152,82,0,0],[s*125,799,162,78,0,0],[s*130,755,166,0,0,0]],B);
   }
   for(const s of [-1,1]){
     plates(s,theme===8?I:N,1+(variant%3));
     ribbon([[s*109,1427,76,17,0,0],[s*124,1353,97,24,0,0],[s*58,1226,136,21,0,0],[0,1187,133,6,0,0]],edge);
     for(let j=0;j<3;j++)ribbon([[0,1249-j*48,142-j*10,0,17,0],[s*81,1263-j*48,119-j*9,0,22,0],[s*137,1293-j*48,57,0,18,0]],theme===8?B:D);
   }
   cutgem(0,1324,136,32,50,16,theme===8?A:edge,theme===8?G:N);
 }
 if(theme===10){
   sash(1,26,'#693d28');tie(D);
   for(const [x,y,z,r] of [[-88,1160,84,54],[63,1315,121,33],[85,1053,98,27]]){
     for(let j=0;j<10;j++){const a=tau*j/10;pearl(x+r*sin(a),y+r*cos(a),z,9,15,8,G,a)}
     pearl(x,y,z,r,r,10,G,0,20);pearl(x,y,z+8,r*.72,r*.72,9,N,0,18);pearl(x,y,z+17,r*.3,r*.3,6,H);
   }
 }
 if(theme===12){
   cape(drop,128,'#633c36',142);
   for(let j=-9;j<=9;j++){
     const a=j*.165;
     pearl(191*sin(a),1382-66*cos(a),139*cos(a),38,52,32,j%2?'#e6d4b8':'#f5e3c7',a*.62,12);
     if(j%2===0)ribbon([[193*sin(a),1356-52*cos(a),158*cos(a),24,0,0],[215*sin(a),1259-42*cos(a),166*cos(a),0,0,0]],W);
   }
 }
}
section('tail');
if([1,2,3,4,6,7,8,9,10,11].includes(d.race)){
 const cat=[1,8].includes(d.race),fox=[2,9].includes(d.race),dragon=d.race===6,devil=d.race===7;
 const tint=dragon?D:devil?'#743954':coat;
 if(d.race===3||d.race===11)pearl(0,905,-164,88,85,81,tint,0,18);
 else{
   const points=cat||devil?[[0,912,-101,21],[39,751,-242,24],[223,552,-339,21],[447,656,-361,19],[483,925,-330,19],[414,998,-282,22],[383,958,-268,11]]:
    [[0,904,-95,45],[18,802,-241,63],[128,689,-352,fox?106:73],[314,653,-413,fox?149:87],[469,fox?821:571,-403,fox?147:78],[526,fox?1042:509,-331,78],[fox?565:611,fox?1187:526,-302,1]];
   cord(points,(u,t)=>t>.78&&!dragon&&!devil?'#fff1dc':coldef(tint,tint,0,.82+.16*cos(u*tau)),12,16,5);
   if(devil)cutgem(385,951,-266,39,54,11,tint,N);
   if(dragon)for(const [x,y,z,w] of points.slice(1,6))pearl(x,y+w,z,16,47,9,G,.44);
 }
}
// Arm silhouettes and individual fingers. Slightly different poses on each side.
for(const s of [-1,1]){
 section('arm',s);
 const nearHand=s===1;
 const X=nearHand?306:323,Z=nearHand?104:54,Y=nearHand?890:873;
 const armRows=[[Y-9,24,28,X*s,Z],[Y+40,26,32,(X-10)*s,Z-14],[1027,40,44,s*251,nearHand?39:19],[1104,36,38,s*222,-8],[1135,37,43,s*217,-10],[1181,44,47,s*209,-5],[1253,47,51,s*197,3],[1335,53,56,s*179,2],[1373,52,54,s*171,2],[1402,43,47,s*162,0],[1419,23,26,s*154,0],[1425,3,6,s*150,0]];
 if(d.arm===3){
 sweep([[1209,36,39,s*202,0],...armRows.slice(6)],(u,t)=>coldef(peach,rose,.22+.38*bell(t-.78,.12)),24);
 sweep([armRows[0],armRows[1],[Y+85,21,26,(X-24)*s,Z-27]],peach,16);
 // Fitted ivory shoulder cap with dark folded edging.
 sweep([[1330,57,63,s*180,2],[1366,59,63,s*173,3],[1396,53,53,s*166,1],[1420,37,32,s*149,-1],[1428,4,8,s*136,0]],(u,t)=>coldef(I,W,t),28,3,(q,a,t)=>[q[0],q[1]-17*s*sin(a)*(1-t),q[2]]);
 for(let j=0;j<2;j++)sweep([[1330+j*15,59,66,s*180,2],[1343+j*11,59,66,s*178,2]],j?G:D,32,1,(q,a)=>[q[0],q[1]-17*s*sin(a),q[2]]);
 // Separate trumpet sleeves over the forearms with a short front and trailing back.
 const sleeve=(u,t,e=0)=>{
  const a=u*tau,back=(1-cos(a))/2;
  const x=198+79*t+21*t*t,y=1236-319*t-160*t*t*t*back;
  const r=50-9*sin(pi*t)+t*t*(20+back*42+adjust('sleeve')*21)+bell(t,.11)*4+4*sin(8*a)*t;
  return [s*x+(r+e)*sin(a),y-12*sin(a)*s,(r+e+5)*cos(a)+Z*pow(t,2.4)-120*back*t*t-4]
 };
 sewn(40,18,sleeve,(u,t)=>coldef(I,W,.65+.21*cos(u*tau*8)-.48*t*t),[[0,.013,G],[.013,.079,N],[.079,.092,G],[.14,.157,A],[.741,.757,G],[.78,.811,D],[.811,.909,A],[.909,.944,D],[.944,.98,N],[.98,1,G]]);
 sheet(40,1,(u,t)=>{const [x,y,z]=sleeve(u,0);return [lerp(x,198*s,t*.31),y+1,t*.31*(-4)+(1-.31*t)*z]},N,true);
 for(let j=0;j<8;j++){
  const u=j/8;
  cord([sleeve(u,.83,2),sleeve(u+.031,.875,2),sleeve(u,.92,2),sleeve(u-.031,.875,2),sleeve(u,.83,2)],H,1.8,5,1);
 }
 blossom(s*202,1211,58,19,s);
 for(const j of [0,1])cord([[s*(202+j*12),1204,57],[s*(220+j*16),1174,60],[s*(209+j*19),1143,62],[s*(231+j*24),1094,66]],j?G:A,j?2:3);
 cutgem(s*233,1082,66,6,12,4,A);
 }else{
 sweep(armRows,peach,18);
 const cuff=[6,3,1][d.arm];
 const rows=armRows.slice(cuff).map(([y,w,z,x,o],j)=>{const a=5+(14+adjust('sleeve')*13)*Math.exp(-j*.76);return [y,w+a,z+a,x,o]});
 sweep(rows,look===15?W:light?I:D,24);
 const [y,w,z,x,o]=rows[0];piping([y,w+1,z+1,x,o],N,16);piping([y+8,w+2,z+2,x,o],G,4);
 }
 // Palm faces the body. Fingers taper, curve and spread individually.
 const handStart=vertices.length; const palmX=s*(X+9),palmY=Y-34;
 sweep([[Y-78,12,25,palmX+s*7,Z+6],[Y-63,17,34,palmX+s*6,Z+7],[Y-32,21,35,palmX,Z+5],[Y-8,23,27,X*s,Z],[Y+8,24,29,X*s,Z-4]],(u,t)=>coldef(peach,rose,.22+.14*(1-t)),18,2);
 for(let j=0;j<4;j++){
  const x=palmX+s*(8-j*2),y=Y-65+(j===0?7:0),z=Z-18+16*j,ll=[47,61,68,60][j],spread=(j-1.6)*5,w=j===0?6.7:8;
  cord([[x,y,z,w],[x+5*s,y-ll*.42,z+spread*.37,w*.93],[x+(2-j)*s,y-ll*.84,z+spread*.9,w*.75],[x-3*s,y-ll,z+spread,w*.57],[x-4*s,y-ll-3,z+spread,.2]],(u,t)=>coldef(peach,rose,.05+.34*t),w,8,2);
 }
 cord([[palmX-s*6,Y-27,Z+22,13],[palmX-s*11,Y-51,Z+39,10],[palmX-s*18,Y-76,Z+46,8],[palmX-s*22,Y-89,Z+45,5],[palmX-s*22,Y-92,Z+45,1]],peach,10,9,2);
 for(let m=handStart;m<vertices.length;m+=3){
  const twist=s*(s>0?.66:.51)*lim((Y+8-vertices[m+1])/50),dx=vertices[m]-palmX,dz=vertices[m+2]-Z;
  vertices[m]=palmX+dx*cos(twist)-dz*sin(twist);
  vertices[m+2]=Z+dx*sin(twist)+dz*cos(twist);
 }
 piping([Y-6,26,31,X*s,Z],G,6,20);
 if(theme===8||theme===11&&variant!==1){
   const metal=theme===8?I:N;
   sweep([[Y+9,35,39,X*s,Z],[Y+55,41,42,s*(X-9),Z-11],[1025,54,61,251*s,nearHand?39:19],[1096,52,53,223*s,-6]],(u,t)=>t<.09||t>.89?G:metal,24,3);
 }
 section('leg',s);
 // Long, continuous leg contours and fitted stockings.
 const ax=s>0?63:-126,az=s>0?37:-39,kx=s>0?73:-99,kz=s>0?42:5;
 const leg=[[86,30,38,ax,az],[138,31,37,ax,az-5],[201,35,41,lerp(ax,kx,.18),az-11],[284,45,52,lerp(ax,kx,.49),lerp(az,kz,.43)-15],[343,51,58,lerp(ax,kx,.7),lerp(az,kz,.63)-11],[404,48,54,lerp(ax,kx,.86),lerp(az,kz,.54)-4],[462,42,49,kx,kz-3],[504,46,54,kx,kz],[556,52,60,kx,kz-8],[634,61,70,lerp(kx,86*s,.28),kz-12],[745,74,85,lerp(kx,86*s,.62),10],[842,78,89,85*s,1],[934,68,80,74*s,0]];
 if(!skirted){
 const width=8+adjust('flare')*8;
 const pants=leg.slice(d.bottom===5?9:2).map(([y,w,h,x,z],i)=>[i?y:d.bottom===5?Math.min(hem,734):209-45*adjust('length'),w+8+width,h+7+width,x,z]);
 sweep(pants,N,24);piping(pants[0],D,12);
 }
 sweep(leg,(u,t,q)=>coldef(N,V,.28+.26*cos(tau*u),.85+.24*bell(q[1]-342,112)+.4*bell(q[1]-565,58)),22,3);
 if(ornate&&skirted)for(const [y,rx,rz,k,w] of [[569,56,64,D,23],[581,57,65,G,4],[547,54,62,G,4]])piping([y,rx,rz,kx,kz-10],k,w,24);
 if(ornate&&skirted)cutgem(kx,561,kz+56,9,14,4,A);
 if(!ornate&&![4,5,7,8,9,10,11,12].includes(theme)&&![8,12,13,18].includes(look)){
  const toe=s*19;
  sweep([[4,51,111,ax+toe,az+51],[25,52,111,ax+toe,az+51],[48,51,107,ax+toe,az+51],[72,48,86,ax+toe*.5,az+33],[98,45,63,ax,az+12],[131,41,49,ax,az-4],[134,28,31,ax,az-4]],(u,t)=>t<.22?N:[0,7,10,15].includes(look)?W:B,24);
  piping([28,53,112,ax+toe,az+51],A,7,24);
  for(let j=0;j<3;j++)cord([[ax-22+toe*.5,72+j*12,az+115-23*j],[ax+toe*.5,78+j*12,az+121-23*j],[ax+22+toe*.5,72+j*12,az+115-23*j]],W,3);
  continue;
 }
 // Heeled ankle boots with a flared cuff, counter, vamp and a gold welt.
 if(theme===8||theme===11||theme===4){
   sweep([[145,49,54,ax,az],[213,55,63,ax,az-10],[342,69,71,kx,kz-16],[465,61,66,kx,kz-4]],(u,t)=>t>.94?G:theme===8?I:N,24,3);
   cutgem(kx,448,kz+60,29,44,13,D);
 }
 const toe=s*25;
 const boot=[[25,48,103,ax+toe*.55,az+50],[39,50,106,ax+toe*.55,az+51],[57,49,105,ax+toe*.55,az+51],[74,47,83,ax+toe*.39,az+32],[104,42,60,ax+toe*.14,az+10],[141,39,48,ax,az-4],[190,44,51,ax,az-9],[220,46,55,ax,az-11],[234,48,58,ax,az-11]];
 sweep(boot,(u,t)=>t<.3?N:coldef(D,N,.56+.39*cos(u*tau*2)),28,2,(q,a,t)=>[q[0]+toe*cos(a)*lim(1-t*2),q[1]+(1-cos(a))*12*lim(1-t*2),q[2]]);
 sweep([[2,45,60,ax+toe,az+101],[16,49,69,ax+toe,az+95],[36,49,69,ax+toe,az+91]],sole,24);
 sweep([[2,22,25,ax,az-23],[12,21,25,ax,az-23],[43,28,32,ax,az-21],[65,40,46,ax,az-10]],sole,18);
 piping([12,23,26,ax,az-23],G,5,14);
 for(const [y,w,h,c] of [[230,50,60,G],[218,49,58,A],[184,46,54,G],[149,42,51,H]])piping([y,w,h,ax,az-(y>174?10:4)],c,y===218?12:5,24);
 cord([[ax-38,182,az+22],[ax,141,az+48],[ax+38,182,az+22]],G,3);
 cord([[ax-38,134,az+26],[ax,107,az+73],[ax+38,134,az+26]],A,5);
 cutgem(ax,151,az+49,10,16,6,A);
 blossom(ax+toe,71,az+122,15,s);
}
for(let j=0;j<vertices.length;j+=3){
 const y=vertices[j+1];
 if(male){
   vertices[j]*=1+.265*bell(y-1370,215)+.245*bell(y-1080,182)+.104*bell(y-431,414);
   vertices[j+2]*=1-.215*bell(y-1284,89)+.066*bell(y-1090,119);
 }
 vertices[j]*=1+.17*adjust('frame')*bell(y-1360,216)+.17*adjust('waist')*bell(y-1060,125);
 vertices[j+1]+=84*adjust('legs')*lim(y/910);
}
clothGeo=new T.BufferGeometry();
clothGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
clothGeo.setAttribute('kind',new T.Uint8BufferAttribute(kinds,1));
clothGeo.setIndex(tri);clothGeo.computeVertexNormals();
const normalData=clothGeo.attributes.normal.array;
clothGeo.setAttribute('normal',new T.Int16BufferAttribute(Int16Array.from(normalData,n=>Math.round(32767*n)),3,true));
banks.push(makeDyes(({0:1,1:0,10:2})[color]??3));
clothGeo.setAttribute('color',new T.Uint8BufferAttribute(banks[0],3,true));
vertices.length=swatches.length=tri.length=kinds.length=0;

if(rigged){
 // Garment profiles use mm. The locomotion rig and game scene use metres.
 clothGeo.scale(.001,.001,.001);
 const mesh=new T.SkinnedMesh(clothGeo,silks);
 mesh.userData.sections=sections;
 return mesh;
}
const suit=new T.Mesh(clothGeo,silks);suit.scale.setScalar(.001);return suit;
}
