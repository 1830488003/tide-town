// Quay-side supports sit outside the pedestrian strip and the three bridge mouths.
export function musicWay(b,i){
 if(i!==4&&i!==5)return;
 b.frame=null;
 const school=i===4,s=school?-1:1,p=b.part.bind(b),box=(...a)=>p('box',...a),post=(...a)=>p('round',...a);
 const brick='#a84f38',ivory='#ffdfae',jade='#236050',brass='#e9ad54',ink='#352f56',slate='#665589',aqua='#62ebfa';
 const beam=(x,y,z,X,Y,Z,r,c)=>{
    const dx=X-x,dy=Y-y,dz=Z-z;
    box((x+X)/2,(y+Y)/2,(z+Z)/2,Math.hypot(dx,dy,dz)+.02,r,r,c,0,-Math.atan2(dz,dx),Math.atan2(dy,Math.hypot(dx,dz)));
 };
 box(35*s,.038,-24,26,.066,3.54,school?'#be7252':'#433b69');
 for(const a of [-1,1])box(s*35,.078,-24+a*1.52,26,.02,.1,school?ivory:brass);
 for(let j=0;j<26;j++){
   const x=(22.5+j)*s;
   if(school){
      for(let k=0;k<4;k++)box(x+(k%2?0:.46),.079,-25.23+k*.82,.96,.024,.78,['#cd825e','#ae5a43','#ba6951','#d49374'][(j*3+k)%4]);
   }else{
      box(x,.08,-24,.96,.021,2.91,j%2?'#584c7e':'#50466d');
      if(j%3===0)for(const d of [-1,1])box(x,.099,-24,.09,.024,1.42,brass,0,.785*d);
   }
 }
 for(const x of (school?[24]:[24,48])){
   post(s*x,.11,-24,2.62,.022,2.62,brass);post(s*x,.124,-24,2.35,.014,2.35,school?jade:ink);
   for(let j=0;j<4;j++)box(s*x,.135,-24,.085,.01,2,ivory,0,j*.785);
 }
 if(school){
   for(const [a,d] of [[22,4],[36,8.8]]){
     for(let j=0;j<3;j++){
        const x=-(a+j*d);
        box(x,1.68,-26.44,.65,3.42,.78,brick);
        for(const y of [.27,2.53,3.56])box(x,y,-26.44,.83,.26,.88,ivory);
        if(j===(a===36?1:2))break;
        for(let n=0;n<10;n++){
          const angle=(n+.5)*Math.PI/10;
          box(x-d/2+Math.cos(angle)*d*.46,2.66+Math.sin(angle)*1.95,-26.42,a===36?1.32:.69,.32,.71,n===4||n===5?ivory:brick,0,0,angle+Math.PI/2);
        }
        box(x-d/2,4.65,-26.37,d+.05,.53,.88,brick);
        box(x-d/2,5,-25,d+.07,.23,3.82,jade,-.08);
        box(x-d/2,4.88,-23.11,d,.18,.18,ivory);
        if(a===22&&j===1)for(const side of [-1,1])box(x-d/2+side*.24,4.14,-23.37,.41,1.14,.08,side<0?'#ab382a':ivory);
     }
   }
   for(const [x,z,height] of [[-25,-28.3,6.3],[-37.1,-33.5,7.4],[-44.2,-34.8,5.7]]){
     p('leaf',x,-.15,z,2.52,1.02,3.55,'#61704b');
     for(const side of [-1,1]){
        p('leaf',x+side*.49,.14,z+1.23,.8,.67,.87,'#7f907e');
        for(let q=0;q<5;q++)p('leaf',x+side*(.35+.1*q),.43,z+1.41,.095,.64+q*.087,.09,'#93a950',.18,0,(q-2)*.24);
     }
     p('trunk',x,1.4,z,1.5,4.9,1.48,'#59422b');
     for(let j=0;j<9;j++){
        const u=x+2.25*Math.sin(j*2.4),v=z+2.73*Math.cos(j*2.4);
        beam(x,2.2,z,u,height-1,v,.28,'#6a4930');p('leaf',u,height+.55*Math.sin(j),v,3.9,3.3,4.23,['#5b943d','#87af4d','#396f48'][j%3]);
     }
   }
   // A mechanical clock on the parapet, with an enamel face and brass hands.
   box(-24,4.45,-23.03,2.66,2.72,.49,brick);p('roof',-24,6.18,-23.03,3.52,1.67,2.21,jade);
   for(const [z,d,c] of [[-22.74,2.4,jade],[-22.63,2.15,ivory]])post(-24,4.45,z,d,.16,d,c,Math.PI/2);
   for(let k=0;k<12;k++)box(-24+Math.sin(k*.5236)*.88,4.45+Math.cos(k*.5236)*.88,-22.53,.075,.22,.07,jade,0,0,-k*.5236);
   beam(-24,4.45,-22.46,-23.57,5.05,-22.46,.09,jade);beam(-24,4.45,-22.46,-24.57,4.68,-22.46,.11,jade);
 }else{
   for(const [x,h] of [[23,5],[27.5,6.5],[36.8,8],[44.5,4.7]]){
      for(const [y,w,l,c] of [[.5,1.13,1.42,ink],[h/2,.67,h,slate],[h-.4,.95,.25,brass],[h,.93,.6,ink]])box(x,y,-26.63,w,l,w,c,0,.785);
      p('roof',x,h+.94,-26.63,1.36,2.33,1.36,ink);
      for(const d of [-1,1]){
        beam(x,1.56,-26.5,x+d*2.24,4.04,-26.5,.34,slate);
        beam(x,2.52,-26.5,x+d*2.24,4.04,-26.5,.09,brass);
      }
      box(x,3.6,-24.3,.19,.19,4.89,ink);beam(x,2.1,-26.48,x,3.6,-24,.16,brass);
      p('leaf',x,2.99,-23.07,.57,1.19,.57,aqua);
      for(const d of [-1,1])box(x,3.01,-23.07,.066,1.12,.066,brass,0,0,d*.66);
   }
   for(const [x,z,h] of [[24,-32,7],[28,-39,12],[39,-36,10],[42,-36,6],[38,-42,15]]){
      p('trunk',x,h*.26-1,z,4.26,h*.69,4.27,ink);p('roof',x,h*.68-.52,z,3.8,h*.68,3.8,slate);
      for(let n=-1;n<=1;n++)p('leaf',x+n*1.1,h*.61,z+1.26,.9,h*.44,.9,n===0?aqua:'#a298eb',0,0,-n*.24);
   }
 }
 // An overhead wind organ marks the seam. The deck below stays clear for driving.
 const x=s*44.85;
 box(x,3.27,-26.67,.67,6.54,.67,school?brick:ink);box(s*46.43,6.48,-26.67,3.16,.31,.54,brass);
 for(let j=0;j<4;j++){
    const u=s*(45.4+j*.7),h=1.1+j*.41;
    post(u,6.37-h*.5,-26.67,.27,h,.27,school?brass:aqua);
    p('ball',u,6.32-h,-26.67,.31,.31,.31,ivory);
 }
}
import {drift} from './flotilla.js';
export function musicMotion(b,i,time,duet,paper){
 const s=i===4?-1:1,p=b.part.bind(b),lit=duet&(i===4?2:1);
 for(let j=0;j<6;j++){
    const x=s*(23+j*4.05),y=1.8+.23*Math.sin(time*1.5+j);
    if(i===5){p('round',x,y,2.36,.13,.45,.13,'#fff2bb');p('leaf',x,y+.39,2.36,.17,.41,.17,'#ffc156');}
    else p('leaf',x+Math.sin(time+j)*.5,4-(time*.7+j*1.62)%3.8,3.6+Math.cos(j),.25,.04,.16,'#eec465',.25,time+j,.66);
 }
 if(paper&(i===4?1:2)){
    const school=i===4;
    for(let j=0;j<5;j++){
       const q=drift(time,j),x=s*(38.15+q.x),y=.095+q.y,z=-1.52+q.z,a=school?Math.PI+q.yaw:-q.yaw;
       const hue=school?'#63fff0':'#ffb742';
       if(school){
          for(const d of [-1,1])p('box',x+d*.065*Math.sin(a),y,z+d*.065*Math.cos(a),.69,.035,.23,'#f3ead0',d*-.66,a,q.roll);
          p('leaf',x,y+.12,z,.54,.37,.22,'#2ca08e',0,a,q.roll);
          for(const d of [-1,1])p('box',x+d*.32*Math.cos(a),y+.08,z-d*.32*Math.sin(a),.31,.05,.22,'#fff5da',0,a,q.roll+d*.57);
          p('light',x,y+.22,z,.23,.17,.22,hue,0,a,q.roll);
       }else{
          p('round',x,y,z,.51,.13,.51,'#aa4b35');
          for(let d=0;d<3;d++)p('light',x,y+.25,z,.105,.52,.11,hue,0,time*.45+j,d*Math.PI/3+q.roll);
          p('ball',x,y+.25,z,.23,.23,.23,'#fff6b8');
       }
       p('light',x,.014,z+.34,.23,.013,.046,hue,0,.2*Math.sin(time+j));
    }
 }
 if(lit){
   const c=i===4?'#5decff':'#ffb73a';
   for(const x of [24,46.6]){
      p('round',s*x,3.25,2.84,.05,1.62,.05,'#e9ad54');
      if(i===4)p('leaf',s*x,2.24,2.84,1,1.71,1,c,0,time);
      else{p('trunk',s*x,2.37,2.84,.61,.8,.61,c);p('round',s*x,1.96,2.84,.94,.18,.94,c);p('ball',s*x,1.8,2.84,.27,.27,.27,c);}
      p('light',s*x,2.1,3.18,.32,.49,.32,c);
   }
 }
}

