import {millNotes} from './mill.js';
import {flightNotes} from './flight.js';
import {skyMemories} from './sky.js';
function remember(rows,item){
  var out=[];
  var i=0;
  for(i=0;i<rows.length;i++){
    var r=rows[i];
    if(r!==null&&typeof r==="object"&&r.id===item.id&&r.key===item.key)continue;
    out.push(r);
  }
  out.push(item);
  var count=0;
  for(i=out.length-1;i>=0;i--){
    if(out[i]!==null&&typeof out[i]==="object"&&out[i].id===item.id){
      count++;
      if(count>3)out.splice(i,1);
    }
  }
  return out;
}
export const titles=['《归帆》','《灯火未眠》'];
export const scenes={
 '《归帆》':'暮色里，镜头掠过挂着红旗的白帆',
 '《灯火未眠》':'夜幕下，灯塔的光束一遍遍扫过海面'
};
export const captions={
 ...millNotes,
 ...flightNotes,
 ...skyMemories,
 '听榆':'在榆影汀和玩家一起听月辉风铃，看水上已有的青色纸船',
 '听星':'在星砂湾和玩家一起听白榆校钟，看水上已有的金色星灯',
 '放榆':'和玩家从白榆钟廊并肩走到榆影汀，听月辉风铃，一起放下青色纸船',
 '放星':'和玩家从月辉星径并肩走到星砂湾，听白榆校钟，一起放下金色星灯',
 '赏榆':'和玩家从白榆钟廊并肩走到榆影汀，听月辉风铃，观赏已在水面的青色纸船',
 '赏星':'和玩家从月辉星径并肩走到星砂湾，听白榆校钟，观赏已在水面的金色星灯',
 '抄钟':'在白榆钟廊和玩家一起抄下校钟谱，当时还没去界桥校音',
 '抄铃':'在月辉星径和玩家一起抄下风铃谱，当时还没去界桥校音',
 '挂钟':'在月辉星径和玩家一起挂起白榆金钟灯',
 '挂晶':'在白榆钟廊和玩家一起挂起月辉蓝水晶',
 '领米':'在朱雀京西驿廊和玩家分粮，我领到一份驿仓米包',
 '北渡':'在朱雀京与玩家同乘灯船，从东驿廊出发，在鼓楼北埠一起下船',
 '南渡':'在朱雀京与玩家同乘灯船，从鼓楼北埠出发，在东驿廊一起下船',
 '渡灯':'在朱雀京东驿廊见四盏渡灯已亮，随后和玩家一同引船，亲眼看到渡船靠岸',
 '西驿':'此前听鼓后在承天鼓楼领信，亲手送到西驿廊，开仓放粮令已签收，交信时还不知执行情况',
 '东驿':'此前听鼓后在承天鼓楼领信，亲手送到东驿廊，点灯迎渡令已签收，交信时还不知执行情况',
 '东网':'在芦湾埠双汊渔排和玩家一起从东网口提网，浮标沉下后分到一份芦湾银鱼',
 '西网':'在芦湾埠双汊渔排和玩家一起从西网口提网，浮标沉下后分到一份芦湾银鱼',
 '净水站':'在余烬关折墙泵站和玩家一起接通净水站，看着两股水流注入沉淀池',
 '急救诊所':'在余烬关折墙泵站和玩家一起给急救诊所送电，在雨棚下备好药箱',
 '关卡照明':'在余烬关折墙泵站和玩家一起恢复关卡照明，把两盏探照灯对准关口',
 '天文社':'在白榆操场和玩家一起参加天文社，校准北极星',
 '田径社':'在白榆操场和玩家一起参加田径社，完成折返跑',
 '戏剧社':'在白榆操场和玩家一起参加戏剧社，完成即兴对戏',
 ...Object.fromEntries(titles.map(name=>[name,'在潮汐港的灯塔岸和玩家一起看了'+name+'的露天放映']))
};
export function memoryText(key,premiere){
 return titles.includes(key)?captions[key]+(premiere?'（首映）':'（重映）')+'。'+scenes[key]:captions[key];
}
export function keep(t,id,key,premiere=false){
 const s=t.story;
 const first=premiere||s.keepsakes?.some(r=>r.id===id&&r.key===key&&r.premiere);
 s.keepsakes=remember(s.keepsakes||[],first?{id,key,premiere:true}:{id,key});
}
export function validKeepsakes(rows,n){
 if(rows===undefined)return true;
 if(!Array.isArray(rows)||rows.length>n*3)return false;
 const seen=new Map();
 return rows.every(row=>{
    if(!row||typeof row!=='object'||Array.isArray(row)||Object.keys(row).length!==(row.premiere===true&&titles.includes(row.key)?3:2))return false;
    const {id,key}=row;
    if(!Number.isInteger(id)||id<0||id>=n||typeof key!=='string'||!Object.hasOwn(captions,key))return false;
    const keys=seen.get(id)||new Set();
    if(keys.has(key)||keys.size>=3)return false;
    seen.set(id,keys.add(key));return true;
 });
}
// The keepsake list is ordered by the last occurrence of each journey.
export function lastSailing(t,id){
 const list=t.story?.keepsakes||[];
 for(let j=list.length-1;j>=0;j--){
   const k=list[j];
   if(k.id===id&&(k.key==='北渡'||k.key==='南渡'))return captions[k.key];
 }
}
export function recalled(t,id,recent){
 return (t.story?.keepsakes||[]).filter(r=>r.id===id).map(r=>memoryText(r.key,r.premiere))
   .filter(line=>!recent.some(s=>s.endsWith('亲历 '+line))).map(line=>line.startsWith('此前听鼓后在承天鼓楼')?'个人回忆 · 过去的一封驿信 · '+line:'共同回忆 · '+line);
}
