import {wheelParts} from './mill-parts.js';
import {millPads} from './mill.js';
const red='#a63320',ink='#213545',oak='#82412a',amber='#d9833d',gold='#ffd07a',teal='#126b6b',ivory='#fff0c8',stream='#71d9ea';
// Local coordinates are relative to the school. Keep the 9.3 m road deck and cross-street clear.
export function millBank(b){
 b.at(0,0,0);
 const p=b.part.bind(b),box=(...v)=>p('box',...v),post=(...v)=>p('round',...v);
 for(const [x,z,r,h] of [[13.53,-45.14,4.91,9.2],[11.5,-48.9,3.98,7.3],[14.4,-50.6,3.1,10.6],[-12.6,-48.5,5.25,8.5],[-8.3,-45,3.93,5.4],[-14,-43,3.35,6.1]]){
   for(let j=0;j<4;j++){
     const w=r*(1-j*.129);
     p('trunk',x+.19*Math.sin(j),h*(.12+j*.229)-.61,z,w,h*.36,w*1.16,['#374e59','#466269','#617878','#758584'][j]);
     p('leaf',x,h*(.252+j*.222)-.44,z,w*.95,.79,w*1.06,j%2?'#4c8555':'#84a957');
   }
   // Broken ledges and hanging shrubs soften the stacked limestone silhouette.
   for(let j=0;j<9;j++){
    const phi=j*2.39,Y=h*(.12+j*.077),R=r*(.43-j*.011);
    const X=x+R*Math.cos(phi),Z=z+R*Math.sin(phi);
    p('leaf',X,Y,Z,r*.42,h*.46,r*.38,j%2?'#4b6269':'#687878',.11*Math.sin(phi),phi,.15*Math.cos(phi));
    p('leaf',X,Y+h*.18,Z,r*.39,.82,r*.44,j%2?'#417c52':'#6d9947');
   }
   for(const s of [-1,1]){
    const X=x+s*.62,H=h*.93-.38;
    p('trunk',X,H+.7,z,.22,2.1,.22,oak);
    for(let j=0;j<3;j++)p('roof',X,H+1+j*.68,z,2.28-j*.48,1.81,2.15-j*.4,j%2?'#2a7664':'#19554f');
   }
 }
 // Terraced waterfall, timber flume and exposed axle.
 for(let j=0;j<3;j++){
   const x=11.94-.51*j,H=8.05-j*2.15;
   box(x,H-1.08,-45.1,.24,2.33,2.45+j*.28,j===1?'#459ec2':'#58b9ce');
   box(x-.28,H-2.14,-45.1,.72,.19,2.52+j*.28,stream);
   for(let k=0;k<6;k++)box(x-.138,H-1.12,-46.17+k*.44,.054,2.16,.11,k%2?'#90e3e1':'#d7fafa');
 }
 for(const z of [-45.98,-44.84])box(10.47,5.07,z,3.36,.41,.13,oak,0,0,.114);
 box(10.47,4.92,-45.4,3.26,.11,1.09,oak,0,0,.114);
 for(const x of [7.6,9.96]){
   for(const s of [-1,1])box(x,.92,-43.1+s*1.03,.22,3.44,.28,oak,-s*.75);
   box(x,2.02,-43.1,.39,.39,1.14,amber);
 }
 post(8.7,2.12,-43.1,.44,3.35,.44,ink,0,0,Math.PI/2);
 post(6.99,2.12,-43.1,.64,.26,.64,gold,0,0,Math.PI/2);
 // The upstream facade and stepped eaves belong to the imperial side.
 for(const s of [-1,1]){
   const x=5.39*s;
   box(x,2.56,-52.48,.61,5.12,.64,red);box(x,.38,-52.48,.96,.78,1.03,ink);
   for(const y of [.91,3.82,4.68])box(x,y,-52.48,.83,.19,.85,gold);
   for(const z of [-52.48,-48.6]){
      post(x,2.13,z,.19,4.29,.21,red);box(x,4.11,z,1.43,.2,.26,oak);
      p('ball',x-s*.51,3.39,z,.62,.91,.62,'#ed4b23');box(x-s*.51,2.81,z,.065,.37,.07,gold);
   }
   for(let k=0;k<4;k++)box(s*(4.15+k*.71),5.51+.105*k*k,-52.48,1.01,.22,3.24,ink,0,0,s*.14*k);
 }
 for(let j=-4;j<=4;j++){
  box(j*1.03,4.76,-52.48,.21,.23,1.04,gold,0,0,.785);
  box(j*1.03,5.33,-52.48,.28,.26,2.42,red);
 }
 for(const s of [-1,1]){
  for(const z of [-52.48,-48.6]){
   const X=s*4.88;
   post(X,3.08,z,.4,.09,.4,gold);post(X,3.75,z,.39,.09,.39,gold);
   box(X,2.91,z,.08,.28,.08,red);p('light',X,3.38,z+.237,.25,.47,.16,'#ffb74f');
  }
 }
 box(0,4.73,-52.48,11.9,.61,.8,red);box(0,5.12,-52.48,12.86,.19,1.04,gold);
 for(const s of [-1,1])box(0,5.88,-52.48+s*.76,10.89,.23,1.96,ink,s*.42);
 box(0,6.31,-52.48,11.4,.22,.29,teal);
 // East shoulder follows a stone mosaic from the sluice to the brick garden.
 for(let j=0;j<24;j++){
   const z=-52.6+j*.96;
   box(3.21,.018,z,2.48,.027,.93,j<6?'#9b7153':j<14?'#658688':'#ae6544');
   for(const x of [2.11,4.32])box(x,.039,z,.065,.019,.93,ivory);
   if(!(j%3))box(3.21,.037,z,.27,.021,.27,gold,0,.785);
 }
 for(const q of millPads){
  post(3.2,.052,q.z,2.17,.026,2.17,gold);post(3.2,.072,q.z,1.98,.024,1.98,teal);
  for(let j=0;j<8;j++)box(3.2,.089,q.z,.085,.014,1.84,ivory,0,j*Math.PI/8);
 }
 for(const z of [-52.07,-49.76]){box(5.18,1.3,z,.29,2.9,.29,oak);box(5.18,2.81,z,.46,.31,.43,gold)}
 box(5.18,2.41,-50.9,.31,.31,2.86,red);
 for(let j=0;j<2;j++){
   const z=-30.62-j*2.31;
   box(6.27,-.02,z,2.98,.93,2.13,'#954537');box(6.27,.48,z,3.12,.14,2.21,ivory);box(6.27,.59,z,2.81,.12,2.06,'#355d3b');
   for(let k=0;k<8;k++)p('leaf',5.38+k%3*.88,.79,z-.64+Math.floor(k/3)*.64,.93,.49,.95,k%2?'#318361':'#62a157');
 }
 // At the east-west spur the flume passes underneath a flush drain grate.
 for(const x of [5.21,6.22])box(x,.64,-41.24,.16,.29,2.44,oak);
 box(5.72,.52,-41.24,1.09,.12,2.44,amber);
 for(const z of [-41.96,-40.32])post(5.68,.04,z,.37,1.22,.37,oak);
 box(5.72,.018,-37,1.16,.024,6.04,ink);
 for(let j=0;j<21;j++)box(5.72,.042,-39.96+j*.296,1.16,.021,.092,'#a4a996');
 b.frame=null;
}
export function millMotion(b,a,time,x,z){
 const active=!!a.mill,p=b.part.bind(b),box=(...v)=>p('box',...v);
 b.at(x+8.75,2.12,z+28-43.1);
 wheelParts(active?time*.61:0,(X,Y,Z,w,h,d,r,k)=>box(X,Y,Z,w,h,d,k==='rim'?oak:k==='spoke'?amber:'#ce7841',r));
 b.at(x,0,z+28);
 for(let j=0;j<5;j++)box(5.17,.1+j*.29+(active?.86:0),-50.9,.18,.28,2.09,amber);
 if(!active)for(let j=0;j<5;j++)box(4.96,.28+j*.21,-50.88,.15,.13,1.52+.17*j,oak,j%2?.56:-.47);
 for(let j=0;j<18;j++){
   const phase=(time*1.47+j*.387)%1;
   box(11.77-.51*(j%3),8.06-2.15*(j%3)-phase*2,-46.05+(j*7%11)*.19,.065,.48,.076,'#e1fffe');
   p('ball',10.27+.54*Math.sin(j*17),.37+.65*Math.sin(phase*Math.PI),-46.85+j*.18,.36,.25,.44,'#b2f6f7');
 }
 if(active){
   box(10.47,5.04,-45.4,3.26,.11,1.09,stream,0,0,.114);
   box(8.92,4.34,-45.4,.73,1.18,.92,stream);
   box(5.7,.648,-41.24,.83,.078,2.42,stream);
   box(5.72,.032,-37,.88,.005,5.98,stream);
   for(let j=0;j<4;j++)box(5.62+.23*Math.sin(j*25),.696,-42.22+(time*2+j*.53)%1.95,.12,.021,.29,'#e7ffff');
 }
 const k=a.mill-2;
 if(k>=0){
   const center=-30.62-k*2.31;
   // The water visibly enters the selected bed; the other channel stays dry.
   box(5.04,.89,(center-34.04)/2,.22,.11,center+34.04,stream);
   for(let j=0;j<11;j++){
    const X=5.39+j%4*.59,Z=center-.65+Math.floor(j/4)*.65,Y=1.27+.29*Math.sin(j*20);
    box(X,Y-.41,Z,.054,.86,.054,'#28683c');
    for(let q=0;q<5;q++){const r=q*1.257+Math.sin(time*1.7+j)*.11;p('leaf',X+.16*Math.cos(r),Y,Z+.16*Math.sin(r),.36,.33,.31,k?['#9859d4','#cc91ee'][q%2]:['#f5a324','#ffdc5d'][q%2]);}
    p('light',X,Y+.09,Z,.15,.18,.16,'#fff2a1');
   }
 }
 for(let j=0;j<2;j++)p('light',4.55,2.49+.09*Math.sin(time*3),millPads[j].z-.74,.21,.21,.21,j===0?!active?'#ffe481':'#7ce4ea':active?'#ffcd68':'#edf5e6',.79,time*.5,.78);
 b.at(x,0,z);
}
