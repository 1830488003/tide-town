import {walkPoint,walkProgress} from './walk.js';
export const stops=['白榆钟廊','月辉星径','界桥风琴'];
export const tunes=['白榆校钟','月辉风铃'];
export const scores=['高中低','高低中'];
export const stations=[walkPoint(0,0),walkPoint(1,0),walkPoint(0,.5)];
const dx=(a,b)=>Math.min(Math.abs(a-b),288-Math.abs(a-b));
export function atStop(p){
 if(!p||Math.abs(p.z+24)>2.2)return -1;
 return stations.findIndex(s=>Math.hypot(dx(s.x,p.x),p.z+24)<=2.2);
}
export const coves=['榆影汀','星砂湾'];
export function coveAt(p){
 return p&&Math.hypot(Math.abs(p.x)-136.2,p.z+24.68)<2.36?(p.x>0?1:0):-1;
}
export function paperSign(a,k){
 return k>=0&&k<2&&(a.paper&(1<<k))?(k?'星砂湾水面亮着金色星灯':'榆影汀水面漂着青色纸船'):'';
}
export function wayName(p){
 const bank=coveAt(p);if(bank>=0)return coves[bank];
 const k=atStop(p);if(k>=0)return stops[k];
 if(!p||Math.abs(p.z+24)>1.95||Math.abs(p.x)<117.8)return;
 return (p.x<0?'红砖榆廊':'悬星石径');
}
export function keeper(t,i,minute){
 const p=t.people[i];
 if(t.lore||minute<420||minute>=1320||p.date||p.errand||p.sites?.length)return;
 const k=p.homeCity===4&&p.job==='校史馆员'?0:p.homeCity===5&&p.job==='魔药师'?1:-1;
 if(minute>=1200){
    if(k>=0&&paperSign(t.atlas,k))return {x:(k?1:-1)*137.54,z:-25.21,loc:coves[k],what:k?'看金色星灯':'看青色纸船',eveningBank:k};
    return;
 }
 if(k>=0)return {x:stations[k].x+(k?1:-1),z:-24.85,loc:stops[k],what:k?'调试星灯':'整理钟谱',chimeSite:k};
}
const validPaper=a=>a.paper===undefined||([1,2,3].includes(a.paper)&&(!(a.paper&1)||!!(a.duet&2))&&(!(a.paper&2)||!!(a.duet&1)));
export const validScore=a=>validPaper(a)&&!(a.score!==undefined&&(a.duet&(1<<(a.score%2))))&&(a.score===undefined||[0,1,2,3].includes(a.score))&&(a.duet===undefined||[1,2,3].includes(a.duet));
export const nextStop=a=>a.score===undefined?-1:a.score<2?2:1-(a.score%2);
export function distanceLeft(a,p){
 const k=nextStop(a);if(k<0)return 0;
 const u=walkProgress(a.score%2,p.x),d=48*Math.abs((k===2?.5:1)-u);
 return Math.round(Math.hypot(d,p.z+24));
}
export const signs=['钟廊挂起了月辉的蓝水晶','星径亮起了白榆的金钟灯'];
export function localSign(a,k){
 return k===2?(a.duet===3?'桥上金蓝双灯齐明':a.duet?'桥上亮起一盏乐灯':''):
    k>=0&&(a.duet&(1<<(1-k)))?signs[k]:'';
}
export function scoreSummary(a){
 if(a.score===undefined&&!a.duet)return;
 return {河灯:a.paper?[0,1].map(k=>paperSign(a,k)).filter(Boolean):undefined,携带曲谱:a.score===undefined?undefined:tunes[a.score%2],下一站:stops[nextStop(a)],街景:[0,1,2].map(k=>localSign(a,k)).filter(Boolean)};
}


