import {looks,tailoring,starter,choices} from './appearance.js';
import {firstOf} from './catalog.js';
import {plots,front,blueprints} from './quarters.js';
import {sizes,district} from './design.js';
import {districtType} from './facades.js';
export const goods=[
 ['旅行手记',16,24],['海盐拿铁',12,23],['鲜花',18,25],['牛角面包',6,26],['袖珍收音机',35,29],['陶瓷茶壶',21,32],['旅行箱',45,17],['时令果篮',15,33],['冰美式',9,23],['柚子气泡茶',10,23],['软枕',13,35],['篮球',17,27],['笔记本电脑',135,28],['白瓷盘',7,34],
 ...choices.jewel.slice(1).map((s,i)=>[s,24+i*4,21,'jewel',i+1]),
 ...choices.pin.slice(1).map((s,i)=>[s,16+i*5,21,'pin',i+1]),
 ...looks.map((s,i)=>[s,38+i%8*3,21,'look',i])
];
// Keep previous item indices stable.
export const silverFish=goods.length;
goods.push(['芦湾银鱼',7,34]);
export const ration=goods.length;
goods.push(['驿仓米包',0,26]);
export const consumable=id=>id===ration||id===silverFish||[1,3,7,8,9].includes(id);
export const wearable=id=>goods[id]?.[3];
export const services=['按建筑用途','仅交谈','书籍文具','饮品','花艺','烘焙','影音','服装配饰','旅行用品','餐食','杂货','通用商品'];
const staples=[[0,12],[1,8,9],[2,13],[3,9],[4,11],[5,10],[6,10],[7,3,13]];
const integer=(n,max)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
export function item(t,id){return goods[id]||t.relics?.[id-10000];}
export function stock(t,o){
 const held=Object.entries(o.bag||{}).filter(([,n])=>n);
 // Keep the catch visible even in shorter resident summaries.
 const rice=held.findIndex(([id])=>+id===ration);
 if(rice>0)held.unshift(...held.splice(rice,1));
 const fish=held.findIndex(([id])=>+id===silverFish);
 if(fish>0)held.unshift(...held.splice(fish,1));
 return held.slice(0,32).map(([id,n])=>[item(t,id)[0],n]);
}
function validInventory(o,t){
 return o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>String(+k)===k&&integer(+k,11500)&&!!item(t,+k)&&integer(o[k],999));
}
export function checkTrade(t){
 if(t.relics!==undefined&&(!Array.isArray(t.relics)||t.relics.length>1500||!t.relics.every(a=>Array.isArray(a)&&a.length===2&&typeof a[0]==='string'&&a[0].trim()&&a[0].length<=24&&!/[<>{}\x00-\x1f]/.test(a[0])&&integer(a[1],999999))))throw Error('物品目录无效');
 if(t.lore?.fillBags!==undefined&&typeof t.lore.fillBags!=='boolean')throw Error('背包选项错误');
 for(const p of t.people)if(p.offer!==undefined&&(!p.offer||!integer(p.offer.id,11500)||!integer(p.offer.qty,999)||!p.offer.qty||!(p.bag?.[p.offer.id]>=p.offer.qty)))throw Error('赠礼无效');
 const m=t.market;
 if(m?.legacy!==undefined&&typeof m.legacy!=='boolean'||t.shops.some(h=>h.service!==undefined&&!integer(h.service,services.length-1)))throw Error('经营范围错误');
 if(m?.enabled!==undefined&&typeof m.enabled!=='boolean')throw Error('交易开关无效');
 for(const {errand:e} of t.people){
   if(e===undefined)continue;
   if(!e||!integer(e.lot,t.shops.length-1))throw Error('购物地点错误');
   if(e.item===undefined){
      if(!integer(e.until,1e8))throw Error('购物记录错误');
   }else if(!integer(e.item,goods.length-1)||!Number.isFinite(e.x)||!Number.isFinite(e.z)||
        !Number.isFinite(e.left)||e.left<0||e.left>900)throw Error('购物行程错误');
 }
 if(m!==undefined&&(!m||!integer(m.round,1e8)||!integer(m.turn,9999)||!integer(m.gap,9999)||!Array.isArray(m.news)||m.news.length>12||!m.news.every(x=>typeof x==='string'&&x.length<=160)))throw Error('交易记录无效');
 for(const o of [t.player,...t.people,...t.shops])if((o.cash!==undefined&&!integer(o.cash,1e9))||(o.bag!==undefined&&!validInventory(o.bag,t)))throw Error('钱包或库存无效');
}
export function serviceOf(t,i){
 const h=t.shops[i];
 if(h.service)return h.service;
 if(t.market?.legacy)return 11;
 if(/服装|服饰|时装|裁缝|成衣|首饰|衣铺|布庄|衣坊|配饰/.test(h.name))return 7;
 if(/书店|文具店/.test(h.name))return 2;
 if(/咖啡|茶馆|饮品|茶饮/.test(h.name))return 3;
 const type=districtType(h);
 if(type==='market'||type==='mall')return 10;
 if(type==='stationery')return 2;
 if(type==='school'||type==='lane'||h.kind===5)return 1;
 if(!t.lore&&h.model!=null){
    const v=blueprints[h.model].v;
    if(v===4&&h.kind===4)return 7;
    if(v>=8&&h.kind===7)return 1;
 }
 return [2,3,4,5,6,1,8,9][h.kind];
}
export function shopList(t,i){
 const h=t.shops[i],service=serviceOf(t,i);
 if(service===1)return [];
 const groceries=[3,7,9,10,11,12,13];
 if(service===10)return groceries;
 if(service!==7&&service!==11)return staples[[0,0,0,1,2,3,4,5,6,7][service]];
 const theme=district(h,i,t.lore?.name);
 const rack=[14+i%3,17+i%3,...Array.from({length:8},(_,j)=>20+firstOf(theme)+j)];
 if(service===7)return rack;
 const type=districtType(h);
 const shop=type==='market'?groceries:type==='school'?[0,11,12]:/咖啡|茶馆/.test(h.name)?staples[1]:staples[h.kind];
 return [...shop,...rack];
}
export function setup(t){
 t.market??={round:0,turn:0,gap:0,enabled:false,news:[]};
 t.market.legacy??=!!t.market.enabled;
 for(const o of [t.player,...t.people])o.bag??={};
 // Seed only once. Empty bags after a transfer must stay empty.
 for(const [i,p] of t.people.entries()){
   if(p.packed)continue;
   p.packed=true;
   if(Object.keys(p.bag).length||p.emptyBag||t.lore?.fillBags===false)continue;
   if(t.lore){
     const simple=[0,2,5,7,13];
     const id=/花|园丁/.test(p.job)?2:/厨|烘焙/.test(p.job)?7:/茶/.test(p.job)?5:simple[i%simple.length];
     p.bag[id]=1;
   }else{
     const id=/灯塔|电台|唱片/.test(p.job)?4:/书|记者/.test(p.job)?0:/花/.test(p.job)?2:/烘焙|面包/.test(p.job)?3:/咖啡/.test(p.job)?1:/运动|教练/.test(p.job)?11:i%14;
     p.bag[id]=1;p.bag[[0,2,3,7,9,14,17][i%7]]=1;
   }
 }
 if(!t.lore&&!t.player.packed){
    t.player.packed=true;
    if(!Object.keys(t.player.bag).length)t.player.bag={0:1,2:3,3:2,4:1,7:1,14:1};
 }
 if(!t.market.enabled)return;
 t.player.cash??=160;
 t.people.forEach((p,i)=>{p.cash??=85+13*(i%8)});
 t.shops.forEach((h,i)=>{
   h.cash??=350;h.bag??={};
   for(const id of shopList(t,i))h.bag[id]??=wearable(id)?2:8;
 });
}
export function trade(t,o,i,id,sell=false){
 if(!t.market.enabled)return '交易未开启';
 const h=t.shops[i],g=goods[id];
 if(!g||!h||!shopList(t,i).includes(id))return '店内没有这种商品';
 const [from,to]=sell?[o,h]:[h,o],price=sell?Math.floor(g[1]*.55):g[1];
 if(!from.bag[id])return '库存不足';
 if(from.cash>1e9-price)return '钱包已满';
 if(to.cash<price)return '余额不足';
 if(to.bag[id]>=999)return '库存已满';
 if(sell&&wearable(id)&&equipped(t,o,id)&&from.bag[id]===1)return '穿戴中，请先更换';
 from.cash+=price;to.cash-=price;from.bag[id]--;to.bag[id]=(to.bag[id]||0)+1;

 return '';
}
function actor(t,o){return o===t.player?t.avatar??starter:o}
export function equipped(t,o,id){
 if(!wearable(id))return false;
 const [,,,field,v]=goods[id],a=actor(t,o);
 return field==='look'?a.look===v:!!field&&a.dna?.[field]===v;
}
export function use(t,o,id){
 if(!o.bag[id])return false;
 const [name,,kind,field,v]=goods[id];
 if(field){
   if(o===t.player){t.avatar??=JSON.parse(JSON.stringify(starter))}
   const a=actor(t,o);
   if(field==='look'){a.look=v;a.dna={...a.dna,...tailoring(v)}}
   else a.dna={...a.dna,[field]:v};
 }else if(consumable(id)){
   o.bag[id]--;if(o===t.player&&kind===23)delete t.drink;
 }else return false;
 return true;
}
// Only successful player replies count. No timers, requests or executable model output.
export function commerceTurn(t,focus,crowd,onDuty=-1){
 const m=t.market;
 if(!m.enabled)return [];
 if(!m.gap||++m.turn<m.gap)return [];
 m.turn=0;m.round++;
 const planned=[];
 // Local producers supply a sold unit. Shops pay the worker out of cash on hand.
 t.shops.forEach((shop,j)=>{
    const list=shopList(t,j),id=list.find(id=>shop.bag[id]<(wearable(id)?2:8));
    if(id===undefined)return;
    const worker=t.people[(j*7+m.round)%t.people.length],pay=Math.ceil(goods[id][1]*.8);
    if(shop.cash<pay||worker.cash+pay>1e9)return;
    shop.cash-=pay;worker.cash+=pay;shop.bag[id]++;
 });
 const shops=t.shops.map((h,j)=>shopList(t,j));
 for(let i=0;i<t.people.length;i++){
   const p=t.people[i],pos=crowd[i];
   if(t.passenger?.id===i||p.roadStop||i===onDuty||p.date||p.errand?.item!=null||!pos||(i!==focus&&(i+m.round)%4))continue;
   const wish=(p.status||'')+' '+(p.log.at(-2)||'');
   const hint=/面包|饿|餐厅/.test(wish)?3:/咖啡|拿铁/.test(wish)?1:/看书|读书/.test(wish)?0:null;
   const type=/衣服|换装|外套|裙子/.test(wish)?1:/配饰|首饰|发卡/.test(wish)?2:(Math.floor(i/4)+m.round)%3;
   let best=Infinity,trip;
   for(let j=0;j<shops.length;j++){
      const d=distanceToDoor(pos,j);
      if(d>=best)continue;
      const ids=shops[j].filter(id=>{
          if(!t.shops[j].bag[id]||goods[id][1]>p.cash||p.bag[id]>=999)return false;
          if(hint!==null)return id===hint;
          if(wearable(id)&&(p.bag[id]||equipped(t,p,id)))return false;
          return type===1?wearable(id)==='look':type===2?['pin','jewel'].includes(wearable(id)):!wearable(id);
      });
      if(!ids.length)continue;
      best=d;
      trip={lot:j,item:ids[(i+m.round)%ids.length],x:pos.x,z:pos.z,left:Math.min(900,110+d*4)};
   }
   if(trip){p.errand=trip;planned.push(i)}
 }
 return planned;
}
function distanceToDoor(p,j){
 const [x,z]=plots[j],delta=v=>v-288*Math.round(v/288);
 return Math.hypot(delta(p.x-x),delta(p.z-z-front(j)*(sizes[j][1]/2+1.55)));
}
export function shopping(t,p){
 const e=p.errand;
 return !!(t.market?.enabled&&t.market.gap&&e?.item!=null);
}
// Only settle a planned trip once, at the physical door. Stock isn't reserved.
export function arriveShop(t,p,pos,elapsed=0){
 if(!shopping(t,p))return;
 const e=p.errand,j=e.lot,id=e.item;
 e.x=pos.x;e.z=pos.z;e.left=Math.max(0,e.left-elapsed);
 const there=distanceToDoor(pos,j)<.85;
 if(!there&&e.left>0)return;
 delete p.errand;
 const failed=!there?'未能抵达':wearable(id)&&(p.bag[id]||equipped(t,p,id))?'已有同款':trade(t,p,j,id);
 const worn=!failed&&!!wearable(id)&&use(t,p,id);
 const note=p.name+' 在'+t.shops[j].name+(failed?'没买到'+goods[id][0]+'（'+failed+'）':'买了'+goods[id][0]+(worn?'并换上了':''));
 t.market.news.unshift(note);t.market.news.length=Math.min(t.market.news.length,12);
 return {worn,note,failed};
}
export function cancelOrders(t){
 for(const p of t.people)if(p.errand?.item!=null)delete p.errand;
}
