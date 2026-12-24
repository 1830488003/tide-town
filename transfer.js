import {shuttlePhase} from './phase.js';
const coal='#29333e',brass='#d08a3d',bone='#ffebba',lit='#ffe69a',cyan='#43ecf8',navy='#183f59',ice='#e4f2ee';
const sides=[-1,1];
// Every playable strip is drawn from the pedestrian rectangles. Structural
// columns sit outside these strips or beyond the usable part of each bridge.
export function transferDeck(b,a){
 const p=b.part.bind(b),box=(...v)=>p('box',...v),post=(...v)=>p('round',...v),light=(...v)=>p('light',...v);
 const gate=a.i===2;
 b.frame=null;
 for(const [k,[l,r,n,s]] of a.rects.entries()){
    const x=(l+r)/2,z=(n+s)/2,w=r-l,d=s-n,h=k*.003;
    box(x,h-.16,z,w,.36,d,gate?'#725039':navy);
    const count=Math.ceil(d/1.1);
    for(let j=0;j<count;j++)box(x,h+.027,n+(j+.5)*d/count,w-.06,.012,d/count-.032,gate?(j%2?'#ab8661':'#be9874'):'#8ca6b7');
    for(const side of sides)box(x+side*(w/2-.16),.05,z,.12,.028,d,gate?lit:cyan);
 }
 if(gate){
   // An open escapement around an exposed tidal well.
   b.at(-11,0,-43.8);
   for(let j=0;j<36;j++){
      const t=j*Math.PI/18;if(j>0&&j<6)continue;
      const tooth=(r,w,h,d,c)=>box(r*Math.sin(t),4.8+r*Math.cos(t),0,w,h,d,c,0,0,-t);
      tooth(4.96,.89,.73,.92,j%3?coal:brass);tooth(4.46,.81,.19,1.02,lit);
      if(j%2===0)tooth(5.56,.55,.69,.8,brass);
   }
   for(const side of sides){
      box(5.02*side,1.69,0,.81,4.24,1.43,coal,0,0,side*.17);
      for(let j=0;j<5;j++)box(side*5.19,.28+j*.52,0,1.16,.19,1.57,brass);
      for(let j=0;j<4;j++){
        const x=side*4.74,z=5.1+j*2;
        post(x,.64,z,.27,1.28,.27,coal);post(x,1.21,z,.39,.2,.39,brass);p('ball',x,1.46,z,.34,.45,.34,lit);
      }
      box(side*4.74,.84,8.1,.08,.08,6.1,brass);
      post(side*1.52,.6,7.8,.47,1.2,.47,coal);
   }
   for(let j=0;j<12;j++){
      const t=j*Math.PI/6;box(Math.sin(t)*1.32,.19,7.8+Math.cos(t)*1.32,.72,.24,.28,brass,0,t);
   }
   for(let k=0;k<8;k++){
     const x=-29+k*8;box(x,.039,20.25,4.6,.02,.14,brass);
     for(let j=0;j<5;j++)box(x-1.6+j*.8,.041,20.64,.099,.022,j===2?.69:.38,bone);
   }
 }else{
   b.at(0,0,-32);
   for(const s of sides){
     box(0,7.82,.86*s,72,.36,.33,navy);light(0,7.91,1.05*s,72,.11,.08,cyan);

     const x=s*26;
     for(const edge of sides){
       const u=x+edge*4.11;
       box(u,3.54,.21,.45,8.03,1.03,navy);light(u,3.58,.78,.17,7.1,.1,cyan);
       box(u,6.63,.37,.45,3.25,.78,ice,0,0,edge*.84);
       for(const y of [.42,3.26,6.13])box(u,y,.19,.82,.22,1.61,ice);
     }
     box(x,7.18,.37,8.57,.55,3.62,navy);box(x,6.82,1.96,8.66,.15,.29,cyan);
     for(let j=-5;j<=5;j++)box(x+j*.64,.059,2.27,.46,.04,.28,'#ffc752');
     for(let j=0;j<3;j++){
       const X=x+4.3*s;if(!j)box(X,1.16,-.95,.49,2.32,.74,navy);box(X,1.18+j*.36,-.56,.36,.21,.06,cyan);
     }
     for(let j=0;j<8;j++)box(s*(j*4+3),.038,10.06,3.08,.02,.18,cyan);
   }
   box(0,7.52,0,72,.18,2.38,ice);
   for(const x of [-14,14]){box(x,3.34,0,.81,8.22,.93,navy);for(const s of sides)box(x+s,6.34,0,.57,3.18,.94,ice,0,0,-s*.75)}
 }
 b.frame=null;
}
// Motion batch is anchored at the bridge, 28 m north of the city centre.
export function transferMotion(b,i,time,aligned,active){
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 if(i===2){
   for(let k=0;k<3;k++)for(let j=0;j<12;j++){
     const r=3.95-k*.48,t=j*Math.PI/6+(aligned?0:time*(k===1?-.22:.17)*(k+1));
     box(-11+r*Math.sin(t),4.8+r*Math.cos(t),-15.63+k*.15,r*.49,.14,.21,j?brass:cyan,0,0,-t);
   }
   if(active){
      for(let j=1;j<=5;j++){
         const t=j*Math.PI/18;box(-11+4.96*Math.sin(t),4.8+4.96*Math.cos(t),-15.8,.89,.68,.94,cyan,0,0,-t);
      }
      for(let k=0;k<21;k++){
         const t=k*2.4+time*.64,r=2.61*Math.sqrt(k/21);
         p('leaf',-11+r*Math.sin(t),4.8+r*Math.cos(t),-15.25+.41*Math.sin(2*t),.28,.43,.28,k%3?cyan:lit,.3,t);
      }
   }
   p('leaf',-11,(active?4.8:1.55)+.24*Math.cos(time*2),active?-15.4:-8,1.14,1.97,1.14,active?cyan:brass,.3,time);
   return;
 }
 const {x,stop}=shuttlePhase(time),h=aligned?9.12:8.61,z=aligned?-4:8;
 for(let j=-1;j<=1;j++){
   const u=x+j*5.48;
   box(u,h,z,5.29,2.1,2.12,ice);box(u,h+.11,z,5.35,.96,2.22,navy);
   box(u,h-.68,z,5.38,.19,2.23,active?cyan:'#ffad4a');
   for(let k=-2;k<=2;k++)box(u+k,h+.11,z,.091,1.02,2.26,ice);
   // Inset sliding doors and dark flexible joints separate the three cars.
   const door=u-(j||1)*1.51;
   box(door,h-.03,z,1.01,1.97,2.26,'#487587');
   box(door,h+.27,z,.76,.82,2.29,navy);box(door,h,z,.064,1.94,2.32,ice);
   box(u,h+1.12,z,3.54,.19,1.28,'#718992');
   if(j){
     box(u-j*2.74,h,z,.24,1.79,1.96,coal);
     for(let k=0;k<4;k++)box(u+j*(2.78+k*.29),h-.05-k*.17,z,.32,1.93-k*.4,2.06-k*.19,k<2?navy:ice);
     box(u+j*3.79,h-.56,z,.14,.21,1.57,lit);
     for(const side of sides)box(u+j*2.69,h-.53,z+side*1.11,.88,.18,.1,lit);
   }
 }
 for(const s of sides){
    for(let j=0;j<8;j++)box(s*26+j*.89-3.1,6.42,-1.96,.67,.2,.1,active?(stop===s?cyan:navy):'#f69b40');
    for(let j=0;j<6;j++)box(s*((time*7+j*5)%30),7.46,8,.95,.15,1.68,cyan);
 }
}
