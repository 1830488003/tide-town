import {circuits,powerState,atPump,depot} from './power.js';
import {captions,keep} from './keepsakes.js';
import {record} from './story.js';
import {piers,shifts} from './piers.js';
function routeSwitches(from, to) {
  if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || from > 7 || to < 0 || to > 7) return null;
  var masks = [3, 6, 4];
  var target = from ^ to;
  var best = null;
  for (var i = 0; i < 3; i++) {
    if (masks[i] === target) best = [i];
  }
  if (best) return best;
  if (target === 0) return [];
  for (var a = 0; a < 3; a++) {
    for (var b = a + 1; b < 3; b++) {
      if ((masks[a] ^ masks[b]) === target) return [a, b];
    }
  }
  return [0, 1, 2];
}
export {routeSwitches};
export function helpers(t,crowd){
 return t.people.flatMap((p,i)=>!p.date&&!p.errand&&atPump(crowd[i])&&Math.hypot(crowd[i].x-t.player.x,crowd[i].z-t.player.z)<=3?[i]:[]);
}
export function connect(t,crowd,line,mask,id,save){
 const a=t.atlas,k=circuits.indexOf(line);
 if(!a||!atPump(t.player)||Number.isInteger(t.indoor)||k<0||a.shifts?.[6]===line||mask!==(1<<k)||
    id!==-1&&!helpers(t,crowd).includes(id))return false;
 const before=structuredClone(a),story=structuredClone(t.story),old=a.shifts?.[6];
 a.results={...a.results,6:line};a.shifts={...a.shifts,6:line};
 record(t,'探索 · 折墙泵站 · '+(old?'停用'+old+'，改为':'接通')+line+'供电，'+shifts[line][1]);
 const event=t.story.events.at(-1);
 // The staggered walls hide the controls from the approach.
 if(event.seen)event.seen=event.seen.filter(i=>i!==id&&atPump(crowd[i]));
 if(id!==-1){record(t,captions[line],t.people[id].name,id);keep(t,id,line)}
 if(save())return true;
 t.atlas=before;t.story=story;return false;
}
export function switchboard(app,game,ui,options=[]){
 const {open,el,button,save,explore,notify,talk,close}=ui,t=app.t;
 const here=()=>app.t===t&&!game.driving&&!game.inside&&atPump(t.player);
 const again=()=>switchboard(app,game,ui,options);
 const active=t.atlas.shifts?.[6],pending=t.atlas.results?.[6];
 const visit=()=>{close();game.walkTo(depot,()=>{game.faceDepot();save();notify('关口补给棚 · '+powerState(t))})};
 open('折墙泵站 · 应急配电',explore);
 el('p',powerState(t)+'。');
 if(!here()){
    button('步行去折墙泵站',()=>{close();game.walkTo(piers[6],()=>{game.facePier();save();if(here())again()})},'gold');
    button('步行去关口补给棚',visit);return;
 }
 el('small','一组电池只能带动一路。试接不会断电，确认后才切换。');
 if(pending&&!active)el('small','旧配电单选了'+pending+'，接好线路才能启用。');
 for(const [k,line] of circuits.entries()){
    if(line===active)continue;
    button('试接'+line,()=>trial(k,line),'gold');
 }
 button('步行去关口补给棚',visit);
 for(const c of options)button(c.name,()=>{close();c.run()});
 function trial(k,line,previous){
    open('试接 · '+line,again);
    let mask=previous??(active?1<<circuits.indexOf(active):0);
    const target=1<<k,labels=['甲','乙','丙'];
    el('small','只点亮'+line+'。每个开关会同时翻转标出的灯。');
    const row=el('div','','power-grid'),lamps=circuits.map(name=>el('span',name,'',row));
    const keys=el('div','','power-grid'),status=el('small');
    const draw=()=>{
      lamps.forEach((e,j)=>{const on=!!(mask&(1<<j));e.textContent=circuits[j]+' '+(on?'亮':'灭');e.classList.toggle('lit',on)});
      status.textContent=mask===target?'线路吻合，可以送电。':'试接中，原线路保持不变。';
      send.disabled=mask!==target;
    };
    ['甲 · 水医','乙 · 医灯','丙 · 灯'].forEach((label,j)=>button(label,()=>{mask^=[3,6,4][j];draw()},'',keys));
    button('提示下一步',()=>{const seq=routeSwitches(mask,target);if(seq.length)status.textContent='拨动「'+labels[seq[0]]+'」，最少还需 '+seq.length+' 步。'});
    const send=button('选择送电人',()=>{
       if(mask!==target||!here())return;
       open('确认送电 · '+line,()=>trial(k,line,mask));
       el('p',(active?'将关闭'+active+'。':'')+shifts[line][1]+'。');
       const ids=helpers(t,game.crowd);
       el('small',ids.length?'同伴会记得这次配合，附近目击者只知道切换结果。':'暂无同伴到达控制台。可独自送电，或关闭面板等待。');
       function finish(id){
          if(!here()||!connect(t,game.crowd,line,mask,id,save))return notify('送电未保存，请确认站位与存档空间');
          game.facePier();open(line+'已接通',again);el('p',powerState(t)+'。');
          if(id>=0)button('和'+t.people[id].name+'聊刚才的选择',()=>talk(id,'我们刚接通了'+line+'。你觉得另外两处怎么办？'),'gold');
          button('查看泵站现场',close);button('步行去关口补给棚',visit);
       }
       for(const id of ids)button('和'+t.people[id].name+'一起送电 · #'+(id+1),()=>finish(id),'gold');
       button('独自送电',()=>finish(-1));
    },'gold');draw();
 }
}
