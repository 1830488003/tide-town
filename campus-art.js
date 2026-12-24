import {clubs,currentClub,field,period} from './campus.js';
const brick='#ab4a37',linen='#fff2ca',teal='#14534f',oak='#794330',brass='#f8b940';
// Only the existing monument disk is solid. Keep all track markings flush.
export function schoolYard(b,a){
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 b.at(a.x,0,a.z);
 box(0,.018,0,9.4,.025,14.9,'#5aa96f');
 for(let i=-3;i<=3;i++)box(i*1.24,.035,0,1.23,.012,12.9,i%2?'#69b276':'#76bb75');
 box(0,.046,1.45,8.87,.012,2.27,'#bd573b');
 for(const z of [.35,1.45,2.55])box(0,.056,z,8.88,.01,.056,linen);
 for(const s of [-1,1]){
   box(s*3.4,.063,1.45,.085,.01,2.24,linen);
   for(let j=0;j<10;j++)box(s*(3.64+j%2*.17),.066,.49+j*.21,.17,.012,.21,linen);
 }
 b.at(a.x,0,a.z-4.85);
 p('trunk',0,2.52,0,1.09,4.8,1.12,oak);
 for(let j=0;j<11;j++){
   b.at(a.x,0,a.z-4.85,j*2.4);
   p('trunk',0,4.32+j%3*.38,1.18,.34,4.12,.39,oak,.87);
   p('leaf',0,6.28+j%3*.69,2.49,4.55,2.98,4.37,['#287557','#51914b','#91b541'][j%3]);
   p('leaf',0,7.17+j%4*.42,.82,4,2.8,3.7,j%2?'#5e9f48':'#8dbb4d');
 }
 b.at(a.x,0,a.z-4.85);
 for(const s of [-1,1]){
  box(s*1.24,1.52,.98,.19,2.86,.21,oak);box(s*1.24,2.96,.98,.24,.22,.26,brass);
  for(let j=0;j<6;j++)box(s*(.7+j*.21),1.68+j%2*.28,1.17,.16,.41,.09,j%2?linen:'#e6a582',0,0,j*.08);
 }
 box(0,1.77,1,2.89,1.71,.23,teal);box(0,2.69,1,3.23,.17,.63,oak);box(0,2.83,1,3.34,.14,.75,teal);
 box(0,1.76,1.14,1.1,1.47,.07,linen);
}
export function fieldMotion(b,t,elapsed,x,z){
 const c=currentClub(t),p=b.part.bind(b),box=(...v)=>p('box',...v);
 b.at(x+field.x,0,z+28+field.z-4.85);
 clubs.forEach((q,i)=>{
  if(!t.atlas.flags?.includes(q.name))return;
  const u=(i-1)*1.14-.38;
  box(u,3.48,1.52,.057,1.32,.04,linen);
  for(let k=0;k<5;k++)box(u+.09+k*.15,3.72,1.55+.08*Math.sin(elapsed*4+k),.18,.72-k*.115,.055,q.color);
 });
 if(c){
  box(0,1.76,1.19,.96,1.32,.06,c.color);
  if(c.end)for(let j=-1;j<=1;j++)box(.23*j,1.8,1.24,.11,.86,.04,linen,0,0,-.26);
  else if(c===clubs[0])for(let j=0;j<4;j++)box(0,1.8,1.24,.09,.81,.04,linen,0,0,j*Math.PI/4);
  else for(const d of [-1,1])box(d*.25,1.76,1.24,.31,1.1,.04,linen,0,0,d*.21);
  const q=t.atlas.lap===1?c.end:c.goal;
  const X=q.x-field.dx-field.x,Z=q.z-field.z+4.85;
  p('round',X,.086,Z,1.65,.023,1.65,linen);
  p('round',X,.103,Z,1.47,.024,1.47,c.color);
  p('round',X,.121,Z,.46,.021,.46,linen);
  for(const s of [-1,1])box(X+s*.16,2.38+.13*Math.sin(elapsed*3),Z,.46,.1,.15,period(t,c).phase==='live'?brass:linen,0,0,s*.67);
 }
 b.at(x,0,z);
}
// Build colonnades along the north teaching blocks, with pillars embedded in the facade.
export function cloister(b,t,plots,sizes){
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 for(const i of [80,76,72,73,77,81,74,75,78,79]){
  if(t.shops[i].townEdited||Math.floor(t.shops[i].model/10)!==0)continue;
  const [x,z]=plots[i],[w,d]=sizes[i],side=i%18===2||i%18===3||i%18===6||i%18===7?-1:1;
  b.at(x,0,z-side*d/2,side===1?Math.PI:0);
  const n=3,r=w/(2*n);
  box(0,3.56,.46,w+.56,.58,1.55,brick);box(0,3.91,.53,w+.77,.14,1.74,linen);
  box(0,4.06,.54,w+.85,.16,1.92,teal);
  for(let j=0;j<=n;j++){
    const X=-w/2+j*2*r;
    box(X,1.18,.32,.36,2.36,.66,brick);box(X,2.13,.33,.5,.21,.73,linen);box(X,.32,.32,.49,.64,.73,linen);
    if(j<n)for(let k=0;k<=8;k++){
      const a=(k-4)*Math.PI/9;
      box(X+r+r*Math.sin(a),2.19+1.14*Math.cos(a),.37,r*.40,.23,.8,linen,0,0,-a);
    }
  }
 }
 b.frame=null;
}
