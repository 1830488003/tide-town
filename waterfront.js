import {schoolYard} from './campus-art.js';
import {courtStone} from './moon-art.js';
import {bridges,deck} from './world.js';
// Split rails wherever a connector opens into an existing bridge.
export function waterfront(b,a,bench,atlas=false){
 const p=b.part.bind(b),box=(...v)=>p('box',...v),tube=(...v)=>p('round',...v);
 const ink='#27384a',ivory='#ffe6bf',brass='#c6893b',red='#a32d25',wood='#784437';
 const rail=(x,z,u,v)=>{
    const n=Math.ceil(Math.hypot(u-x,v-z)/2);
    for(let k=0;k<=n;k++)box(x+(u-x)*k/n,.48,z+(v-z)*k/n,.094,.96,.094,ink);
    for(const h of [.39,.92])box((x+u)/2,h,(z+v)/2,Math.abs(u-x)+.08,.066,Math.abs(z-v)+.08,ivory);
 };
 for(const [j,x] of bridges.entries()){
    for(const s of [-1,1]){
       const edge=x+s*deck(x);
       const opening=a&&edge>a.west&&edge<a.east;
       const width=opening?(edge>a.l&&edge<a.r?8:2.85):0;
       if(width){rail(edge,-53.4,edge,a.z-width);rail(edge,a.z+width,edge,-26.2)}
       else rail(edge,-53.4,edge,-26.2);
       for(const z of [-28,-51.6]){
          tube(edge,1.96,z,.14,3.92,.14,ink);
          p('light',edge,3.97,z,.35,.64,.35,'#ffe5ab');
          box(edge,4.32,z,.51,.08,.51,ink);
       }
    }
    if(!a||x<a.west||x>=a.east)continue;
    const next=bridges[j+1],w=x===a.l?8:2.85;
    for(const s of [-1,1])rail(x+deck(x),a.z+w*s,next-deck(next),a.z+w*s);
 }
 if(!a)return;
 const {x,z,tint,i}=a;
 b.at(x,0,z+4.6,Math.PI);bench();
 for(const s of [-1,1]){
    b.at(x+s*2.7,0,z+5.8);
    box(0,.28,0,1.1,.55,1.1,wood);box(0,.58,0,1.18,.09,1.18,brass);
    for(let j=0;j<7;j++){
      const X=.36*Math.sin(j*2.4),Z=.38*Math.cos(j*2.4);
      p('leaf',X,.84,Z,.53,.77,.53,'#387350');
      p('ball',X,1.08+j%2*.09,Z,.23,.24,.23,j%2?tint:ivory);
    }
 }
 b.at(x,0,z-4.85);
 const cone=(...v)=>p('roof',...v),glow=(...v)=>p('light',...v);
 const wheel=(r,h,c,n=24,depth=.18)=>{
   for(let j=0;j<n;j++){
     const t=j*2*Math.PI/n;
     box(r*Math.sin(t),h+r*Math.cos(t),0,2.02*r*Math.tan(Math.PI/n),.13,depth,c,0,0,-t);
   }
 };
 tube(0,.12,0,3.85,.24,3.85,ink);tube(0,.28,0,3.52,.12,3.52,ivory);
 if(atlas&&i===4)return schoolYard(b,a);
 if(atlas&&i===5)return courtStone(b,a);
 if(i===1||i===7){
    p('trunk',0,2.44,0,.75,4.4,.75,wood);
    for(let j=0;j<10;j++){
      const t=j*2.4,d=1.32+j%3*.34;
      b.at(x,0,z-4.85,t);
      p('trunk',0,3.27+j%3*.42,d*.5,.28,2.7,.28,wood,.83);
      p('leaf',0,4.22+j%3*.45,d,3.66,2.32,3.22,i===1?['#f9c1d3','#e17f9f','#ffdbd5'][j%3]:['#529054','#256952','#92b44a'][j%3]);
      tube(0,3.54,d,.025,1.69,.025,wood);
      p('ball',0,2.72,d,.31,.56,.31,i===1?red:'#fee377');
      glow(0,2.65,d,.27,.09,.27,'#ffd077');
    }
    for(let k=0;k<42;k++){
       const t=k*2.4,r=2.01+Math.sin(k*11)*.83;
       p('ball',r*Math.sin(t),4.14+.49*Math.sin(k*7)+.39*(3-r),r*Math.cos(t),1.55,1.43,1.64,i===1?['#ff9fae','#ffdae3','#f994b5','#f4b0bd'][k%4]:['#add358','#69ae62','#77b65e','#689355'][k%4]);
    }
    p('leaf',0,5.93,0,3.74,2.9,3.74,i===1?'#fccedd':'#77a33b');
    if(i===7)for(let j=0;j<12;j++){
       b.at(x,0,z-4.85,j*Math.PI/6);
       cone(0,.93,1.24,.86,1.47,.86,j%2?'#459882':'#7fb65d',.56);
    }
 }else if(i===2){
    for(let j=0;j<3;j++){
       const r=3.25-.96*j,y=.55+j*1.26;
       cone(0,y,0,r,.54,r,'#8992b1',Math.PI);
       tube(0,y+.27,0,r,.14,r,'#5abece');
       tube(0,y+.85,0,.49,1.42,.49,ivory);
       for(let k=0;k<8;k++)tube(Math.sin(k*.785)*r*.48,y-.32,Math.cos(k*.785)*r*.48,.044,1.1,.044,'#9beafa');
    }
    for(const s of [-1,0,1])cone(s*.45,4.35,0,.7,1.35,.7,brass,0,0,-s*.35);
 }else if(i===3||i===5||i===4){
    tube(0,1.04,0,1.1,1.58,1.1,ink);wheel(2.33,3.92,i===4?brass:tint);
    if(i===4)for(let j=0;j<16;j++){
       const t=j*Math.PI/8;
       box(2.34*Math.sin(t),3.92+2.34*Math.cos(t),0,.42,.64,.57,brass,0,0,-t);
       if(j%2===0)box(0,3.92,0,.18,4.61,.15,wood,0,0,-t);
    }
    else{
      b.at(x,0,z-4.85,1.05);wheel(1.84,3.92,brass);
      b.at(x,0,z-4.85);
      for(let j=0;j<12;j++){
        const t=j*Math.PI/6;
        glow(2.33*Math.sin(t),3.92+2.33*Math.cos(t),.13,.19,.19,.19,ivory);
      }
    }
    if(i===5)for(const s of [-1,1])cone(0,3.92+s*.68,0,1.29,1.42,1.29,'#b891fa',s>0?0:Math.PI);
    else p('ball',0,3.92,0,1.58,1.58,1.58,i===3?'#47e6f2':ink);
 }else if(atlas&&i===6){
    for(const s of [-1,1]){
      for(const d of [-1,1])box(s*1.04,3,d, .27,5.6,.27,ink);
      for(let j=0;j<2;j++)box(0,1.52+j*2.35,1.05,.17,3.21,.19,brass,0,0,s*.71);
      box(0,5.74,s*1.18,3.29,1.15,.22,wood);
      box(s*1.51,5.74,0,.19,1.15,2.46,wood);
    }
    box(0,5.1,0,3.6,.31,2.91,ink);box(0,6.34,0,3.48,.21,2.94,ink);
    for(let j=-2;j<=2;j++)glow(j*.53,5.8,1.34,.4,.29,.12,'#ffc44c');
    tube(0,7.36,0,.12,2.18,.12,ink);box(.64,8.06,0,1.31,.68,.09,red);
 }else if(atlas&&i===8){
    p('trunk',0,.79,0,3.65,1.06,2.08,wood,Math.PI);
    tube(0,4.23,0,.18,6.76,.18,wood);
    for(const s of [-1,1]){
      tube(s*.9,2.3,0,.11,1.98,.11,wood,0,0,Math.PI/2);
      for(let j=0;j<13;j++){
        const w=(13-j)*.135;
        box(s*(.13+w/2),2.52+j*.31,.26*Math.sin(j*.24),w,.33,.13,j%4?ivory:s===1?red:brass);
      }
    }
    box(.48,7.36,0,.95,.46,.08,red);
 }else if(i===6){
    p('trunk',0,2.74,0,2.7,5.13,2.7,ivory);
    cone(0,6.12,0,3.25,2.39,3.25,red);
    for(let j=0;j<4;j++){
       const t=j*Math.PI/2+.52;
       box(Math.sin(t)*1.43,4.68+Math.cos(t)*1.43,1.54,.17,3.15,.16,wood,0,0,-t);
       box(Math.sin(t)*1.98,4.68+Math.cos(t)*1.98,1.6,.62,1.94,.11,brass,0,0,-t);
    }
    p('ball',0,4.68,1.69,.64,.64,.64,wood);
 }else{
    for(let j=0;j<9;j++){
       const h=j?2.3+j%4*.62:6.85;
       b.at(x,0,z-4.85,j*Math.PI/4);
       const r=j?1.04:0;
       p('gable',0,h*.51+.23,r,.91,h,.91,j%2?'#61c8d5':'#acdef9',j?.24:0);
       glow(0,h*.45,r+.2,.09,h*.67,.09,'#bcf5ff',j?.24:0);
    }
 }
 b.frame=null;
}
