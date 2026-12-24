import {clubs} from './campus.js';
import {playCall} from './calls.js';
import {cities,cityAt} from './atlas.js';
export const activities=[
 ['灯塔取景','把灯塔与船帆框在一起','灯塔正好遮住了船尾，票根上的构图还差什么？'],
 ['辨认驿旗','守城官打出两短一长的鼓令','这封急信该送去哪里？'],
 ['校准界门','门环分内、中、外三圈，铜钉归零时会听到回声','空白名册会不会在下一次开门时出现名字？'],
 ['航线调度','返回的接驳车占用了低轨，调到高轨后去西岸调度站放行。','刚才逆行的那盏灯属于哪班船？'],
 ['张贴社团海报','选一个社团占用招新板。更换社团会中断折返跑，已升起的旗帜保留。','如果再办一次招新，你想参加哪个社团？'],
 ['月晶折光','晶面将月光分成了两束','为什么只有一束光能照出水里的字？'],
 ['应急配电','备用电池只够点亮一处设施','下一班巡逻队何时带回备用电池？'],
 ['御风听铃','山风穿过竹林，依次吹响高、低、中三枚铜铃','山门的风铃是谁留下的？'],
 ['看潮收网','浮标没入水下才适合收网','你认得浮标上刻的船号吗？']
];
export const choices=[
 ['对准灯塔','拉远，纳入两侧白帆'],['短','长'],['内圈 +1','中圈 +1','外圈 +1'],['接入低轨','切到高轨'],['天文社','田径社','戏剧社'],['镜面左转','镜面右转'],['净水站','急救诊所','关卡照明'],['低铃','中铃','高铃'],['等一阵','收网']
];
export function challenge(i){
 let step=0;
 const rings=[2,1,2],sequence=i===1?[0,0,1]:[2,0,1];
 function state(){
   if(i===2)return '铜钉位置　'+rings.join(' / ')+'　每圈 0 → 1 → 2 → 0';
   if(i===1||i===7)return '已奏对 '+step+' / 3';
   if(i===5)return '光束偏角 '+(step*30-60)+'°，每次转动 30°，目标 0°';
   if(i===8)return ['浮在水面','轻轻颤动','沉入水下','回到水面'][step];
   return '';
 }
 function act(k){
   if(i===2){rings[k]=(rings[k]+1)%3;return rings.every(v=>!v)}
   if(i===1||i===7){step=k===sequence[step]?step+1:0;return step===3}
   if(i===5){step=Math.max(-2,Math.min(3,step+(k?1:-1)));return step===2}
   if(i===8){if(k&&step===2)return true;step=k?0:(step+1)%4;return false}
   return i===4||i===6||k===1;
 }
 return {state,act,pins:()=>rings.slice()};
}
export function localEvent(t,ui){
 const {el,button,open,save,record,explore,witnesses,talk,notify}=ui;
 const i=cityAt(t.player),name=cities[i].name,[title,prompt,ask]=activities[i];
 const done=()=>t.atlas.results?.[i];
 function display(){
   open(title,explore);
   if(i!==4||!done())el('p',cities[i].clue);
   if(done()){
      const outcome=['重现了首映票上的海港构图','按令传出驿鼓，城门换上了红旗','三圈归零，门环重新亮起','接驳车已转入高轨','招新板上挂出了'+done()+'海报','两束光重合，月晶投下星纹','备用电力已分给'+done(),'三枚山铃同时回响，凌云台上有风吹来','打捞出刻着船号的木浮标'][i];
      el('h3',outcome);
      ui.shoreInfo?.(i);
      for(const j of witnesses())button('询问'+t.people[j].name,()=>talk(j,'我在'+name+outcome+'。'+ask));
      button(i===4?'更换社团海报':'再试一次',()=>displayRound());
   }else displayRound();
 }
 function displayRound(){
   open(title,explore);el('small',name+' · '+(i===4&&done()?'当前海报为'+done():cities[i].clue));el('p',prompt);
   if(i===4)el('small',clubs.map(c=>c.name+' '+c.hours+' · '+c.verb).join(' / '));
   if(i===1||i===7)button(i===1?'听鼓令':'听风铃',()=>{
      if(!playCall(i))notify('当前设备无法播放，按文字提示即可完成');
   });
   const round=challenge(i),hint=el('h3',round.state());
   // The three moving pins show which ring is still off its zero mark.
   const dial=i===2?el('div','','gate-dial'):null;
   if(dial){
      dial.setAttribute('aria-hidden','true');
      for(const size of [32,62,92]){
        const ring=el('span','','',dial);ring.style.width=ring.style.height=size+'px';
      }
   }
   function align(){
      if(dial)round.pins().forEach((pin,k)=>{
        const ring=dial.children[k];ring.style.transform='rotate('+pin*120+'deg)';ring.classList.toggle('aligned',!pin);
      });
   }
   align();
   choices[i].forEach((label,k)=>button(label,()=>{
     if(!round.act(k)){align();hint.textContent=round.state()||(i===3?'低轨有回程车，请改走上方的跨河线路。':'还差一点，换个选择试试。');return}
     const lap=t.atlas.lap,old=t.atlas.results,prior=t.atlas.shifts,story=structuredClone(t.story);
     if(i===4&&label!=='田径社')delete t.atlas.lap;
     t.atlas.results={...old,[i]:label};
     if(i===2&&prior?.[2])t.atlas.shifts={...prior,2:label};
     else if(prior?.[i]&&prior[i]!==label){t.atlas.shifts={...prior};delete t.atlas.shifts[i];}
     record(t,'探索 · '+name+' · '+title+'完成 · '+label);
     if(!save()){if(lap)t.atlas.lap=lap;t.atlas.results=old;t.atlas.shifts=prior;t.story=story;displayRound();notify('进度未保存，重新尝试即可');return}
     if(i===2||i===4)playCall(i);
     display();
   },'gold'));
   button('返回街坊见闻',explore);
 }
 display();
}
export const validResults=r=>r===undefined||!!r&&typeof r==='object'&&!Array.isArray(r)&&Object.entries(r).every(([i,v])=>/^[0-8]$/.test(i)&&choices[i].includes(v));
