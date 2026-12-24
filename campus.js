import {plazas,landmark} from './plazas.js';
function clubPhase(minute,start){
  const m=((minute-start)%1440+1440)%1440;
  let phase,left;
  if(m<15){phase='gather';left=15-m;}
  else if(m<60){phase='live';left=60-m;}
  else{phase='idle';left=1440-m;}
  return {phase:phase,left:Math.ceil(left)};
}
export const field=plazas[4],inField=p=>!!p&&landmark(p.x,p.z)===field;
const spot=(x,z)=>({x:field.x+field.dx+x,z:field.z+z});
export const clubs=[
 {name:'天文社',start:1200,hours:'20:00–21:00',color:'#5478da',verb:'校准北极星',job:'校对星图',likes:/星|理科|实验|天文|科学/,goal:spot(-3.4,-.7),clue:'北半球长曝光照片上，群星绕着哪个位置画圆？',answers:['圆弧的交汇处','圆心附近','最亮的光点'],correct:1,hint:'看星轨的旋转中心，别只看亮度。'},
 {name:'田径社',start:960,hours:'16:00–17:00',color:'#ea973c',verb:'完成折返跑',job:'在跑道旁计时',likes:/运动|爽朗|田径|跑步|球/,goal:spot(-3.4,1.45),end:spot(3.4,1.45)},
 {name:'戏剧社',start:1050,hours:'17:30–18:30',color:'#c73458',verb:'完成即兴对戏',job:'温习台词',likes:/表演|剧|演员|文学|音乐|艺术|校史/,goal:spot(3.4,-.7),clue:'幕布后传来暗号「谁把冬天锁进了钟楼？」剧本要求你用一句反问把秘密推回去。',answers:['钥匙不一直在你手里吗？','我知道是谁。','等到春天再说吧。'],correct:0,hint:'让对方回答一个问题，同时点出对方也有嫌疑。'}
];
export const currentClub=t=>clubs.find(c=>c.name===t.atlas?.results?.[4]);
export const period=(t,c=currentClub(t))=>c&&clubPhase(t.time,c.start);
export function validCampus(a){
 const flags=a.flags;
 return (flags===undefined||!!a.results?.[4]&&Array.isArray(flags)&&flags.length<=3&&new Set(flags).size===flags.length&&flags.every(x=>clubs.some(c=>c.name===x)))&&
 (a.lap===undefined||a.results?.[4]==='田径社'&&[1,2].includes(a.lap));
}
export function fieldState(t){
 const c=currentClub(t);if(!c)return '招新板还空着';
 const {phase,left}=period(t,c);
 const flags=t.atlas.flags?.join('、');
 return c.name+'招新海报 '+c.hours+'，'+({idle:left+' 分钟后集合',gather:'集合中，'+left+' 分钟后开始',live:'活动时段，还剩 '+left+' 分钟'})[phase]+(flags?'。树下已挂旗的社团有'+flags:'');
}
export function schoolPlan(t,i,minute){
 const p=t.people[i];
 if(p.homeCity!==4||p.date||p.errand||p.sites?.length)return;
 const c=currentClub(t),phase=c?clubPhase(minute,c.start).phase:'idle';
 // Keep the noticeboard staffed in the built-in town without assigning imported jobs.
 const clerk=!t.lore&&p.job==='社团干事';
 if(phase==='idle')return clerk&&minute>=840&&minute<1260?{...spot(0,-1.6),loc:'白榆操场',what:c?'照看招新板':'等候招新'}:undefined;
 const score=q=>c.likes.test(q.job+' '+q.trait)?2:!t.lore&&q.job==='社团干事'?1:0;
 const priority=score(p);
 let rank=0;
 for(let j=0;j<t.people.length;j++){
    const q=t.people[j];
    if(q.homeCity!==4||q.date||q.errand||q.sites?.length||j===i)continue;
    const other=score(q);
    if((other>priority||other===priority&&j<i)&&++rank>=3)return;
 }
 const pos=phase==='gather'?spot((rank-1)*1.5,-2.1):c.end?spot((rank-1)*2,.15):spot((c.goal.x-field.dx-field.x)*.65,(rank-1)*1.4);
 return {...pos,loc:'白榆操场',what:c.name+' · '+(phase==='gather'?'签到集合':c.job),club:c.name};
}

export const mark=t=>t.atlas?.lap===1?currentClub(t)?.end:currentClub(t)?.goal;
export const atMark=t=>!!mark(t)&&Math.hypot(t.player.x-mark(t).x,t.player.z-mark(t).z)<=1.35;
