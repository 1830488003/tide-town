import {quarters,borough} from './quarters.js';
import {cities} from './atlas.js';
const ink='#273742',gold='#ecb356',white='#ffefcc',wood='#80472c',jade='#29716a',red='#aa3526',blue='#51d9ed';
export function threshold(b,i,sign){
 const [x,z]=quarters[i],far=borough(x,z-96),p=b.part.bind(b),box=(...a)=>p('box',...a),post=(...a)=>p('round',...a);
 const tint=['#205263','#7f2d26','#81461f','#255672','#884232','#483565','#70472b','#246051','#79562d'][i];
 const sides=[-1,1],y=[4.5,4.85,5.9,5.7,4.45,5.62,4.8,5.4,4.55][i];
 b.at(0,0,-28);
 // All structural supports are beyond the usable deck. The centre is kept open.
 const beam=(x,y,u,v,r,c,d=.27,Z=0)=>box((x+u)/2,(y+v)/2,Z,Math.hypot(u-x,v-y)+.05,r,d,c,0,0,Math.atan2(v-y,u-x));
 const pennant=(u,v,col)=>{box(u,v,0,.7,2.1,.08,col);box(u,v-.8,.052,.59,.08,.04,gold)};
 if(i===0){
   for(const s of sides){
     post(s*4.86,3.8,0,.39,7.6,.39,white);
     beam(s*4.86,7.49,s*1.1,4.55,.09,white);
     for(let k=0;k<4;k++)box(s*4.85,.56+k*1.23,0,.51,.51,.51,'#ef654a');
   }
   box(0,4.5,0,9.82,.31,.32,tint);
 }else if(i===1){
   for(const s of sides){
     post(s*5.09,2.82,0,.69,5.64,.69,red);post(s*5.09,.38,0,1.05,.75,1.05,ink);
     for(const a of [-1,1])box(0,6.11,a*.87,12.7,.31,2.31,ink,a*.47);
     for(const k of [3.8,5.05,6.1])box(s*k,5.48,0,1,.42,1.09,gold);
     beam(s*5.66,5.66,s*7.11,6.22,.3,ink,3.75);
     p('ball',s*3.93,4.17,0,.88,1.23,.88,'#f34b27');post(s*3.93,3.36,0,.1,.56,.11,gold);
   }
   for(const s of sides){
     for(const z of [-8,-3.96]){
       post(s*4.86,2.69,z,.39,5.38,.39,red);
       box(s*4.86,4.89,z,1.64,.2,.39,ink);
       p('ball',s*4.22,4.17,z,.62,1.06,.62,'#e53f1e');
     }
     box(0,8.73,s*.85,10.53,.32,2.21,ink,s*.48);
     for(let k=0;k<4;k++)box(s*(k+.5)*1.12,7.36,.98,.69,1.16,.11,white);
   }
   box(0,7.33,0,9.44,2.12,1.88,red);box(0,9.36,0,10.44,.15,.41,gold);
   box(0,4.85,0,13,.83,.62,red);box(0,6.77,0,12.22,.18,.31,gold);
 }else if(i===2){
   // An open customs gantry frames the distant gear instead of duplicating it.
   for(const s of sides){
     box(s*5.4,2.66,0,1.05,5.32,1.23,ink);
     beam(s*5.43,4.23,s*3.1,6.37,1.03,'#a86633',1.23);
     for(let k=0;k<6;k++)box(s*5.4,.51+k*.69,0,1.19,.15,1.38,gold);
     for(let k=0;k<3;k++)post(s*(5.1+k*.59),5.24,0,.43,3.55+k*.97,.43,k===1?ink:gold);
     box(s*4.12,4.62,0,.84,1.06,.77,ink);box(s*4.12,4.59,0,.92,.44,.84,gold);
   }
   box(0,6.03,0,7.14,.86,1.08,ink);box(0,6.54,0,7.33,.16,1.23,gold);
 }else if(i===3){
   for(const s of sides){
     beam(s*5.04,0,s*6.79,4.8,.74,ink,1.25);
     beam(s*6.79,4.8,s*3.33,6,.83,white,1.25);
     beam(s*5.04,0,s*6.79,4.8,.15,blue,1.38);
   }
   box(0,5.96,0,7.25,.78,1.17,ink);box(0,5.47,0,7.66,.14,1.21,blue);
   // Elevated urban rail and a suspended shuttle.
   for(const s of sides){
     box(0,7.2+s*.33,8,90,.28,1.28,s===1?blue:ink);

   }
 }else if(i===4){
   for(const s of sides){
     box(s*5.28,2.35,0,1.25,4.7,1.28,tint);
     box(s*5.28,4.8,0,1.58,.32,1.56,white);
     post(s*5.28,6.5,0,.065,3.2,.065,ink);
     box(s*5.28+.65,7.42,0,1.29,.89,.06,s===1?jade:red);
   }
   box(0,4.43,0,10.22,.69,.32,tint);
   post(0,5.88,0,2.61,.39,2.61,ink,Math.PI/2);
   post(0,5.88,0,2.25,.46,2.25,white,Math.PI/2);
   for(const s of sides){beam(0,5.88,-.55,6.38,.11,ink,.06,s*.25);beam(0,5.88,.75,6.14,.12,ink,.06,s*.25)}
 }else if(i===5){
   for(const s of sides){
     post(s*5.95,2.79,0,2.41,5.58,2.41,'#716783');
     p('roof',s*5.95,7.42,0,2.95,4.26,2.95,tint);
     p('leaf',s*5.95,9.73,0,.52,1.42,.52,gold);
     beam(s*5.44,3.25,0,6.56,.54,'#78638c',.66);
     pennant(s*4.12,3.46,tint);
   }
   p('leaf',0,7.58,0,1.39,2.08,1.39,'#c998fc');
 }else if(i===6){
   for(const s of sides){
      box(s*5.29,1.24,0,1.23,2.48,1.57,'#6e655c');
      for(const d of sides)beam(s*5.21,1,s*(5.2+d*.62),5.58,.19,ink,.3);
      box(s*5.26,5.47,0,1.88,.44,1.5,ink);
      box(s*5.26,5.91,0,.3,.49,.3,'#fd5137');
   }
   for(const s of sides)box(0,4.7+s*.46,0,10.7,.18,.53,ink);
   for(let j=-7;j<=7;j++)box(j*.67,4.69,0,.45,.87,.17,j%2?ink:gold,0,0,-.54);
 }else if(i===7){
   for(const s of sides){
     for(let j=0;j<3;j++){
       const u=(5.57+j*.94)*s;
       p('leaf',u,1.18,0,1.95,3.11+j*1.1,1.86,'#527870');
       p('roof',u,3.43+j*.9,0,1.78,2.05+j,1.68,jade);
     }
     beam(s*5.54,2.61,s*4.97,7.02,.16,gold);
     p('leaf',s*5.07,6.87,0,.62,3.28,.6,'#7bd9bb');
     for(let j=0;j<7;j++)p('ball',s*(4.67-j*.6),6.22-.26*j+.022*j*j,0,.095,.095,.095,gold);
   }
   p('leaf',0,6.64,0,1.08,1.85,.85,'#85dbcf');
   for(const s of sides){
      const x=s*5.64;
      beam(x,1,x+s*.53,7.48,.33,wood,.39,-2.16);
      for(let j=0;j<5;j++)p('leaf',x+s*(.41+Math.sin(j*4)*.96),5.21+j*.54,-2.16,3.82-j*.49,1.31,2.83,'#256655');
   }
 }else{
   for(const s of sides){
      post(s*4.96,3.94,0,.26,7.88,.26,wood);
      beam(s*4.96,7.8,0,4.54,.07,wood);
      for(let j=0;j<10;j++)box(s*(4.73-.172*j),5+j*.238,0,3.46-.34*j,.25,.07,s===1?white:'#e98b55');
   }
   box(0,4.45,0,10.5,.18,.28,wood);
 }
 for(const s of sides)sign(s===1?'↑  '+cities[far].name:cities[i].name+'  ↑',x,y,z-28+s*.74,5.48,.93,tint,s===1?0:Math.PI);
 b.frame=null;
}

