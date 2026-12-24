import {moonHouse} from './moon-art.js';
import {threshold} from './gateways.js';
import {districtDetail} from './details.js';
import {cities,focal} from './atlas.js';
import {quarters,borough} from './quarters.js';
// Built inside the same instancing batches as the original scenery.
export function skylineBlock(b,h,i,w,H,label){
 const z=Math.floor(i/18);
 if(!z||h.townEdited||Math.floor(h.model/10)!==cities[z].family)return false;
 if(z===5)return moonHouse(b,h,i,w,H,label);
 const part=b.part.bind(b),box=(...a)=>part('box',...a),post=(...a)=>part('round',...a);
 const ink='#263440',cream='#ffebc0',gold='#ecb95d',wood='#79412d',lead='#475764',teal='#186d70';
 const wall=['','#f3dcad','#69514a','#30475e','#aa5143','#89849b','#87735b','#e5efe3','#dab879'][z];
 const trim=['','#a83521','#dc904c','#63e3ef','#ffe8bf','#4c336d','#cb8645','#25635a','#7d4228'][z];
 const eastern=z===1||z===7,spire=i%18===focal[z],variation=(i*7)%5;
 for(let f=0;f<h.floors;f++){
   const y=f*3.04,step=z===7?.53*f:z===3?(f%2)*.75:z===4&&f===h.floors-1?.66:0;
   const W=w-step,D=10-step;
   part('wall',0,y+1.51,0,W,3.02,D,wall);
   box(0,y+.09,0,W+.18,.19,D+.21,eastern?lead:trim);
   for(const s of [-1,1]){
      const a=s*(D/2+.05);
      for(const side of [-1,1]){
        const x=side*(W*.25+.42),width=W*.42-.87;
        if(z===2){
          // Ribbed hangar shutters, round inspection ports and radial door braces.
          box(x,y+1.52,a,width+.21,2.38,.21,ink);
          for(let k=0;k<6;k++)box(x,y+.51+k*.36,a+s*.13,width,.27,.15,k%2?'#885135':'#996746');
          post(x,y+1.58,a+s*.25,1.52,.25,1.52,gold,Math.PI/2);
          post(x,y+1.58,a+s*.39,1.23,.08,1.23,teal,Math.PI/2);
          for(const d of [-1,1])box(x+d*width*.47,y+1.53,a+s*.25,.15,2.9,.26,lead,0,0,d*.12);
        }else if(z===3){
          const length=f?W*.5:width+.35;
          box(f?side*W*.25:x,y+1.56,a,length,1.95,.29,ink);
          part('glass',f?side*W*.25:x,y+1.59,a+s*.13,length-.15,1.35,.24,'#21869a');
          box(x,y+1.53,a+s*.3,.11,1.71,.12,cream,0,0,-.55);
          box(x,y+2.55,a+s*.16,width+.43,.23,.69,'#e1f6f9');
          box(x,y+.51,a+s*.15,width+.43,.22,.59,trim);
        }else{
        box(x,y+1.57,a,width+.18,1.68,.15,ink);
        part(eastern?'box':'glass',x,y+1.57,a+.1*s,width,1.49,.09,eastern?'#f9dc99':z===3?'#338799':'#385a6e');
        for(let j=-1;j<=1;j++)box(x+j*width*.26,y+1.57,a+.16*s,.065,1.52,.08,eastern?wood:cream);
        box(x,y+2.49,a+.13*s,width+.42,.14,.32,trim);
        }
        if(z===4||eastern)box(x,y+1.76,a+.17*s,width,.08,.09,eastern?wood:cream);
        if(z===6)box(x,y+1.39,a+.24*s,width+.3,.54,.1,wood,0,0,side*.29);
        if(z===4||eastern||z===8)post(side*(W/2-.15),y+1.52,a+.19*s,.31,3.04,.31,z===4?cream:trim);
        for(let j=-1;j<=1;j++)box(W*.505*side,y+1.63,j*2.76,.17,1.41,1.4,ink);
      }
      if(!f){
        box(0,1.18,a+s*.06,1.76,2.36,.29,ink);
        for(const side of [-1,1])box(side*.407,1.13,a+s*.22,.76,2.2,.06,eastern?wood:lead);
        label(2.78,Math.abs(a)+.34,Math.min(w-.28,4.89),z===1?'#932f26':z===7?teal:ink,s);
      }else if(z===4)box(0,y+1.5,a,.67,2.7,.16,cream);
      if(z===3)part('light',0,y+2.88,a,w+.16,.115,.32,trim);
      if(z===2)post(s*(w*.5-.24),y+1.52,4.99,.47,3.04,.47,trim);
   }
   if(eastern&&(f===h.floors-1||z===7||spire)){
     for(const s of [-1,1]){
       box(0,y+3.46,s*2.8,W+.86,.27,6.08,z===1?'#383d50':'#296363',s*.235);
       for(const side of [-1,1])box(side*W*.48,y+2.99,s*5.65,1.38,.18,.41,trim,0,0,side*.48);
       if(!f)continue;
       part('ball',s*(W*.49-.2),y+2.34,5.38,.38,.69,.38,z===1?'#db4934':gold);
     }
     box(0,y+4.2,0,W+.88,.19,.36,gold);
   }
 }
 districtDetail(b,z,i,w,H,spire);
 if(z===2){
    if(spire)for(let j=0;j<16;j++){
       const a=j*Math.PI/8;
       box(Math.sin(a)*2,H+2.1+2*Math.cos(a),0,.42,.88,.61,j%4?trim:gold,0,0,-a);
    }
    if(variation%2)post(w*.34,H+.9,2,.81,2.8,.81,lead);
 }else if(z===4){
    box(0,H+.14,0,w+.42,.36,10.6,cream);
    if(spire){
      box(0,H+1.63,0,3,3,3,wall);
      for(const s of [-1,1]){
        post(0,H+1.63,s*1.55,2.18,.12,2.18,cream,Math.PI/2);
        box(0,H+2,s*1.66,.095,.8,.11,ink);
        box(.28,H+1.67,s*1.66,.64,.11,.11,ink);
      }
      part('gable',0,H+4.66,0,3.77,3.24,3.77,teal);
    }
 }else if(z===3){
    for(let j=0;j<3;j++)post(0,H+.36+j*.56,0,w-j,.48,7-j,j===1?trim:lead);
    if(spire)post(0,H+3,0,.22,5,.22,trim);
 }else if(z===6){
   box(0,H+.15,0,w+.5,.21,10.5,wood,.06);
   for(let j=-3;j<=3;j++)box(j*w/8,H+.32,0,.14,.16,10.45,cream,.06);
   post(w*.32,H+1.64,1,.13,3.28,.13,ink);
   box(w*.32+.65,H+2.73,1,1.26,.76,.08,z===6?'#d16b31':'#f4e9bd');
 }else if(eastern&&spire){
   for(let j=0;j<3;j++)part('gable',0,H+1.88+j,0,4-j,1.9,4-j,z===7?teal:ink);
   post(0,H+5,0,.15,2,.15,gold);
 }
 return true;
}
export function crossing(b,zone,sign){
 const [x,z]=quarters[zone],p=b.part.bind(b),far=borough(x,z-96);
 // Only in unoccupied water north of the promenade, between the bridge spans.
 for(const [k,u] of [-40.5,-26,-11.3,11.3,26,40.5].entries()){
   if(![1,6,7,8].includes(zone)||k===zone%6||zone===1&&k===3)continue;
   const high=(zone===7||zone===1||far===7),height=(high?(zone===7?16.1:7.7):3.1)+3*Math.sin(zone*31+k*11);
   const color=zone===6?'#946b4e':high?'#437c71':'#5f7963';
   for(let j=-1;j<=1;j++){
      const h=height*(1-.33*Math.abs(j));
      p('trunk',u+j*1.87,h*.22-.49,-49+j*.42,4.09,h*.57,4.8,color);
      p('roof',u+j*1.87,h*.7-.46,-49+j*.42,3.46,h*.49,4.1,high?'#70a286':'#82a15b');
      if(high&&j===0)p('roof',u,h*.86-.41,-49,1.78,h*.21,2.01,'#e0ece1');
   }
 }
 threshold(b,zone,sign);
}
