import {ridgeLevel,ridgeStrips} from './ridge.js';
import {quarters,borough,cell} from './quarters.js';
import {shoreDuty,shoreJob} from './duty.js';

// Local rectangles [west,east,north,south]. Adjacent sections overlap for
// pedestrian clearance. The bank end extends past the collision margin.
function pier(i,name,rects,x,z,tint){
 const [dx,dz]=quarters[i];
 return {i,name,rects,dx,dz,x:x+dx,z:z+dz,tint};
}
export const piers={
 2:pier(2,'缺环中转场',[[-12.5,-9.5,-32,-25.5],[-15.6,-6.4,-33,-30],[-15.6,-12.9,-41,-31],[-9.1,-6.4,-41,-31],[-15.6,-6.4,-44,-39]],-11,-41,'#bc7438'),
 3:pier(3,'西岸调度站',[[-27.6,-24.4,-31,-25.5],[-30,-22,-34,-29],[24.4,27.6,-31,-25.5],[22,30,-34,-29]],-26,-31,'#28667d'),
 1:pier(1,'承天鼓楼',[[9.5,12.5,-43,-25.5],[6,16,-32,-29],[6,8.3,-43,-30],[13.7,16,-43,-30],[6,16,-45,-40]],11,-42.5,'#b9412a'),
 7:pier(7,'凌云台',[[-15.5,-12.5,-34,-25.5],[-15.5,-6.5,-34.5,-31.5],[-9.5,-6.5,-40,-32],[-15.5,-6.5,-40.5,-37.5],[-15.5,-12.5,-45,-38],[-15.5,-10.5,-46.5,-43.5]],-13,-45,'#388476'),
 6:pier(6,'折墙泵站',[[-40,-36.5,-34,-25.5],[-44.5,-36.5,-35.5,-31],[-44.5,-40.5,-43,-32]],-42.5,-41,'#6a716b'),
 8:pier(8,'双汊渔排',[[24.5,27.5,-34,-25.5],[22,30,-35,-32],[22,25,-40,-33],[27,30,-44,-33]],28.5,-42,'#ab673a')
};
export const eastStation={...piers[3],x:piers[3].dx+26,name:'东岸接驳站'};
export const terminals=[...Object.values(piers),eastStation];
export const stationAt=(a,x)=>a?.i===3&&cell(x)>0?eastStation:a;
// Only the centre of each platform accepts a departure. The entrance
// still belongs to the same station for signs, story and walking directions.
export function terminalAt(p){
 const a=stationAt(pierAt(p.x,p.z),p.x);
 if(a&&Math.hypot(p.x-a.x,p.z-a.z)<1.9)return a;
}
export function pierAt(x,z,m=0){
 const a=piers[borough(x,z)];if(!a)return;
 x=cell(x);z=cell(z);
 if(a.rects.some(([l,r,n,s])=>x>=l+m&&x<=r-m&&z>=n+m&&z<=s-m))return a;
}
export function rails(zone,z,l,r){
 const mouth=piers[zone]?.rects[zone===3&&l>0?2:0];
 return z<0&&mouth&&l<mouth[0]&&r>mouth[1]?[[l,mouth[0]],[mouth[1],r]]:[[l,r]];
}
export const ridge=ridgeStrips(piers[7].rects);
export function elevation(t,x,z){
 return t.atlas&&pierAt(x,z)?.i===7?ridgeLevel(cell(z)):0;
}
// Pick the closest sheet of the incline before testing flat ground or buildings.
export function ridgeHit(ray,near){
 const o=ray.origin,d=ray.direction,a=piers[7];
 const cx=near(a.dx-11,o.x)+11,cz=near(a.dz-36,o.z)+36;
 let hit=Infinity;
 for(const q of ridge){
   const k=Math.tan(q.rx),den=d.y+k*d.z;
   if(den>=-1e-6)continue;
   const u=(q.y-o.y-k*(o.z-cz-(q.n+q.s)/2))/den;
   if(u<=0||u>=hit)continue;
   const x=o.x+u*d.x-cx,z=o.z+u*d.z-cz;
   if(x>=q.l&&x<=q.r&&z>=q.n&&z<=q.s)hit=u;
 }
 return hit;
}
const gateShift=['嵌入最后一齿','界门开启，可以穿往已到访的城市','7 点至 23 点'];
export const shifts={
 '内圈 +1':gateShift,'中圈 +1':gateShift,'外圈 +1':gateShift,
 '切到高轨':['放行东西线','东西线开通，可乘高轨列车往返两岸','6 点至 22 点'],
 '长':['加盖驿印','驿路开通，鼓楼两廊升起驿旗','6 点至 18 点'],
 '中铃':['引风入阵','风阵已通，可在山脚与凌云台之间往返','5 点至 19 点'],
 '净水站':['打开滤池阀门','两道水流注入沉淀池','8 点至 12 点'],
 '急救诊所':['挂起急救包','急救雨棚下备好了药箱','8 点至 12 点'],
 '关卡照明':['对准探照灯','两盏探照灯转向关口','18 点至 22 点'],
 '收网':['把鱼获挂上晒架','渔排上晾起一排银鱼','6 点至 11 点半']
};
const standby={1:'长',2:'外圈 +1',3:'切到高轨',7:'中铃'};
export function dutyAt(t,i,minute){
 const p=t.people[i],orders=t.atlas.results;
 if(p.homeCity===1&&t.lore&&t.atlas.relay)return;
 if(p.homeCity===6&&!t.atlas.shifts?.[6])return;
 // Only the built-in tour staffs its trailheads before an order arrives.
 // Imported residents retain their book's daily routine until the player acts.
 const waiting=!t.lore&&!orders?.[p.homeCity]&&Object.hasOwn(standby,p.homeCity);
 const jobs=waiting?standby:orders,code=shoreDuty(p,minute,jobs);
 if(!code||t.people.findIndex(q=>shoreDuty(q,minute,jobs)===code)!==i)return;
 const a=piers[p.homeCity];
 if(waiting&&code==='gate')return {x:a.dx-14.2,z:a.dz-32,loc:'西侧环道',what:'核对名册'};
 if(waiting&&code==='rail')return {x:a.dx-25,z:a.dz-27,loc:'调度站入口',what:'检查道岔'};
 if(t.atlas.shifts?.[p.homeCity]){
   if(code==='gate'&&minute%60>=30)return {duty:code,x:a.dx-7.7,z:a.dz-34,loc:'东侧环道',what:'引导过境'};
   if(code==='rail'&&Math.floor((minute-360)/240)%2===1)return {duty:code,x:eastStation.x+2.25,z:eastStation.z-.4,loc:eastStation.name,what:'检查到站列车'};
 }
 if(waiting)return code==='relay'?{x:a.dx+10.3,z:a.dz-30.5,loc:'御道驿站',what:'候令'}:
    {x:a.dx-14.75,z:a.dz-25.75,loc:'山脚风阵',what:'守候山铃'};
 if(code==='relay'&&t.atlas.shifts?.[1]&&minute%60>=30){
   const east=minute%120>=60;
   return {duty:code,x:a.dx+(east?15:7),z:a.dz-30.5,loc:east?'东驿廊':'西驿廊',what:'递送驿信'};
 }
 if(code==='rail'||code==='gate')return {duty:code,x:a.x-2.25,z:a.z-.4,loc:a.name,what:shoreJob(code)};
 return {duty:code,x:a.x-.72,z:a.z+.7,loc:a.name,what:shoreJob(code)};
}
export function validShifts(a){
 const v=a.shifts;
 return v===undefined||!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.entries(v).every(([i,s])=>Object.hasOwn(piers,i)&&a.results?.[i]===s&&Object.hasOwn(shifts,s));
}
