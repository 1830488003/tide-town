import {bend} from './bends.js';
import {quarters,plots} from './quarters.js';
import {sizes} from './design.js';
// Stable physical obstacles. Visual foliage can change without moving trunks.
export const furniture=quarters.map(([dx,dz],zone)=>{
 let seed=1777+zone*14729;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const result=[];
 const add=(x,z,type,side)=>{
   const [a,b]=bend(x,z,dx,dz);
   if(Math.abs(a)>45.8||[0,19,33].some(v=>Math.abs(Math.abs(a)-v)<(v?2.65:5)))return;
   if(result.some(q=>Math.hypot(q.x-a,q.z-b)<2.35))return;
   for(let i=18*zone;i<18*zone+18;i++){
     if(Math.abs(plots[i][0]-dx-a)<sizes[i][0]/2+.46&&Math.abs(plots[i][1]-dz-b)<sizes[i][1]/2+1.12)return;
     if(Math.abs(plots[i][0]-dx-a)<1.75&&Math.abs(plots[i][1]-dz-b)<9)return;
   }
   result.push({x:a,z:b,type,side,seed:Math.floor(rand()*20000)});
 };
 for(const road of [-19.35,0,20,39.5]){
   for(let x=-45+rand()*6;x<46;x+=6+rand()*12){
     const side=road<0?-1:road>35?-1:rand()<.5?-1:1;
     const z=road+side*(road<0?4.25:road===0?3.35:2.95);
     const family=[[6,6,3,5],[1,3,1],[4,0,2],[4,1,5],[2,4],[1,0,3],[3,2,5],[3,0,5],[0,4]][zone];
     const type=family[Math.floor(rand()*family.length)];
     add(x,z,type,side);
     if(rand()<.64)add(x+2.7+rand(),z+side*.3,rand()<.5?5:type,side);
   }
   for(let x=-44+rand()*10;x<45;x+=13+rand()*12){
     const side=road<0?-1:road>35?-1:rand()<.5?-1:1;
     add(x,road+side*(road<0?3.48:road===0?3.12:2.7),7,side);
   }
 }
 return result;
});
// Older scenes keep their street furniture. Only clear obstructed entrances in Atlas.
const atlasFurniture=furniture.map((rows,i)=>{
 if(i===4||i===5)return rows.filter(o=>o.z>=-21||(i===4?-o.x:o.x)<21);
 const entries=({0:[-11,-7],1:[11],2:[-11],3:[-26,26],6:[-10,-38],7:[-14]})[i];
 return entries?rows.filter(p=>p.z>=-20||entries.every(x=>Math.abs(p.x-x)>2.7)):rows;
});
export function roadsideObjects(t,i){return (t.atlas?atlasFurniture:furniture)[i];}
