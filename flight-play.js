import {activity} from './world.js';
import {record} from './story.js';
import {keep} from './keepsakes.js';
import {lawn,launch,atLine,paperPose,windNow,winds,breeze,wings,flightKey,flightNotes,flightLine,lawnSign,offset,validFlight} from './flight.js';
export function canMeasure(t,crowd,id){
 const p=t.people[id];
 if(!Number.isInteger(id)||!p||!atLine(crowd[id])||p.date||p.errand||p.sites?.length||t.atlas?.relay?.id===id&&t.atlas.relay.phase<2)return false;
 const a=activity(t,id);
 return !!a.flight||!!a.phase&&/^(午间小聚|邻里走动|晚间休息|晚班前休息|闲逛)$/.test(a.what);
}
export function runwayClear(clear,g){
 for(let k=0;k<=80;k++){
  const p=paperPose(g,k/80);
  if(!clear({x:launch.x+p.x,y:p.y+.05,z:launch.z-p.z},g.wing,p))return false;
 }
 return true;
}
export function settleFlight(t,crowd,g,clear,save){
 const a=t.atlas,{wing,aim,wind,id}=g;
 if(!a||Number.isInteger(t.indoor)||!atLine(t.player)||wind!==windNow(a)||id!==-1&&!canMeasure(t,crowd,id))return false;
 const old=a.glider,next={wing,aim,wind,next:(winds.indexOf(wind)+1)%4,gold:!!old?.gold||offset(g)===0};
 if(!validFlight({glider:next})||!runwayClear(clear,g))return false;
 const story=structuredClone(t.story);
 a.glider=next;
 record(t,'探索 · '+lawn+' · 在'+flightLine(g));
 const e=t.story.events.at(-1);e.place=lawn;
 e.seen=t.people.flatMap((_,i)=>i!==id&&atLine(crowd[i])?[i]:[]);
 if(id!==-1){const key=flightKey(g);record(t,flightNotes[key],t.people[id].name,id);keep(t,id,key)}
 if(save())return true;
 if(old)a.glider=old;else delete a.glider;
 if(story)t.story=story;else delete t.story;
 return false;
}
export function flightPanel(app,game,ui,choices){
 const {open,close,notify,talk,button,el,save}=ui,t=app.t,a=t.atlas;
 if(!a||!atLine(t.player)||game.inside||game.driving)return;
 const wind=windNow(a);
 open(lawn+' · 放学试飞',close);el('p',lawnSign(a)+'。');
 el('small','看风向，选翼型，再瞄准 14 米外的金心。命中后挂起金翼旗。');
 const invited=()=>t.people.flatMap((p,i)=>canMeasure(t,game.crowd,i)?[i]:[]);
 for(const i of invited())button('请'+t.people[i].name+'测距 · #'+(i+1),()=>start(i),'gold');
 button('独自试飞',()=>start(-1));
 if(!t.lore)el('small','实验室助教 15:00–18:30 有空会来投掷线，挂旗后 18:30–19:30 会去靶边查看。操场社团活动优先。');
 for(const c of choices)button(c.name,()=>{close();c.run()});
 function start(id){
   if(app.flight||app.t!==t||!atLine(t.player)||game.inside||game.driving||id!==-1&&!canMeasure(t,game.crowd,id))return;
   if(!save())return notify('未能保存试飞前的位置');
   close();app.panel=true;
   const g=app.flight={id,origin:{...t.player},hand:game.paperHand(),aim:0,wing:0,wind,u:0,flying:false},dialog=document.createElement('dialog');
   dialog.className='railride glider-ui';dialog.setAttribute('aria-label','纸飞机试飞');document.body.append(dialog);
   document.body.classList.add('riding');dialog.showModal();
   const add=(tag,text,fn)=>{const n=document.createElement(tag);n.textContent=text;dialog.append(n);if(fn)n.onclick=fn;return n};
   const btn=(text,fn)=>add('button',text,fn);
   let frame;
   function end(ok){
     if(app.flight!==g)return;
     cancelAnimationFrame(frame);delete app.flight;dialog.close();dialog.remove();document.body.classList.remove('riding');app.panel=false;
     if(!ok||app.t!==t)return;
     const first=!a.glider?.gold&&!offset(g);
     if(!settleFlight(t,game.crowd,g,game.clearFlight,save))return notify('试飞未能记录，原落点和风向已保留');
     open(lawn+' · 落点',close);app.flightResult=true;document.body.classList.add('sky-result','flight-result');
     el('p',(id>=0?t.people[id].name+'替你测距。':'')+'你在'+flightLine(g)+'。');
     if(first)el('p','金翼旗升起来了！'+(t.lore?'':'助教 18:30 至 19:30 有空会来复核。'));
     if(id>=0&&ui.canChat)button('和'+t.people[id].name+'聊试飞',()=>talk(id,'刚才你替我测距的时候，是什么风？纸飞机落在哪儿了？'),'gold');
     button('换个风向再飞',()=>app.flightPanel(choices));button('回到投掷线',close);
   }
   dialog.oncancel=e=>{e.preventDefault();end(false)};
   dialog.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(false)}};
   const label=add('strong','');label.setAttribute('aria-live','polite');
   const tip=add('small','');
   const wing=btn('换成宽翼',()=>{g.wing=1-g.wing;refresh()});
   const release=btn('投出纸飞机',shoot);
   const left=btn('向左一格',()=>{g.aim--;refresh()}),right=btn('向右一格',()=>{g.aim++;refresh()});
   btn('取消试飞',()=>end(false));
   function refresh(){
      left.disabled=g.aim<=-2;right.disabled=g.aim>=2;
      label.textContent=(wind<0?'← ':'→ ')+breeze(wind)+' · '+wings[g.wing]+' · '+(g.aim?(g.aim<0?'左':'右')+Math.abs(g.aim)+' 格':'居中');
      tip.textContent='逆风修正。每格 0.8 米，当前翼型会顺风偏移 '+(Math.abs(wind)*(g.wing ? .8 : .4)).toFixed(1)+' 米。';
      wing.textContent=g.wing?'换成尖翼':'换成宽翼';release.disabled=!runwayClear(game.clearFlight,g);
      if(release.disabled)tip.textContent='航线上有车或道具，换个方向或先移开。';
   }
   refresh();wing.focus();
   function shoot(){
     if(g.flying||app.flight!==g||!runwayClear(game.clearFlight,g))return;
     g.flying=true;dialog.replaceChildren();add('strong',wings[g.wing]+' · '+(id>=0?t.people[id].name+'正在测距':'独自试飞'));
     const cancel=btn('取消试飞',()=>end(false));cancel.disabled=true;setTimeout(()=>{if(cancel.isConnected)cancel.disabled=false},500);
     const begin=performance.now();
     function tick(now){if(app.flight!==g)return;g.u=Math.min(1,Math.max(0,(now-begin)/3300));if(now-begin>=3800)return end(true);frame=requestAnimationFrame(tick)}
     frame=requestAnimationFrame(tick);
   }
 }
}
