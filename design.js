import {blueprints,defaultModel,plots} from './quarters.js';
import {propNames,decorNames,drawAsset} from './assets.js';
import {themeHint,themes} from './catalog.js';
// Dimensions in metres. Stable lot envelopes keep navigation independent of saved shop names.
export const sizes=[[8.2,8.8],[10,10.2],[5.4,6.2],[7.3,8],[8,7],[10,10.2],[9.4,9.2],[7,7.6],[5.8,6.4],[9.6,9],[6,7.5],[9.8,10],[6.1,7],[8.6,9.2],[5.5,6.8],[9.7,10],[6.8,8],[10,10.2]];
for(let i=18;i<plots.length;i++){
 const model=blueprints[defaultModel(i)];
 sizes.push([model.w,model.d]);
}
export const architecture=['自动匹配',...themes.slice(1)];
export const district=(h,i,book)=>h.theme||themeHint(h.name)||themeHint(book)||blueprints[h.model]?.theme||[7,1,6,3,11,10,4,2,5,12,9,8,3,1,6,11,4,7][i%18];
const colors=['','#e4e8e8','#b4674b','#f2e2c7','#bf8c62','#d9e5ea','#f3e2c9','#efd3a8','#989999','#655767','#ae6850','#263d52','#c99861'];
export const paintWall=t=>colors[t];
export function skyline(b,t,W,H){
 const p=b.part.bind(b),box=(...a)=>p('box',...a),light=(...a)=>p('light',...a);
 const ink='#253043',ivory='#ffebc4',gold='#dea352',wood='#844432';
 if([3,4,5,6].includes(t)){
   const tile=t===5?'#318a8e':t===4?'#494151':'#293f50',frame=t===6?wood:t===4?'#593c30':'#ae4034';
   for(const s of [-1,1]){
     const a=.31;
     box(0,H+.96,s*2.86,W+.8,.21,6.13,tile,s*a);
     for(let j=0;j<Math.ceil(W/.36);j++)box(-W/2+j*.36,H+1.08,s*2.86,.068,.06,6.1,ink,s*a);
     for(const y of [2.74,H])box(0,y,s*5.46,W+.56,.2,1.03,tile);
     for(const u of [-1,1]){
        box(u*(W/2-.12),H/2,s*5.28,.2,H,.24,frame);
        box(u*(W/2+.08),H+.24,s*5.84,.93,.17,.23,tile,0,0,u*.43);
        for(let j=0;j<(t===6?3:1);j++)p('ball',u*(W/2-.61-j*.51),2.16,s*5.66,.41,.61,.41,t===5?ivory:'#e95235');
     }
   }
   box(0,H+1.94,0,W+.91,.22,.24,ink);
   if(t===5)for(let j=0;j<2;j++)p('gable',0,H+2.1+j*.66,0,3-j,.95,3-j,tile);
 }else if([7,8,9].includes(t)){
   const roof=t===7?'#496481':t===9?'#3e294e':'#723f34';
   p('gable',0,H+1.42,0,W+.4,3.1,10.5,roof);
   for(const s of [-1,1])for(const u of [-1,1]){
     const x=s*(W/2-.46),z=u*4.76;
     if(t===7){
        box(x,H*.5,z+u*.49,.46,H,.46,ivory);
        box(x,H+.28,z+u*.51,.74,.69,.72,ivory);
        p('ball',x,H+.86,z+u*.5,.56,.56,.56,gold);
     }else{
        p('round',x,H*.5+.56,z,1.52,H+1.12,1.52,paintWall(t));
        p('round',x,H+.99,z,1.71,.31,1.71,ivory);
        p('roof',x,H+2.45,z,1.96,t===9?4.2:3,1.96,roof);
        for(let y=1.69;y<H;y+=3.04)box(x,y,z+u*.76,.21,.93,.05,ink);
     }
   }
   for(const s of [-1,1])p('round',0,H+.69,4.05*s,1.12,.27,1.12,gold,Math.PI/2);
 }else if(t===10){
   for(let j=0;j<3;j++){
     const x=j*.85-W*.32;
     p('round',x,H+1.4-j*.3,1,.6,2.8-j*.6,.6,wood);
     p('round',x,H+2.78-j*.6,1,.74,.21,.74,gold);
   }
   for(const s of [-1,1]){
     p('round',W*.32,H+1.17,s*4.3,1.75,2.4,1.75,ink);
     for(let j=0;j<3;j++)p('round',W*.32,H+.36+j*.83,s*4.3,1.83,.12,1.83,gold);
     box(-W*.38,H*.5,s*5.61,.23,H,.23,gold);
   }
 }else if(t===12){
   for(let j=0;j<4;j++)p('gable',0,H+.32+j*.53,0,W+1-j*1.2,1.15,11.4-j*1.6,j%2?'#ad6439':'#d3904a');
   for(let s of [-1,1])for(let j=-2;j<=2;j++)p('trunk',j*(W-.4)/5,H/2,s*5.36,.2,H+.42,.2,wood);
 }else{
   for(const s of [-1,1]){
     box(0,H+.38,5.02*s,W+.4,.66,.21,ink);
     if(t===11){
       for(let j=0;j<3;j++)light(0,H+.24+j*.19,s*5.18,W+.33,.08,.08,j===1?'#fa5c92':'#55faff');
       for(const u of [-1,1])light(u*(W/2-.23),H/2,s*5.54,.09,H+.98,.09,'#56edfa');
       p('round',0,H+1.11,0,W*.68,1.89,5,ink);
     }
     if(t===2){p('round',0,H+.57,5.27*s,1.71,.28,1.71,ivory,Math.PI/2);box(0,H+.85,5.45*s,.055,.63,.075,ink);box(.18,H+.58,s*5.45,.39,.06,.08,ink)}
   }
   if(t===1)for(let j=0;j<3;j++)box(0,H+.62,j*2-2,W*.74,.16,1.81,'#315b72',.29);
 }
}
export const items=['长椅','路灯','盆栽','遮阳伞','邮筒','小桌','木椅','沙发','床铺','书柜','餐桌','矮凳','冰箱','洗衣机','电视柜','衣柜','垃圾桶','行李箱','饮料机','消防栓','路锥','快递箱','台灯','水杯','书本','花瓶','面包','皮球','笔记本电脑','收音机','落地灯','停车牌','茶壶','果篮','餐盘','靠枕'];
items.push(...propNames,...decorNames);
export const seat=k=>[0,6,7,11].includes(k);
export function furnish(b,k,c,x=0,z=0,y=0){
 if(k>=36)return drawAsset(b,k-36,c,x,z,y);
 const p=(kind,a,h,d,w,l,v,t=c,...r)=>b.part(kind,x+a,y+h,z+d,w,l,v,t,...r);
 const box=(...r)=>p('box',...r),cyl=(...r)=>p('round',...r),ball=(...r)=>p('ball',...r);
 const dark='#263342',oak='#9d6646',white='#f6ebd6',brass='#e69e44';
 const legs=(w,d,h)=>{for(let s of [-1,1])for(let q of [-1,1])box(s*w,h/2,q*d,.055,h,.055,oak)};
 if(k===6||k===11||k===10){
   const table=k===10,w=table?1.58:.5,d=table?.84:.51,h=table?.75:.46;
   legs(w/2-.05,d/2-.05,h-.06);box(0,h-.04,0,w,.08,d);
   if(k===6)box(0,.68,-.23,w,.51,.07);
 }else if(k===7){
   box(0,.23,0,1.91,.46,.81);box(0,.61,-.33,1.91,.6,.22);
   for(let s of [-1,1]){box(s*.89,.51,0,.18,.33,.81);box(s*.43,.72,-.19,.69,.32,.18,white)}
 }else if(k===8){
   box(0,.19,0,1.51,.38,2.04,oak);box(0,.47,0,1.5,.18,2,white);box(0,.59,.34,1.54,.12,1.36);
   for(let s of [-1,1])ball(.36*s,.63,-.68,.66,.18,.43,white);
 }else if(k===9){
   box(0,.96,0,1.32,1.92,.31,oak);
   for(let j=0;j<5;j++){
     box(0,.06+j*.37,.16,1.32,.054,.29,oak);
     for(let a=0;a<10;a++){const h=.21+(a+j)%4*.029;box((a-4.5)*.121,.09+j*.37+h/2,.21,.107,h,.16,[c,dark,brass,white][(a+3*j)%4])}
   }
 }else if([12,13,15,17,18].includes(k)){
   const [w,h,d]=({12:[.72,1.86,.7],13:[.62,.87,.63],15:[1.62,2.08,.61],17:[.43,.64,.27],18:[1.12,1.94,.75]})[k];
   box(0,h/2,0,w,h,d);box(0,h*.77,d/2,w*.94,.025,.02,dark);
   if(k===13){for(let j=0;j<2;j++)p('round',0,.35,.33+.025*j,.46-.11*j,.052,.46-.11*j,j?dark:white,Math.PI/2)}
   else if(k===18){
     box(0,1.22,.38,.96,1.11,.04,dark);
     for(let i=0;i<12;i++)cyl((i%4-1.5)*.22,.9+Math.floor(i/4)*.32,.43,.11,.21,.11,[brass,white,c][i%3]);
     box(0,.34,.39,.68,.23,.07,dark);
   }else if(k===17){box(0,.7,0,.22,.14,.05,dark);for(let s of [-1,1])ball(s*.15,.04,0,.09,.09,.09,dark)}
   else for(let s of [-1,1])box(.06*s,h*.56,d/2,.028,.26,.066,brass);
 }else if(k===14){box(0,.24,0,1.64,.48,.46,oak);box(0,.56,0,.26,.24,.12,dark);box(0,1,0,1.36,.78,.09,dark);box(0,1,.05,1.29,.7,.012)}
 else if(k===16){cyl(0,.39,0,.52,.78,.52);cyl(0,.79,0,.56,.08,.56,dark);cyl(0,.84,0,.38,.04,.38,dark)}
 else if(k===19){cyl(0,.4,0,.23,.8,.23);ball(0,.8,0,.27,.25,.27);box(0,.6,0,.51,.14,.14,brass);cyl(0,.05,0,.38,.1,.38,dark)}
 else if(k===20){box(0,.03,0,.35,.06,.35,dark);p('roof',0,.34,0,.32,.61,.32);cyl(0,.31,0,.18,.075,.18,white)}
 else if(k===21){box(0,.18,0,.55,.36,.42,'#b88456');box(0,.18,0,.089,.364,.426,white)}
 else if(k===22||k===30){const h=k===22?.34:1.46;cyl(0,.024,0,.28,.048,.28,dark);cyl(0,h/2,0,.035,h,.035,brass);p('trunk',0,h,0,.37,.23,.37)}
 else if(k===23){cyl(0,.063,0,.089,.126,.089);box(.048,.069,0,.044,.057,.018)}
 else if(k===24){box(0,.016,0,.16,.032,.23);box(0,.016,.006,.15,.024,.23,white)}
 else if(k===25){ball(0,.123,0,.21,.25,.21);cyl(0,.242,0,.1,.15,.1);for(let j=-1;j<=1;j++){box(j*.041,.38,0,.012,.23,.01,'#5d8342');ball(j*.046,.5,0,.087,.09,.09,brass)}}
 else if(k===26){ball(0,.059,0,.29,.12,.14,'#da9147');for(let j=-1;j<=1;j++)box(.069*j,.112,0,.018,.01,.07,white)}
 else if(k===27)ball(0,.112,0,.224,.224,.224);
 else if(k===28){box(0,.01,0,.34,.02,.23,dark);box(0,.115,-.12,.34,.22,.018,dark,-.11);box(0,.115,-.107,.32,.19,.01)}
 else if(k===29){box(0,.11,0,.34,.22,.14);for(let s of [-1,1])p('round',s*.086,.102,.078,.126,.02,.126,dark,Math.PI/2)}
 else if(k===31){cyl(0,1.1,0,.062,2.2,.062,dark);box(0,2,0,.58,.66,.065);box(-.08,2,.04,.045,.39,.02,white);box(.02,2.16,.04,.22,.05,.02,white);box(.12,2.08,.04,.044,.17,.02,white);box(0,2,.04,.21,.044,.02,white)}
 else if(k===32){ball(0,.096,0,.24,.19,.24);cyl(0,.19,0,.14,.029,.14,brass);box(.13,.12,0,.16,.042,.04,c,0,0,.43)}
 else if(k===33){p('trunk',0,.058,0,.36,.116,.36,oak);for(let j=0;j<6;j++)ball(Math.sin(j)*.092,.133,Math.cos(j)*.092,.103,.103,.103,j%2?brass:c)}
 else if(k===34){cyl(0,.019,0,.262,.038,.262);cyl(0,.039,0,.22,.003,.22,white)}
 else if(k===35)ball(0,.09,0,.51,.18,.39);
}
