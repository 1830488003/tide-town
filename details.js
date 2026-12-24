export function districtDetail(b,z,i,w,H,spire){
 const p=b.part.bind(b),box=(...a)=>p('box',...a),post=(...a)=>p('round',...a);
 const red='#ab3626',honey='#eeb856',wood='#754329',sky='#89e9f7',slate='#2c4253',linen='#fff1cd',jade='#2b736b';
 const a=i%2?1:-1;
 if(z===1){
   // Recessed red bays and deep brackets read as a continuous market arcade.
   for(const s of [-1,1]){
      for(const k of [-1,1]){
         const x=k*(w/2-.23);
         post(x,1.52,s*5.77,.31,3.04,.31,red);
         for(let j=0;j<3;j++)box(x,2.52+j*.17,s*5.68,.46+.36*j,.15,.69,j===1?honey:red);
         box(k*w*.29,1.46,s*5.33,w*.32,1.85,.1,'#963122');
         for(let j=-2;j<=2;j++)box(k*w*.29+j*w*.052,1.72,s*5.42,.09,.86,.06,honey);
      }
      box(0,.27,s*5.22,w,.52,.33,'#938a7b');
   }
   for(const s of [-1,1]){
     for(const side of [-1,1]){
        const u=(w/2-.59)*side;
        box(u,2.51,s*5.45,.17,.13,1.1,wood);
        p('ball',u,1.94,s*5.94,.56,.81,.56,'#ec4429');
        post(u,1.49,s*5.94,.11,.44,.11,honey);
     }
     box(0,3.18,s*5.05,w+.76,.17,1.86,slate,s*.24);
   }
   if(spire)for(let k=0;k<2;k++){
     box(0,H+2+k*2,0,w-2-k,1.86,5-k,red);
     p('gable',0,H+3.45+k*2,0,w+.7-k,1.85,7.2-k,slate);
   }
 }else if(z===2){
   for(const s of [-1,1]){
     const x=s*(w/2-.66);
     post(x,H/2+.24,5.04,.45,H+.86,.45,'#bc7338');
     for(let k=0;k<hSteps(H);k++)post(x,k*2.7+.61,5.04,.62,.22,.62,slate);
     box(x*.53,2.32,5.54,1.51,.45,.44,'#e28d39',0,0,s*.27);
   }
   if(spire)for(let k=0;k<3;k++)post(k*1.41-1.42,H+2,0,1.22,5+k,1.22,slate);
 }else if(z===3){
   for(const s of [-1,1]){
     for(let k=0;k<2;k++){
        box((w/2-.41)*s,H/2,5.19,.47-k*.19,H,.44+k*.1,k?sky:slate,0,0,.06*s);
        box(0,3.09+k*.18,5.31,w+.51,.13,1.22,k?sky:slate);
     }
   }
 }else if(z===4){
   for(const s of [-1,1]){
      box(0,2.92,5.61,w+.42,.29,1.73,linen);
      box(s*(w/2-.2),1.46,6.12,.34,2.92,.34,linen);
      box(s*(w/2-.2),3.7,5.33,.79,1.48,.14,i%2?jade:'#325091');
   }
 }else if(z===5){
   for(const s of [-1,1]){
      const x=s*(w/2-.36);
      post(x,H/2,4.83,1.02,H+.68,1.02,'#585070');
      p('roof',x,H+.94,4.83,1.36,1.85,1.36,'#412560');
      for(let j=0;j<2;j++)box(.63*s,2.32+j*.18,5.38,1.65,.18,.27,j?honey:slate,0,0,-s*.55);
      p('leaf',x,2.41,5.51,.39,1.22,.43,'#e298ff');
   }
   if(spire)p('leaf',0,H+6,0,4.19,7.41,4.19,'#cf92fa');
 }else if(z===6){
   // Armoured service alley with a bank of overhead pipes and slanted buttresses.
   const pipe=i%2?'#9c471f':'#6d8386';
   for(let j=0;j<2;j++){
     const y=2.69+j*.44;
     post(0,y,-5.58,.36,w+.43,.36,pipe,0,0,Math.PI/2);
     for(const side of [-1,1])post(side*(w*.5-.48),y,-5.58,.51,.21,.51,slate,0,0,Math.PI/2);
   }
   for(const side of [-1,1]){
     const x=side*(w*.5-.4);
     box(x,1.37,-5.54,.59,2.95,.59,'#3b4341',.28);
     for(let j=0;j<4;j++)box(x,.44+j*.45,-6.14+j*.13,.54,.23,.09,honey,.28,0,.26);
   }
   if(i%3===1){
     post(-w*.26,H+1.17,-2.62,2.43,2.66,2.43,pipe);
     for(let j=0;j<3;j++)post(-w*.26,H+.41+.96*j,-2.62,2.59,.18,2.59,slate);
     post(-w*.26,H+2.96,-2.62,.67,1.15,.67,slate);
   }
   for(const s of [-1,1]){
      box(0,H*.48,s*5.44,w*.95,.52,.11,slate,0,0,a*.12);
      for(let j=0;j<6;j++)box(s*(w/2-.24),.32+j*.45,5.38,.36,.33,.15,j%2?honey:slate);
   }
   if(i%3===0){
     for(const s of [-1,1])box(s*w*.34,H+1.79,0,.25,3.84,.24,slate,0,0,s*.22);
     box(0,H+3.47,0,w*.71,1.2,3.18,wood);
     box(0,H+4.41,0,w*.83,.18,4,slate,.12);
   }
   if(spire){
      post(0,H+5.9,0,.76,12,.76,'#b3a78e');
      for(let j=0;j<3;j++){const a=j*Math.PI*2/3+.21;box(-3.2*Math.sin(a),H+11.7+3.2*Math.cos(a),.58,.65,6.49,.21,linen,0,0,a)}
      p('ball',0,H+11.7,.76,1.49,1.49,1.49,red);
   }
 }else if(z===7){
   // Whitewashed cliff houses, layered rock plinths and asymmetric bamboo screens.
   for(const s of [-1,1]){
      const u=s*(w/2-1.11);
      for(let j=0;j<4;j++){
         const x=u+(j-1.5)*.37,h=3.15+.81*Math.sin(j+i);
         post(x,h*.5,-5.58,.092,h,.092,'#438359',0,0,(j-1.5)*.11);
         for(let k=0;k<2;k++)p('leaf',x+.19*Math.sin(k+j),h-.61*k,-5.73,1.3,.28,.41,'#52905d',0,0,s*.49);
      }
      p('leaf',u,.34,-5.35,2.15,1.27,1.02,'#59756d');
   }
   box(0,2.76,-5.54,w+.31,.18,1.71,jade,-.24);
   for(let j=0;j<3;j++)p('ball',a*.8+j*.27,2.41-j*.2,-6.13,.14,.23,.14,honey);
   for(const s of [-1,1]){
      const x=s*(w/2-.29);
      p('leaf',x,.57,5,1.02,1.86,1.18,'#507665');
      for(let j=0;j<3;j++){
         post(x+s*j*.19,1.96,5.32,.08,4.1,.08,jade,0,0,s*.065*j);
         p('leaf',x+Math.cos(j*2)*.38,2.3+j*.58,5.39,1.51,.41,.62,'#649d69',0,0,s*.42);
      }
   }
   if(spire){
     p('leaf',0,H+7.61,0,w,5.12,6.52,'#48695f');
     box(0,H+10.17,0,w,1.67,6,linen);
     p('gable',0,H+12,0,w+1.57,2.2,7.88,jade);
   }
 }else if(z===8){
   // Low verandas, suspended catch and split bamboo roof poles on the river side.
   const cloth=['#467a74','#cc6c41','#c7a355'][i%3];
   for(let j=0;j<8;j++)box((j-3.5)*w/8,2.85,-5.61,w/8+.01,.12,1.67,j%3?cloth:linen,-.31);
   for(const side of [-1,1]){
      const x=side*(w*.5-.24);post(x,1.35,-6.13,.14,2.75,.14,wood);
      box(x-side*.39,2.19,-6.13,1.09,.12,.13,wood,0,0,-side*.78);
   }
   for(let j=0;j<5;j++){
      const x=a*(w*.21+j*.25),y=1.86+.15*Math.sin(j);
      post(x,2.19,-5.74,.026,.81,.026,wood);
      p('leaf',x,y,-5.74,.18,.51,.18,j%2?'#8fbfba':'#f09966');
   }
   for(let j=0;j<9;j++)box(0,H+.1+j*.2,0,w,.21,10-j*1.12,j%3?'#ac6b34':'#986133');
   post(0,H+1.97,0,.21,w+1.1,.21,wood,0,0,Math.PI/2);
   for(const s of [-1,1]){
      box(0,H+.86,s*2.48,w+.64,.24,6.11,'#aa8040',s*.34);
      for(let j=-4;j<=4;j++)box(j*w/9,H+1.02,s*2.48,.085,.12,6.21,wood,s*.34);
      for(let j=0;j<4;j++)box(0,.27+j*.31,5*s,w,.13,.31,wood);
   }
   if(i%2)for(let j=0;j<6;j++){
      const u=(j-2.5)*.37+w*.26;
      post(u,2.01,5.79,.031,1.41,.03,wood);p('leaf',u,1.93+(j%3)*.14,5.79,.22,.54,.15,j%2?'#578ca3':'#ec9e73');
   }
 }
}
const hSteps=h=>Math.floor(h/2.7);
