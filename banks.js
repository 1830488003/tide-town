export const banks=['东驿廊','鼓楼北埠'];
export const landing=(side,guest=false)=>({x:-81,z:(side?-137.25:-126.5)+(guest?(side?1.22:-1.22):0)});
export const bankAt=p=>p?[0,1].find(i=>Math.hypot(p.x+81,p.z-landing(i).z)<1.75)??-1:-1;
export const afloat=(u,time)=>({x:-82.9,z:-129.7-4.6*u,y:.22+.045*Math.sin(time*1.55)});
export function validBerth(t){
 const a=t.atlas,b=a.berth,rest=a.disembarked;
 if(b!==undefined&&(!b||!(a.ordersDone&2)||![0,1].includes(b.side)||Array.isArray(b)||Object.keys(b).length!==1))return false;
 if(rest===undefined)return true;
 if(!(a.ordersDone&2)||!Array.isArray(rest)||rest.length>t.people.length)return false;
 const ids=new Set();
 return rest.every(r=>r&&Number.isInteger(r.id)&&r.id>=0&&r.id<t.people.length&&!ids.has(r.id)&&ids.add(r.id)&&
  [0,1].includes(r.side)&&Number.isFinite(r.minute)&&r.minute>=0&&r.minute<1440);
}
const active=(t,r)=>t.people[r.id]&&!t.people[r.id].date&&!t.people[r.id].errand&&(t.time-r.minute+1440)%1440<15;
export function waiting(t,i){
 const r=t.atlas?.disembarked?.find(x=>x.id===i);
 if(r&&active(t,r))return {...landing(r.side,true),loc:banks[r.side],what:'刚下船，在渡口歇脚',duty:'canal'};
}
export function expire(t){
 const rows=t.atlas?.disembarked;
 if(!rows)return;
 for(let i=rows.length-1;i>=0;i--)if(!active(t,rows[i]))rows.splice(i,1);
 if(!rows.length)delete t.atlas.disembarked;
}
