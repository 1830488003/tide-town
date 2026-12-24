import {plazas,landmark} from './plazas.js';
// Bearings are relative to the original moon-phase terrace, including old saves.
export const court=plazas[5];
export const bowls=[{id:'silver',label:'银盏',side:-1,lot:96,tint:'#81efff'},
    {id:'gold',label:'金盏',side:1,lot:92,tint:'#ffba4e'}].map(q=>({...q,x:court.dx+court.x+q.side*3.9,z:court.dz+court.z-.6}));
export const litBowl=t=>bowls.find(q=>q.id===t.atlas?.moon);
export const atCourt=p=>p&&landmark(p.x,p.z)===court;
export const onRune=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)<=1.32;
export function validMoon(a){
    // The puzzle begins at -60 degrees and stops on its first crossing of zero.
    if(a.results?.[5]!==undefined&&a.results[5]!=='镜面右转')return false;
    return a.moon===undefined||a.results?.[5]==='镜面右转'&&bowls.some(q=>q.id===a.moon);
}
export function moonKeeper(t,i,minute){
    if(minute>=120&&minute<840||t.lore&&!t.atlas.results?.[5])return;
    const eligible=p=>p.homeCity===5&&!p.date&&!p.errand&&!p.sites?.length;
    if(!eligible(t.people[i])||t.people.findIndex(eligible)!==i)return;
    const lit=litBowl(t);
    return {x:court.dx+court.x+(lit?.side||0)*1.8,z:court.dz+court.z+.6,loc:court.name,
        what:lit?'照看'+lit.label+'的月径':t.atlas.results?.[5]?'等候分光':'校对月晶刻度'};
}
export function moonState(t){
    const q=litBowl(t);
    return q?q.label+'已点亮，月径通往'+t.shops[q.lot].name+'门前，另一条月径已关闭':
        t.atlas.results?.[5]?'月光已合束，尚未选盏':'两束光散落在水面，月径尚未开启';
}
