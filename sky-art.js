import {glow,padAt} from './sky.js';
import {skyPose} from './sky-path.js';
const violet='#504270',ink='#292345',gold='#e6ac56',pale='#f5daa7',lilac='#aa98d8';
const mid=98.765;
const beam=(p,x,y,u,v,z,w,c,kind='box')=>p(kind,(x+u)/2,(y+v)/2,z,Math.hypot(u-x,v-y)+.025,w,w,c,0,0,Math.atan2(v-y,u-x));
// Free-standing structures never depend on the name, height or owner of either lot.
export function skyArcade(b,t){
 b.frame=null;
 const p=b.part.bind(b),box=(...a)=>p('box',...a),post=(...a)=>p('round',...a);
 // The carriageway stays clear. Its inlay continues into both pedestrian bays.
 for(const side of [0,1]){
   const x=padAt(side).x+.44,d=side?1:-1;
   for(let j=0;j<12;j++){
     const z=-15.3+j*1.04,u=x+.28*Math.sin(j*.68);
     box(u,.012,z,2.38,.05,1,j%2?'#544872':'#62507c');
     for(const s of [-1,1])box(u+1.04*s,.054,z,.072,.018,.98,gold);
     if(j%2===0)box(u,.054,z,.42,.025,.42,lilac,0,.785);
   }
   post(x,.064,-6.65,2.93,.035,2.93,gold);post(x,.087,-6.65,2.77,.017,2.77,ink);
   for(let j=0;j<12;j++){const a=j*Math.PI/6;box(x+1.21*Math.sin(a),.106,-6.65+1.21*Math.cos(a),.071,.024,.22,pale,0,a)}
   // The stone towers occupy the sides of the existing houses, above head clearance.
   const wall=side?106.1:91.06;
   if(!t.shops[90+side].townEdited&&Math.floor(t.shops[90+side].model/10)===7){
     for(let j=0;j<3;j++){
       const z=-10.64+j*2.15,h=side?9.8-j*.7:6.64+j*.45;
       post(wall+d*.12,h*.5+1.24,z,1.31,h-2.48,1.31,ink);
       for(const y of [2.67,4.84,h-.18])post(wall+d*.12,y,z,1.52,.17,1.52,gold);
       p('roof',wall+d*.12,h+1.33,z,1.51,2.8,1.51,violet);
       p('leaf',wall+d*.12,h+2.86,z,.3,.81,.3,pale);
     }
   }
   // Short landings connect each rising disc to the deck, leaving an opening in the rail.
   box(x,5.32,-8.12,2.03,.22,1.36,violet);
   for(const s of [-1,1])box(x+s*.94,5.45,-8.08,.1,.036,1.32,gold);
 }
 box(mid,5.19,-9.48,14.61,.48,2.55,ink);
 for(let j=0;j<27;j++)box(mid+(j-13)*.54,5.428,-9.48,.526,.06,2.45,j%2?violet:'#77649c');
 for(const s of [-1,1]){
   const z=-9.48+s*1.21;
   box(mid,5.21,z,14.74,.117,.18,gold);
   for(let j=0;j<28;j++){
      const x=mid-7.28+j*.52,h=3.63+1.19*Math.sqrt(1-((j-13.5)/14)**2);
      box(x+.26,(4.98+h)*.5,z,.532,5-h,.25,violet);box(x+.26,h,z,.56,.091,.26,gold);
      if(s>0&&Math.abs(x+.26-mid)>4.4)continue;
      if(j%2===0)post(x,5.86,z,.097,.94,.097,pale);
      box(x+.26,6.32,z,.55,.084,.085,gold);
   }
 }
 for(const d of [-1,1]){
   const x=mid+d*5.96,z=-10.79;
      post(x,7.61,z,.63,4.56,.63,ink);post(x,9.79,z,.82,.22,.82,gold);
      p('roof',x,10.94,z,.92,2.21,.92,violet);
      for(let j=0;j<10;j++){
         const point=i=>[mid+d*5.96*Math.cos(i*.15708),8.08+4.49*Math.sin(i*.15708)];
         beam(p,...point(j),...point(j+1),z,.34,violet);beam(p,...point(j),...point(j+1),z+.21,.066,gold);
      }
 }
 // Enamel sky behind the moving points, readable against a bright sky.
 for(const [z,w,h,c] of [[-11.19,11.44,6.12,gold],[-11.08,11.16,5.91,ink],[-10.98,10.72,5.58,'#262d58']]){
   post(mid,9.28,z,w,.135,h,c,Math.PI/2);
 }
 for(let j=0;j<48;j++){
   const a=j*Math.PI/24;
   box(mid+5.33*Math.cos(a),9.28+2.76*Math.sin(a),-10.87,j%3?.082:.25,.047,.03,gold,0,0,a);
 }
 for(let j=0;j<47;j++){
   const a=j*2.4,r=Math.sqrt(j/47);
   box(mid+4.93*r*Math.cos(a),9.28+2.46*r*Math.sin(a),-10.87,.037,.057,.032,j%3?lilac:pale,0,0,.785);
 }
 p('leaf',mid,12.41,-10.52,.93,1.5,.87,'#a8def9');
 // A hanging orrery is visible from road level on the approach to the arcade.
 for(let j=0;j<18;j++){
    const a=j*Math.PI/9;
    box(mid+Math.cos(a)*.69,4.01+Math.sin(a)*.69,-8.03,.28,.058,.09,gold,0,0,a+Math.PI/2);
 }
 p('leaf',mid,4.01,-8.01,.64,.97,.45,lilac);
}
const patterns=[
 [[-3.98,.04],[-3.14,.86],[-1.42,1.25],[.5,.93],[2.43,-.14],[3.1,.81],[4.12,1.08],[3.66,.08],[4.18,-.76],[3.12,-.57],[2.43,-.14],[1.37,-.81],[-.83,-1.05],[-1.64,-1.69],[-1.73,-.84],[-3.27,-.67],[-3.98,.04]],
 [[0,-1.76],[-.56,-.44],[-2.08,-.08],[-3.07,.75],[-4.03,1.69],[-2.14,1.03],[-.51,.49],[0,1.56],[.34,1.18],[.79,1.12],[.44,.67],[1.95,1.17],[4.03,1.69],[3.07,.75],[2.08,-.08],[.56,-.44],[0,-1.76]]
];
export function skyLights(b,a,time,ride){
 const p=b.part.bind(b),star=ride?.u>=.5?ride.star:a.sky?.star??-1;
 const hue=glow[star]||'#e3cdff';
 for(let k=0;k<2;k++){
   const x=padAt(k).x+.44,from=ride?.side===k;
   const y=ride?(from?skyPose(Math.min(.2,ride.u),k).y:skyPose(Math.max(.8,ride.u),ride.side).y):0;
   p('round',x,y-.012,-6.65,2.11,.19,2.11,violet);
   for(let j=0;j<12;j++){
      const r=j*Math.PI/6+time*.31;
      p('light',x+.94*Math.sin(r),y+.113,-6.65+.94*Math.cos(r),.37,.038,.057,hue,0,r);
   }
   if(a.sky?.end===k)for(let j=0;j<8;j++)p('light',x+.28*Math.sin(j*.68),.083,-15.3+j*1.04,.26,.042,.26,glow[a.sky.star],0,.785);
 }
 if(star<0){
    for(let j=0;j<11;j++){
       const r=j*Math.PI*2/11+time*.22;
       p('light',mid+Math.cos(r)*1.46,9.19+Math.sin(r)*1.46,-10.61,.173,.173,.17,hue,0,0,.785);
    }
    const a=(ride?.dial||0)*.71;beam(p,mid,9.19,mid+Math.sin(a)*1.24,9.19+Math.cos(a)*1.24,-10.59,.097,hue,'light');
    return;
 }
 const line=patterns[star],y=9.18+.09*Math.sin(time*1.9);
 for(let j=1;j<line.length;j++){
    const [x0,y0]=line[j-1],[x1,y1]=line[j];
    beam(p,mid+x0,y+y0,mid+x1,y+y1,-10.35,.052,hue,'light');
    p('light',mid+x1,y+y1,-10.35,.165,.165,.16,'#fff6ca',0,0,.785);
 }
 for(let j=0;j<15;j++){
    const x=(j*3.71+time*.47)%9-4.5;
    p('light',mid+x,8.94+1.63*Math.cos(j+time*.81),-10.62,.057,.085,.057,hue,0,0,.785);
 }
}
