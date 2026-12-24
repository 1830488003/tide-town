import {bankAt,waiting} from './banks.js';
import {ferryOptions} from './canal.js';
import {orderPanel} from './order-play.js';
import {assignment,drumSignal,tower,wings,letters,codes,office,nearPost,wingAt,willing,receipt} from './relay.js';
import {record} from './story.js';
import {keep,captions} from './keepsakes.js';
import {playCall} from './calls.js';
const match=(t,crowd)=>t.people.findIndex((p,i)=>!t.lore&&!waiting(t,i)&&willing(p)&&t.time>=360&&t.time<1080&&nearPost(crowd[i],tower,16));
function change(t,save,apply){
 const old=structuredClone(t.atlas),story=structuredClone(t.story);
 apply();
 if(save())return true;
 t.atlas=old;t.story=story;return false;
}
export function sendOrder(t,crowd,r,beats,id,save){
 if(!t.atlas||!nearPost(t.player,tower)||Number.isInteger(t.indoor)||drumSignal(r,beats)!==3||
    (t.atlas.relay&&t.atlas.relay.phase!==2)||id!==-1&&(!Number.isInteger(id)||id<0||match(t,crowd)!==id))return false;
 return change(t,save,()=>{
    const a=t.atlas;
    a.results={...a.results,1:'长'};a.shifts={...a.shifts,1:'长'};
    a.relay=id<0?{route:r,phase:1,id}:{route:r,phase:0,id,x:crowd[id].x,z:crowd[id].z};
    record(t,'探索 · 承天鼓楼 · 敲出'+codes[r]+'的鼓令并加盖驿印');
    const e=t.story.events.at(-1);
    e.seen=(e.seen||[]).filter(j=>nearPost(crowd[j],tower,3));
    t.people.forEach((p,j)=>{
      if(!e.seen.includes(j)&&nearPost(crowd[j],tower,16))
        record(t,'听见承天鼓楼传来'+codes[r]+'的鼓声，没看清是谁击鼓',p.name,j);
    });
 });
}
function arrive(t,crowd,d,indoors=[]){
 d.phase=2;delete d.x;delete d.z;
 const r=d.route,who=t.people[d.id],goal=office(r);
 if(who){
    const k=r?'东驿':'西驿';
    record(t,captions[k],who.name,d.id);keep(t,d.id,k);
 }else record(t,'亲自将'+letters[r]+'令送往'+wings[r]+'，收到了回执');
 t.people.forEach((p,i)=>{
    if(i!==d.id&&!indoors.includes(i)&&nearPost(crowd[i],goal,2.2))
       record(t,'在'+wings[r]+'看见'+(who?'驿使':'玩家')+'交信，告示写着「'+letters[r]+'」，交信时还不知执行情况',p.name,i);
 });
}
// A failed automatic write waits for an explicit retry rather than writing every frame.
const stalled=new WeakSet();
export function advanceRelay(t,crowd,save,indoors=[]){
 if(stalled.has(t.atlas?.relay))return;
 const d=t.atlas?.relay;
 if(!d||d.phase===2||d.id<0||indoors.includes(d.id)||!assignment(t,d.id))return;
 const n=crowd[d.id],goal=d.phase===0?tower:office(d.route);
 if(!n)return;
 d.x=n.x;d.z=n.z;
 if(!nearPost(n,goal,1.32))return;
 const ok=change(t,save,()=>{
   if(d.phase===0){
     d.phase=1;
     record(t,'在承天鼓楼领到往'+wings[d.route]+'的封信',t.people[d.id].name,d.id);
   }else arrive(t,crowd,d,indoors);
 });
 if(!ok)stalled.add(t.atlas.relay);
 return ok?(d.phase===1?'驿使领信，正前往'+wings[d.route]:receipt(d)):'保存失败，传令暂缓';
}
export function handIn(t,crowd,save){
 const d=t.atlas?.relay;
 return !!d&&d.id===-1&&d.phase===1&&!Number.isInteger(t.indoor)&&wingAt(t.player)===d.route&&change(t,save,()=>arrive(t,crowd,d));
}
export function relayPanel(app,game,ui,choices=[]){
 const {button,el,open,close,save,notify,talk,explore}=ui,t=app.t,d=t.atlas.relay;
 const again=()=>relayPanel(app,game,ui,choices);
 const walk=(q,label)=>button(label,()=>{close();game.walkTo(q,()=>{game.facePier();save();const a=game.actions();if(a?.relay)a.run();else explore()})},'gold');
 open(bankAt(t.player)===1?'鼓楼北埠 · 灯船':wingAt(t.player)>=0?wings[wingAt(t.player)]+' · 驿信簿':'承天鼓楼 · 击鼓传令',explore);
 ferryOptions(app,game,ui);
 if((t.atlas.ordersDone&2)&&wingAt(t.player)!==1&&d?.route!==1)walk(office(1),'步行去东驿廊');
 if(d){
   el('p',receipt(d));
   if(d.phase===2&&wingAt(t.player)===d.route&&!d.executed)
     button(d.route?'校准渡灯':'开仓分粮',()=>orderPanel(app,game,ui,again),'gold');
   if(d.id>=0){
      const p=t.people[d.id];
      if(stalled.has(d))button('重试保存并继续传令',()=>{stalled.delete(d);close() },'gold');
      else if(d.phase<2)el('small',p.name+(assignment(t,d.id)?'正在当值。关闭面板，恢复时钟后继续行走。':'暂时离岗，可回鼓楼撤令。'));
      button('问'+p.name+'驿信的事',()=>talk(d.id,'先前那封驿信，你还记得什么？'));
   }
   if(d.id<0&&d.phase===1&&wingAt(t.player)===d.route){
      button('交信取回执',()=>{if(handIn(t,game.crowd,save))again();else notify('交信未保存')},'gold');
   }
   if(wingAt(t.player)!==d.route)walk(office(d.route),'步行去'+wings[d.route]);
 }
 if(!nearPost(t.player,tower))walk(tower,'步行回承天鼓楼');
 else if(!d||d.phase===2){
   el('small','西廊领粮，东廊迎渡。先选一封，再按旗谱击鼓。新令会替换待执行的旧令。已开的粮棚和渡灯保留。');
   for(const [r,name] of wings.entries())button(name+' · '+letters[r],()=>play(r),'gold');
 }else button('撤回未送达的驿令',()=>{
    if(change(t,save,()=>{
      if(d.id>=0)record(t,'驿令撤回，封信作废，未签收',t.people[d.id].name,d.id);
      delete t.atlas.relay;
    }))again();else notify('撤令未保存');
 });
 for(const c of choices)button(c.name,()=>{close();c.run()});
 function play(r){
    open(wings[r]+' · '+letters[r],again);
    const pattern=codes[r],row=el('div','','drum-flags');
    const flags=[...pattern].map(k=>el('b',k,'',row));
    const tip=el('p','按左到右的旗谱敲鼓，敲错可重来。');
    let beats='';
    const pair=el('div','','flex');
    for(const [k,label] of [['S','短击'],['L','长击']])button(label,()=>{
       playCall(1,k);
       beats+=k;const score=drumSignal(r,beats);
       if(score<0)beats='';
       flags.forEach((f,j)=>f.classList.toggle('lit',j<score));
       tip.textContent=score<0?'鼓点不合，从第一面旗重来。':score===3?'鼓令已合，请选送信人。':'已合 '+score+' / 3';
       if(score!==3)return;
       pair.remove();listen.remove();
       const id=match(t,game.crowd);
       const send=i=>{
         if(!sendOrder(t,game.crowd,r,beats,i,save))return notify('传令未保存，请重新核对');
         close();game.facePier();notify(i<0?'驿信已盖印，按互动键前往'+wings[r]:'鼓声传出，驿使正来领信');
       };
       if(id>=0)button('盖印 · 请'+t.people[id].name+'送信',()=>send(id),'gold');
       else el('small','附近暂无当值驿使，可自己送信。');
       button('盖印 · 亲自送信',()=>send(-1));
    },'gold',pair);
    const listen=button('听一遍鼓令',()=>{if(!playCall(1,r?'LSL':'SSL'))notify('可按旗谱完成')});
 }
}
