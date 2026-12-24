import {roomKind} from './rooms.js';
// Depth runs from -5.1 to 5.1 in facade space. Keep a central entrance on every plan.
export function landmarkBlock(b,h,lore,i,W,H,base,c,label){
 const key=roomKind(h,lore),v=h.model%10,variant=(i*7+h.color*11)%5;
 const p=b.part.bind(b),box=(...a)=>p('box',...a),tube=(...a)=>p('round',...a);
 const brass='#dcaa65',dark='#233745',cream='#fae6c3',wood='#814434',glass='#36677a',roof=['#294c5b','#9e5032','#3c5552','#6b465a','#36405a'][variant];
 const side=i%2?-1:1;
 function wing(x,z,w,d,height,col,cap=true){
   p('wall',x,height/2,z,w,height,d,col);
   if(cap)box(x,height,z,w+.22,.19,d+.23,roof);
   for(let y=1.56;y<height;y+=3.04){
     const bays=Math.max(1,Math.floor(w/1.47));
     for(let j=0;j<bays;j++){
       const u=x+w*((j+.5)/bays-.5);
       for(const s of [-1,1]){
         p('glass',u,y,z+s*(d/2+.03),w/bays*.64,1.77,.08,glass);
         box(u,y-.91,z+s*(d/2+.06),w/bays*.78,.11,.24,cream);
       }
     }
     for(const s of [-1,1])for(let j=0;j<3;j++)p('glass',x+s*(w/2+.02),y,z+(j-1)*d*.31,.09,1.68,d*.19,glass);
   }
 }
 function drum(x,z,w,d,height){
   tube(x,height/2,z,w,height,d,base);
   for(let y=1.65;y<height;y+=3.04){
     tube(x,y,z,w+.05,1.84,d+.06,glass);
     tube(x,y-.98,z,w+.35,.21,d+.32,cream);
   }
   tube(x,height,z,w+.36,.29,d+.4,c);
   for(let j=0;j<12;j++){
     const a=j*Math.PI/6;
     box(x+Math.sin(a)*w*.5,height/2,z+Math.cos(a)*d*.5,.13,height,.15,cream,0,a);
   }
 }
 if(key==='garden'){
   wing(0,-3.33,W,3.32,H,base);
   const ht=Math.min(H,4.2);
   p('glass',0,ht/2,1.6,W*.94,ht,6.6,'#6ea999');
   for(const s of [-1,1]){
     box(s*W*.24,ht+.51,1.6,Math.hypot(W*.48,1.12),.14,6.91,'#99c6b4',0,0,-s*Math.atan2(1.12,W*.48));
     for(let j=0;j<6;j++){
       box(s*W*.474,ht/2,j*1.33-1.69,.11,ht+.2,.13,cream);
       box(s*W*.24,ht+.6,j*1.33-1.69,Math.hypot(W*.48,1.12),.16,.13,cream,0,0,-s*Math.atan2(1.12,W*.48));
     }
     for(let j=0;j<3;j++)p('leaf',s*(W*.23+j*.46),.6+j*.35,5.14,.92,1.47,.8,['#446438','#93a552','#ea958f'][j]);
   }
 }else if(key==='tower'||v===9){
   wing(0,0,W,9.7,3.04,base);
   drum(0,-.8,W*.77,6.9,H+1.5);
   p('roof',0,H+3.44,-.8,W*.91,3.77,8,roof);
   tube(0,H+5.5,-.8,.09,1.6,.09,brass);
 }else if(key==='cafe'||key==='cinema'||key==='studio'&&variant%2===0){
   wing(0,-2.65,W,4.82,H,base);
   drum(0,1.12,W,7.94,H>4?H-1:3.19);
   if(H>4)for(let j=-3;j<=3;j++)box(j*W*.13,H-.45,.1,.1,.96,2.57,wood);
 }else if(key==='workshop'||key==='studio'){
   wing(0,0,W,9.9,H,base,false);
   for(let j=-1;j<=1;j++){
     box(0,H+.73,j*3.33,W+.28,.22,3.72,roof,.4);
     p('glass',0,H+.66,j*3.33-1.62,W,1.28,.09,glass);
     for(const a of [-1,1])box(a*W*.5,H+.45,j*3.33,.13,.84,2.44,wood,.4);
   }
   tube(-side*W*.34,H+1.72,-3.1,.8,4.2,.8,wood);
   tube(-side*W*.34,H+3.82,-3.1,1,.29,1,brass);
 }else if(key==='inn'||key==='clinic'||key==='school'||key==='book'||key==='hall'){
   wing(-side*W*.17,-1.49,W*.66,7.12,H,base);
   wing(side*W*.33,0,W*.34,10.08,H+(key==='inn'?1.54:.65),variant%2?c:base);
   wing(-side*W*.17,3.45,W*.66,2.96,3.05,cream);
   if(key==='book'||key==='hall'){
     for(const s of [-1,1])for(let j=0;j<2;j++)tube(s*(W*.35-j*.5),1.55,5.23,.25,3.1,.25,cream);
     p('gable',0,3.81,4.61,W+.26,1.64,2.41,roof);
   }else for(let j=1;j<h.floors;j++){
     box(-side*W*.17,j*3.04+.05,2.77,W*.66,.2,1.58,cream);
     box(-side*W*.17,j*3.04+.55,3.52,W*.66,.95,.12,c);
   }
 }else if(key==='home'||key==='bakery'){
   wing(0,-1.16,W,7.78,H,base,false);
   wing(side*W*.155,3.75,W*.68,2.44,Math.max(3.05,H-2.89),variant%2?base:cream);
   const rise=W*(.21+.042*variant);
   for(const a of [-1,1])box(W*a*.25,H+rise*.5,-1.15,Math.hypot(W*.5,rise)+.44,.25,8.47,roof,0,0,-a*Math.atan2(rise,W*.5));
   for(const a of [-1,1])p('gable',0,H+rise*.5,-1.16+a*3.72,W,rise,.28,base);
   box(W*side*.31,H+rise*.48,-3.2,.66,rise+1.6,.82,wood);
   if(key==='bakery')for(let j=-3;j<=3;j++)box(j*W*.12,2.47,5.62,W*.121,.17,1.47,j%2?cream:c,.24);
 }else return false;
 // Secondary facade facing the waterfront.
 if(i%18===0||i%18===1||[4,5,8,9].includes(i%18)){
   const span=Math.min(W*.8,6.7);
   for(let j=0;j<7;j++){
      const x=(j-3)*span/7;
      box(x,2.72,-5.32,span/7+.006,.1,1.12,j%2?cream:c,-.26);
      box(x,2.51,-5.84,span/7+.006,.22,.1,j%2?cream:c);
   }
   for(const x of [-1,1]){
      box(x*W*.29,.44,-5.28,W*.34,.55,.68,wood);
      for(let j=-1;j<=1;j++)p('leaf',x*W*.29+j*W*.093,.85,-5.31,W*.15,.63,.73,j===0?'#95aa4e':'#517952');
   }
   box(0,3.25,-5.24,Math.min(W,4.85),.83,.28,dark);
   label(-5.4,3.25,Math.min(W,4.76),dark);
 }
 box(0,1.47,4.82,2.18,2.94,.68,dark);
 p('glass',0,1.29,5.18,1.74,2.43,.09,glass);
 box(0,1.29,5.25,.058,2.43,.07,brass);
 box(.22,1.16,5.3,.08,.53,.12,brass);
 box(0,2.82,5.26,Math.min(W,5.3),.75,.32,dark);
 for(const s of [-1,1])p('light',s*1.14,2.06,5.27,.14,.62,.14,'#ffdc9a');
 label(5.45,2.82,Math.min(W-.2,5.12),dark);
 return true;
}
