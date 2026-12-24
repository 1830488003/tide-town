import {activity,dist,reachDistance,wrap} from './world.js';
import {cityAt,zoneName} from './atlas.js';
import {millPlace,onMill} from './mill.js';
import {record} from './story.js';
import {pairExit} from './car-exits.js';

const xy=({x,z})=>({x,z});
export const roadName=(t,q)=>zoneName(t,cityAt(q))+(t.atlas&&millPlace(q)?' · '+millPlace(q):'');
export const distanceLabel=r=>r.meters<1000?Math.floor(r.meters)+' 米':(r.meters/1000).toFixed(1)+' 公里';
export function journey(t,r){
    const start=roadName(t,r.from),via=r.bridge?'，途中经过听瀑桥，看到水车'+(r.wheel?'转动':'停着'):'';
    if(r.to)return `最近一次同车 · 与玩家从${start}出发${via}，同行${distanceLabel(r)}后在${roadName(t,r.to)}下车`;
    return `本次同车 · 在${start}上车${via}，已同行${distanceLabel(r)}，仍在车内，尚未下车`;
}
export function mayJoin(t,crowd,i){
    const p=t.people[i],n=crowd[i],d=t.atlas?.relay;
    if(!Number.isInteger(i)||!p||!n||t.passenger||Number.isInteger(t.indoor)||p.date||p.errand||d?.id===i&&d.phase<2||!(reachDistance(t,t.player,n)<=5.5))return false;
    const a=activity(t,i);
    return !!(a.roadStop||a.millPost!==undefined||a.phase&&/^(午间小聚|邻里走动|晚间休息|晚班前休息|闲逛)$/.test(a.what));
}
function seat(t,crowd){
    const r=t.passenger,c=t.cars[r.car];
    Object.assign(crowd[r.id],{x:c.x,z:c.z,ang:c.r,walking:false,goal:'',rest:0});
}
export function followCar(t,crowd,dx=0,dz=0){
    const r=t.passenger;if(!r)return;
    const d=Math.hypot(wrap(dx),wrap(dz));
    r.meters=Math.min(1e8,r.meters+d);
    if(t.atlas&&d>0&&onMill(t.player)){r.bridge=true;r.wheel=!!t.atlas.mill;}
    seat(t,crowd);
}
// Roll back both the simulation and the visible resident on failed storage writes.
function change(t,crowd,id,apply,save){
    const p=t.people[id],story=structuredClone(t.story),n={...crowd[id]},player=xy(t.player);
    const {roadStop,lastTrip}=p,ride=t.passenger;
    apply();
    if(save())return true;
    const restore=(o,k,v)=>{if(v===undefined)delete o[k];else o[k]=v};
    restore(p,'roadStop',roadStop);restore(p,'lastTrip',lastTrip);restore(t,'passenger',ride);
    restore(t,'story',story);Object.assign(t.player,player);Object.assign(crowd[id],n);return false;
}
export function takeSeat(t,crowd,cars,id,save){
    const car=cars.index;
    if(car<0||Math.abs(cars.speed)>.05||!mayJoin(t,crowd,id)||dist(t.cars[car],t.player)>.001)return false;
    return change(t,crowd,id,()=>{
        delete t.people[id].roadStop;
        t.passenger={id,car,from:xy(t.player),meters:0,bridge:false,wheel:false};
        crowd[id].path=[];seat(t,crowd);
        record(t,'同车出发 · 邀'+t.people[id].name+'上车');
    },save);
}
export function disembark(t,crowd,cars,clear,save){
    const r=t.passenger;
    if(!r||cars.index!==r.car||Math.abs(cars.speed)>1.05)return '请先刹车停稳';
    const id=r.id,p=t.people[id],c=t.cars[r.car];
    const pair=pairExit(c,wrap,q=>clear(q)&&crowd.every((n,i)=>i===id||dist(n,q)>.72));
    if(!pair)return '车旁站不下两个人，请换个位置';
    const [driver,guest]=pair;
    const ok=change(t,crowd,id,()=>{
        // Leave the vehicle anchored at its stop. Only actual motion earns a journey.
        delete t.passenger;
        cars.leave(driver);Object.assign(crowd[id],guest,{path:[],goal:'',walking:false,rest:0,ang:Math.atan2(wrap(driver.x-guest.x),wrap(driver.z-guest.z))});
        p.roadStop={...guest,at:t.time};
        if(r.meters>=3)p.lastTrip={car:r.car,from:r.from,to:xy(c),meters:r.meters,bridge:r.bridge,wheel:r.wheel};
        record(t,'同车下车 · 和'+p.name+'一起下车');
        const e=t.story.events.at(-1);if(e.seen)e.seen=e.seen.filter(i=>i!==id);
        if(r.meters<3)record(t,'同车不足三米便下车，未完成出游',p.name,id);
    },save);
    if(!ok){cars.enter(r.car);return '未能保存，仍在车上，请重试下车'}
}
