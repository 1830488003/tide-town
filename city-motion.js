import {millMotion} from './mill-art.js';
import {airMotion} from './flight-art.js';
import {skyLights} from './sky-art.js';
import {musicMotion} from './chime-art.js';
import {reedMotion} from './reed-art.js';
import {supply} from './fort.js';
import {festival} from './port-art.js';
import {fieldMotion} from './campus-art.js';
import {moonMotion} from './moon-art.js';
import {transferMotion} from './transfer.js';
import {highlandMotion} from './highlands.js';
import {pierMotion} from './pier-art.js';
import * as T from './three.js';
import {litBowl} from './moon.js';
import {Batch,door} from './art.js';
import {quarters} from './quarters.js';
import {near,dist} from './world.js';
// Moving silhouettes use one pooled batch, and update only near their district.
export function cityMotion(scene){
 const group=new T.Group(),lens=new T.MeshBasicMaterial();scene.add(group);
 const b=new Batch(group),p=b.part.bind(b),box=(...a)=>p('box',...a);
 const cream='#fff1cb',jade='#386f66',gold='#e3b45b',ink='#213c53',amber='#de5434';
 return function draw(t,elapsed,clock=elapsed,sail,sky,flight){
   group.visible=!!t.atlas;
   if(!group.visible)return;
   b.clear();
   const s=t.time/1440*Math.PI*2;
   for(const [i,[cx,cz]] of quarters.entries()){
     const x=near(cx,t.player.x),z=near(cz-28,t.player.z);
     // The music walk extends to the seam, far beyond the district's center.
     if(i===4||i===5){
        const sx=near(cx+(i===4?-35:35),t.player.x);
        if(Math.hypot(sx-t.player.x,z+4-t.player.z)<98){
           b.at(sx+(i===4?35:-35),0,z);
           musicMotion(b,i,elapsed,t.atlas.duet,t.atlas.paper);
        }
     }
     if(i===5&&Math.hypot(x+3-t.player.x,z+19-t.player.z)<70){
        b.at(x-96,0,z+28);skyLights(b,t.atlas,elapsed,sky);
     }
     if(dist({x,z},t.player)>70)continue;
     const win=t.atlas.results?.[i];
     b.at(x,0,z);
     if(i===8)reedMotion(b,t,elapsed);
     if(i===0)festival(b,t,elapsed);
     if(i===4){if(Math.hypot(x+8-t.player.x,z-14-t.player.z)<64)millMotion(b,t.atlas,elapsed,x,z);fieldMotion(b,t,elapsed,x,z);airMotion(b,t.atlas,elapsed,x,z,flight);}
     if(i===5)moonMotion(b,t,elapsed);
     if(i===1||i===7)highlandMotion(b,i,elapsed,t.atlas.shifts?.[i],t.time,t.atlas.relay,t.atlas.ordersDone,sail,t.atlas.berth);
     if(i===6||i===8)pierMotion(b,i,elapsed,i===6?t.atlas.shifts?.[6]:win,t.atlas.shifts?.[i]);
     if(i===2||i===3){
        transferMotion(b,i,clock,win,t.atlas.shifts?.[i]);
     }else if(i===1||i===4){
        for(const a of [-1,1]){
          const level=i===1?4.7:5.7;
          for(let k=0;k<6;k++)box(5.36*a,level-k*.32,.94+Math.sin(k*.6+elapsed*2)*.12,.7,.35,.08,i===1?(win?amber:gold):win==='戏剧社'?amber:win==='田径社'?gold:jade);
        }
     }else if(i===5||i===7){
        for(let j=0;j<10;j++){
           const a=j*.628+elapsed*(win?.68:.28),r=2.22;
           p('leaf',r*Math.sin(a),6.56+.58*Math.sin(a*2),Math.cos(a)*2,.23,.33,.23,win?gold:i===5?'#dbb8fa':'#91cfc2');
        }
     }else if(i===6){
        const line=t.atlas.shifts?.[6];
        supply(b,line,elapsed);
        for(const a of [-1,1])box(a*5.26,5.96,.28,.47,.39,.45,line==='关卡照明'?cream:Math.sin(elapsed*3)>0?amber:ink);
     }else if(i===8||i===0){
        const y=.38+.2*Math.sin(elapsed+s);
        for(const u of i===8?[-11.3,11.3]:[40.5]){
           p('trunk',u,y-.34,-7,4.87,1.12,2.1,'#975639');
           p('round',u,y+2,-7,.13,4.1,.13,ink);
           for(let j=0;j<9;j++)box(u+.97-j*.1,y+.84+j*.34,-7,1.95-j*.2,.36,.1,j%3?cream:amber);
        }
     }
   }
   const bowl=litBowl(t);
   if(bowl){
      const end=door(bowl.lot);
      if(dist(end,t.player)<42){
        b.at(near(end.x,t.player.x),0,near(end.z,t.player.z));
        for(let k=0;k<12;k++){
           const a=k*Math.PI/6+elapsed*.39;
           p('light',Math.sin(a),.04,Math.cos(a),.41,.03,.072,bowl.tint,0,a);
           if(k%2===0)p('light',Math.sin(a),.38+.27*Math.sin(elapsed*2+k),Math.cos(a),.067,.14,.067,bowl.tint,0,a,.54);
        }
      }
   }
   if(b.list.light)b.list.light.material=lens;
   b.frame=null;b.end();
 }
}
