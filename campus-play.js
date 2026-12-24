import {keep,captions} from './keepsakes.js';
import {mark,atMark,currentClub,field,fieldState,inField,period,schoolPlan} from './campus.js';
import {record} from './story.js';
import {playCall} from './calls.js';
const near=(p,q,r)=>p&&Math.hypot(p.x-q.x,p.z-q.z)<=r;
export function team(t,crowd){
 return t.people.flatMap((p,i)=>{
  const q=schoolPlan(t,i,t.time),n=crowd[i];
  return q?.club&&inField(n)&&near(n,q,1.8)&&near(n,t.player,6)?[i]:[];
 });
}

export function practice(t,crowd,answer,save){
 const a=t.atlas,c=currentClub(t);
 if(!c||!inField(t.player)||Number.isInteger(t.indoor)||!atMark(t)||answer!==c.correct)return false;
 const before=structuredClone(a),story=structuredClone(t.story);
 let message;
 if(c.end&&a.lap!==2){
    a.lap=(a.lap||0)+1;message=a.lap===1?'起跑，前往东侧折返点':'已折返，回西侧冲线';
    record(t,'探索 · 白榆操场 · '+message);
 }else{
    delete a.lap;
    const ids=period(t).phase==='live'?team(t,crowd):[];
    const first=!a.flags?.includes(c.name);
    if(first)a.flags=[...(a.flags||[]),c.name];
    message=c.name+' · '+c.verb+(ids.length?'，搭档为'+ids.map(i=>t.people[i].name).join('、'):'（自主练习）')+(first?'，升起社旗':'');
    record(t,'探索 · 白榆操场 · '+message);
    const event=t.story.events.at(-1);
    if(event.seen)event.seen=event.seen.filter(i=>!ids.includes(i));
    for(const i of ids){record(t,captions[c.name],t.people[i].name,i);keep(t,i,c.name);}
 }
 if(save())return message;
 t.atlas=before;t.story=story;return false;
}
export function campusPanel(app,game,{open,el,button,notify,explore,close,save,talk}){
 const t=app.t,c=currentClub(t),a=t.atlas;
 function walk(goal,r){
    const q=game.landing(goal,r);if(!q)return notify('标记被挡住了，请先挪开车辆或道具');
    close();game.walkTo(q,()=>{if(app.t===t){save();explore()}});
 }
 el('h3','白榆操场 · 社团招新');el('small',fieldState(t));
 if(!inField(t.player))return button('步行去白榆操场',()=>walk(field.entry,2),'primary');
 if(!c)return;
 const members=team(t,game.crowd),live=period(t,c).phase==='live';
 el('small',live&&members.length?'附近搭档 · '+members.map(i=>t.people[i].name).join('、'):'可以自主练习。每天集合 15 分钟后，活动时段内已到位的附近社员可一起参加。');
 function perform(k){
    if(app.t!==t||game.driving||game.inside||currentClub(t)!==c)return;
    if(k!==c.correct)return notify(c.hint);
    const message=practice(t,game.crowd,k,save);if(!message)return notify('未完成，请确认站位与存档空间');
    playCall(4);
    if(t.atlas.lap){explore();notify(message);return;}
    game.faceField();
    open('白榆操场 · 活动记录',explore);el('p',message);
    el('small','社旗保留在老榆树旁。更换海报后仍可看见。');
    if(live)for(const i of members)button('与'+t.people[i].name+'聊刚才的活动',()=>talk(i,'刚才我们配合得怎么样？'));
    button('返回街坊见闻',explore);
 }
 const label=c.end?['西侧起跑线','东侧折返点','西侧终点'][a.lap||0]:(c.name==='天文社'?'西侧观星位':'东侧舞台');
 if(!atMark(t))button('走到'+label,()=>walk(mark(t),1.15),'primary');
 else if(c.end)button(['起跑','折返','冲线'][a.lap||0],()=>perform(),'primary');
 else{el('p',c.clue);c.answers.forEach((s,k)=>button(s,()=>perform(k)));}
 button('听校钟',()=>{if(!playCall(4))notify('当前设备无法播放校钟')});
}
