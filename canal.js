import {nearPost} from './relay.js';
import {record} from './story.js';
import {keep,captions} from './keepsakes.js';
import {passage} from './passage.js';
import {banks,landing,bankAt} from './banks.js';

export function eligible(t,crowd,i,side){
 const p=t.people[i];
 return Number.isInteger(i)&&!!p&&!p.date&&!p.errand&&!(t.atlas?.relay?.id===i&&t.atlas.relay.phase<2)&&bankAt(crowd[i])===side&&nearPost(t.player,crowd[i],3);
}
// Only a completed trip is written. The scene draws intermediate positions separately.
export function land(t,crowd,from,id,empty,save){
 const a=t.atlas,to=1-from;
 if(!(a?.ordersDone&2)||Number.isInteger(t.indoor)||![0,1].includes(from)||(a.berth?.side??0)!==from||
    bankAt(t.player)!==(empty?to:from)||id!==-1&&(empty||!eligible(t,crowd,id,from)))return false;
 const rests=a.disembarked,old=a.berth,story=structuredClone(t.story),origin={x:t.player.x,z:t.player.z};
 const guest=crowd[id],prior=guest&&{...guest};
 function seen(side,text){
    record(t,'探索 · '+banks[side]+' · '+text);
    const e=t.story.events.at(-1);
    e.place='朱雀京 · '+banks[side];
    e.seen=t.people.flatMap((_,j)=>j!==id&&bankAt(crowd[j])===side?[j]:[]);
 }
 if(!empty)seen(from,'在'+banks[from]+'登船离岸');
 a.berth={side:to};
 if(!empty)Object.assign(t.player,landing(to));
 if(guest){
    Object.assign(guest,landing(to,true),{path:[],goal:'',walking:false,rest:0});
    a.disembarked=[...(rests||[]).filter(r=>r.id!==id),{id,side:to,minute:t.time}];
 }
 seen(to,empty?'招来一艘空船停在'+banks[to]:'在'+banks[to]+'下船上岸');
 if(guest){
   const key=to?'北渡':'南渡';
   record(t,captions[key],t.people[id].name,id);keep(t,id,key);
 }
 if(save())return true;
 Object.assign(t.player,origin);t.story=story;
 if(old)a.berth=old;else delete a.berth;
 if(rests)a.disembarked=rests;else delete a.disembarked;
 if(guest){for(const k of Object.keys(guest))if(!(k in prior))delete guest[k];Object.assign(guest,prior);}
 return false;
}
export function ferryOptions(app,game,ui){
 const t=app.t,side=bankAt(t.player),a=t.atlas;
 if(!(a.ordersDone&2)||side<0)return;
 const {button,open,close,notify,save,talk,el}=ui,from=a.berth?.side??0,to=1-from,empty=side!==from;
 button(empty?'唤空船到'+banks[side]:'乘渡船去'+banks[to],()=>{
    if(empty)return start(-1);
    open(banks[from]+' → '+banks[to],()=>app.relay());
    el('small','水路约六秒。可邀同岸空闲居民同乘，下船后在岸边停留约十五个镇内分钟。');
    for(const [i,p] of t.people.entries())if(eligible(t,game.crowd,i,from))
       button('和'+p.name+'同乘 · #'+(i+1),()=>start(i),'gold');
    button('独自乘船',()=>start(-1));
 },'gold');
 function start(id){
   if(app.t!==t||app.sail||game.driving||game.inside||bankAt(t.player)!==side||id>=0&&!eligible(t,game.crowd,id,side))return;
   if(!save())return notify('未能保存出发位置，暂不离岸');
   close();app.panel=true;
   const dialog=document.createElement('dialog'),title=document.createElement('strong');
   dialog.className='railride canal';dialog.setAttribute('aria-label','朱雀京短渡');dialog.append(title);
   const add=(s,fn)=>{const b=document.createElement('button');b.textContent=s;b.onclick=fn;dialog.append(b)};
   add('取消行程',()=>finish(false));add('直接靠岸',()=>finish(true));
   document.body.append(dialog);document.body.classList.add('riding');dialog.showModal();
   dialog.oncancel=e=>{e.preventDefault();finish(false)};
   dialog.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();finish(false)}};
   const begin=performance.now(),ride=app.sail={id,empty,from,u:from,speed:0};let frame;
   function finish(ok){
      if(app.sail!==ride)return;
      cancelAnimationFrame(frame);delete app.sail;dialog.close();dialog.remove();document.body.classList.remove('riding');app.panel=false;
      if(!ok||app.t!==t)return;
      if(!land(t,game.crowd,from,id,empty,save))return notify('未能靠岸，已保留出发位置');
      if(id<0)game.facePier();
      open(banks[to]+' · '+(empty?'空船已到':'已下船'),close);
      if(id>=0){
         game.faceLanding(id);
         const name=t.people[id].name;
         if(ui.canChat)button('和'+name+'聊这段水路',()=>talk(id,'刚才这段水路，你还记得我们在哪儿下的船吗？'),'gold');
         else el('p','你和'+name+'从'+banks[from]+'同乘灯船，在'+banks[to]+'一起下船。');
      }
      button(empty?'上船选伴':'查看渡口',()=>app.relay());button('回到岸边',close);
   }
   function tick(){
      const sec=(performance.now()-begin)/1000;
      if(sec>=6)return finish(true);
      Object.assign(ride,passage(sec,!!from));
      const text=(empty?'空船驶向':banks[from]+' → ')+banks[to]+' · '+Math.ceil(6-sec)+' 秒';
      if(title.textContent!==text)title.textContent=text;
      frame=requestAnimationFrame(tick);
   }
   tick();
 }
}
