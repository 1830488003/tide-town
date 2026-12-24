import {quarters,borough} from './quarters.js';
// Stable geographic IDs use the existing road and bridge network.
export const cities=[
 ['潮汐港','现代都市',0,1,[1,9,3,0],'滨海图书馆 蓝湾咖啡 岛上花店 麦浪烘焙 电影工作室 白帆公寓 帆影酒店 落日餐厅 交易中心 电视塔','沿海写字楼与临街店铺','海风卷起一张首映礼的半张票根。'],
 ['朱雀京','王朝武侠',1,3,[0,6,9,2],'翰林书院 听雨茶楼 杏林医馆 桂花糕点铺 归雁镖局 国公府邸 驿路客栈 望江酒楼 议事大殿 城门鼓楼','朱柱灰瓦与层檐宫阙','鼓楼换了值守旗，驿道上却没来一匹快马。'],
 ['界门城','跨界无限流',6,10,[9,2,10,6],'位面档案馆 中转茶室 异种花房 补给仓 界门工坊 观测员宿舍 过境旅舍 换班食堂 契约会馆 界门塔','黄铜拱环与转运机库','门环亮了一圈，入境名册上多出一行空白。'],
 ['星轨城','科幻未来',5,11,[11,9,1,3],'数据档案馆 失重茶室 水培温室 营养实验室 机甲工坊 轨道公寓 接驳旅舍 船坞食堂 星港议会 深空观测塔','悬挑舱体与青色光带','轨道上有一盏航灯逆着船队移动。'],
 ['白榆学城','现代校园',0,2,[0,6,2,9],'大学图书馆 社团茶室 植物温室 实习烘焙坊 美术教室 榆园宿舍 访学公寓 学生食堂 社团会馆 校史钟楼','红砖连廊与钟楼校舍','校钟多响了一次，公告栏上留着一张空白社团海报。'],
 ['月辉堡','魔法异界',7,8,[10,3,9,7],'咒文藏馆 星露茶室 魔药温室 月光面包房 炼金工坊 学徒小屋 旅法客栈 长桌宴厅 法师公会 占星塔','尖塔与紫晶石窗','一片星辉从尖塔落下，在水面停了几秒。'],
 ['余烬关','灾变生存',8,12,[6,2,9,0],'避难所档案室 净水站 急救诊所 物资仓库 修理工坊 幸存者住所 值守驿站 配给食堂 搜救会馆 瞭望塔','钢板加固与岗哨','风里传来三声短哨，关卡升起了黄色信号旗。'],
 ['云岫山','仙侠玄幻',1,5,[1,11,6,7],'藏经书阁 听泉茶坊 百草药庐 灵谷坊 铸剑工坊 松间别院 山门客栈 素斋食堂 宗门大殿 观星塔','玉脊飞檐与叠层山阁','山门铜铃无风自鸣，云缝里露出一道剑痕。'],
 ['芦湾埠','田园航海',9,4,[5,6,2,1],'潮汛书屋 芦花茶坊 渔家花圃 稻香磨坊 造船工坊 渔家小院 水手旅舍 码头酒馆 渔行会馆 望潮塔','木梁、晒台与桅杆','退潮后，渡口石阶上搁着一只刻有船号的木浮标。']
].map(([name,genre,family,theme,palette,places,view,clue])=>({name,genre,family,theme,palette,places:places.split(' '),view,clue}));
export const cityAt=p=>borough(p.x,p.z);
export const zoneName=(t,i)=>t.atlas?cities[i].name:quarters[i][2];
// Each district has a different landmark site, density and street frontage.
export const focal=[7,0,5,8,1,6,8,3,9];
const landUse=[
 [0,8,1,4,6,5,7,9,2,3],[9,8,1,7,0,4,6,3,2,5],[4,6,5,0,7,9,3,1,8,2],
 [8,4,5,6,7,2,3,0,9,1],[0,9,8,7,2,3,1,4,5,6],[1,8,4,3,0,6,9,7,5,2],
 [7,3,8,1,4,6,2,5,9,0],[0,4,8,9,1,2,7,5,3,6],[1,4,3,0,6,7,8,2,5,9]
];
export function cityLot(i){
 const zone=Math.floor(i/18),j=i%18,c=cities[zone],v=landUse[zone][j]??5;
 const model=c.family*10+v;
 const floors=[4,2,3,4,3,3,1,2,1][zone];
 return {name:j<10?c.places[v]:c.name+['东','南','西','北','上','下','前','后'][j-10]+['街公寓','坊小院','区舱室','区居所','苑宿舍','塔住宅','营地','峰洞府','村木屋'][zone],
 kind:v>=8?5:v,theme:c.theme,model,color:c.palette[(j*3+Math.floor(j/4))%4],floors:Math.min(5,v===9?floors+2:Math.max(1,floors-((j+zone)%3===2?1:0)-(j>=10&&zone!==3?1:0)))};
}
export function settle(t,home){
 const [x,z]=quarters[home];
 t.atlas={home,visited:[home]};
 t.shops=t.shops.map((_,i)=>cityLot(i));
 t.player.x=x-4;t.player.z=z-19.35;
 t.cars=garage(home);
}
export function garage(home){
 const [x,z]=quarters[home];
 return [{x:x-1,z:z-19.35,r:0},{x:x+2.46,z:z+7,r:0},{x:x+26,z:z+21.5,r:Math.PI/2}];
}
export const direction=(i,j)=>{
 const [x,z]=quarters[i],[a,b]=quarters[j];
 const step=v=>((v/96+4)%3);
 return ['北','','南'][step(b-z)]+['西','','东'][step(a-x)];
};
export function discover(t){
 const z=cityAt(t.player);
 if(!t.atlas||t.atlas.visited.includes(z))return;
 t.atlas.visited.push(z);
 return cities[z];
}
