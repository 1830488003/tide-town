import {millWork,validMill} from './mill.js';
import {flightDuty,validFlight} from './flight.js';
import {skyWatch,validSky} from './sky.js';
import {keeper,validScore} from './chimes.js';
import {assignment,validRelay} from './relay.js';
import {netKeeper,validHaul} from './tide.js';
import {response} from './power.js';
import {validPort,portShift} from './port.js';
import {schoolPlan,validCampus} from './campus.js';
import {validMoon,moonKeeper} from './moon.js';
import {pierAt,dutyAt,validShifts,elevation} from './piers.js';
import {validResults} from './city-play.js';
import {validDate} from './appointment.js';
import {validRoom} from './rooms.js';
import {terrace,solid,parks} from './plazas.js';
import {checkStory} from './story.js';
import {checkTrade,shopping} from './market.js';
import {plots,quarters,front,generatedLot,blueprints,cell,borough} from './quarters.js';
export {plots};
import {items,sizes} from './design.js';
import {residentStyle} from './catalog.js';
import {validDNA,looks} from './appearance.js';
import {dayPlan} from './plans.js';
import {oldPlots} from './quarters.js';
import {residents} from './cast.js';
export const colors=['#e77854','#249e94','#eeaf46','#718bd0','#d685a1','#83af62','#805f55','#dbc9ab','#f4f1de','#37435c','#ae83c5','#6ed2de'];
export const paint=['珊瑚红','湖绿','暖黄','海蓝','樱粉','草绿','栗棕','米色','白色','黑色','紫色','天蓝'];
export const shops=['书店','咖啡馆','花店','面包房','唱片店','住宅','旅馆','餐厅'];
export const objects=items;
export const styles=['短发','长发','丸子头','卷发','帽子'];
// Original plot IDs are the first 18 entries.
// [[-12,-10],[12,-10],[-12,10],[12,10],[-26,-10],[26,-10],[-26,10],[26,10],[-40,-10],[40,-10],[-40,10],[40,10],[-40,30],[-26,30],[-12,30],[12,30],[26,30],[40,30]];
const titles=['潮汐书屋','蓝湾咖啡','岛上花店','麦浪烘焙','浪花唱片','白帆旅馆','渔人餐厅','向阳公寓','风见屋','落日食堂','盐町小屋','青岚公寓','柠檬屋','薄荷公寓','海角之家','晴空公寓','山茶小屋','月光旅店'];
export const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
// Canonical save coordinates occupy one tile. For every local query use its closest image.
export const span=288, half=span/2;
export const wrap=v=>v>=-half&&v<half?v:v-span*Math.floor((v+half)/span);
export const near=(v,origin)=>origin+wrap(v-origin);
export const local=(x,z)=>({x:wrap(x),z:wrap(z)});
export const dist=(a,b)=>Math.hypot(wrap(a.x-b.x),wrap(a.z-b.z));
// Reach must account for the difference between a bridge and a path above it.
export const reachDistance=(t,a,b)=>{
    const flat=dist(a,b);
    if(!t.atlas)return flat;
    const dy=elevation(t,a.x,a.z)-elevation(t,b.x,b.z);
    return dy?Math.hypot(flat,dy):flat;
};
export const bridges=[-48,-33,-19,0,19,33];
export const deck=x=>x===0?4.65:2.65;
export const water=z=>cell(z)< -26.2||cell(z)>42.6;
export function land(x,z,margin=0,atlas=false){
    if(atlas&&pierAt(x,z,margin))return true;
    if(terrace(x,z,margin))return true;
    x=cell(x);z=cell(z);
    if(z>=-26.2+margin&&z<=42.6-margin)return true;
    return bridges.some(a=>Math.abs(cell(x-a))<=deck(a)-margin);
}
export function createTown(){
    return {v:1, layout:2, time:980,player:{x:-31.28,z:-18.66},people:residents.map(([name,job,trait,line],i)=>({
        name,job,trait,line,color:i%12,...residentStyle(i),ink:[9,6,7,9,0,9,6][i%7],bond:0,log:[],
    })),shops:plots.map((p,i)=>i>=18?generatedLot(i):({name:titles[i],kind:[0,1,2,3,4,6,7,5,5,7,5,5,5,5,5,5,5,6][i],
        floors:[2,3,2,2,3,4,3,2,3,2,4,3,2,3,4,3,2,3][i],color:[0,1,4,2,3,0,2,1,5,0,3,2,0,1,5,4,2,3][i]})),
        props:[{kind:0,x:5,z:-24,color:6},{kind:2,x:-5,z:-24,color:2}]};
}
export function activity(t,i){
    if(t.passenger&&t.passenger.id===i)return {x:t.player.x,z:t.player.z,loc:'副驾驶座',what:'与玩家同车'};
    const stop=t.people[i].roadStop;
    if(stop&&!t.people[i].date&&!t.people[i].errand&&(t.time-stop.at+1440)%1440<24)
        return {x:stop.x,z:stop.z,loc:'下车处',what:'下车后在路边短暂停留',roadStop:true};
    const date=t.people[i].date;
    if(date&&!shopping(t,t.people[i])){
        const [x,z]=plots[date.lot];
        return {x,z:z+front(date.lot)*(sizes[date.lot][1]/2+1.55),lot:date.lot,loc:t.shops[date.lot].name,what:date.met!==undefined?'与玩家相聚':date.arrived?'等候玩家':'前往约定地点'};
    }
    const trip=t.people[i].errand;
    if(shopping(t,t.people[i])||(t.market?.enabled&&trip&&trip.item==null&&((trip.until-Math.floor(t.time)+1440)%1440)<=24)){
       const [x,z]=plots[trip.lot];
       return {x,z:z+front(trip.lot)*(sizes[trip.lot][1]/2+1.55),loc:t.shops[trip.lot].name,what:trip.item==null?'购物':'正前往商店'};
    }
    const p=t.people[i],minute=Math.floor(t.time),cache=daily.get(p);
    if(t.atlas){const shift=assignment(t,i)||netKeeper(t,i,minute)||response(t,i,minute)||portShift(t,i,minute)||schoolPlan(t,i,minute)||moonKeeper(t,i,minute)||keeper(t,i,minute)||flightDuty(t,i,minute)||skyWatch(t,i,minute)||dutyAt(t,i,minute)||millWork(t,i,minute);if(shift)return shift;}
    if(cache?.minute===minute&&cache.shops===t.shops&&cache.i===i)return cache.value;
    const plan=dayPlan(p,i,minute,t.shops),site=p.sites?.filter(s=>s.lot==null);
    const pin=site?.length&&(!p.sites.some(s=>s.lot!=null)||plan.phase==='evening')&&plan.phase!=='rest'?site[Math.floor(minute/180)%site.length]:null;
    const [x,z]=plots[plan.lot],offset=((i*17)%7-3)*.44;
    const pos=pin?safePoint(pin.x+offset,pin.z,t.atlas):safePoint(x+offset,z+front(plan.lot)*(sizes[plan.lot][1]/2+1.65+.31*(i%2)));
    const value={...plan,...pos,loc:pin?.name||t.shops[plan.lot].name};
    if(pin){value.what='在附近停留';delete value.lot}
    daily.set(p,{minute,shops:t.shops,i,value});
    return value;
}
const daily=new WeakMap();
export function blocked(x,z,mx,mz){
    const start=borough(x,z)*18;
    for(let i=start;i<start+18;i++){
        const [a,b]=plots[i];
        if(Math.abs(x-a)<sizes[i][0]/2+mx&&Math.abs(z-b)<sizes[i][1]/2+mz)return true;
    }
    return false;
}
export function free(x,z,atlas=false){
    return x>=-half&&x<half&&z>=-half&&z<half&&Number.isFinite(x)&&Number.isFinite(z)&&land(x,z,.29,atlas)&&
        !blocked(x,z,.5,1)&&!solid(x,z,.24);
}
export function safePoint(x,z,atlas=false){
    x=wrap(x);z=wrap(z);
    if(free(x,z,atlas))return {x,z};
    for(let i=1;i<=20;i++) for(let [a,b] of [[0,i],[0,-i],[i,0],[-i,0]]){
        const q=local(x+a,z+b);if(free(q.x,q.z,atlas))return q;
    }
    return {x:0,z:0};
}
function migrateLayout(t){
    if(t?.v!==1||t.layout!==undefined||!Array.isArray(t.shops)||!Array.isArray(t.people)||!Array.isArray(t.props))return;
    const relocate=(o,site=false)=>{
        if(!o||!Number.isFinite(o.x)||!Number.isFinite(o.z)||Math.max(Math.abs(o.x),Math.abs(o.z))>half)return;
        if(site&&Number.isInteger(o.lot)&&plots[o.lot]){
            const [x,z]=plots[o.lot];
            Object.assign(o,safePoint(x,z+front(o.lot)*(sizes[o.lot][1]/2+1.55)));
        }else if(!free(o.x,o.z)&&land(o.x,o.z,.29)){
            const i=oldPlots.findIndex(([x,z],i)=>Math.abs(x-o.x)<sizes[i][0]/2+.5&&Math.abs(z-o.z)<sizes[i][1]/2+1);
            if(i<0)Object.assign(o,safePoint(o.x,o.z));
        }
    };
    relocate(t.player);
    t.props.forEach(o=>relocate(o));
    if(Array.isArray(t.cars))t.cars.forEach(o=>relocate(o));
    if(Array.isArray(t.lore?.pins))t.lore.pins.forEach(o=>relocate(o,true));
    for(const p of t.people){
        relocate(p?.errand);
        if(Array.isArray(p?.sites))p.sites.forEach(s=>relocate(s,true));
    }
    t.layout=2;
}
export function validate(t){
    if(t&&typeof t==='object')delete t._tideNote; // Storage-only, never import or export chat consent.
    migrateLayout(t);
    if(t?.v===1&&Array.isArray(t.shops)&&t.shops.length===18){
        t.shops=t.shops.concat(plots.slice(18).map((_,j)=>generatedLot(j+18,t.lore?.name)));
    }
    const n=(v,m)=>Number.isInteger(v)&&v>=0&&v<m;
    const s=(v,len)=>typeof v==='string'&&v.length<=len;
    if(t?.v!==1||!Number.isFinite(t.time)||t.time<0||t.time>=1440||!free(t.player?.x,t.player?.z,t.atlas)||
        !Array.isArray(t.people)||t.people.length<1||t.people.length>60||
        !Array.isArray(t.shops)||t.shops.length!==plots.length||!Array.isArray(t.props)||t.props.length>500||
        !t.people.every(p=>s(p.name,16)&&p.name.trim()&&s(p.job,24)&&s(p.trait,120)&&s(p.line,100)&&n(p.color,12)&&n(p.hair,5)&&n(p.ink,12)&&n(p.bond,101)&&Array.isArray(p.log)&&p.log.length<=8&&p.log.every((q,i)=>s(q,i%2?2400:400)))||
        !t.shops.every(b=>(b.interior===undefined||validRoom(b.interior))&&s(b.name,16)&&b.name.trim()&&n(b.kind,8)&&(b.theme===undefined||n(b.theme,13))&&(b.model===undefined||n(b.model,blueprints.length))&&n(b.color,12)&&n(b.floors,6)&&b.floors>0)||
        !t.props.every(p=>n(p.kind,objects.length)&&n(p.color,12)&&free(p.x,p.z,t.atlas))) throw Error('世界卡格式或数值不正确');
    for(const {date:d} of t.people)if(d!==undefined&&!validDate(d,plots.length))throw Error('见面约定无效');
    if(t.atlas!==undefined){
        const a=t.atlas;
        if(!a||!validMill(a)||!validFlight(a)||!validSky(a)||!validScore(a)||!validResults(a.results)||!validShifts(a)||!validRelay(t,free)||!validHaul(a)||!validPort(a)||!validCampus(a)||!validMoon(a)||!n(a.home,9)||!Array.isArray(a.visited)||a.visited.length>9||!a.visited.includes(a.home)||
           new Set(a.visited).size!==a.visited.length||a.visited.some(i=>!n(i,9)))throw Error('城市足迹无效');
    }
    if(t.people.some(p=>p.homeCity!==undefined&&!n(p.homeCity,9)))throw Error('居民所属城市无效');
    checkTrade(t);checkStory(t);
    if(t.people.some(p=>p.errand?.item!=null&&!free(p.errand.x,p.errand.z,t.atlas)))throw Error('购物起点错误');
    if(t.region!==undefined&&(!Array.isArray(t.region)||t.region.length!==2||!t.region.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<1e9)))throw Error('无效街区');
    if(t.cars!==undefined&&(!Array.isArray(t.cars)||t.cars.length!==3||!t.cars.every(c=>c&&free(c.x,c.z)&&Number.isFinite(c.r))))throw Error('车辆位置无效');
    const point=q=>q&&free(q.x,q.z,t.atlas),route=r=>r&&point(r.from)&&n(r.car,3)&&Number.isFinite(r.meters)&&r.meters>=0&&r.meters<=1e8&&typeof r.bridge==='boolean'&&typeof r.wheel==='boolean'&&(!r.wheel||r.bridge);
    const r=t.passenger;
    if(r!==undefined&&(!route(r)||r.to!==undefined||!n(r.id,t.people.length)||t.indoor!==undefined||!t.cars||dist(t.cars[r.car],t.player)>1e-5||t.people[r.id].date||t.people[r.id].errand||t.people[r.id].roadStop))throw Error('同车乘客或车辆位置无效');
    for(const p of t.people){
        const v=p.lastTrip,q=p.roadStop;
        if(v!==undefined&&(!route(v)||!point(v.to)||v.meters<3)||q!==undefined&&(!point(q)||!Number.isFinite(q.at)||q.at<0||q.at>=1440))throw Error('同车行程无效');
        if(q&&(p.date||p.errand||(t.time-q.at+1440)%1440>=24))delete p.roadStop;
    }
    if(t.indoor!==undefined&&!n(t.indoor,plots.length))throw Error('店铺位置无效');
    if(t.emptyCounter!==undefined&&t.emptyCounter!==t.indoor)delete t.emptyCounter;
    if(t.drink!==undefined&&!s(t.drink,16))throw Error('饮品无效');
    if(t.avatar!==undefined){
        const a=t.avatar;
        if(!a||!s(a.name,16)||!n(a.color,12)||!n(a.ink,12)||!n(a.hair,5)||!n(a.look,looks.length)||!validDNA(a.dna))throw Error('玩家造型无效');
    }
    if(t.people.some(p=>!validDNA(p.dna)||(p.look!==undefined&&!n(p.look,looks.length))))throw Error('居民服装无效');
    if(t.people.some(p=>p.status!==undefined&&!s(p.status,240)))throw Error('居民近况格式不正确');
    if(t.lore){
        const pin=a=>a&&s(a.name,16)&&free(a.x,a.z,t.atlas)&&(a.lot===undefined||n(a.lot,plots.length));
        const list=(a,k,p)=>Array.isArray(a)&&a.length<=k&&a.every(p);
        if(!s(t.lore.name,145)||!list(t.lore.pins,12,pin)||
           !list(t.lore.tasks,300,v=>v&&s(v.name,42)&&s(v.condition,95)&&s(v.who,20)&&s(v.id,42))||
           !list(t.lore.events,100,v=>v&&s(v.name,42)&&s(v.at,40))||
           !list(t.lore.rooms,100,v=>v&&s(v.name,42)&&s(v.at,42))||
           !t.people.every(p=>list(p.sites??[],30,pin)&&list(p.ties??[],8,v=>s(v,200))&&list(p.refs??[],12,v=>s(v,42))))
            throw Error('世界书场景数据无效');
    }
    return t;
}
