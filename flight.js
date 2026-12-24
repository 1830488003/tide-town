import {glide} from './glide.js';
export const lawn='纸翼草坪',launch={x:-101.85,z:17},target={x:launch.x,z:3};
export const atLine=p=>!!p&&Math.hypot(p.x-launch.x,p.z-launch.z)<=1.85;
export const onLawn=p=>!!p&&Math.abs(p.x-launch.x)<=3.55&&p.z>=1.55&&p.z<=18.9;
export const winds=[2,-1,-2,1],wings=['尖翼','宽翼'];
export const breeze=w=>'向'+(w>0?'右':'左')+'吹的'+(Math.abs(w)===2?'强风':'微风');
export const windNow=a=>winds[a.glider?.next??0];
// Start at the thrower's side and ease onto the measured course without a jump.
export function paperPose(g,u){
 const r=glide(u,g.aim,g.wind,g.wing);
 if(!g.origin||u>=.44)return r;
 const f=u/.44,blend=1-f*f*(3-2*f),rate=-6*f*(1-f)/.44;
 const a=g.hand?g.hand.x-launch.x:g.origin.x-launch.x-.25;
 const b=g.hand?launch.z-g.hand.z:launch.z-g.origin.z+.56;
 const rise=g.hand?1.53-g.hand.y:.19;
 const dx=14*Math.tan(r.yaw),dy=Math.tan(r.pitch)*Math.hypot(dx,14);
 r.x+=a*blend;r.z+=b*blend;r.y-=rise*blend;
 r.yaw=Math.atan2(dx+a*rate,14+b*rate);
 r.pitch=Math.atan2(dy-rise*rate,Math.hypot(dx+a*rate,14+b*rate));
 return r;
}
export const offset=g=>Math.round(glide(1,g.aim,g.wind,g.wing).x*10);
export const mark=x=>!x?'正中金心':(x<0?'偏左':'偏右')+(Math.abs(x)/10).toFixed(1)+' 米，'+(Math.abs(x)<=4?'落在白环':Math.abs(x)<=8?'落在蓝环':'落在环外');
export const flightLine=g=>breeze(g.wind)+'里试飞'+wings[g.wing]+'纸飞机，'+mark(offset(g));
export const flightKey=g=>'翼'+g.wing+'风'+g.wind+'向'+g.aim;
export const flightNotes={};
for(const wind of winds)for(const wing of [0,1])for(let aim=-2;aim<=2;aim++){
 const g={aim,wind,wing};flightNotes[flightKey(g)]='在白榆学城纸翼草坪替玩家测距，看着玩家在'+flightLine(g);
}
export function validFlight(a){
 const g=a.glider;
 return g===undefined||!!g&&typeof g==='object'&&!Array.isArray(g)&&Object.keys(g).length===5&&[0,1].includes(g.wing)&&[-2,-1,0,1,2].includes(g.aim)&&winds.includes(g.wind)&&g.next===(winds.indexOf(g.wind)+1)%4&&typeof g.gold==='boolean'&&(g.gold||offset(g)!==0);
}
export function lawnSign(a){
 const g=a.glider;
 return g?'草坪上的'+wings[g.wing]+'纸飞机'+mark(offset(g))+(g.gold?'，靶边已挂起金翼旗':''):'试飞草坪的靶圈还是空的';
}
export function flightDuty(t,i,minute){
 const p=t.people[i];
 if(t.lore||p.homeCity!==4||p.job!=='实验室助教'||p.date||p.errand||p.sites?.length)return;
 if(minute>=900&&minute<1110)return {x:launch.x-1.28,z:17.53,loc:lawn,what:'在投掷线检查风向，等人试飞',flight:true};
 if(minute>=1110&&minute<1170&&t.atlas.glider?.gold)return {x:target.x-1.7,z:3.3,loc:lawn,what:'在金翼旗旁复核落点',inspecting:true};
}
