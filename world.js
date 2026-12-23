import {validRoom} from './rooms.js';
import {terrace,solid,parks} from './plazas.js';
import {checkStory} from './story.js';
import {checkTrade,shopping} from './market.js';
import {plots,quarters,front,generatedLot,blueprints,cell,borough} from './quarters.js';
export {plots};
import {items,sizes} from './design.js';
import {residentStyle} from './catalog.js';
import {validDNA,looks} from './appearance.js';
import {residents,routine} from './cast.js';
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
export const bridges=[-48,-33,-19,0,19,33];
export const deck=x=>x===0?4.65:2.65;
export const water=z=>cell(z)< -26.2||cell(z)>42.6;
export function land(x,z,margin=0){
    if(terrace(x,z,margin))return true;
    x=cell(x);z=cell(z);
    if(z>=-26.2+margin&&z<=42.6-margin)return true;
    return bridges.some(a=>Math.abs(cell(x-a))<=deck(a)-margin);
}
export function createTown(){
    return {v:1, time:980,player:{x:-31.28,z:-18.66},people:residents.map(([name,job,trait,line],i)=>({
        name,job,trait,line,color:i%12,...residentStyle(i),ink:[9,6,7,9,0,9,6][i%7],bond:0,log:[],
    })),shops:plots.map((p,i)=>i>=18?generatedLot(i):({name:titles[i],kind:[0,1,2,3,4,6,7,5,5,7,5,5,5,5,5,5,5,6][i],
        floors:[2,3,2,2,3,4,3,2,3,2,4,3,2,3,4,3,2,3][i],color:[0,1,4,2,3,0,2,1,5,0,3,2,0,1,5,4,2,3][i]})),
        props:[{kind:0,x:5,z:-24,color:6},{kind:2,x:-5,z:-24,color:2}]};
}
export function activity(t,i){
    const trip=t.people[i].errand;
    if(shopping(t,t.people[i])||(t.market?.enabled&&trip&&trip.item==null&&((trip.until-Math.floor(t.time)+1440)%1440)<=24)){
       const [x,z]=plots[trip.lot];
       return {x,z:z+front(trip.lot)*(sizes[trip.lot][1]/2+1.55),loc:t.shops[trip.lot].name,what:trip.item==null?'购物':'正前往商店'};
    }
    if(t.lore){
        const p=t.people[i],sites=p.sites||[];
        const s=sites[(Math.floor(t.time/360)+i)%sites.length];
        const x=(s?.x??0)+(i%5-2)*.57,z=(s?.z??(i%8)*3)+(Math.floor(i/5)%5-2)*.41;
        return {loc:s?(t.shops[s.lot]?.name||s.name):'街区',what:s?'附近活动':'散步',...safePoint(x,z)};
    }
    if(i>=6&&(i+Math.floor(t.time/180))%4===0){
        const a=parks[(Math.floor(i/4)+Math.floor(t.time/180))%parks.length];
        return {...a.entry,x:a.entry.x+(i%2?2.3:-2.3),loc:a.name,what:'游园'};
    }
    if(i>=6){
        const lot=18+((i-6)*17+Math.floor(t.time/360)*13)%(plots.length-18);
        const [x,z]=plots[lot];
        return {x,z:z+front(lot)*(sizes[lot][1]/2+1.55),loc:t.shops[lot].name,what:'附近活动'};
    }
    const r=routine(i,t.time/60);
    const slot=r.place;
    const mark=[[-2,-24],[15,-24],[-10,-3],[10,-3],[-10,3],[10,3],[-26,-3],[3,-24]][slot];
    const loc=slot>=2 && slot<=6?t.shops[slot-2].name:['灯塔','海岸步道','','','','','','码头'][slot];
    const what=slot>=2&&slot<=6&&t.shops[slot-2].kind!==slot-2?'逛街':r.activity;
    return {loc,what,x:mark[0]+((i*7%11)-5)*.81,z:mark[1]+(i%3-1)*.52};
}
export function blocked(x,z,mx,mz){
    const start=borough(x,z)*18;
    for(let i=start;i<start+18;i++){
        const [a,b]=plots[i];
        if(Math.abs(x-a)<sizes[i][0]/2+mx&&Math.abs(z-b)<sizes[i][1]/2+mz)return true;
    }
    return false;
}
export function free(x,z){
    return x>=-half&&x<half&&z>=-half&&z<half&&Number.isFinite(x)&&Number.isFinite(z)&&land(x,z,.29)&&
        !blocked(x,z,.5,1)&&!solid(x,z,.24);
}
export function safePoint(x,z){
    x=wrap(x);z=wrap(z);
    if(free(x,z))return {x,z};
    for(let i=1;i<=20;i++) for(let [a,b] of [[0,i],[0,-i],[i,0],[-i,0]]){
        const q=local(x+a,z+b);if(free(q.x,q.z))return q;
    }
    return {x:0,z:0};
}
export function validate(t){
    if(t?.v===1&&Array.isArray(t.shops)&&t.shops.length===18){
        t.shops=t.shops.concat(plots.slice(18).map((_,j)=>generatedLot(j+18,t.lore?.name)));
    }
    const n=(v,m)=>Number.isInteger(v)&&v>=0&&v<m;
    const s=(v,len)=>typeof v==='string'&&v.length<=len;
    if(t?.v!==1||!Number.isFinite(t.time)||t.time<0||t.time>=1440||!free(t.player?.x,t.player?.z)||
        !Array.isArray(t.people)||t.people.length<1||t.people.length>60||
        !Array.isArray(t.shops)||t.shops.length!==plots.length||!Array.isArray(t.props)||t.props.length>500||
        !t.people.every(p=>s(p.name,16)&&p.name.trim()&&s(p.job,24)&&s(p.trait,120)&&s(p.line,100)&&n(p.color,12)&&n(p.hair,5)&&n(p.ink,12)&&n(p.bond,101)&&Array.isArray(p.log)&&p.log.length<=8&&p.log.every((q,i)=>s(q,i%2?2400:400)))||
        !t.shops.every(b=>(b.interior===undefined||validRoom(b.interior))&&s(b.name,16)&&b.name.trim()&&n(b.kind,8)&&(b.theme===undefined||n(b.theme,13))&&(b.model===undefined||n(b.model,blueprints.length))&&n(b.color,12)&&n(b.floors,6)&&b.floors>0)||
        !t.props.every(p=>n(p.kind,objects.length)&&n(p.color,12)&&free(p.x,p.z))) throw Error('世界卡格式或数值不正确');
    checkTrade(t);checkStory(t);
    if(t.people.some(p=>p.errand?.item!=null&&!free(p.errand.x,p.errand.z)))throw Error('购物起点错误');
    if(t.region!==undefined&&(!Array.isArray(t.region)||t.region.length!==2||!t.region.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<1e9)))throw Error('无效街区');
    if(t.cars!==undefined&&(!Array.isArray(t.cars)||t.cars.length!==3||!t.cars.every(c=>c&&free(c.x,c.z)&&Number.isFinite(c.r))))throw Error('车辆位置无效');
    if(t.indoor!==undefined&&!n(t.indoor,plots.length))throw Error('店铺位置无效');
    if(t.drink!==undefined&&!s(t.drink,16))throw Error('饮品无效');
    if(t.avatar!==undefined){
        const a=t.avatar;
        if(!a||!s(a.name,16)||!n(a.color,12)||!n(a.ink,12)||!n(a.hair,5)||!n(a.look,looks.length)||!validDNA(a.dna))throw Error('玩家造型无效');
    }
    if(t.people.some(p=>!validDNA(p.dna)||(p.look!==undefined&&!n(p.look,looks.length))))throw Error('居民服装无效');
    if(t.people.some(p=>p.status!==undefined&&!s(p.status,240)))throw Error('居民近况格式不正确');
    if(t.lore){
        const pin=a=>a&&s(a.name,16)&&free(a.x,a.z)&&(a.lot===undefined||n(a.lot,plots.length));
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
