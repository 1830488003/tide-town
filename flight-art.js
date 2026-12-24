import {launch,windNow,paperPose} from './flight.js';
import {glide} from './glide.js';
const cream='#fff1cc',pine='#17554d',brick='#ab4933',gold='#ffbb36',mint='#53ccb3';
export function flyingGreen(b,t){
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 b.at(launch.x,0,launch.z);
 // The grass is flush with the road. Keep the two open ends and all garage routes usable.
 for(let k=0;k<16;k++)box(0,.018,.5-k,6.8,.028,1,k%2?'#68a652':'#72b85c');
 for(const s of [-1,1]){
  box(s*3.48,.028,-7,.16,.029,16,cream);
  for(let i=0;i<32;i++)box(s*3.95,.016,.75-i*.5,.76,.045,.477,i%3?'#ae5741':'#c56d4b');
  box(s*2.83,.043,-7,.041,.013,14,cream);
  for(let j=0;j<=7;j++)p('light',s*3.48,.052,-j*2,.124,.022,.28,'#ffde8a');
  for(let j=0;j<=14;j++)box(s*2.68,.045,-j,j%2?.2:.38,.012,.042,cream);
 }
 for(let i=1;i<13;i++)box(0,.049,-i,.048,.008,.48,cream);
 for(let j=0;j<12;j++){const a=j*Math.PI/6;p('light',1.056*Math.cos(a),.058,-14+1.056*Math.sin(a),.087,.012,.087,'#ffdc77')}
 box(0,.055,0,5.7,.012,.14,cream);
 for(let j=-2;j<=2;j++)box(j*.8,.056,-.21,.06,.012,.42,cream);
 for(const [j,color] of ['#fbf2cc','#1d637b','#fff7db','#ffae22'].entries())p('round',0,.045+j*.006,-14,[2.09,1.98,1.18,.66][j],.011,[2.09,1.98,1.18,.66][j],color);
 // Brick arcade and elm canopies project out from the unmodified club building only.
 if(!t.shops[74].townEdited){
  const x=-4.57;
  for(let i=0;i<4;i++){
   const z=-5.4-i*1.95;
   box(x,1.65,z,.42,3.3,.39,brick);
   for(const y of [.22,2.4,3.15])box(x,y,z,.56,.14,.53,cream);
   if(i<3)for(let k=0;k<9;k++){
    const a=(k+.5)*Math.PI/9;
    box(x,2.42+.91*Math.sin(a),z-.975+.91*Math.cos(a),.53,.22,.37,k===4?gold:cream,-a);
   }
  }
  box(x+.56,3.6,-8.32,1.87,.42,6.56,brick);box(x+.56,3.91,-8.32,2.13,.21,6.81,pine);
  for(let j=0;j<12;j++){
   const z=-5.31-j*.55;
   if(j%3===0)p('light',x+1.36,3.12,z,.15,.41,.18,'#ffda82');
   box(x+1.6,3.54,z,.11,.44,.47,[pine,cream,'#d58642'][j%3]);
   box(x+1.6,3.28,z,.12,.33,.33,[pine,cream,'#d58642'][j%3],.785);
  }
  for(const z of [-5.68,-10.98]){
    p('trunk',x,2.6,z,.43,5.1,.42,'#714130');
    for(let i=0;i<8;i++){
     const a=i*2.4;
     p('leaf',x+.81+Math.cos(a)*1.37,5.11+i%3*.65,z+Math.sin(a)*1.48,3.68,2.23,3.27,['#367e49','#81ae41','#afc947'][i%3]);
    }
  }
 }
 // One high string of pennants over the far end, clear of the flight path.
 for(const s of [-1,1]){
  const X=s*3.48;
  p('round',X,2.52,-15.08,.085,5.04,.085,pine);
  p('ball',X,5.1,-15.08,.21,.21,.21,gold);
 }
 for(let k=-7;k<=7;k++){
   const y=4.36+.012*k*k;
   box(k*.46,y,-15.08,.49,.038,.05,pine,0,0,k*.052);
   p('light',k*.46,y+.04,-15.08,.085,.085,.085,'#fff1c8');
   p('gable',k*.46,y-.26,-15.08,.39,.52,.056,[brick,cream,pine,gold][(k+7)%4],Math.PI);
 }
 for(const z of [-1.22,-14]){
   p('round',-3.34,1.58,z,.075,3.15,.075,pine);
   p('ball',-3.34,3.21,z,.17,.17,.17,gold);
   for(let j=0;j<4;j++)p('round',-3.34,j*.29+.18,z,.13,.24,.13,j%2?brick:cream);
 }
}
function plane(b,r,wide){
 const x=r.x,z=-r.z,y=r.y+.05,yaw=-r.yaw;
 const width=wide?1.18:.82,depth=wide?.86:1.04;
 b.part('dart',x,y,z,width,.061,depth,wide?'#fff5ce':'#f9ffff',r.pitch,yaw,r.roll);
 b.part('dart',x,y+.018,z,.16,.109,depth+.012,wide?'#e04326':'#1c6897',r.pitch,yaw,r.roll);
}
export function airMotion(b,a,elapsed,x,z,g){
 b.at(x+launch.x+96,0,z+28+launch.z);
 const wind=g?.wind??windNow(a),s=Math.sign(wind);
 for(let j=0;j<7;j++){
  const span=.136*(Math.abs(wind)===2?1.45:1);
  b.part('round',-3.34+s*(j+.5)*span,2.96-.034*j/Math.abs(wind)+Math.sin(elapsed*6-j*.66)*.049,-1.22,.44-j*.041,span+.035,.44-j*.041,j%2?cream:'#e54922',0,0,Math.PI/2);
 }
 if(a.glider?.gold)for(let j=0;j<8;j++)b.part('box',-3.24+j*.149,2.65,-14+Math.sin(elapsed*4-j*.57)*.082,.16,.87-.068*j,.048,j===2||j===3?pine:gold);
 if(g){
  const r=paperPose(g,g.u);
  if(!g.flying){
   const sight={...g,wind:0};
   for(let j=1;j<=6;j++){
    const dot=paperPose(sight,j/7);
    b.part('ball',dot.x,.14,-dot.z,.132,.132,.132,gold);
   }

  }
  plane(b,r,g.wing);
  b.part('shade',r.x,.078,-r.z,.74,.01,.51,'#154b44');
 }else if(a.glider){const q=a.glider;plane(b,glide(1,q.aim,q.wind,q.wing),q.wing)}
 b.at(x,0,z);
}
