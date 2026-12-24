import * as T from './three.js';
import {Batch} from './art.js';
import {plots,colors} from './world.js';
import {front,quarters,blueprints,defaultModel,buildingFamily} from './quarters.js';
import {sizes,furnish} from './design.js';
import {decorNames,decorStart} from './assets.js';
// Preferred building families per street group. Assign scarce styles first.
// Single-theme books omit incompatible props; the editor always offers all IDs.
const matches=[
 [9,11,1,2],[9,0,2],[0,1,2,5,6],[1,2,8,10],[3,4,6,8],[0,5,6],
 [0,5,6],[3,4,7,9,10],[0,5],[2,3,8,10],[1,3,4,7],[6,8,10,11],
 [5,6],[1,2,7,9],[0,5,6],[8,10,11],[5],[0,6,11]
];
export function details(name,rx,rz,shops){
 let seed=2166136261;
 for(const c of name+'|'+rx+'|'+rz)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed*n/4294967296)};
 const bookFamily=buildingFamily(name);
 const families=plots.map((_,i)=>{
    const h=shops?.[i];
    return blueprints[h?.model]?.f??buildingFamily(h?.name||'')??bookFamily??blueprints[defaultModel(i)].f;
 });
 const entries=plots.map((_,i)=>[null,rand(12),rand(2)?1:-1,rand(4),null]);
 const allowed=matches.map(fs=>families.flatMap((f,i)=>fs.includes(f)?[i]:[]));
 const order=decorNames.map((_,j)=>({j,tie:rand(65536),lots:allowed[Math.floor(j/6)]}));
 order.sort((a,b)=>a.lots.length-b.lots.length||a.tie-b.tie);
 for(const {j,lots} of order){
    const open=lots.filter(i=>entries[i][0]===null);
    if(open.length)entries[open[rand(open.length)]][0]=j;
 }
 for(let i=0;i<entries.length;i++){
    const groups=matches.flatMap((fs,k)=>fs.includes(families[i])?[k]:[]);
    const e=entries[i];
    e[0]??=groups[rand(groups.length)]*6+rand(6);
    const rest=groups.filter(k=>k!==Math.floor(e[0]/6));
    e[4]=rest[rand(rest.length)]*6+rand(6);
 }
 return entries;
}
export function streetLife(scene){
 const cache=new Map(),plans=new Map();
 let last='';
 function fill(b,plan,zone){
   b.clear();
   const [dx,dz]=quarters[zone];
   for(let i=zone*18;i<zone*18+18;i++){
     const [kind,tint,side,num,other]=plan[i];
     const [x,z]=plots[i],[w,d]=sizes[i],f=front(i),c=colors[tint];
     const rhythm=(i*47+num*13+kind*17)%11;
     for(const s of (rhythm<3?[]:rhythm<9?[1]:[1,-1])){
        const id=s>0?kind:other;
        const offset=Math.max(2.18,w*(.29+num*.051));
        b.at(x-dx+s*side*offset,0,z-dz+f*(d/2+.89+num*.13),f<0?Math.PI:0);
        furnish(b,decorStart+id,s>0?c:colors[(tint+5)%12]);
        if(s<0&&num===3&&Math.floor(id/6)!==0&&Math.floor(id/6)!==2){
          b.part('box',0,4.15,-.67,.08,.08,1.75,'#283747');
          b.part('box',0,3.64,.15,.12,.94,.72,c);
          for(let j=0;j<=num;j++)b.part('box',0,3.91-j*.15,.15,.16,.052,.41,'#fff3d7');
        }
        b.frame=null;
     }
   }
   b.end();
   for(const m of Object.values(b.list)){m.frustumCulled=true;if(m.count)m.computeBoundingSphere()}
 }
 function show(t,reset=false){
   const [rx,rz]=t.region||[0,0],cx=rx*3+Math.floor((t.player.x+48)/96),cz=rz*3+Math.floor((t.player.z+48)/96);
   const stamp=[cx,cz,rx,rz].join(',');
   if(!reset&&stamp===last)return;
   last=stamp;
   if(reset)plans.clear();
   const next=new Map(),pending=[],used=new Set();
   for(let a=cx-1;a<=cx+1;a++)for(let q=cz-1;q<=cz+1;q++){
     const key=a+','+q,batch=cache.get(key);
     const u=Math.floor((a+1)/3),v=Math.floor((q+1)/3),pk=u+','+v;
     used.add(pk);
     const x=(a-3*rx)*96,z=(q-3*rz)*96;
     if(batch&&!reset){cache.delete(key);next.set(key,batch);batch.root.position.set(x,0,z)}
     else pending.push({key,x,z,u,v,pk,zone:quarters.findIndex(([dx,dz])=>dx===(a-u*3)*96&&dz===(q-v*3)*96)});
   }
   const pool=[...cache.values()];cache.clear();
   for(const {key,x,z,u,v,pk,zone} of pending){
     const batch=pool.pop()||new Batch(new T.Group());
     if(!batch.root.parent)scene.add(batch.root);
     if(!plans.has(pk))plans.set(pk,details(t.lore?.name||'Tide',u,v,t.shops));
     batch.root.position.set(x,0,z);fill(batch,plans.get(pk),zone);next.set(key,batch);
   }
   for(const key of plans.keys())if(!used.has(key))plans.delete(key);
   for(const [k,v] of next)cache.set(k,v);
 }
 return {show};
}
