export const names=[["海滨玻璃书库", "海风茶饮馆", "珊瑚花草坊", "海盐面包房", "灯塔工坊", "礁潮住宅", "风帆旅舍", "海贝餐厅", "浪湾会馆", "潮汐观测塔"], ["古城墨香书库", "青瓦茶饮铺", "杏花花草坊", "麦香烘焙铺", "青铜工坊", "青砖住宅", "驿站旅舍", "灯笼餐厅", "鼓楼会馆", "天文观星塔"], ["和风纸本书库", "抹茶茶饮舍", "樱庭花草坊", "和菓烘焙房", "竹器工坊", "浅草住宅", "宿屋旅舍", "怀石餐厅", "町屋会馆", "风铃钟塔"], ["羊皮卷藏馆", "蜂蜜茶饮坊", "草药花草坊", "黑麦烘焙坊", "铁匠工坊", "石砌住宅", "马车旅舍", "长桌餐厅", "城堡会馆", "钟楼高塔"], ["哥特彩窗书库", "玫瑰茶饮室", "黑蔷薇花草坊", "修道烘焙房", "石雕工坊", "尖拱住宅", "烛影旅舍", "壁画餐厅", "教堂会馆", "尖顶钟塔"], ["星际数据书库", "能量茶饮吧", "水培花草坊", "营养烘焙舱", "机械工坊", "舱体住宅", "轨道旅舍", "光影餐厅", "枢纽会馆", "量子高塔"], ["蒸汽图纸书库", "锅炉茶饮馆", "温室花草坊", "酵母烘焙房", "齿轮工坊", "铁皮住宅", "旅客栈房", "汽笛餐厅", "公会会馆", "蒸汽钟塔"], ["魔法卷轴书库", "星露茶饮室", "月光花草房", "魔药烘焙房", "炼金工坊", "尖顶住宅", "学徒旅舍", "烛星宴厅", "法师会馆", "星象高塔"], ["牧羊书库", "篝火茶饮摊", "风滚花草圃", "荒野烘焙房", "铁砧工坊", "木屋住宅", "辕马旅舍", "火塘餐厅", "哨站会馆", "瞭望高塔"], ["树皮书库", "花露茶饮亭", "苔藓花草室", "松果烘焙房", "藤编工坊", "树屋住宅", "林间旅舍", "蘑菇餐厅", "年轮会馆", "林海月塔"], ["沙绘书库", "薄荷茶饮棚", "仙人掌花草房", "椰枣烘焙屋", "陶泥工坊", "土坯住宅", "驼铃旅舍", "香料餐厅", "集市会馆", "沙海星塔"], ["毛皮书库", "热饮茶室", "苔原花草房", "雪麦面包坊", "木雕工坊", "木构住宅", "炉火旅舍", "雪松长桌厅", "议事会馆", "极光高塔"]];
import {themeHint} from './catalog.js';
export const families=['海滨现代','东方古城','和风町屋','欧陆城堡','哥特石城','星际都市','蒸汽工业','魔法学院','荒野边境','森林精灵','沙海绿洲','雪境北欧'];
export const quarters=[[0,0,'潮汐港'],[-96,-96,'青瓦町'],[0,-96,'黑石堡'],[96,-96,'星轨城'],[-96,0,'铜钟街'],[96,0,'法师岭'],[-96,96,'西风原'],[0,96,'翠林湾'],[96,96,'极光岛']];
export const cell=x=>x-96*Math.floor((x+48)/96);
const grid=[1,2,3,4,0,5,6,7,8];
export const borough=(x,z)=>grid[((Math.floor((z+144)/96)%3)+3)%3*3+((Math.floor((x+144)/96)%3)+3)%3];
const original=[[-12,-10],[12,-10],[-12,10],[12,10],[-26,-10],[26,-10],[-26,10],[26,10],[-40,-10],[40,-10],[-40,10],[40,10],[-40,30],[-26,30],[-12,30],[12,30],[26,30],[40,30]];
import {bend} from './bends.js';
export const oldPlots=quarters.flatMap(([x,z])=>original.map(([a,b])=>[x+a,z+b]));
export const plots=quarters.flatMap(([x,z],zone)=>original.map(([a,b],j)=>{
 const [u,v]=bend(a,b,x,z);
 return [x+u+.35*Math.sin(zone*9+j*3.7),z+v+.52*Math.sin(zone*5+j*8.1)];
}));
export const front=i=>original[i%18][1]<0?1:-1;
const themes=[1,3,6,8,9,11,10,5,12,4,7,2];
export const blueprints=names.flatMap((row,f)=>row.map((name,v)=>({
 name,f,v,theme:themes[f],kind:Math.min(v,7),floors:[3,2,1,2,2,3,4,2,4,5][v],
 w:Math.round(10*([8,7,5.5,6.2,8.6,6.5,9,8.4,9.4,6.6][v]+.2*(f%4)))/10,
 d:Math.round(10*([9,7,6,7.3,9.1,7.5,9.3,8.4,9.6,8][v]+.2*(f%4)))/10
})));
const mix=[[0,0],[1,2],[3,4],[5,0],[6,3],[7,4],[8,10],[9,2],[11,10]];
// First ten lots of each outer quarter carry its anchor family. Fill the remaining
// slots with companion styles, covering every blueprint in the default map.
const palette=mix.map(([a,b])=>Array.from({length:18},(_,j)=>j<10?10*a+j:10*b+j-10));
for(const [q,k,f] of [[7,10,2],[5,10,4],[3,10,0],[8,10,10]]){palette[q][k]=10*f+8;palette[q][k+1]=10*f+9}
palette[4][10]=0;palette[4][11]=1;
palette[7][12]=100;palette[7][13]=101;palette[8][12]=102;palette[8][13]=103;
palette[7][14]=24;palette[7][15]=25;
export const defaultModel=i=>palette[Math.floor(i/18)][i%18];
export function buildingFamily(text){
 const match=[[/北欧|雪境|极地|冰原/,11],[/沙漠|沙海|绿洲|沙丘/,10],[/森林|精灵|林海/,9],[/魔法|魔导|炼金/,7],[/仙侠|修真|修仙|江湖|武侠|华夏|古城|大唐|王朝|长安/,1],[/欧洲|欧式|宫廷|维多利亚|城堡/,3],[/现代|校园|都市|学校/,0]].find(([re])=>re.test(text));
 if(match)return match[1];
 const theme=themeHint(text);
 return theme?themes.indexOf(theme):undefined;
}
export function generatedLot(i,book='',title='',kind=-1){
 let model=defaultModel(i);
 if(book){
    const family=buildingFamily(title)??buildingFamily(book)??blueprints[model].f;
    model=family*10+(kind>=0&&kind<8?kind:i%10);
 }
 const p=blueprints[model],q=quarters[Math.floor(i/18)][2];
 return {name:book?'街区住宅 '+(i+1):q+'·'+p.name,kind:book?5:p.kind,model,floors:p.floors,color:(i*7+p.f)%12};
}

