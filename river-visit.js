import {atStop,stops,tunes,scores,coves,coveAt,paperSign} from './chimes.js';
import {activity,dist} from './world.js';
import {record} from './story.js';
import {keep,captions} from './keepsakes.js';
import {playCall} from './calls.js';

// A guided walk is transient. Only a completed visit changes the saved river.
export function available(t,id,k){
 const p=t.people[id];
 if(!p||p.date||p.errand||p.sites?.length||t.atlas?.relay?.id===id&&t.atlas.relay.phase<2)return false;
 const a=activity(t,id);
 return a.chimeSite===k||(!a.duty&&!a.club&&a.phase!=='rest'&&/^(午间小聚|邻里走动|晚间休息|晚班前休息|在附近停留|闲逛)$/.test(a.what));
}
export function beginVisit(t,crowd,k,id,clear){
 if(![0,1].includes(k)||!(t.atlas?.duet&(2>>k))||Number.isInteger(t.indoor)||atStop(t.player)!==k)return;
 const n=crowd[id];
 if(id!==-1&&(!available(t,id,k)||atStop(n)!==k||dist(n,t.player)>3.2))return;
 const s=k?1:-1;
 const lane=(p,guest)=>{
    const {x,z}=p;
    return u=>{
       const blend=Math.min(1,u*5),turn=Math.max(0,5*u-4);
       const mid=guest?-24.87:-23.63;
       return {x:x+(s*(guest?136.86:135.58)-x)*u,z:z+(mid-z)*blend+(-24.68-mid)*turn};
    };
 };
 const player=lane(t.player,false),guest=id<0?null:lane(n,true);
 for(let j=0;j<=200;j++)if(!clear(player(j/200))||guest&&!clear(guest(j/200)))return;
 return {id,k,player,guest,u:0};
}
export function finishVisit(t,crowd,walk,save){
 const {k,id,u}=walk,a=t.atlas;
 if(u!==1||Number.isInteger(t.indoor)||coveAt(t.player)!==k||!(a?.duet&(2>>k)))return false;
 if(id!==-1&&(!available(t,id,k)||coveAt(crowd[id])!==k))return false;
 return markBank(t,crowd,k,id,save,true);
}
function markBank(t,crowd,k,id,save,walked){
 const a=t.atlas,previous=a.paper,story=structuredClone(t.story),lit=!!(previous&(1<<k));
 a.paper=(previous||0)|(1<<k);
 const key=(!walked?['听榆','听星']:lit?['赏榆','赏星']:['放榆','放星'])[k];
 record(t,'探索 · '+coves[k]+' · '+(id>=0?'和'+t.people[id].name+'一起':'')+'听'+tunes[1-k]+'，'+(lit?'观赏':'放下')+(k?'金色星灯':'青色纸船'));
 const e=t.story.events.at(-1);e.place=coves[k];e.seen=t.people.flatMap((_,i)=>i!==id&&coveAt(crowd[i])===k?[i]:[]);
 if(id>=0){record(t,captions[key],t.people[id].name,id);keep(t,id,key);}
 if(save())return true;
 t.story=story;if(previous===undefined)delete a.paper;else a.paper=previous;return false;
}
export function inviteVisit(app,game,ui,k){
 const t=app.t,a=t.atlas;
 if(k<0||k>1||!(a.duet&(2>>k)))return;
 const {open,close,button,el,notify,save,talk,canChat}=ui,lit=!!paperSign(a,k),verb=lit?'赏灯':'放灯';
 function start(id){
    if(app.t!==t||game.inside||game.driving)return;
    const walk=beginVisit(t,game.crowd,k,id,game.clearLane);
    if(!walk)return notify('请确认同行人仍在身旁，移开步道上的车或道具');
    close();playCall(k?9:10,'高');game.facePath(k);
    game.stroll(walk,()=>{
      if(app.t!==t||!finishVisit(t,game.crowd,walk,save))return notify('未能保存这次回访，河灯状态未变');
      playCall(k?4:7);
      open(coves[k]+' · '+verb,close);app.coveView=k;document.body.classList.add('river-result');
      const name=id<0?'':t.people[id].name;
      el('p',(name?'你和'+name:'你')+'从'+stops[k]+'走来。'+paperSign(a,k)+'。');
      el('small',tunes[1-k]+'　'+[...scores[1-k]].join(' → '));
      if(name&&canChat)button('和'+name+'聊聊',()=>talk(id,'刚才我们从哪儿走来，听到了什么？'),'gold');
      button('再听一次',()=>{if(!playCall(k?4:7))notify(scores[1-k])});button('留在岸边',close);
    });
    notify('沿岸前往'+coves[k]+' · 移动可中断');
 }
 el('small',coves[k]+' · 沿岸走 16 米，听'+tunes[1-k]+'、'+verb+'。');
 for(let id=0;id<t.people.length;id++)if(atStop(game.crowd[id])===k&&dist(game.crowd[id],t.player)<=3.2&&available(t,id,k)){
    button('邀'+t.people[id].name+'同行'+verb+' · #'+(id+1),()=>start(id),'gold');
 }
 button('独自去'+verb,()=>start(-1));
}

// A chance meeting at the cove never grants a shared journey or a launch.
export function hearTogether(t,crowd,k,id,save){
 if(!t.atlas||!paperSign(t.atlas,k)||Number.isInteger(t.indoor)||coveAt(t.player)!==k||coveAt(crowd[id])!==k||!t.people[id]||dist(t.player,crowd[id])>3.1)return false;
 return markBank(t,crowd,k,id,save,false);
}
export function bankPanel(app,game,ui,choices){
 const {open,close,button,el,notify,save,talk,canChat}=ui,t=app.t,k=coveAt(t.player),sign=paperSign(t.atlas,k);
 if(!sign)return;
 const play=()=>{if(!playCall(k?4:7))notify(scores[1-k])};
 open(coves[k]+' · 岸边听曲',close);
 el('p',sign+'。');button('听'+tunes[1-k],play);el('small',[...scores[1-k]].join(' → '));
 t.people.forEach((p,id)=>{
    const n=game.crowd[id];if(coveAt(n)!==k||dist(t.player,n)>3.1)return;
    button('和'+p.name+'一起听 · #'+(id+1),()=>{
       if(app.t!==t||game.inside||game.driving||!hearTogether(t,game.crowd,k,id,save))return notify('未能保存，请确认对方还在岸边');
       play();open(coves[k]+' · 一起听曲',close);app.coveView=k;document.body.classList.add('river-result');
       el('p',p.name+'和你在'+coves[k]+'听了'+tunes[1-k]+'。');
       if(canChat)button('和'+p.name+'聊聊',()=>talk(id,'刚才岸边听到的是什么曲子？'),'gold');
       button('再听一次',play);button('留在岸边',close);
    },'gold');
 });
 for(const c of choices)button(c.name,()=>{close();c.run()});
}
