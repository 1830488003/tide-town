import {afloat} from './banks.js';
import {ridge} from './piers.js';
import {ridgeLevel} from './ridge.js';
const cinnabar='#b4301d',clay='#7e2419',ink='#293a46',brass='#efb14a',stone='#d9ccac',pine='#175d51',mist='#c1e3d8',wood='#78442b';
function kit(b){
 const p=b.part.bind(b),box=(...a)=>p('box',...a),post=(...a)=>p('round',...a);
 const lamp=(x,y,z)=>{
   post(x,y+.51,z,.06,.65,.06,brass);
   p('ball',x,y,z,.61,.8,.61,'#ef4624');
   for(const s of [-1,1])post(x,y+.35*s,z,.34,.1,.34,brass);
   post(x,y-.55,z,.08,.42,.08,brass);
 };
 return {p,box,post,lamp};
}
function roof(b,x,y,z,w,d,c){
 const {box}=kit(b);
 for(const s of [-1,1]){
   box(x,y+.18,z+s*d*.24,w,.19,d*.57,c,s*.4);
   box(x,y-.34*d*.25,z+s*d*.5,w+.08,.14,.18,brass);
   for(const k of [-1,1])box(x+k*w*.49,y-.34*d*.25+.16,z+s*d*.5,1.08,.16,.25,c,0,0,k*.46);
 }
 box(x,y+.18+d*.106,z,w+.14,.22,.24,c);
}
function pagoda(b,x,y,z,width,floors,c){
 const {box,post}=kit(b);
 for(let j=0;j<floors;j++){
   const w=width-j*.94,h=y+j*2.65;
   box(x,h+1.24,z,w,2.52,3.54,c===pine?mist:clay);
   for(const s of [-1,1])for(let k=-2;k<=2;k++){
     box(x+k*w*.18,h+1.37,z+1.79*s,w*.135,1.32,.08,c===pine?pine:'#ffcc6d');
     for(const a of [-1,1])box(x+k*w*.18+a*w*.035,h+1.37,z+1.86*s,.045,1.38,.06,ink);
   }
   for(const s of [-1,1]){
      const u=x+s*(w*.5+.03);
      for(const d of [-1,1])post(x+s*w*.49,h+1.2,z+d*1.8,.22,2.5,.22,c);
      box(u,h+1.29,z,.09,1.58,2.77,ink);
      for(let k=-3;k<=3;k++)box(u+s*.061,h+1.29,z+.38*k,.06,1.4,.305,c===pine?'#f7cd86':stone);
      for(const v of [.75,1.77])box(u+s*.12,h+v,z,.07,.07,2.84,c);
      box(u,h+.34,z,.26,.18,3.54,c);
   }
   for(let j=0;j<5;j++)box(x,h+2.55+.18*j,z,w,.19,3.49-.65*j,c);
   box(x,h+2.32,z,w+.81,.35,4.11,c);
   roof(b,x,h+2.78,z,w+2.2,5.1,c===pine?pine:ink);
 }
 post(x,y+floors*2.65+1.34,z,.15,1.66,.15,brass);
 b.part('ball',x,y+floors*2.65+2.15,z,.48,.54,.48,brass);
}
function royalCourt(b){
 const {p,box,post,lamp}=kit(b);
 // The two open moats separate three parallel ways. No posts on the walking grid.
 for(const [x,z,w,d] of [[11,-27.25,3,3.5],[11,-30.5,10,3],[11,-36,3,8],[7.15,-36,2.3,8],[14.85,-36,2.3,8],[11,-42.5,10,5]]){
   box(x,-.29,z,w,.59,d,stone);
   for(let j=0;j<Math.ceil(d);j++)box(x,.009,z-d/2+j+.1,w,.008,.024,'#92846b');
 }
 box(11,.015,-35,1.77,.018,18.99,cinnabar);
 for(const s of [-1,1]){
   box(11+s*.74,.027,-35,.054,.009,18.99,brass);
   for(const x of [11+s*2.7,11+s*4.99])for(const z of [-32.25,-35.92,-39.68]){
      post(x,1.65,z,.24,3.3,.24,cinnabar);post(x,.27,z,.45,.54,.45,ink);
      if(Math.abs(x-11)>3)lamp(x-s*.58,2.56,z);
   }
   for(const z of [-32.25,-35.92,-39.68])box(11+s*3.84,3.21,z,2.77,.25,.25,clay);
   for(const k of [-1,1])box(11+s*3.79+k*.74,3.47,-36,1.87,.17,9.12,ink,0,0,-k*.36);
   box(11+s*3.79,3.84,-36,.22,.21,9.33,brass);
   for(const z of [-44.93,-40.12])post(11+s*4.81,2.44,z,.31,5,.31,cinnabar);
   lamp(11+s*2.69,3.55,-41.08);
   box(11+s*4.38,4.52,-42.53,1.31,.53,5.06,clay);
   for(let j=0;j<4;j++)post(11+s*1.54,.48,-26.44-j*.74,.18,.93,.18,stone);
   box(11+s*1.54,.91,-27.59,.18,.16,2.63,cinnabar);
 }
 // Approach gate aligned with the drum and the central causeway.
 for(const s of [-1,1]){
   const x=11+s*1.68;
   post(x,2.3,-28.44,.29,4.68,.29,cinnabar);
   post(x,.4,-28.44,.49,.82,.49,stone);
   for(const y of [3.52,4.12,4.51])post(x,y,-28.44,.35,.11,.35,brass);
   lamp(11+s*2.35,3.23,-28.44);
   for(const z of [-33.3,-36.4,-39.5]){
     post(11+s*1.64,1.58,z,.11,3.16,.11,wood);
     lamp(11+s*1.64,2.42,z);
   }
 }
 box(11,4.08,-28.44,5.82,.44,.33,cinnabar);
 box(11,4.05,-28.17,1.93,.74,.13,ink);
 for(let j=-2;j<=2;j++)box(11+j*.31,4.05,-28.09,.18,.18,.05,brass,0,0,.78);
 roof(b,11,4.65,-28.44,6.15,1.8,ink);
 roof(b,11,4.95,-42.58,9.32,5.2,ink);
 pagoda(b,11,5.04,-42.61,6.42,2,cinnabar);
 for(const s of [-1,1]){
   box(11+s*1.43,1.08,-45.4,.22,2.11,.22,wood);
   box(11+s*.94,1.1,-45.4,.19,2.49,.18,brass,0,0,-s*.54);
 }
 post(11,2.1,-45.69,2.95,1.16,2.95,clay,Math.PI/2);
 post(11,2.1,-45.09,2.72,.09,2.72,'#fbd08d',Math.PI/2);
 for(let k=0;k<16;k++)p('ball',11+1.19*Math.sin(k*Math.PI/8),2.1+1.19*Math.cos(k*Math.PI/8),-45,.13,.13,.13,ink);
}
function mountain(b){
 const {p,box,post}=kit(b);
 for(const q of ridge){
   const x=(q.l+q.r)/2,z=(q.n+q.s)/2,w=q.r-q.l;
   // Offset along the surface normal so the top plane and walking height coincide.
   box(x,q.y-.134*Math.cos(q.rx),z-.134*Math.sin(q.rx),w,.28,q.length,q.rx?wood:'#8caaa0',q.rx);
   const count=Math.ceil(q.length/.37);
   for(let k=0;k<count;k++){
     const u=(k+.5)/count,v=q.n+(q.s-q.n)*u;
     box(x,ridgeLevel(v)+.012,v,w,.018,q.length/count-.017,q.rx?(k%3?'#bd945a':'#d5af71'):'#a3b8aa',q.rx);
   }
 }
 for(const [x,n,s] of [[-14,-31.5,-26.2],[-8,-37.5,-34.5],[-14,-43.5,-40.5]]){
   for(const side of [-1,1]){
     const X=x+side*1.49;
     for(let k=0;k<3;k++){
       const v=n+(s-n)*k/2;post(X,ridgeLevel(v)+.39,v,.13,1.16,.13,wood);
       post(X,ridgeLevel(v)+.93,v,.19,.12,.19,brass);
     }
     box(X,(ridgeLevel(n)+ridgeLevel(s))*.5+.8,(n+s)/2,.072,.076,Math.hypot(s-n,ridgeLevel(n)-ridgeLevel(s)),wood,Math.atan2(ridgeLevel(n)-ridgeLevel(s),s-n));
   }
 }
 // Hemp rails border only the exposed sides of the two switchbacks.
 for(const [l,r,z] of [[-12.5,-6.5,-31.5],[-15.5,-9.5,-34.5],[-15.5,-9.5,-37.5],[-12.5,-6.5,-40.5]]){
    const y=ridgeLevel(z);
    for(let k=0;k<=3;k++){
       const x=l+(r-l)*k/3;post(x,y+.44,z,.12,1.01,.12,wood);
       post(x,y+.95,z,.19,.12,.19,brass);
    }
    for(const h of [.46,.82])box((l+r)/2,y+h,z,r-l,.058,.06,wood);
 }
 for(const [x,z,h,w] of [[-13,-45.48,6.78,4.4],[-8,-39,4.96,3.37],[-14,-33,2.51,3.21],[-11.4,-36,8.48,2.15],[-7.91,-45.37,9.23,3.84],[-26,-38,15,7.2],[-41,-31,10,6.5],[26,-34,19,7.74],[40,-42,12,6.5]]){
    const summit=z===-45.48,slender=x===-11.4;
    p('trunk',x,h*.36-.42,z,w,h*.79+1.08,w*.76,'#446f66');
    p('trunk',x,h*.83,z,w*.94,h*.32,w*.75,'#639180',Math.PI);
    p('trunk',x,h-.13,z,w,.23,w*.77,'#81a669');
    if(h>8){
       // Irregular ledges and hanging plants break up the bare cliff faces.
       for(let j=0;j<(slender?3:9);j++){
          const angle=2.4*j,u=x+Math.sin(angle)*w*.29,v=z+Math.cos(angle)*w*.23;
          const y=h*(.12+.071*j),scale=slender?.6:1;
          p('leaf',u,y,v,w*.52*scale,h*.52,w*.44*scale,j%2?'#51766e':'#547f73',0,.57*j,.08*Math.sin(j));
          if(j%2)p('leaf',u,y+h*.18,v,w*.62*scale,.69,w*.49*scale,'#799c67',0,.57*j);
       }
       for(let j=-1;j<=1;j++){
          const u=x+j*w*.19,v=z+w*.31;
          p('leaf',u,h-.41,v,w*.37,.91,w*.28,'#488257');
          if(!slender)for(let k=0;k<4;k++)p('leaf',u+.16*Math.sin(k*2),h-.65-k*.58,v,.32,.82,.39,'#77a65d');
       }
       if(x===-7.91)pagoda(b,x,h,z,2.44,1,pine);
       else if(x===26||x===-26)pagoda(b,x,h,z,4.26,2,pine);
       else{
          p('trunk',x,h+1.14,z,.27,2.5,.27,wood,0,0,-.23);
          for(let k=0;k<3;k++)p('leaf',x+Math.sin(k*3.87)*.82,h+1.15+k*.55,z,slender?1.77:3.26,1.1,2.04,pine);
       }
    }
    if(summit)for(const d of [-1,1]){
      post(x+1.21*d,8.87,-46.42,.19,3.9,.19,pine);
      p('roof',x+1.21*d,10.87,-46.42,.51,.73,.51,brass);
    }
 }
 box(-13,10.44,-46.42,3.89,.23,.33,pine);
 for(let k=-1;k<=1;k++){
    const x=-13+k*.78;post(x,10.02,-46.42,.05,.92,.05,brass);
    p('trunk',x,9.54,-46.42,.65,.61,.65,brass);
    p('ball',x,9.19,-46.42,.13,.19,.13,wood);
 }
}
export function royalRoad(b,a){if(a.i===1)royalCourt(b);else mountain(b);}
export function roadside(b,i,x,z,seed){
 const {p,post,box,lamp}=kit(b);
 if(i===1){
   post(x,1.92,z,.23,3.84,.23,cinnabar);box(x,3.52,z,2.73,.19,.24,ink);
   for(const s of [-1,1])lamp(x+s*.91,2.74,z);
 }else{
   p('trunk',x,2.41,z,.35,4.98,.37,wood,0,0,.14);
   for(let j=0;j<5;j++){
     const d=seed+j*3.73,u=Math.cos(d)*(1.8-j*.27),v=2.56+j*.57;
     post(x+u*.36,v-.34,z,.12,Math.hypot(u,.82),.12,wood,0,0,Math.atan2(-u,.82));
     p('leaf',x+u-.24,v,z+Math.sin(d)*.39,3.11-j*.28,1.21,2.51,pine);
   }
   p('leaf',x,.26,z,.91,1.06,1.11,'#75837c');
 }
}
// Motion batch is anchored at the bridge, 28 m north of the district centre.
export function highlandMotion(b,i,time,done,minute,order,works,sail,berth){
 const {p,box}=kit(b);
 if(i===1){
   if(works&1)granary(b);
   if(works&2)ferry(b,time,sail,berth);
   if(!done)return;
   for(const s of [-1,1]){
     const chosen=order&&(order.route?1:-1)===s;
     if(chosen&&order.phase===2){
       const x=11+s*4.84,z=-4.26;
       box(x,1.7,z,1.52,1.34,.13,wood);
       box(x,1.7,z+.08,1.32,1.11,.06,'#ffedbc');
       for(let k=0;k<4;k++)box(x-.31+k*.21,1.8,z+.12,.066,.61-k*.066,.03,ink);
       box(x+.42,1.39,z+.12,.23,.24,.03,cinnabar);
       for(const k of [-1,1])box(x+k*.63,.76,z,.11,1.52,.11,wood);
     }
     const active=order?chosen:minute>=360&&minute<1080&&minute%60>=30&&(minute%120>=60?1:-1)===s;
     for(let j=0;j<7;j++)box(11+s*5.43,4.26-j*.35,-3.88+Math.sin(time*2+j*.59)*.13,.91,.36,.065,active?brass:cinnabar);
     p('light',11+s*1.25,2.15,-16.98,.32,.32,.1,brass);
   }
 }else{
   if(done)for(let k=0;k<7;k++){
     const u=time*.81+k*2.39;
     p('leaf',-13+Math.sin(u)*1.48,7.26+((time*.47+k*.47)%2.9),-17+Math.cos(u)*1.38,.26,.09,.16,'#8fdfba',0,-u,.42);
   }
   for(const x of [-26,26]){
      for(let j=0;j<5;j++){
        const u=(j/5+time*.19)%1;
        box(x+j*.38-1.1,(1-u)*(x>0?16:12),x>0?-3:-7,.39,4,.15,j%2?'#8acac8':'#c6ebdc');
      }
      for(let j=0;j<5;j++)p('leaf',x+Math.sin(time*.23+j)*2,6+j*.4,-8+Math.cos(j)*3,5,1.31,2.78,'#dae9e1');
   }
   if(done)for(const [x,y,z] of [[-13,7.14,-17],[-14,.14,2]])for(let k=0;k<14;k++){
     const a=k*Math.PI/7+time*.78;
     box(x+Math.sin(a),y,z+Math.cos(a),.31,.069,.083,k%2?mist:'#85ffda',0,a);
   }
 }
}

function granary(b){
 const {p,box,post}=kit(b);
 box(5.3,.09,-4.6,1.36,.38,3.68,wood);
 for(const x of [4.85,5.86])for(const z of [-6.17,-3.06]){
    post(x,1.57,z,.16,3.04,.16,cinnabar);
    post(x,.33,z,.28,.6,.28,ink);
 }
 roof(b,5.35,3.26,-4.6,2.15,4.16,pine);
 box(5.35,2.57,-2.94,1.51,.51,.13,cinnabar);
 for(let j=-1;j<=1;j++)box(5.35+j*.43,2.58,-2.86,.22,.22,.08,brass,0,0,.785);
 box(5.35,.66,-3.89,1.31,.81,1.23,wood);
 for(let k=0;k<5;k++){
   const x=4.89+k%3*.46,y=1.34+Math.floor(k/3)*.61;
   p('ball',x,y,-3.62,.5,.64,.55,'#eac38b');
   post(x,y+.25,-3.62,.19,.12,.19,cinnabar);
   p('leaf',x,y+.41,-3.62,.24,.27,.24,'#ffe1a6');
   box(x,y,-3.36,.16,.16,.05,cinnabar,0,0,.785);
 }
 for(let j=0;j<2;j++){
   post(4.99+j*.66,.56,-2.85,.68,.72,.68,'#bf773e');
   p('ball',4.99+j*.66,.92,-2.85,.65,.25,.65,'#fff3c9');
 }
}
function ferry(b,time,sail,berth){
 const {p,box,post}=kit(b);
 // The water slit between the causeway and the eastern gallery is 1.2 m wide.
 const boat=afloat(sail?.u??berth?.side??0,time),x=13.1,y=boat.y,z=boat.z+124;
 box(x,y,z,.86,.42,2.78,wood);
 for(const s of [-1,1]){
   box(x+s*.43,y+.25,z,.08,.24,2.86,cinnabar);
   box(x,y+.26,z+s*1.42,.85,.22,.46,wood,-s*.55);
   box(x,y+.35,z+s*.58,.8,.12,.41,clay);
   box(x+s*.43,y+.37,z,.08,.05,2.84,brass);
   if(!sail){
     for(const k of [-1,1])post(x+s*.37,y+.95,z+k*.92,.066,1.66,.066,clay);
     box(x+s*.25,y+1.85,z,.57,.11,2.13,ink,0,0,-s*.38);
   }else{
     for(let j=0;j<4;j++)p('ball',x+s*.51,.09,z+Math.sin(time*4+j)*.14+j*.57-.86,.08,.035,.38*sail.speed+.01,'#bae7e3');
     post(x+s*.34,y+.64,z+s*1.14,.05,.84,.05,wood);
     p('ball',x+s*.34,y+1.03,z+s*1.14,.25,.34,.25,cinnabar);
   }
 }
 for(const z of [-4.42,-9.85])post(13.62,1.7,z,.095,3.46,.095,wood);
 box(13.62,3.4,-7.13,.13,.12,5.61,brass);
 for(let j=0;j<4;j++){
   const z=-4.94-j*1.45;
   post(13.62,3.14,z,.042,.54,.042,wood);
   p('ball',13.62,2.78,z,.43,.64,.43,'#ffb42d');
   p('light',13.62,2.78,z,.34,.41,.34,'#ffcf61');
   for(const s of [-1,1])post(13.62,2.48+(s+1)*.3,z,.32,.075,.32,cinnabar);
   post(13.62,2.33,z,.05,.29,.05,brass);
 }
}
