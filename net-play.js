import {onRaft,raft,shoal,tideState,sides,phases} from './tide.js';
import {silverFish} from './market.js';
import {keep,captions} from './keepsakes.js';
import {record} from './story.js';
export function deckhands(t,crowd){
 return t.people.flatMap((p,i)=>!p.date&&!p.errand&&onRaft(crowd[i])&&Math.hypot(crowd[i].x-t.player.x,crowd[i].z-t.player.z)<=3?[i]:[]);
}
export function landCatch(t,crowd,side,stage,id,save){
 const a=t.atlas,s=shoal(t.time);
 if(!a||!s||!onRaft(t.player)||Number.isInteger(t.indoor)||a.restock||side!==s.side||stage!==2||
    id!==-1&&!deckhands(t,crowd).includes(id))return '渔况或同伴已变化，请重新观察';
 const p=t.people[id],who=p?[t.player,p]:[t.player],bags=who.map(q=>q.bag);
 if(who.some((q,i)=>(q.bag?.[silverFish]||0)+(i?1:s.count)>999))return '背包已满，请先腾出位置';
 const atlas=structuredClone(a),story=structuredClone(t.story);
 a.results={...a.results,8:'收网'};a.shifts={...a.shifts,8:'收网'};a.restock=60;
 who.forEach((q,i)=>q.bag={...q.bag,[silverFish]:(q.bag?.[silverFish]||0)+(i?1:s.count)});
 record(t,'探索 · 双汊渔排 · 在'+phases[s.stage]+'从'+sides[side]+'网口收网，挂起银鱼');
 const e=t.story.events.at(-1);
 if(e.seen)e.seen=e.seen.filter(i=>i!==id&&onRaft(crowd[i]));
 if(p){
   const key=sides[side]+'网';
   record(t,captions[key],p.name,id);keep(t,id,key);
 }
 if(save())return '';
 for(const [i,q] of who.entries()){if(bags[i]===undefined)delete q.bag;else q.bag=bags[i]}
 t.atlas=atlas;t.story=story;
 return '保存失败，背包和渔排已恢复';
}
export function nets(app,game,ui,options=[]){
 const {button,el,open,close,notify,save,explore,talk,inventory}=ui,t=app.t;
 const here=()=>app.t===t&&!game.driving&&!game.inside&&onRaft(t.player);
 const again=()=>nets(app,game,ui,options);
 open('双汊渔排 · 看潮收网',explore);
 if(!here()){
    el('p','沿木栈桥走到东汊尽头，先看鱼群，再选网口。');
    button('步行去双汊渔排',()=>{close();game.walkTo(raft,()=>{game.facePier();save();if(here())again()})},'gold');return;
 }
 const s=shoal(t.time),ids=deckhands(t,game.crowd);
 el('p',tideState(t)+'。');
 if(t.atlas.restock){
   el('small','还需 '+Math.ceil(t.atlas.restock)+' 个镇内分钟。关闭面板让时间流动，暂停时请先恢复时钟。');
   button('查看旅行背包',()=>inventory());
 }else{
   el('small','距换潮还有 '+s.left+' 分钟。此时你能分到 '+s.count+' 份芦湾银鱼，搭档协力可多捕一份归自己。');
   button('独自下网',()=>cast(-1),'gold');
   for(const i of ids)button('和'+t.people[i].name+'下网 · #'+(i+1),()=>cast(i),'gold');
   if(!ids.length)el('small','身边没有空闲搭档。九城试玩每天 6 点至 20 点有空闲本地人来照看渔排。');
 }
 for(const c of options)button(c.name,()=>{close();c.run()});
 function cast(id){
   open('选网口 · '+phases[s.stage],again);
   const water=el('div','','tide-water');
   el('span',s.side?'鱼群向东 →':'← 鱼群向西','school',water);
   const float=el('i','','bobber',water);
   for(let j=0;j<5;j++){
     const f=el('i','','silver-fry',water);f.style.left=(s.side?58:28)+j*4+'%';f.style.top=(50+j%2*8)+'%';
     if(!s.side)f.style.transform='scaleX(-1)';
   }
   const status=el('small','看清鱼群方向，选择网口。');
   const row=el('div','','flex');
   let side=-1,step=0;
   function refresh(){
      float.style.left=side?'80%':'20%';if(side!==s.side){
        float.dataset.step='0';
        status.textContent=sides[side]+'网口 · 浮标没有动静，鱼群在'+sides[s.side]+'边。';
        return;
      }
      float.dataset.step=String(step);
      status.textContent=sides[side]+'网口 · '+['浮标平稳，等鱼靠近。','浮标轻颤，再看一眼。','浮标沉入水下，现在提网！','鱼群绕开了，再等一阵。'][step];
   }
   for(const [k,label] of sides.entries())button(label+'口下网',()=>{side=k;step=0;refresh();wait.disabled=pull.disabled=false},'',row);
   const wait=button('观察浮标',()=>{step=(step+1)%4;refresh()});
   const pull=button('提网',()=>{
      if(!here())return;
      if(side!==s.side||step!==2){
         step=0;refresh();status.textContent=side!==s.side?'这边只有水草，换个网口。':'空网。等浮标完全沉下去再提。';return;
      }
      const error=landCatch(t,game.crowd,side,step,id,save);
      if(error)return notify(error);
      open('收网成功',again);game.facePier();
      el('p','你的背包增加了 '+s.count+' 份芦湾银鱼。'+(id<0?'':t.people[id].name+'分到一份。'));
      if(id>=0)button('和'+t.people[id].name+'聊这次收网',()=>talk(id,'刚刚那一网，你是怎么看出该提网的？'),'gold');
      button('查看旅行背包',()=>inventory());button('看看晒架',close);
   },'gold');wait.disabled=pull.disabled=true;
 }
}
