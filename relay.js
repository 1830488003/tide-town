import {banks,bankAt,waiting,validBerth} from './banks.js';
import {piers} from './piers.js';
function drumSignal(route,beats){
  if(typeof route!=='number'||typeof beats!=='string'||(route!==0&&route!==1))return -1;
  var target=route===0?'SSL':'LSL';
  if(beats===target)return 3;
  if(beats===target.slice(0,beats.length)&&beats.length<3)return beats.length;
  return -1;
}

export {drumSignal};
export const tower=piers[1],wings=['西驿廊','东驿廊'],letters=['开仓放粮','点灯迎渡'],codes=['短短长','长短长'];
export const office=r=>({x:tower.x+(r?4:-4),z:tower.z+12});
export const nearPost=(p,q,d=1.75)=>!!p&&Math.hypot(p.x-q.x,p.z-q.z)<d;
export const wingAt=p=>wings.findIndex((_,r)=>nearPost(p,office(r)));
export const willing=p=>p&&p.homeCity===1&&!p.date&&!p.errand&&!p.sites?.length;
export function validRelay(t,free){
 if(!validBerth(t))return false;
 const d=t.atlas.relay,done=t.atlas.ordersDone;
 if(done!==undefined&&(!Number.isInteger(done)||done<1||done>3||t.atlas.shifts?.[1]!=='长'))return false;
 if(d===undefined)return true;
 if(!d||typeof d!=='object'||Array.isArray(d)||t.atlas.shifts?.[1]!=='长'||![0,1].includes(d.route)||![0,1,2].includes(d.phase)||!Number.isInteger(d.id)||d.id< -1||d.id>=t.people.length)return false;
 if(d.executed!==undefined&&(d.executed!==true||d.phase!==2||!(done&(1<<d.route))))return false;
 if(d.id===-1&&d.phase===0)return false;
 return d.id>=0&&d.phase<2?Number.isFinite(d.x)&&Number.isFinite(d.z)&&free(d.x,d.z,t.atlas):d.x===undefined&&d.z===undefined;
}
export function assignment(t,i){
 const rest=waiting(t,i);if(rest)return rest;
 const d=t.atlas?.relay;
 if(d?.phase===2&&d.id===i&&willing(t.people[i])&&!t.lore&&t.time>=360&&t.time<1080){
    const q=office(d.route);
    return {x:q.x+(d.route ? .61 : -.61),z:q.z+.65,loc:wings[d.route],what:d.executed?(d.route?'照看渡灯':'整理粮袋'):'守候回执',duty:'relay'};
 }
 if(!d||d.phase===2||d.id!==i||!willing(t.people[i])||t.lore)return;
 return d.phase===0?{x:tower.x-.95,z:tower.z+.45,loc:tower.name,what:'听鼓领信',duty:'relay'}:
    {...office(d.route),loc:wings[d.route],what:'递交封信',duty:'relay'};
}
export function receipt(d){
 return wings[d.route]+' · '+letters[d.route]+'令 · '+['鼓令已发，驿使尚未领信','携信途中，尚未签收',d.executed?'驿信已签收，本令已执行':'驿信已签收，回执已挂起，本令待执行'][d.phase];
}
export function relayFacts(t,i,pos){
 const d=t.atlas?.relay,out=[];
 const site=wingAt(pos),side=bankAt(pos);
 if(side>=0&&(t.atlas.ordersDone&2))out.push('现场可见 · '+banks[side]+((t.atlas.berth?.side??0)===side?'有船停靠，单凭船位无法判断谁乘过船':'此处没有停船'));
 if(site>=0&&t.atlas.ordersDone&(1<<site))out.push((site?'现场可见（无法看出谁点灯或引船）':'现场可见（不推断操作者或谁领过粮）')+' · '+(site&&t.atlas.berth?.side?'东驿廊四盏渡灯齐明':effects[site]));
 if(!d)return out;
 if(i===d.id&&d.phase<2)out.push('当前这封驿信（与过去的回执分开） · '+(d.phase?'我已在鼓楼领到送往'+wings[d.route]+'的封信，尚未交付':'我听见了'+codes[d.route]+'的鼓令，要去承天鼓楼领信，还未领到'));
 if(nearPost(pos,office(d.route))&&d.phase===2)out.push('眼前告示（无法看出送信人） · '+receipt(d));
 return out;
}

export const effects=['西驿廊的粮棚已开，架上摆着米包','东驿廊四盏渡灯齐明，渡船已经靠岸'];
export const publicWorks=a=>effects.map((e,r)=>r&&a.berth?.side?'东驿廊四灯齐明，渡船停在鼓楼北埠':e).filter((_,r)=>a.ordersDone&(1<<r));
