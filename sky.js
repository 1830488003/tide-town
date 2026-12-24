import {skyPose} from './sky-path.js';
export const platforms=['摘星廊西台','摘星廊东台'];
export const stars=['天鲸','火羽'];
export const glow=['#70f3ff','#ffb43f'];
export const padAt=(side,guest=false)=>{const {x,z}=skyPose(0,side,guest);return {x,z}};
export const skyAt=p=>p?[0,1].find(i=>Math.hypot(p.x-padAt(i).x-.44,p.z+6.65)<1.86)??-1:-1;
export const skyStreet=p=>!!p&&(skyAt(p)>=0||p.x>=91.45&&p.x<=105.38&&p.z>=-13.25&&p.z<=-4);
export function validSky(a){
 const q=a.sky;
 return q===undefined||!!q&&typeof q==='object'&&!Array.isArray(q)&&Object.keys(q).length===2&&[0,1].includes(q.star)&&[0,1].includes(q.end);
}
export function skyState(a){return a.sky?stars[a.sky.star]+'星图悬在摘星廊上方，'+platforms[a.sky.end]+'的引路石已亮':'摘星廊的星盘还没有投出星图';}
export function skyWatch(t,i,minute){
 const p=t.people[i];
 if(t.lore||p.homeCity!==5||p.job!=='塔楼守夜人'||p.date||p.errand||p.sites?.length||minute>=120&&minute<840)return;
 const side=t.atlas.sky?.end??0;
 return {...padAt(side,true),loc:platforms[side],what:t.atlas.sky?'照看'+stars[t.atlas.sky.star]+'星图':'检查升降石',skyPost:side};
}
export const skyKey=(side,star)=>['西鲸','西羽','东鲸','东羽'][2*side+star];
export const skyMemories=Object.fromEntries(platforms.flatMap((name,side)=>stars.map((star,j)=>[skyKey(side,j),
 '和玩家从'+name+'升上空桥，在桥心一起调出'+star+'星图，从'+platforms[1-side]+'落地'])));
