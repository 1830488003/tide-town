import {compose,landmarks} from './port.js';
import {titles} from './keepsakes.js';
import * as T from './three.js';
// Draw into a small canvas only while composing or screening. No stored pixels.
export function projector(renderer,scene){
 const camera=new T.PerspectiveCamera(64,5/3,.1,75),point=new T.Vector3();
 return (shot,elapsed)=>{
   if(!shot||shot.ready&&elapsed-shot.time<.12)return;
   const {canvas,pan,lens,title}=shot,g=canvas.getContext('2d');
   compose(camera,title?1:pan,title?2:lens);
   shot.framed=landmarks.every(([x,y,z],i)=>{
      point.set(x,y,z).project(camera);
      return Math.abs(point.x)<(i?.94:.09)&&Math.abs(point.y)<.95&&point.z<1&&point.z>-1;
   });
   const age=elapsed-(shot.started??=elapsed);
   if(title){
     const coast=title===titles[0],s=Math.sin(age*.49);
     camera.fov=coast?43:40;
     camera.updateProjectionMatrix();
     if(coast){
       camera.position.set(-21+3*s,4.4+.24*Math.sin(2*age),-31);
       camera.lookAt(-26+1.8*s,4,-42);
     }else{
       camera.position.set(-9+2*s,8.4,-26);
       camera.lookAt(-11,10.05,-35);
     }
     camera.updateMatrixWorld();
   }
   renderer.render(scene,camera);
   g.drawImage(renderer.domElement,0,0,600,360);
   if(title){
     const tint=g.createLinearGradient(0,25,0,291),night=title===titles[1];
     tint.addColorStop(0,night?'#071138ed':'#ba415963');
     tint.addColorStop(1,night?'#12325794':'#ffba4840');
     g.fillStyle=tint;g.fillRect(0,0,600,360);
     if(night){
       point.set(-11,10.9,-35).project(camera);
       const x=300*(point.x+1),y=180*(1-point.y),s=Math.sin(age*1.25+.35);
       g.save();g.globalCompositeOperation='screen';
       const beam=g.createRadialGradient(x,y,6,x,y,360);
       beam.addColorStop(0,'#fff0aceb');beam.addColorStop(1,'#fed97600');
       g.fillStyle=beam;g.beginPath();g.moveTo(x,y-8);g.lineTo(x+450*s,y-22);
       g.lineTo(x+450*s,y+121);g.lineTo(x,y+9);g.fill();
       g.beginPath();g.arc(x,y,20+9*Math.cos(age*1.25),0,2*Math.PI);g.fill();g.restore();
     }
     g.fillStyle='#091e28df';g.fillRect(0,0,600,25);g.fillRect(0,291,600,69);
     g.fillStyle='#ffe3a0';g.font='bold 29px sans-serif';g.textAlign='center';g.fillText(title,300,334);
   }else{
     g.strokeStyle=shot.framed?'#80ffd0':'#ffffffe0';g.lineWidth=3;
     for(const x of [22,578])for(const y of [16,344]){
       g.beginPath();g.moveTo(x,y+(y===16?26:-26));g.lineTo(x,y);g.lineTo(x+(x===22?26:-26),y);g.stroke();
     }
     g.lineWidth=1;g.beginPath();g.moveTo(300,36);g.lineTo(300,324);g.stroke();
   }
   shot.ready=true;shot.time=elapsed;
 };
}
export function festival(b,t,elapsed){
 const p=b.part.bind(b),box=(...v)=>p('box',...v),cream='#ffefc4',ink='#123442';
 // At the waterline, outside the walkable promenade and the two bridge decks.
 const color=t.atlas.film===titles[0]?'#e68149':'#549bdb';
 for(const s of [-1,1]){
    const u=-11+s*3.96;
    p('round',u,1.8,1.45,.14,3.64,.14,ink);
    p('light',u,3.72,1.45,.26,.41,.26,cream);
    for(let j=0;j<7;j++){
       const d=j/7;
       box(u+s*d*1.46,3.36-.43*Math.sin(Math.PI*d),1.45,.24,.035,.045,ink);
       p('light',u+s*d*1.46,3.2-.43*Math.sin(Math.PI*d),1.45,.12,.2,.12,j%2?cream:'#fc9769');
    }
    box(u+s*1.45,1.78,1.45,.11,3.56,.11,ink);
    box(u+s*.69,1.96,1.45,1.49,1.88,.15,ink);
    box(u+s*.69,1.96,1.55,1.26,1.61,.08,t.atlas.film?color:'#35716f');
    p('round',u+s*.69,2.24,1.62,.74,.05,.74,cream,Math.PI/2);
    for(let k=0;k<3;k++)box(u+s*.69,1.67-.13*k,1.62,.89-.19*k,.058,.065,cream);
 }
 for(let k=0;k<7;k++){
   const a=elapsed*.45+k*.9;
   const x=-11+Math.cos(a)*2.2,z=-7+Math.sin(a)*2.2;
   p('light',x,10.92,z,.14,.14,.14,cream);
 }
}
