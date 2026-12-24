import {titles,keep,memoryText,scenes} from './keepsakes.js';
import {record} from './story.js';
import {wide,portState,onQuay,quay,lenses} from './port.js';
export function audience(t,crowd){
 return t.people.flatMap((p,i)=>onQuay(crowd[i])&&!p.date&&!p.errand&&Math.hypot(crowd[i].x-t.player.x,crowd[i].z-t.player.z)<=4?[i]:[]);
}
export function project(t,crowd,name,partner,save){
 const a=t.atlas;
 if(!a||!titles.includes(name)||!onQuay(t.player)||Number.isInteger(t.indoor)||a.results?.[0]!==wide||a.film===name||
    partner!==-1&&!audience(t,crowd).includes(partner))return false;
 const before=a.film,screened=a.screened,story=structuredClone(t.story);
 const repeat=screened?.includes(name);
 if(!repeat)a.screened=[...(screened||[]),name];
 a.film=name;
 record(t,'探索 · 灯塔岸 · 为'+name+(repeat?'举行露天重映':'举行露天首映'));
 if(partner>=0){
   const event=t.story.events.at(-1);
   if(event.seen)event.seen=event.seen.filter(i=>i!==partner);
   record(t,memoryText(name,!repeat),t.people[partner].name,partner);keep(t,partner,name,!repeat);
 }
 if(save())return true;
 if(screened===undefined)delete a.screened;else a.screened=screened;
 if(before===undefined)delete a.film;else a.film=before;
 t.story=story;return false;
}
export function portPanel(app,game,ui,choices=[]){
 const {button,el,open,close,save,notify,explore,talk}=ui,t=app.t;
 const here=()=>app.t===t&&!game.inside&&!game.driving&&onQuay(t.player);
 const again=()=>portPanel(app,game,ui,choices);
 open('灯塔岸 · 露天电影',explore);
 if(!here()){
   el('p','半张首映票上画着红白灯塔和两侧的白帆。去灯塔岸架好相机。');
   button('步行去灯塔岸',()=>{
     const pos=game.landing(quay,3.55);
     if(!pos)return notify('岸边没有空位，请移开车辆或道具');
     close();game.walkTo(pos,()=>{if(here()){game.facePort();save();again()}});
   },'primary');return;
 }
 const ready=t.atlas.results?.[0]===wide;
 el('small',portState(t));
 function view(title){
    open(title||'复原首映票',again);
    const canvas=el('canvas','','film-frame');canvas.width=600;canvas.height=360;
    const shot=app.shot={canvas,pan:0,lens:0,title};
    if(title){
       canvas.classList.add('screening');el('p',scenes[title]+'。');
       return shot;
    }
    const status=el('small','对照票根，让塔尖居中，两侧白帆完整入画。');
    const line=el('div','','flex');
    function adjust(p,l){
       shot.pan=Math.min(2,Math.max(0,shot.pan+p));shot.lens=Math.min(2,Math.max(0,shot.lens+l));
       shot.ready=false;
       status.textContent=['偏西','正中','偏东'][shot.pan]+' · '+lenses[shot.lens]+'°　塔尖居中，两侧白帆入画';
    }
    for(const [label,p,l] of [['向左',-1,0],['向右',1,0],['拉近',0,-1],['拉远',0,1]])button(label,()=>adjust(p,l),'',line);
    button('按下快门',()=>{
       if(!here()||app.shot!==shot)return;
       if(!shot.ready){status.textContent='等待镜头稳定，再按一次快门';return}
       if(!shot.framed){status.textContent=shot.pan!==1?'让红白灯塔回到画面中央。':'白帆还没全入画，再拉远一点。';return}
       const prior=t.atlas.results,story=structuredClone(t.story);
       t.atlas.results={...prior,0:wide};
       record(t,'探索 · 灯塔岸 · 拍下红白灯塔和两侧白帆');
       if(!save()){t.atlas.results=prior;t.story=story;return notify('取景未保存，请重试')}
       again();
    },'primary');
 }
 button(ready?'重新取景':'架起相机',()=>view(),'gold');
 if(choices.length){
    const actions=el('div','','flex');
    for(const c of choices)button(c.name,()=>{close();c.run()},'',actions);
 }
 if(!ready)return;
 el('small','已拍到灯塔与两侧白帆。选择片名，再邀请一位身边的居民或独自放映。');
 for(const name of titles){
    if(t.atlas.film===name){button('重看'+name,()=>{view(name);button('回到灯塔岸',again)});continue}
    button((t.atlas.screened?.includes(name)?'重映':'首映')+name,()=>{
       open(name+' · 选座',again);
       const ids=audience(t,game.crowd);
       el('small',ids.length?'邀请一位在岸边的居民。其余在场者只记得你办了放映。':'身边暂无空闲居民。关闭面板等待居民走来，也可以独自放映。');
       function show(i){
          if(!here()||!project(t,game.crowd,name,i,save))return notify('放映未保存，请核对同伴位置与存档空间');
          view(name);
          if(i>=0)button('和'+t.people[i].name+'聊观后感',()=>talk(i,'刚看的这部片子，哪一幕让你印象最深？'),'primary');
          button('回到灯塔岸',again);
       }
       for(const i of ids){
          const p=t.people[i],same=ids.some(j=>j!==i&&t.people[j].name===p.name);
          button('邀请'+p.name+(same?' · '+p.job+' #'+(i+1):''),()=>show(i),'gold');
       }
       button('独自放映',()=>show(-1));
    },'primary');
 }
}
