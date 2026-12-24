import {shoreDuty} from './duty.js';
function shoal(minute) {
  if (typeof minute !== 'number' || !Number.isFinite(minute) || minute < 0 || minute >= 1440) {
    return null;
  }
  var hour = Math.floor(minute / 60);
  var stage = Math.floor((minute % 240) / 60);
  var side = (hour + Math.floor(minute / 240)) % 2;
  var left = Math.ceil(60 - (minute % 60));
  if (left === 0) {
    left = 60;
  }
  var counts = [2, 3, 2, 1];
  return { stage: stage, side: side, left: left, count: counts[stage] };
}
export {shoal};
export const phases=['涨潮','满潮','落潮','低潮'],sides=['西','东'];
export const raft={x:124.5,z:54};
export const onRaft=p=>p&&Math.hypot(p.x-raft.x,p.z-raft.z)<1.9;
export function validHaul(a){
 return a.restock===undefined||Number.isFinite(a.restock)&&a.restock>0&&a.restock<=60&&a.shifts?.[8]==='收网';
}
export function advanceShoal(t,delta){
 if(!t.atlas?.restock||!(delta>0))return;
 if((t.atlas.restock-=delta)<=0)delete t.atlas.restock;
}
export function tideState(t){
 const {stage,side}=shoal(t.time);
 return phases[stage]+'，'+(t.atlas.restock?'附近的鱼群已经散开':'鱼群游向'+sides[side]+'网口')+
   (t.atlas.shifts?.[8]?'，晒架上挂着银鱼':'，晒架还空着');
}
export function netKeeper(t,i,m){
 const p=t.people[i];
 if(t.lore||p.homeCity!==8||m<360||m>=1200)return;
 const ready=q=>q.homeCity===8&&!q.date&&!q.errand&&!q.sites?.length;
 if(!ready(p)||t.people.findIndex(ready)!==i)return;
 return {x:raft.x+.84,z:raft.z+.93,loc:'双汊渔排',what:t.atlas.restock?'整理渔网':t.atlas.shifts?.[8]?'翻晒银鱼':'查看浮标',duty:shoreDuty(p,m,t.atlas.results)};
}
