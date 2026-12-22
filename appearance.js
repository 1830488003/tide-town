export const looks=['户外背包','长裙围裙','长款外套','咖啡师','短袖裙装','斜挎风衣','围巾短袖','海滨裙装','工装背心','围巾长衫','飞行夹克','书院交领','游侠披肩','星舰制服','晚礼长裙','棒球外套','高领毛衫','学院制服','立领长衫','旅行斗篷'];
export const cuts=['短碎发','披肩直发','高丸子','蓬松卷','鸭舌帽','侧分短发','高马尾','双丸子','短卷发','宽檐帽','齐刘海','及腰长发','发簪盘发','双卷辫','贝雷帽','背头','双马尾','低髻','波浪长发','兜帽'];
export const groups=[
 [['face','脸宽'],['jaw','下颌'],['chin','脸长'],['eyes','眼睛大小'],['space','眼距'],['tilt','眼尾'],['brow','眉形'],['nose','鼻梁'],['mouth','唇宽']],
 [['height','身高'],['frame','肩宽'],['waist','腰围'],['legs','腿长']],
 [['length','衣摆长度'],['flare','下摆宽度'],['sleeve','袖口宽度']]
];
export const choices={
 skin:['瓷白','浅杏','暖杏','小麦','棕褐','深棕'],iris:['琥珀','深棕','松绿','海蓝','青灰','紫罗兰'],
 extra:['无','细框眼镜','圆框眼镜','长耳坠','耳钉','短须','面罩','尖耳'],
 collar:['圆领','翻领','围巾','立领','交领','披肩'],bottom:['长裤','百褶短裙','中长裙','及踝裙','长衣摆','短裤'],
 pattern:['纯色','双道滚边','横纹','金扣','镶边束带'],arm:['短袖','七分袖','长袖','宽袖']
};
export const swatches=['#ffdec6','#f8c5a6','#e9a47e','#c58360','#985940','#693e32'];
export const eyes=['#99532b','#482827','#167261','#256099','#536a72','#6f4a8f'];
const specs=[
 [0,0,0,1],[0,2,1,1],[1,4,2,3],[1,0,1,3],[0,1,0,4],[1,4,2,1],[2,0,0,0],[0,2,0,1],[3,0,0,3],[2,4,2,1],
 [3,0,2,1],[4,3,3,4],[5,4,1,4],[3,0,2,1],[0,3,0,4],[0,0,2,1],[3,0,2,2],[1,1,2,3],[3,4,2,3],[5,0,2,4]
];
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
 const job=p.job||'',r=hash(p);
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
 const dna={...defaults,...tailoring(look),cut,skin:rand(4),iris:rand(6),extra,...p.dna};
 if(p.hair!==dna.cut%5&&p.hair!==dna.cut)dna.cut=p.hair;
 return {look,dna};
}
// Keep explicit presets intact. Persist a compact recipe for otherwise automatic choices.
export function assignWardrobe(people){
 const used=new Set();
 const pair=(look,cut)=>look*cuts.length+cut;
 const entries=people.map((p,i)=>({p,...appearance(p,i)}));
 for(const {p,look,dna} of entries)if(p.look!=null)used.add(pair(look,dna.cut));
 for(const {p,look,dna} of entries){
    if(p.look!=null)continue;
    const pool=[look];
    if(/咖啡|烘焙|服务员/.test(p.job))pool.push(3,1);
    else if(/剑客|侠客|武士|猎人|游侠|仙子|修士|书生|掌门|道士|师尊/.test(p.job))pool.push(11,12,18,19);
    else if(!/星舰|星际|机甲|法师|巫师|术士/.test(p.job))pool.push(10,15,2,16,6,8,7,9,14,0,4,5,17);
    const variants=[dna.cut];
    if(p.dna?.cut==null)for(let k=p.hair;k<cuts.length;k+=5)if(k!==dna.cut)variants.push(k);
    let next=look,cut=dna.cut;
    search:for(const c of variants)for(const l of pool)if(!used.has(pair(l,c))){next=l;cut=c;break search}
    used.add(pair(next,cut));p.look=next;p.dna={...p.dna,cut};
 }
}
