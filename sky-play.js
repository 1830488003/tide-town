import {platforms,skyAt,skyState,skyKey,stars,padAt} from './sky.js';
import {record} from './story.js';
import {keep,captions} from './keepsakes.js';
import {activity} from './world.js';
import {playCall} from './calls.js';

export function mayCross(t,crowd,id,side){
 const p=t.people[id];
 if(!Number.isInteger(id)||!p||skyAt(crowd[id])!==side||p.date||p.errand||p.sites?.length||t.atlas?.relay?.id===id&&t.atlas.relay.phase<2)return false;
 const plan=activity(t,id);
 return plan.skyPost===side||!!plan.phase&&/^(午间小聚|邻里走动|晚间休息|晚班前休息|闲逛)$/.test(plan.what);
}
export function clearPads(clear,paired){
 return [0,1].every(k=>clear(padAt(k))&&(!paired||clear(padAt(k,true))));
}
// Freeze at the launch point until both riders can disembark. Observers know only their own platform.
export function landSky(t,crowd,side,id,star,clear,save){
 const a=t.atlas,end=1-side;
 if(!a||Number.isInteger(t.indoor)||![0,1].includes(side)||![0,1].includes(star)||skyAt(t.player)!==side||
    id!==-1&&!mayCross(t,crowd,id,side)||!clearPads(clear,id!==-1))return false;
 const guest=crowd[id],before=guest&&{...guest},old=a.sky,story=structuredClone(t.story),start={...t.player};
 function witness(k,line){
   record(t,'探索 · '+platforms[k]+' · '+line);
   const e=t.story.events.at(-1);e.place=platforms[k];
   e.seen=t.people.flatMap((_,i)=>i!==id&&skyAt(crowd[i])===k?[i]:[]);
 }
 witness(side,'乘升降石离开'+platforms[side]);
 a.sky={star,end};Object.assign(t.player,padAt(end));
 if(guest)Object.assign(guest,padAt(end,true),{path:[],goal:'',rest:0,walking:false,ang:0});
 witness(end,'从空桥降到'+platforms[end]+'，此时桥上是'+stars[star]+'星图');
 if(guest){const key=skyKey(side,star);record(t,captions[key],t.people[id].name,id);keep(t,id,key);}
 if(save())return true;
 Object.assign(t.player,start);t.story=story;if(old)a.sky=old;else delete a.sky;
 if(guest){for(const k of Object.keys(guest))if(!(k in before))delete guest[k];Object.assign(guest,before);}
 return false;
}
export function skyPanel(app,game,ui,choices){
 const {open,close,notify,talk,button,el,save}=ui,t=app.t,side=skyAt(t.player),end=1-side;
 if(!t.atlas||side<0||game.inside||game.driving)return;
 open(platforms[side],close);el('p',skyState(t.atlas)+'。');
 el('small','乘升降石到桥心，转动星盘选一幅星图，再走到'+platforms[end]+'。取消或刷新会回到出发点。');
 t.people.forEach((p,id)=>{if(mayCross(t,game.crowd,id,side))button('邀'+p.name+'登桥 · #'+(id+1),()=>start(id),'gold')});
 button('独自登桥',()=>start(-1));
 if(!t.lore)el('small','塔楼守夜人通常在 14:00 至次日 02:00 巡守'+platforms[t.atlas.sky?.end??0]+'。');
 for(const c of choices)button(c.name,()=>{close();c.run()});
 function start(id){
   if(app.sky||app.t!==t||game.inside||game.driving||skyAt(t.player)!==side||id!==-1&&!mayCross(t,game.crowd,id,side))return;
   if(!clearPads(game.clearLane,id!==-1))return notify('升降石上有车或道具，请先移开');
   if(!save())return notify('未能保存出发位置');
   close();app.panel=true;
   const ride=app.sky={side,id,u:0,dial:0,star:-1},dialog=document.createElement('dialog');
   dialog.className='railride skyflight';dialog.setAttribute('aria-label','摘星廊');document.body.append(dialog);
   document.body.classList.add('riding');dialog.showModal();
   const add=(tag,text,fn)=>{const n=document.createElement(tag);n.textContent=text;dialog.append(n);if(fn)n.onclick=fn;return n};
   const action=(text,fn)=>add('button',text,fn);
   let frame,stage;
   function finish(ok){
     if(app.sky!==ride)return;
     cancelAnimationFrame(frame);delete app.sky;dialog.close();dialog.remove();document.body.classList.remove('riding');app.panel=false;
     if(!ok||app.t!==t)return;
     if(!landSky(t,game.crowd,side,id,ride.star,game.clearLane,save))return notify('未能落地，已保留出发位置和原星图');
     game.faceSky(end,true);open(platforms[end]+' · 已落地',close);document.body.classList.add('sky-result');
     el('p',(id>=0?'你和'+t.people[id].name:'你')+'从'+platforms[side]+'登桥，在桥心调出了'+stars[ride.star]+'星图。');
     if(id>=0&&ui.canChat)button('和'+t.people[id].name+'聊星图',()=>talk(id,'我们刚从哪边上桥，调出了什么星图？'),'gold');
     button('仰望星图',()=>{close();game.faceSky(end,true);notify('移动或拖动画面即可退出仰望');});button('再上桥',()=>app.skyPanel([]));
   }
   const cancel=()=>finish(false);
   dialog.oncancel=e=>{e.preventDefault();cancel()};
   dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancel()}};
   function align(){
      stage=1;ride.u=.5;dialog.replaceChildren();
      const status=add('strong','');status.setAttribute('aria-live','polite');
      const dial=add('div','');dial.className='sky-scale';
      for(const s of ['鲸','·','○','·','羽']){const d=document.createElement('span');d.textContent=s;dial.append(d)}
      const left=action('向左转',()=>turn(-1)),right=action('向右转',()=>turn(1));
      const done=action('点亮星图',()=>{if(stage===1&&ride.star>=0)travel(2)});action('取消行程',cancel);
      function turn(step){
        ride.dial=Math.max(-2,Math.min(2,ride.dial+step));
        ride.star=ride.dial===-2?0:ride.dial===2?1:-1;
        done.disabled=ride.star<0;left.disabled=ride.dial===-2;right.disabled=ride.dial===2;
        status.textContent=done.disabled?'左转到天鲸，右转到火羽':'已对准'+stars[ride.star]+' · 点亮后下桥';
        [...dial.children].forEach((el,i)=>el.classList.toggle('aim',i===ride.dial+2));
        if(step)playCall(9,done.disabled?'中':'高');
      }
      turn(0);left.focus();
   }
   function travel(leg){
      stage=leg;dialog.replaceChildren();add('strong',leg===0?'乘升降石前往桥心':stars[ride.star]+'星图 · 前往'+platforms[end]);
      const back=action('取消行程',cancel);
      // On short touch screens the dial confirmation and this new button can overlap.
      if(leg===2){back.disabled=true;setTimeout(()=>{if(back.isConnected)back.disabled=false},500)}
      const skip=action(leg===0?'直达桥心':'直接落地',next);
      const start=performance.now();
      function next(){if(stage!==leg||app.sky!==ride)return;cancelAnimationFrame(frame);if(leg===0)align();else finish(true)}
      function tick(now){if(app.sky!==ride||stage!==leg)return;const u=Math.max(0,(now-start)/4450);if(u>=1)return next();ride.u=(leg===0?0:.5)+u*.5;frame=requestAnimationFrame(tick)}
      frame=requestAnimationFrame(tick);skip.focus();
   }
   travel(0);
 }
}
