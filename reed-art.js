import {shoal} from './tide.js';
const wood='#734326',rope='#d2a66e',sail='#fff3cd';
export function reedBank(b){
 b.frame=null;
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 for(const x of [-27,-23,-12,-8,8,13,22,39,42]){
   const z=-29-Math.abs(x%3)*1.34;
   for(let j=0;j<11;j++){
     const h=1.35+.72*Math.sin(j*4+x);
     const u=x+j*.14;
     box(u,h/2-.21,z,.055,h,.08,j%2?'#718439':'#a4a352',0,0,.19*Math.sin(j*3));
     p('leaf',u-.1*Math.sin(j*3)*h,h-.26,z,.12,.43,.13,'#88512b');
   }
 }
 for(const x of [-26,-11,10,39]){
    for(const u of [x-2.8,x+2.8])p('round',u,2.07,-27.2,.16,5,.16,wood);
    box(x,4.2,-27.2,5.95,.16,.16,wood);
    for(let j=0;j<15;j++){
       const y=3.94-.63*Math.sin(j*Math.PI/14),u=x-2.73+j*.39;
       box(u,y-1.13,-27.15,.029,2.26,.04,rope);
       p('ball',u,y,-27.15,.2,.21,.2,j%2?sail:'#ee6f37');
       for(let k=0;k<6;k++)box(u,y-.24-k*.36,-27.13,.42,.029,.034,rope,0,0,-.34*Math.cos(j*.224));
    }
 }
}
export function reedMotion(b,t,elapsed){
 const p=b.part.bind(b),box=(...v)=>p('box',...v),s=shoal(t.time);
 const level=[.05,.28,.02,-.15][s.stage];
 const x=10.3+Math.sin(elapsed*.21)*3.8,z=-7.6+Math.cos(elapsed*.21)*1.2,h=level+.11*Math.sin(elapsed*1.6);
 p('trunk',x,h,z,5.4,1.03,2.11,'#8e4729');
 box(x,h+.5,z,4.5,.24,1.58,rope);
 p('round',x,h+3.17,z,.12,5.6,.12,wood);
 for(let j=0;j<13;j++){
   const w=2.35-.15*j;
   box(x+w/2,h+1.2+j*.34,z+.2*Math.sin(elapsed*2+j*.25),w,.36,.12,j%4===0?'#ed9251':sail);
 }
 for(let j=0;j<5;j++){
   const v=-17.7+.58*Math.cos(j*3+elapsed);
   if(!t.atlas.restock){
     const a=27+(s.side?1:-1)*((elapsed*.82+j*.8)%4-1.4);
     p('leaf',a,.08+level+.076*Math.sin(4*elapsed+j),v,.73,.22,.24,'#83c7bd');
   }
   if(j<2){
     const f=j?30.6:26.5,y=.49+level+.12*Math.cos(elapsed*2+j);
     p('round',f,y,-15.7,.22,.75,.22,sail);
     p('ball',f,y+.3,-15.7,.37,.35,.37,j?'#ee563c':'#ffa42f');
   }
 }
}
