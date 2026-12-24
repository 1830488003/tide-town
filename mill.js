export const millStops=['朱雀水闸','白榆花埠'];
export const millPads=[{x:-93.25,z:-51.22},{x:-93.25,z:-31.66}];
export const millAt=p=>p?millPads.findIndex(q=>Math.hypot(p.x-q.x,p.z-q.z)<=2.24):-1;
export const onMill=p=>!!p&&Math.abs(p.x+96)<=4.66&&p.z>=-53.6&&p.z<=-26.2;
export const millPlace=p=>millStops[millAt(p)]||(onMill(p)?'听瀑桥':'');
export const blooms=['金菖蒲','紫鸢尾'];
export const validMill=a=>a.mill===undefined||[1,2,3].includes(a.mill);
export function millSign(a,p){
 const k=millAt(p);
 if(k===0)return a.mill?'朱雀水闸已升起，清水流向水车':'枯枝堵住朱雀水闸，闸门关着';
 if(k===1)return !a.mill?'花埠的引水槽干着，花畦未开':a.mill===1?'水槽里有水，花畦还没引水':'引水槽通向'+blooms[a.mill-2]+'，这一畦花已开放';
 if(onMill(p))return a.mill?'瀑布下的木水车正在转动':'瀑布边的木水车停着';
}
export function millWork(t,i,m){
 const p=t.people[i];
 if(t.lore||p.homeCity!==1||p.job!=='宫灯匠'||p.date||p.errand||p.sites?.length||m<780||m>=1200)return;
 const k=t.atlas.mill>=2||t.atlas.mill===1&&m>=1080?1:0;
 return {x:-92.24,z:millPads[k].z,loc:millStops[k],what:k?'查看花埠水槽':t.atlas.mill?'照看已经升起的闸门':'检查闸门上的枯枝',millPost:k};
}
export const millNotes={
 清闸:'和玩家在朱雀京的朱雀水闸清走枯枝，一起提闸，让瀑布带动木水车',
 巡桥:'和玩家从朱雀京的朱雀水闸沿听瀑桥步行到白榆学城的白榆花埠，途中看见水车转动',
 菖蒲:'和玩家在白榆花埠把水引到金菖蒲，亲眼看见金菖蒲开放',
 鸢尾:'和玩家在白榆花埠把水引到紫鸢尾，亲眼看见紫鸢尾开放'
};
