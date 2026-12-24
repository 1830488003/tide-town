import {millAt,millStops,millPads,millNotes,millSign,blooms} from './mill.js';
import {activity,dist} from './world.js';
import {keep} from './keepsakes.js';
import {record} from './story.js';
export function millFree(t,id){
 const p=t.people[id];
 if(!Number.isInteger(id)||!p||p.date||p.errand||p.sites?.length||t.atlas?.relay?.id===id&&t.atlas.relay.phase<2)return false;
 const plan=activity(t,id);
 return plan.roadStop||plan.millPost!==undefined||!!plan.phase&&/^(午间小聚|邻里走动|晚间休息|晚班前休息|闲逛)$/.test(plan.what);
}
const beside=(t,c,id,k)=>millFree(t,id)&&millAt(c[id])===k&&dist(c[id],t.player)<3.35;
const linked=new WeakSet();
export function alongMill(t,c,id,clear){
 if(!t.atlas?.mill||Number.isInteger(t.indoor)||millAt(t.player)!==0||id!==-1&&!beside(t,c,id,0))return;
 const guestLeft=id>=0&&c[id].x<t.player.x;
 function lane(p,right){
   const {x,z}=p,X=right?-92.23:-93.38;
   return u=>({x:x+(X-x)*Math.min(1,u*5),z:z+(millPads[1].z-z)*u});
 }
 const player=lane(t.player,guestLeft),guest=id<0?null:lane(c[id],!guestLeft);
 for(let j=0;j<=200;j++)if(!clear(player(j/200))||guest&&!clear(guest(j/200)))return;
 const trip={mill:true,id,player,guest,u:0};linked.add(trip);return trip;
}
// Each bank witnesses its own event. The foot journey is credited only on arrival.
export function commitMill(t,c,id,key,save,trip){
 const a=t.atlas,k=millAt(t.player),old=a?.mill;
 if(!a||Number.isInteger(t.indoor)||k<0||id!==-1&&!beside(t,c,id,k))return false;
 let line,next=old;
 if(key==='清闸'&&k===0&&!old){next=1;line='清走枯枝，提起朱雀水闸'}
 else if(key==='巡桥'&&k===1&&old&&linked.has(trip)&&trip.id===id&&trip.u===1){
    linked.delete(trip);line='沿桥走到白榆花埠';
 }else if(k===1&&old&&['菖蒲','鸢尾'].includes(key)){
    next=key==='菖蒲'?2:3;if(old===next)return false;
    line='拨动引水板，浇开了'+blooms[next-2];
 }else return false;
 const story=structuredClone(t.story);
 a.mill=next;
 record(t,'探索 · '+millStops[k]+' · '+line);
 const e=t.story.events.at(-1);e.place=millStops[k];e.seen=t.people.flatMap((_,i)=>i!==id&&millAt(c[i])===k?[i]:[]);
 if(id!==-1){record(t,millNotes[key],t.people[id].name,id);keep(t,id,key)}
 if(save())return true;
 if(old===undefined)delete a.mill;else a.mill=old;
 if(story===undefined)delete t.story;else t.story=story;
 return false;
}
export function millPanel(app,game,ui,choices=[],receipt){
 const {open,close,el,notify,button,talk,save}=ui,t=app.t,a=t.atlas,c=game.crowd,k=millAt(t.player);
 if(!a||k<0||game.inside||game.driving)return;
 open(millStops[k]+' · 听瀑桥',close);app.millView=k;document.body.classList.add('mill-panel');
 el('p',millSign(a,t.player)+'。');
 const present=()=>app.t===t&&!game.inside&&!game.driving&&millAt(t.player)===k;
 if(receipt){
    const {id,key}=receipt;
    el('small',key==='巡桥'?(id<0?'你独自走过了听瀑桥。':'你和'+t.people[id].name+'一起走过了听瀑桥。'):id<0?'你独自完成了这一步。':t.people[id].name+'和你一起完成了这一步。');
    if(id>=0&&ui.canChat)button('和'+t.people[id].name+'聊听瀑桥',()=>talk(id,'刚才我们在桥边一起做了什么？你还记得当时在哪里吗？'),'gold');
 }
 function finish(id,key,trip){
    if(app.t!==t||game.inside||game.driving||!commitMill(t,c,id,key,save,trip))return notify('未能记录这一步，请检查同伴位置或存档空间');
    millPanel(app,game,ui,trip?game.actions()?.choices:choices,{id,key});
 }
 function begin(id){
    if(!present())return;
    const trip=alongMill(t,c,id,game.clearLane);
    if(!trip)return notify('步道被占用或同伴已有安排，请移开车辆和道具后重试');
    close();game.stroll(trip,()=>finish(id,'巡桥',trip));notify('正在过桥 · 移动可中止');
 }
 function offer(name,fn){
   t.people.forEach((p,i)=>{if(beside(t,c,i,k))button('邀'+p.name+name+' · #'+(i+1),()=>fn(i),'gold')});
   button('独自'+name,()=>fn(-1));
 }
 if(!k){
   if(!a.mill)offer('清闸',id=>finish(id,'清闸'));
   else offer('沿桥送水',begin);
   el('small','清闸后沿东侧步道向南走约 20 米，或开车到白榆花埠，下车再拨引水板。');
   if(!t.lore)el('small','宫灯匠通常在 13:00 至 20:00 值守。开花后去花埠，已清闸但还没开花时 18:00 过去。');
 }else if(!a.mill){
   el('small','沿桥向北，到朱雀京的水闸清走枯枝。');
   button('步行去朱雀水闸',()=>{
      const dest=game.landing(millPads[0],2.1);
      if(!dest||millAt(dest)!==0)return notify('北端被占用，请先移开车辆或道具');
      close();game.walkTo(dest,()=>{const a=game.actions();if(millAt(t.player)===0)a?.run?.();else notify('请再靠近金色地标')});
   });
 }else{
   if(a.mill>1)el('small','水量只够一畦，换边引水后上一畦会合拢。');
   for(let j=0;j<2;j++)if(a.mill!==j+2)offer('浇'+blooms[j],id=>finish(id,j?'鸢尾':'菖蒲'));
 }
 if(!k&&!choices.some(c=>c.name.startsWith('驾驶 · 海风跑车')))button('调首车到水闸边',()=>{
    if(!present()||!game.callCar())return notify('未能调车，请检查桥上空位和存档空间');
    millPanel(app,game,ui,game.actions()?.choices);notify('首车已停好，驾驶后点「邀请同车」');
 });
 button('留在桥边',close);
 for(const c of choices)button(c.name,()=>{close();c.run()});
}
