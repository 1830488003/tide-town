import {newLooks,newSpecs,hairNames,races,coats,balance,themeOf,themeHint,themeLook,firstOf,identityHint,residentStyle} from './catalog.js';
import {residents} from './cast.js';
export const looks=['户外背包','长裙围裙','长款外套','咖啡师','短袖裙装','斜挎风衣','围巾短袖','海滨裙装','工装背心','围巾长衫','飞行夹克','书院交领','游侠披肩','星舰制服','晚礼长裙','棒球外套','高领毛衫','学院制服','立领长衫','旅行斗篷','海棠听潮','流萤舞裙','霜月仪礼','巡海骑装'];
looks.push(...newLooks);
export const cuts=hairNames;
export const groups=[
 [['face','脸宽'],['jaw','下颌'],['chin','脸长'],['eyes','眼睛大小'],['space','眼距'],['tilt','眼尾'],['brow','眉形'],['nose','鼻梁'],['mouth','唇宽']],
 [['height','身高'],['frame','肩宽'],['waist','腰围'],['legs','腿长']],
 [['length','衣摆长度'],['flare','下摆宽度'],['sleeve','袖口宽度']]
];
export const choices={
 sex:['女','男'],race:races,coat:coats,
 pin:['无','海棠流苏','金叶','星冠'],jewel:['无','玉坠','珍珠链','星芒'],
 skin:['瓷白','浅杏','暖杏','小麦','棕褐','深棕'],iris:['琥珀','深棕','松绿','海蓝','青灰','紫罗兰'],
 extra:['无','细框眼镜','圆框眼镜','长耳坠','耳钉','短须','面罩','尖耳'],
 collar:['圆领','翻领','围巾','立领','交领','披肩'],bottom:['长裤','百褶短裙','中长裙','及踝裙','长衣摆','短裤'],
 pattern:['纯色','双道滚边','横纹','金扣','镶边束带'],arm:['短袖','七分袖','长袖','宽袖']
};
export const swatches=['#ffdec6','#f8c5a6','#e9a47e','#c58360','#985940','#693e32'];
export const eyes=['#99532b','#482827','#167261','#256099','#536a72','#6f4a8f'];
const specs=[
 [0,0,0,1],[0,2,1,1],[1,4,2,3],[1,0,1,3],[0,1,0,4],[1,4,2,1],[2,0,0,0],[0,2,0,1],[3,0,0,3],[2,4,2,1],
 [3,0,2,1],[4,3,3,4],[5,4,1,4],[3,0,2,1],[0,3,0,4],[0,0,2,1],[3,0,2,2],[1,1,2,3],[3,4,2,3],[5,0,2,4],
 [4,1,3,4],[0,2,0,1],[3,3,2,3],[1,0,1,4]
];
specs.push(...newSpecs);
export function tailoring(look){
 const [collar,bottom,arm,pattern]=specs[look];
 return {collar,bottom,arm,pattern};
}
const limits=Object.fromEntries([...groups.flat().map(([k])=>[k,101]),...Object.entries(choices).map(([k,v])=>[k,v.length]),['cut',cuts.length]]);
export function validDNA(d){
 return d===undefined||!!d&&typeof d==='object'&&!Array.isArray(d)&&Object.entries(d).every(([k,v])=>Object.hasOwn(limits,k)&&Number.isInteger(v)&&v>=0&&v<limits[k]);
}
function hash(p){
 let h=2166136261;
 for(const c of p.name||'居民')h=Math.imul(h^c.codePointAt(0),16777619);
 return (h^(h>>>16))>>>0;
}
export function styleOf(p,i){
 if(Number.isInteger(p.look))return p.look;
 if(i<0)return 0;
 const job=p.job||'',r=hash(p),t=themeHint(job);
 if(t)return themeLook(t,job,p.dna?.sex,r);
 if(p.dna?.sex)return [0,3,5,6,8,10,13,15,16,23,28,32,36][r%13];
 if(/咖啡|烘焙|服务员/.test(job))return r%2?1:3;
 if(/医生|律师|经理/.test(job))return [2,5,16][r%3];
 if(/剑客|侠客|武士|猎人|游侠/.test(job))return 12;
 if(/仙子|修士|书生|掌门|道士|师尊/.test(job))return r%2?11:18;
 if(/星舰|星际|机甲/.test(job))return 13;
 if(/法师|巫师|术士/.test(job))return 19;
 return [0,2,4,5,6,7,8,9,10,14,15,16,17][r%13];
}
export function appearance(p,i){
 const look=styleOf(p,i);
 let seed=hash(p);
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)};
 const defaults=Object.fromEntries(groups.flat().map(([k])=>[k,15+rand(71)]));
 const cut=p.hair+5*rand(4);
 const extra=[0,0,0,0,1,2,3,4,0][rand(9)];
 const dna={sex:0,race:0,coat:2,...defaults,...tailoring(look),cut,pin:0,jewel:0,skin:rand(4),iris:rand(6),extra,...p.dna};
 if(p.hair!==dna.cut%5&&p.hair!==dna.cut)dna.cut=p.hair;
 if(dna.sex&&p.dna?.extra==null)dna.extra=[0,0,0,1,5,0][seed%6];
 if(p.dna?.coat==null)dna.coat=({1:2,2:0,3:1,4:3,8:4,9:0,10:2,11:4})[dna.race]??2;
 return {look,dna};
}
// Keep explicit presets intact. Persist a compact recipe for otherwise automatic choices.
export function assignWardrobe(people,book=''){
 for(const p of people){
   if(p.dna?.sex!=null)continue;
   const original=book?-1:residents.findIndex(([name,job])=>p.name===name&&p.job===job);
   const hint=identityHint(p.job);
   if(original>=0){
     const preset=residentStyle(original);
     // Match the old auto-picker, preserving hand-edited clothing and sliders.
     const oldAuto=p.dna&&Object.keys(p.dna).every(k=>k==='cut')&&p.look!=null;
     if(oldAuto)Object.assign(p,preset);
     else p.dna={...p.dna,sex:preset.dna.sex};
   }else p.dna={...hint,...p.dna};
 }
 balance(people);
 const used=new Set();
 const pair=(look,cut)=>look*cuts.length+cut;
 const entries=people.map((p,i)=>({p,...appearance(p,i)}));
 for(const {p,look,dna} of entries)if(p.look!=null)used.add(pair(look,dna.cut));
 for(const {p,look,dna} of entries){
    if(p.look!=null)continue;
    const pool=[look];
    const t=themeOf(look);
    if(t)pool.push(...Array.from({length:8},(_,j)=>firstOf(t)+j));
    else if(p.dna.sex)pool.push(0,3,8,10,13,15,16,23,28,36);
    else if(/咖啡|烘焙|服务员/.test(p.job))pool.push(3,1);
    else if(/剑客|侠客|武士|猎人|游侠|仙子|修士|书生|掌门|道士|师尊/.test(p.job))pool.push(11,12,18,19);
    else if(!/星舰|星际|机甲|法师|巫师|术士/.test(p.job))pool.push(10,15,2,16,6,8,7,9,14,0,4,5,17);
    const variants=[dna.cut];
    if(p.dna?.cut==null)for(let k=p.hair;k<cuts.length;k+=5)if(k!==dna.cut)variants.push(k);
    let next=look,cut=dna.cut;
    search:for(const c of variants)for(const l of pool)if(!used.has(pair(l,c))){next=l;cut=c;break search}
    used.add(pair(next,cut));p.look=next;p.dna={...p.dna,cut};
 }
}

// Each field belongs to exactly one region. Legacy hair is a projection of cut.
export const starter={name:'玩家',color:1,ink:9,hair:2,look:20,dna:{...Object.fromEntries(groups.flat().map(([k])=>[k,50])),cut:12,skin:0,iris:2,extra:3,pin:1,jewel:1}};
export const regions={
 face:['skin','iris',...groups[0].map(x=>x[0])],
 hair:['cut','ink'], body:['sex','race','coat',...groups[1].map(x=>x[0])],
 outfit:['look','color','collar','bottom','pattern','arm',...groups[2].map(x=>x[0])],
 accessory:['extra','pin','jewel']
};
const baseFields=new Set(['look','color','ink']);
export const readPart=(p,part)=>Object.fromEntries(regions[part].map(k=>[k,(baseFields.has(k)?p:p.dna)[k]]));
function writePart(p,part,data){
 for(const k of regions[part])if(Object.hasOwn(data,k))(baseFields.has(k)?p:p.dna)[k]=data[k];
 if(part==='hair')p.hair=p.dna.cut%5;
}
export function recipe(p,index){
 const {look,dna}=appearance(p,index);
 return {look,dna,hair:dna.cut%5,color:p.color,ink:p.ink};
}
// AI and imported data can only supply bounded numeric parameters. Never execute generated scripts.
export function designParams(input){
 const result={};
 if(input && typeof input==='object'&&!Array.isArray(input))for(const [k,v] of Object.entries(input)){
  if(k!=='cut'&&Object.hasOwn(limits,k)&&Number.isInteger(v)&&v>=0&&v<limits[k])result[k]=v;
 }
 return result;
}
export const designHelp='居民可选 dna 对象。只填明确要求的字段。'+groups.flat().map(([k,label])=>k+'='+label).join('，')+' 均为0到100的整数。'+Object.entries(choices).map(([k,list])=>k+'按0起始编号 '+list.join('/')).join('，');
const same=(a,b)=>Object.keys(a).every(k=>a[k]===b[k]);
export function workshop(p,index,random=Math.random){
 Object.assign(p,recipe(p,index));
 const slots=Object.fromEntries(Object.keys(regions).map(k=>[k,{start:readPart(p,k),stack:[]}]));
 function apply(k,data){
  const prev=readPart(p,k);writePart(p,k,data);
  if(same(prev,readPart(p,k)))return false;
  const h=slots[k].stack;h.push(prev);if(h.length>24)h.shift();return true;
 }
 const dice=n=>Math.floor(random()*n);
 const other=(n,v)=>(v+1+dice(n-1))%n;
 function roll(k,theme=-1){
  const d=p.dna,a={};
  if(k==='face'){
   for(const [key] of groups[0])a[key]=8+dice(85);
   a.skin=dice(choices.skin.length);a.iris=other(choices.iris.length,d.iris);
  }else if(k==='hair'){
   a.cut=other(cuts.length,d.cut);a.ink=dice(12);
  }else if(k==='body'){
   for(const [key] of groups[1])a[key]=6+dice(89);
   if(a.frame===d.frame)a.frame=(a.frame+45)%100;
  }else if(k==='outfit'){
   const start=theme<0?0:firstOf(theme),count=theme<0?looks.length:theme?8:24;
   a.look=start+(p.look>=start&&p.look<start+count?other(count,p.look-start):dice(count));
   a.color=other(12,p.color);Object.assign(a,tailoring(a.look));
   for(const [key] of groups[2])a[key]=10+dice(81);
  }else if(k==='accessory'){
   // Preserve manually selected facial features and masks when rolling jewellery.
   if(d.extra<5)a.extra=dice(5);
   a.pin=other(choices.pin.length,d.pin);a.jewel=dice(choices.jewel.length);
  }else return false;
  return apply(k,a);
 }
 return {apply,roll,reset:k=>apply(k,slots[k].start),canReset:k=>!same(slots[k].start,readPart(p,k)),
  undo(k){const last=slots[k].stack.pop();if(last)writePart(p,k,last);return !!last},canUndo:k=>!!slots[k].stack.length};
}
