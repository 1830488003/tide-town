// IDs are append-only. The first 24 outfits and 20 hairstyles belong to v0.7 saves.
export const themes=['原版混搭','现代都市','校园运动','华夏古装','江湖武侠','东方仙侠','和风祭典','欧洲宫廷','西幻骑士','哥特夜宴','蒸汽机械','未来科幻','荒野部族'];
export const races=['人类','猫耳族','狐耳族','兔耳族','狼耳族','精灵','龙族','恶魔','猫兽人','狐兽人','狼兽人','熊兽人'];
export const coats=['琥珀橘','霜白','烟灰','墨黑','栗棕','海蓝','樱粉','银紫'];
export const fur=['#e38a42','#ebedef','#75849b','#39364b','#975c41','#468baf','#dd8497','#a599c7'];
// Each row defines eight patterns. Digits encode collar, hem, sleeve and trim.
const designs=[
 ['港区风衣 都市套装 黑胶歌手 晨间针织 都会西装 咖啡围裙 海盐短衫 雨巷长衣','1421 1123 3003 0210 1023 0211 0501 2423'],
 ['田径队长 水手制服 网球社 弓道部 学院代表 啦啦队 冰场练习 棒球经理','3001 5101 0102 4231 1023 0104 3022 0513'],
 ['青衫书生 襦裙采莲 云锦宫装 曲裾深衣 羽林圆领 对襟罗裙 团扇侍女 鹤氅长衣','4321 4231 0334 4331 3023 0234 4221 4334'],
 ['夜行剑客 轻甲镖师 红绸刀客 侠盗短打 锦衣巡使 塞外弓手 江湖郎中 竹影游侠','4024 3413 4421 0014 3424 2501 4423 5021'],
 ['云海道袍 流霞仙裙 星河祭衣 灵蝶舞衣 玄门掌教 凌霄剑侍 月下神使 青鸾羽衣','4331 4334 5331 4134 3323 4424 5233 0334'],
 ['浪人羽织 樱花振袖 神社巫女 夏祭浴衣 竹林剑士 花火小袖 红叶袴 雪灯狩衣','4021 4334 4230 4324 4421 4134 4223 0333'],
 ['王庭礼服 玫瑰舞会 露台茶会 丝绒公爵 近卫礼装 宫廷乐师 珍珠皇后 蕾丝侍从','3023 0334 1211 1423 3021 5224 5333 1124'],
 ['晨星重甲 银翼圣骑 森林游侠 雪境法师 北境骑士 龙骑轻铠 圣殿祭司 远征斥候','3004 3421 2513 5331 5023 3114 0323 2001'],
 ['午夜伯爵 黑蔷薇 暮色修女 荆棘人偶 古堡执事 暗月魔女 蝙蝠舞裙 白夜挽歌','1423 0134 3321 1113 1023 5334 5101 0224'],
 ['钟楼发明家 黄铜机械师 齿轮学徒 飞艇领航 车站督察 怀表侦探 蒸汽药师 工坊信使','1024 3003 1111 2523 3423 1221 2214 0514'],
 ['星港机师 霓虹偶像 光轨特勤 月面勘探 深空舰长 仿生医师 电弧猎手 零号实验','3021 0102 3501 2022 3423 3220 0514 1122'],
 ['沙海猎人 林地萨满 草原驯兽师 风谷行者 雪原守卫 赤岩战舞 羽冠祭师 苔原游牧','2514 5233 0501 2403 5024 0114 5334 2421']
];
export const newLooks=designs.flatMap(([titles])=>titles.split(' '));
export const newSpecs=designs.flatMap(([,codes])=>codes.split(' ').map(x=>Array.from(x,Number)));
export const themeOf=look=>look<24?0:1+Math.floor((look-24)/8);
export const firstOf=t=>t?24+(t-1)*8:0;
export const hairVariants=['原型','斜分挑染','风卷层次','月牙偏梳','束羽长鬓'];
export const baseNames=['短碎发','披肩直发','高丸子','蓬松卷','鸭舌帽','侧分短发','高马尾','双丸子','短卷发','宽檐帽','齐刘海','及腰长发','发簪盘发','双卷辫','贝雷帽','背头','双马尾','低髻','波浪长发','兜帽'];
export const hairNames=hairVariants.flatMap((style,i)=>baseNames.map(n=>i?style+'·'+n:n));
export const raceHints=[
 /人类|人族|\bhuman\b/i,/猫娘|猫耳|猫妖|猫族|catgirl|neko/i,/狐娘|狐耳|狐妖|狐狸|狐仙|狐族|九尾|kitsune/i,
 /兔耳|兔娘|兔族|bunny/i,/狼耳|狼娘|狼族/i,/精灵|尖耳|\belf\b/i,/龙族|龙人|龙裔|龙女|龙角|dragonkin/i,/恶魔|魔族|魅魔|魔角|demon/i,
 /猫兽人|猫福瑞|拟人猫|兽人猫|feline/i,/狐兽人|狐福瑞|狐狸兽人|拟人狐|兽人狐/i,/狼兽人|狼福瑞|狼人|拟人狼|兽人狼|werewolf/i,/熊兽人|熊福瑞|熊人|拟人熊|兽人熊/i
];
const genres=[null,/现代|都市|西装|时装|通勤|风衣/,/学院制服|校园|校服|运动服|水手服|棒球/,/汉服|古装|唐装|华服|襦裙|书生|深衣|宫装|古代|古风/,/江湖|武侠|剑客|侠客|镖师|锦衣|侠盗/,/仙侠|修仙|仙子|修士|掌门|道袍|道士|师尊|仙门/,/和风|和服|巫女|浪人|浴衣|武士|振袖/,/欧洲|欧式|宫廷|公主|公爵|贵族|王子|维多利亚/,/西幻|骑士|重甲|盔甲|法师|游侠|中世纪|圣殿/,/哥特|吸血鬼|魔女|执事|修女|古堡/,/蒸汽|机械师|齿轮|飞艇/,/科幻|未来|星舰|赛博|机甲|星际|仿生|太空/,/部族|部落|荒野|萨满|游牧|草原/];
export function themeHint(s){
 return [10,11,9,6,5,4,8,7,3,12,2,1].find(i=>genres[i].test(s));
}
export function identityHint(text=''){
 const info={};
 const explicit=text.match(/(?:性别|性別|gender|sex)\s*[:：=]\s*["']?(female|male|男|女)/i)?.[1];
 if(!explicit&&/(?:^|[，,、\s])男(?:$|[，,、\s])/.test(text))info.sex=1;
 else if(!explicit&&/(?:^|[，,、\s])女(?:$|[，,、\s])/.test(text))info.sex=0;
 else if(explicit)info.sex=Number(/^(男|male)$/i.test(explicit));
 else if(/校草|学长|学弟|男角色|男居民|男生|男性|男子|男生|男人|男孩|男士|少年|男主|男剑客|男骑士|男狐|男狼|男兽人|王子|公爵|\bmale\b/i.test(text))info.sex=1;
 else if(/校花|学姐|学妹|女王|女角色|女居民|女性|女子|女生|女人|女孩|女士|少女|女主|女骑士|女剑客|猫娘|狐娘|兔娘|狼娘|龙女|公主|巫女|修女|魔女|仙子|老板娘|\bfemale\b/i.test(text))info.sex=0;
 const subject=text.match(/(?:种族|種族|族群|race|species)\s*[:：=]\s*([^,，、。;；\n]+)/i)?.[1]||text;
 let race=[8,9,10,11,0,1,2,3,4,5,6,7].find(i=>raceHints[i].test(subject));
 if(/福瑞|furry|兽人/i.test(subject)&&!(race>=8))race=/狐/.test(subject)?9:/熊/.test(subject)?11:/猫/.test(subject)?8:10;
 if(race!=null)info.race=race;
 const coat=subject.match(/(橘|白|灰|黑|棕|蓝|粉|紫)(?:色|毛)?(?:猫|狐|狼|熊|皮毛)/)?.[1];
 if(coat)info.coat='橘白灰黑棕蓝粉紫'.indexOf(coat);
 return info;
}
export function themeLook(t,s,sex=0,seed=0){
 const roles=[null,/西装|咖啡|歌手|针织|外套/,/田径|水手|网球|弓道|学院|啦啦|冰场|棒球/,/书生|襦裙|宫装|深衣|羽林|对襟|团扇|鹤氅/,/剑客|镖师|刀客|侠盗|锦衣|弓手|郎中|游侠/,/道袍|仙裙|祭衣|舞衣|掌教|剑侍|神使|羽衣/,/浪人|振袖|巫女|浴衣|剑士|小袖|红叶|狩衣/,/礼服|舞会|茶会|公爵|近卫|乐师|皇后|侍从/,/重甲|圣骑|游侠|法师|骑士|龙骑|祭司|斥候/,/伯爵|蔷薇|修女|人偶|执事|魔女|蝙蝠|挽歌/,/发明|机械师|学徒|领航|督察|侦探|药师|信使/,/机师|偶像|特勤|勘探|舰长|医师|猎手|实验/,/猎人|萨满|驯兽|行者|守卫|战舞|祭师|游牧/];
 const role=s.match(roles[t])?.[0];
 const match=t===1?[4,5,2,3,0][roles[t].source.split('|').indexOf(role)]:roles[t].source.split('|').indexOf(role);
 return firstOf(t)+(match>=0?match:(sex?[0,4]:[1,2,3,5,6,7])[seed%(sex?2:6)]);
}
export function balance(people){
 const missing=people.filter(p=>p.dna?.sex==null);
 const need=Math.max(0,Math.min(missing.length,Math.round(people.length/3)-people.filter(p=>p.dna?.sex===1).length));
 missing.forEach((p,i)=>{p.dna={...p.dna,sex:+(Math.ceil((i+1)*need/missing.length)>Math.ceil(i*need/missing.length))}});
}
export function residentStyle(i){
 const male=[0,3,6,8,11,13,15,16,25,29].includes(i);
 const look=[28,31,26,3,41,29,32,115,104,44,47,34,58,111,65,80,56,61,73,92,67,99,106,88,114,96,81,37,50,112][i];
 const race=[0,1,5,0,2,3,10,4,0,0,5,1,2,11,0,6,0,3,0,9,1,0,4,7,8,0,5,1,2,0][i];
 const cut=[15,23,11,5,32,16,40,26,20,46,57,28,62,8,13,45,66,30,18,21,37,38,41,11,0,35,51,7,82,60][i];
 return {look,hair:cut%5,dna:{sex:+male,race,coat:[2,6,4,0,0,1,2,3][i%8],cut}};
}
