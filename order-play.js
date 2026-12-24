import {wingAt,wings,nearPost,effects} from './relay.js';
import {record} from './story.js';
import {keep,captions} from './keepsakes.js';
import {ration} from './market.js';
import {lampPath,lampStep} from './lantern.js';

const onsite=(t,crowd,r)=>t.people.flatMap((_,i)=>wingAt(crowd[i])===r&&nearPost(t.player,crowd[i],3)?[i]:[]);
export function enact(t,crowd,d,id,mask,save){
 if(!d||d!==t.atlas?.relay||d.phase!==2||d.executed||Number.isInteger(t.indoor)||wingAt(t.player)!==d.route)return false;
 const r=d.route,locals=onsite(t,crowd,r);
 if((r&&mask!==15)||id!==-1&&!locals.includes(id))return false;
 const people=r?[]:id<0?[t.player]:[t.player,t.people[id]];
 const qty=people.length===1?2:1;
 if(people.some(p=>(p.bag?.[ration]||0)+qty>999))return false;
 const berth=t.atlas.berth;if(r)delete t.atlas.berth;
 const bags=people.map(p=>p.bag),old=t.atlas.ordersDone,story=structuredClone(t.story);
 t.atlas.ordersDone=(old||0)|(1<<r);d.executed=true;
 for(const p of people)p.bag={...p.bag,[ration]:(p.bag?.[ration]||0)+qty};
 record(t,'探索 · '+wings[r]+' · '+(r?'在四盏已亮的渡灯下引船靠岸':'开启粮棚，发出两份米包'));
 t.story.events.at(-1).seen=locals.filter(i=>i!==id);
 if(id>=0){
   const k=r?'渡灯':'领米';
   record(t,captions[k],t.people[id].name,id);keep(t,id,k);
 }
 if(save())return true;
 if(berth)t.atlas.berth=berth;
 delete d.executed;
 if(old===undefined)delete t.atlas.ordersDone;else t.atlas.ordersDone=old;
 t.story=story;
 people.forEach((p,i)=>{if(bags[i]===undefined)delete p.bag;else p.bag=bags[i]});
 return false;
}
export function orderPanel(app,game,ui,again){
 const {open,button,el,notify,talk,inventory,close,save}=ui;
 const t=app.t,d=t.atlas.relay,r=d.route;
 let mask=0;
 open(r?'东驿廊 · 四盏渡灯':'西驿廊 · 两份仓粮',again);
 function commit(id){
   if(t!==app.t||game.inside||game.driving||!enact(t,game.crowd,d,id,mask,save))return notify('未执行，请检查位置、背包容量和存档空间');
   open(r?'渡船靠岸':'仓粮已发',again);game.facePier();
   el('p',effects[r]+'。');
   if(!r)el('small',id<0?'你领取了两份驿仓米包。':'你和'+t.people[id].name+'各领了一份驿仓米包。');
   if(id>=0)button('和'+t.people[id].name+'聊聊',()=>talk(id,r?'刚才我们一起引船时，你看到了什么？':'刚分的米，你准备怎么用？'),'gold');
   button(r?'看渡船':'看粮棚',close);
   if(!r)button('查看旅行背包',()=>inventory());
 }
 const offer=()=>{
   const ids=onsite(t,game.crowd,r);
   for(const id of ids)button((r?'和':'分一份给')+t.people[id].name+(r?'一起引船':'')+' · #'+(id+1),()=>commit(id),'gold');
   button(r?'独自引船靠岸':'自己领取两份',()=>commit(-1),ids.length?'':'gold');
   if(!ids.length)el('small','身边暂无同廊居民。等人到场后可再来。');
 };
 if(!r){
   el('p','凭这张回执领两份驿仓米包。可以分给身旁一人，每张回执只能领一次。');
   el('div','米　　米','rice-seals');offer();return;
 }
 el('small','点一盏会切换它和左右邻灯。把四盏都点亮，再引船靠岸。');
 const row=el('div','','ferry-row'),tip=el('p',''),tools=el('div','','flex');
 const lamps=[0,1,2,3].map(i=>button('',()=>{mask=lampStep(mask,i);refresh()},'',row));
 button('提示一步',()=>{tip.textContent='试试从左数第 '+(lampPath(mask)[0]+1)+' 盏。'},'',tools);
 button('重置',()=>{mask=0;refresh()},'',tools);
 function refresh(){
    lamps.forEach((b,i)=>{
      const lit=!!(mask&(1<<i));
      b.textContent=(i+1)+' '+(lit?'亮':'暗');b.classList.toggle('burn',lit);
      b.setAttribute('aria-pressed',String(lit));b.disabled=mask===15;
    });
    tip.textContent=mask===15?'灯阵已齐，选好引船人再发信号。':'试灯中，尚未向渡船发信号。';
    if(mask===15){tools.remove();offer()}
 }
 refresh();
}
