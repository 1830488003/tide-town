import {cities} from './atlas.js';
// Independent votes for explicit metadata, book name and bounded samples.
// Rare setting-specific words outweigh generic references to school or work.
const vocab=[
 '现代都市 都市 商战 职场 娱乐圈 写字楼 现代社会 小区 公司 办公室 公寓 商场 财阀 豪门 集团 明星 总裁 手机 城市现实 现代生活 家庭 现代',
 '宫廷 皇宫 皇帝 太子 朝廷 武侠 江湖 侠客 门派 京城 科举 皇权 王朝 古代 历史策略 朝堂 王爷 大侠 武林 丫鬟 府邸 清朝 皇后 陛下 朝代 王府',
 '无限流 副本 轮回者 主神空间 多世界 位面 诸天 万界 异界穿梭 多元宇宙 跨界无限流 跨界 任务世界 试炼者 契约者 穿梭世界',
 '星际 科幻 飞船 太空 人工智能 赛博 星舰 生物朋克 基因改造 机甲 宇宙 星球 虚拟现实 轨道站 太空站 智能机械',
 '校园 大学 高中 学生 社团 宿舍 教室 校刊 课堂 学校 私立 学长 校园生活 师生 班级 校服 学园 同学 班主任 学院 补习',
 '魔法 巫师 咒语 魔法学院 西幻 精灵 法师 魔药 城堡 炼金 骑士团 龙族 黑暗幻想 魔物 魔力 异世界 魔杖',
 '末日 废土 末世 物资 避难所 丧尸 灾变 生存 求生 资源匮乏 大逃杀 疫病 幸存者 感染者 后启示录 生化危机 社会崩溃 国运',
 '修真 仙侠 修仙 宗门 灵根 丹药 筑基 灵力 御剑 东方玄幻 玄幻 修炼 道术 道友 修士 灵气 功法 斗气 金丹 元婴 妖兽 灵石 仙门 神话 仙界',
 '乡村 村庄 农田 村民 田园 航海 航行 海船 渔村 牧场 农场 海贼 海盗 大航海 农村 村长 乡下 船员'
].map(s=>s.split(' '));
export function classify(name,rows){
 const tags=[],heads=[],text=[];
 for(const {title='',body='',off} of rows){
   if(off||/文风|输出格式|写作要求|状态栏|提示词|对话存档|书写规则|排版|美化|绘图|画图|总结模板/.test(title))continue;
   const tag=body.slice(0,1600).match(/^\s*[-*# ]*(?:theme_tags|题材|世界类型|世界观类型|背景类型)\s*[:：]\s*([^\r\n#]{1,140})/im);
   if(tag&&!tag[1].includes('[主题'))tags.push(tag[1]);
   heads.push(title);
   text.push(body.slice(0,1000));
 }
 const meta=tags.slice(0,6).join(' '),head=heads.join('\n'),body=text.join('\n').slice(0,450000);
 const rank=vocab.map((words,id)=>{
   const signals=[];
   let score=0;
   if(id===4&&/现代校园|校园生活/.test(meta))score+=28;
   if(id===6&&/大逃杀|资源匮乏/.test(meta))score+=38;
   if(meta.includes(cities[id].genre))score+=35;
   if(id===2&&/无限流|多世界|多元宇宙|诸天万界/.test(meta))score+=66;
   if(id===3&&/科幻|赛博朋克/.test(meta))score+=42;
   if(id===4&&/大学|学园|校园/.test(name))score+=35;
   if(id===0&&/南方小城|商战|职场/.test(meta))score+=32;
   for(const w of words){
      const hits=body.split(w,5).length-1;
      const hard=/无限流|多世界|万界|诸天|轮回者|魔法|修仙|修真|宫廷|末世|丧尸|大航海|海贼|星际|科幻|末日|求生|武侠|乡村|赛博|多元宇宙|道术|主神空间/.test(w);
      const weight=(meta.includes(w)?(hard?42:19):0)+(name.includes(w)?(hard?27:13):0)+(head.includes(w)?3:0)+Math.min(4,hits)*(hard?2:1);
      if(weight)signals.push({w,weight});
      score+=weight;
   }
   return {id,score,words:signals.sort((a,b)=>b.weight-a.weight).slice(0,4).map(s=>s.w)};
 }).sort((a,b)=>b.score-a.score);
 const [a,b]=rank;
 return {id:a.score>=3?a.id:-1,uncertain:a.score<10||b.score>=a.score*.78,words:a.words,second:b.score>0?cities[b.id].genre:''};
}
export const matchCity=(name,rows)=>classify(name,rows).id;
