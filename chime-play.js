import {inviteVisit,bankPanel} from './river-visit.js';
import {atStop,stops,stations,tunes,scores,nextStop,distanceLeft,localSign} from './chimes.js';
import {record} from './story.js';
import {keep,captions} from './keepsakes.js';
import {playCall} from './calls.js';
const locals=(t,crowd,k)=>t.people.flatMap((_,i)=>atStop(crowd[i])===k?[i]:[]);
export function stampScore(t,crowd,expected,id,notes,save){
 const a=t.atlas,k=atStop(t.player);
 if(!a||Number.isInteger(t.indoor)||a.score!==expected||k<0)return false;
 const first=expected===undefined,source=first?k:expected%2;
 if(first?(k===2||a.duet&(1<<source)):nextStop(a)!==k)return false;
 if(k===2&&(id!==-1||notes!==scores[source]))return false;
 const here=locals(t,crowd,k);
 if(id!==-1&&!here.includes(id))return false;
 const prev=a.duet,story=structuredClone(t.story),line=first?'抄下'+tunes[source]+'的三音谱':k===2?'在界桥风琴上奏出'+tunes[source]:'挂好乐灯，'+localSign({duet:3},k);
 if(first)a.score=k;else if(k===2)a.score+=2;else{a.duet=(a.duet||0)|(1<<source);delete a.score;}
 record(t,'探索 · '+stops[k]+' · '+line);
 const e=t.story.events.at(-1);e.seen=here.filter(j=>j!==id);e.place=stops[k];
 if(id>=0){const key=(first?['抄钟','抄铃']:['挂晶','挂钟'])[k];record(t,captions[key],t.people[id].name,id);keep(t,id,key);}
 if(save())return true;
 if(prev===undefined)delete a.duet;else a.duet=prev;
 if(first)delete a.score;else a.score=expected;t.story=story;return false;
}
export function musicPanel(app,game,ui,choices=[]){
 const {open,close,el,button,save,notify,talk,canChat}=ui,t=app.t,a=t.atlas,k=atStop(t.player),expected=a.score;
 if(game.inside||game.driving)return;
 if(k<0)return bankPanel(app,game,ui,choices);
 const first=expected===undefined,source=first?k:expected%2,target=nextStop(a);
 const again=()=>musicPanel(app,game,ui,choices);
 open(stops[k]+' · 双城传谱',close);
 const effect=localSign(a,k);if(effect)el('p',effect+'。');
 const walk=dest=>button('步行去'+stops[dest],()=>{close();game.facePath(dest===2?k:1-dest);game.walkTo(stations[dest],()=>{
    if(app.t!==t)return;
    if(atStop(t.player)!==dest)return notify('还没到站，请靠近路面的金色标记');
    save();const action=game.actions();if(action?.music)action.run();
 })},'gold');
 function commit(id,notes){
   if(app.t!==t||game.inside||game.driving||!stampScore(t,game.crowd,expected,id,notes,save))return notify('未能保存，请核对地点与在场居民');
   if(k===2)return again();
   const partner=id<0?'':t.people[id].name;
   if(first)again();
   else{
      game.facePath(k);
      open(stops[k]+' · 乐灯已挂好',close);
      el('p',localSign(a,k)+'。'+(a.duet===3?'两份曲谱已交换，界桥亮起双灯。':''));
   }
   if(id>=0){
      el('small',partner+(first?'和你一起抄下了'+tunes[k]+'谱。':'和你一起挂起了'+(k?'白榆金钟灯。':'月辉蓝水晶。')));
      if(canChat)button('和'+partner+'聊聊',()=>talk(id,first?'刚才我们抄了什么曲子？':'刚刚我们挂起的是什么？'),'gold');
   }
   if(!first){inviteVisit(app,game,ui,k);button('看看街灯',close);button(a.duet===3?'重听曲谱':'准备返程',again);}
 }
 if(!first){
   el('p',tunes[source]+' · '+(expected<2?'待校音':'已校音')+'　'+(k===target?'已到站':'距'+stops[target]+'约 '+distanceLeft(a,t.player)+' 米'));
   if(k!==target)walk(target);
 }
 if(first&&a.duet===3)el('p','两份曲谱已交换。桥头可重听两城的旋律。');
 if(first&&(k===2||a.duet&(1<<k))){
    for(const j of [0,1])if(!(a.duet&(1<<j)))walk(j);
 }else if(!first&&k===2&&expected<2){
    let notes='';const status=el('p','按三个音复现旋律，或点「看谱」。');
    const hear=()=>{if(!playCall(source?7:4))status.textContent='请看谱 · '+scores[source]};
    button('听原曲',hear);const sheet=el('small','');button('看谱',()=>{sheet.textContent=tunes[source]+' · '+[...scores[source]].join(' → ')});
    const row=el('div','','flex');
    for(const key of ['低','中','高'])button(key,()=>{
       playCall(source?10:9,key);notes+=key;
       if(!scores[source].startsWith(notes)){status.textContent='音序不合，再从头来。';notes='';return;}
       status.textContent=[...notes].join(' → ');if(notes.length===3){commit(-1,notes);notes='';}
    },'gold',row);
 }else if(k!==2&&(first||target===k)){
    const verb=first?'抄谱':'挂灯';
    el('small',first?'把三音谱带到界桥校音，再送到对岸挂灯。':'曲谱已校准，可以挂起对岸的乐灯。');
    for(const id of locals(t,game.crowd,k))button('和'+t.people[id].name+'一起'+verb+' · #'+(id+1),()=>commit(id),'gold');
    button('独自'+verb,()=>commit(-1));
 }
 inviteVisit(app,game,ui,k);
 if(first)for(const j of [0,1])if(k===j||a.duet&(1<<j))button('听'+tunes[j],()=>{if(!playCall(j?7:4))notify(scores[j])});
 for(const c of choices)button(c.name,()=>{close();c.run()});
}
