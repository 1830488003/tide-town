const rust='#9b4a2d',iron='#35434c',steel='#71888d',gold='#ffb833',cream='#fff0c7',oak='#834829',reed='#849941';
// Cut along the joins before laying planks, so intersections have a single surface.
export function pierArt(b,a){
 const p=b.part.bind(b),box=(...v)=>p('box',...v),post=(...v)=>p('round',...v),mill=a.i===8;
 const cuts=[...new Set(a.rects.flatMap(r=>r.slice(2)))].sort((x,y)=>x-y);
 for(let j=1;j<cuts.length;j++){
   const n=cuts[j-1],s=cuts[j],bands=[];
   for(const [l,r] of a.rects.filter(r=>r[2]<=n&&r[3]>=s).sort((a,b)=>a[0]-b[0])){
     if(bands.length&&bands.at(-1)[1]>=l)bands.at(-1)[1]=Math.max(r,bands.at(-1)[1]);
     else bands.push([l,r]);
   }
   for(const [l,r] of bands){
     const w=r-l,x=(r+l)/2,k=Math.ceil((s-n)/(mill?.36:1.55)),d=(s-n)/k;
     box(x,-.29,(s+n)/2,w,.39,s-n,mill?oak:iron);
     for(let q=0;q<k;q++)box(x,-.056,n+(q+.5)*d,w,.14,d-.014,mill?['#cf9050','#e7b572','#c68849'][q%3]:q%2?'#63747c':'#76858c');
     if(!mill)for(const u of [l+.15,r-.15])box(u,.025,(s+n)/2,.16,.022,s-n,gold);
   }
 }
 if(!mill){
   // Two staggered blast walls leave a single dogleg through the sluice.
   for(const [x,z,len] of [[-40.17,-28.64,4.6],[-40.23,-39.4,7.4],[-44.72,-37,12],[-36.26,-30.8,9.3]]){
     box(x,1.04,z,.36,2.4,len,iron);
     for(let j=0;j<Math.floor(len);j++){
       const v=z-len/2+j+.5;
       box(x,1.06,v,.42,2.13,.91,j%3?steel:rust);
       box(x,2.11,v,.44,.28,.52,gold,.46);
     }
   }
   for(const x of [-44.73,-40.25]){
     box(x,3,-42,.48,6,.48,iron);
     for(let j=0;j<5;j++)box(x,3.8+j*.4,-42,.53,.2,.53,gold);
   }
   box(-42.5,5.56,-42,5.1,.81,1.34,rust);
   for(let j=0;j<7;j++)box(-44.5+.66*j,5.55,-41.26,.36,.83,.14,j%2?iron:gold,0,0,.49);
   for(const z of [-38.1,-41.7]){
     post(-38.2,1.15,z,3.26,4.2,3.26,rust);
     for(let j=0;j<4;j++)post(-38.2,.3+j*.94,z,3.42,.19,3.42,iron);
     p('roof',-38.2,3.57,z,3.5,.84,3.5,steel);
     post(-38.2,4.41,z,.43,1.23,.43,iron);
   }
   for(const z of [-43.34,-46.61])box(-42.5,.19,z,4.36,.41,.18,iron);
   for(const x of [-44.58,-40.42])box(x,.19,-45,.18,.41,3.15,iron);
   box(-42.5,.18,-45,4,.09,3.1,'#328597');
   for(const x of [-43.5,-41.5]){
     post(x,.5,-44.3,1.27,3,1.27,steel);
     post(x,1.85,-44.3,1.51,.19,1.51,rust);
   }
   return;
 }
 // Clear outer edges for moorings, baskets and seine poles.
 for(const [x,n,s] of [[24.44,-31.85,-26.4],[27.56,-31.85,-26.4],[21.98,-40,-32],[30.02,-44,-32],[25,-40,-35],[27,-44,-35]]){
   const k=Math.ceil((s-n)/2.8);
   for(let j=0;j<=k;j++){
     const z=n+(s-n)*j/k;
     post(x,-.04,z,.23,1.89,.23,oak);
     for(let h=0;h<3;h++)post(x,.69-h*.071,z,.25,.053,.25,cream);
   }
 }
 for(let j=0;j<45;j++){
   const x=j<22?23.16+Math.sin(j*4)*.79:28.9+Math.cos(j*2.7)*.81,z=-27-(j%10)*.44,h=.6+.48*Math.sin(j*2.9);
   post(x,h*.5-.19,z,.063,h+.4,.068,reed,0,0,.14*Math.cos(j));
   p('leaf',x,h-.08,z,.17,.46,.17,j%3?gold:oak);
 }
 for(const x of [27,30]){
   post(x,1.81,-43.9,.19,4.78,.19,oak);
   post(x,3.61,-42.33,.16,3.57,.16,oak,Math.PI/2);
   p('ball',x,3.22,-40.74,.35,.55,.35,'#f67237');
 }
 for(const s of [-1,1])box(28.5+s*.9,4.02,-42.6,2.02,.16,4.38,'#d39543',0,0,-s*.37);
 box(28.5,3.2,-44.06,3.32,.11,.14,oak);
 // The mill spans only the water slot. Its axle runs east–west.
 post(26,.97,-38,.17,2.1,.17,oak,0,0,Math.PI/2);
 for(const x of [25.16,26.84])post(x,.16,-38,.22,2.12,.22,oak);
 for(const x of [22.08,24.92])post(x,1.47,-39.98,.14,3.52,.14,oak);
 for(let j=0;j<12;j++){
   const h=2.91-.53*Math.sin(Math.PI*j/11);
   box(22.13+j*.25,h,-40,.26,.055,.07,oak,0,0,-.55*Math.cos(Math.PI*j/11));
   p('ball',22.13+j*.25,h-.1,-40,.16,.21,.16,j%2?cream:rust);
   post(22.13+j*.25,h-.92,-40,.032,1.7,.032,'#668b79');
 }
}

// The pooled moving batch is anchored at the centre of the north bank, z = -28.
export function pierMotion(b,i,time,result,finished){
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 if(i===6){
   for(const x of [-43.5,-41.5]){
     p('ball',x,5.64,-13,.37,.38,.35,result?'#98ffd5':gold);
     if(result==='净水站'){
       p('round',x,2.17,-16.3,.57,.87,.57,'#57d8dd');
       if(finished){
         // The stream behind the tanks is hard to see from deck level.
         p('round',x,1.05,-15.46,.27,1.65,.24,'#47bfd9',-.07);
         for(let j=0;j<5;j++){
           const u=(j/5+time*.78)%1;
           p('ball',x+.08*Math.sin(j*4),1.87-1.62*u,-15.42+.14*u,.046,.33,.06,j%2?'#7cedff':'#d7ffff');
           p('ball',x+.27*Math.sin(time*5+j*3),.25+.08*Math.sin(time*11+j),-15.31+.17*Math.cos(j),.25,.12,.17,'#b8ffff');
         }
         p('round',x,1.88,-15.68,.46,.39,.46,steel,Math.PI/2);
       }
       if(finished)for(let k=0;k<14;k++){
         const u=(k/14+time*.72)%1;
         p('ball',x+(x+42.5)*.81*u,2.5+1.36*u-3.63*u*u,-16.3-1.46*u,.34,.54,.36,k%2?'#7cedff':'#b8ffff');
       }
     }else if(result==='急救诊所'){
       box(x,3.27,-14,2.1,.13,2.87,cream);
       box(x,3,-12.6,2.1,.43,.09,rust);
       if(finished){box(x,1.5,-15.31,.86,.72,.44,'#be3c2b');for(let j=0;j<2;j++)box(x,1.5,-15.05,j?.16:.52,j?.52:.16,.05,cream);}
     }else if(result==='关卡照明'){
       // Put both lamps on the swivelling pump housings in the player's sightline.
       const angle=finished?Math.atan2(-x,17):Math.sin(time)*.85;
       p('round',x,2.14,-16.3,.44,.58,.44,steel);
       p('round',x,2.63,-16.3,1.1,1.35,1.1,iron,Math.PI/2,angle);
       p('round',x+.69*Math.sin(angle),2.63,-16.3+.69*Math.cos(angle),.94,.09,.94,gold,Math.PI/2,angle);
       p('light',x+.75*Math.sin(angle),2.63,-16.3+.75*Math.cos(angle),.64,.64,.06,finished?cream:gold,0,angle);
       for(let j=0;j<4;j++)p('light',x,1.24+j*.16,-15.65,.53,.085,.04,finished?'#95ffb9':gold);
     }
   }
 }else{
   for(let j=0;j<12;j++){
     const a=time*(result ? .92 : .43)+j*Math.PI/6,y=Math.cos(a),z=Math.sin(a);
     box(26,.97+1.53*y,-10+1.53*z,1.2,.15,.46,j%2?oak:'#c1843d',a);
     for(const x of [25.53,26.47]){
       box(x,.97+1.31*y,-10+1.31*z,.13,.16,.76,oak,a);
       if(j%2)box(x,.97+.66*y,-10+.66*z,.11,1.33,.11,oak,a);
     }
   }
   if(result)for(let j=0;j<9;j++){
     const x=27.32+j*.29,h=2.91-.12*(j%3),z=-16.08+.07*Math.sin(time+j);
     if(finished){
       p('round',x,3.01,z,.022,.49,.022,oak);
       p('leaf',x,h,z,.23,.69,.19,j%2?'#88c7ce':'#cbded2',0,0,.12*Math.sin(time+j));
       p('roof',x,h+.32,z,.19,.24,.14,steel,Math.PI);
     }else p('ball',x,.26+.1*Math.sin(time+j),-16.6,.24,.24,.24,j%2?cream:gold);
   }
 }
}
