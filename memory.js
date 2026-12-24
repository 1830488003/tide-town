import {zoneName,cityLot} from './atlas.js';
import {activity,createTown,objects,paint,shops,plots,validate} from './world.js';
import {quarters,borough,generatedLot,blueprints} from './quarters.js';
import {item} from './market.js';
import {looks} from './appearance.js';
import {races} from './catalog.js';

export const token=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('');
const validId=x=>typeof x==='string'&&/^[0-9a-f]{32}$/.test(x);
const baseline=createTown().shops;
export function identify(t){
    if(!validId(t.townId))t.townId=token();
    const ids=new Set();
    for(const p of t.people){
        if(!validId(p.townId)||ids.has(p.townId))p.townId=token();
        ids.add(p.townId);
    }
}
export function capture(t,p,u,v){
    identify(t);
    (t.unsent??=[]).push({id:token(),who:p.townId,u,v});
}
const safe=s=>String(s).replace(/[{}<>]/g,c=>({'{':'｛','}':'｝','<':'＜','>':'＞'}[c])).replace(/@@/g,'＠＠');
const area=(t,o)=>zoneName(t,borough(o.x,o.z));
const where=t=>t.shops[t.indoor]?.name||area(t,t.player);
const pos=(t,o)=>area(t,o)+' ('+Math.round(o.x)+', '+Math.round(o.z)+')';
const bag=(t,o)=>Object.entries(o.bag||{}).filter(([,n])=>n).map(([k,n])=>item(t,+k)[0]+'×'+n);
function brief(a,n=10){return a.slice(0,n).join('、')+(a.length>n?' 等共'+a.length+'种':'');}
const clock=t=>Math.floor(t.time/180);
// Exclude movement interpolation and wall time from the write trigger.
export function signature(t){
    return JSON.stringify([t.townId,t.atlas,where(t),t.indoor,clock(t),t.player.bag,t.player.cash,t.avatar,t.props,t.shops,
        t.people.map(({errand,...p})=>[p,errand?.lot]),t.story,t.market,t.relics,t.lore,t.unsent?.at(-1)?.id]);
}
export function archive(data){
    const a=Object.values(data.entries).filter(e=>e?.tideTown?.v===1&&e.tideTown.id==='save');
    if(a.length>1)throw Error('世界书中有多个小镇存档，请先核对');
    return a[0]?.tideTown;
}
export function recover(data){
    const a=archive(data);
    if(!a?.snapshot||!validId(a.series)||a.series!==a.snapshot.townId)throw Error('未找到有效的小镇存档');
    const t=validate(structuredClone(a.snapshot));
    delete t.unsent;
    return t;
}
function cards(t){
    const list=[],held=new Map();
    function add(id,type,name,body,mode='green'){
        list.push({id,type,name,content:safe(body),mode});
    }
    function count(o,name){
        for(const [key,qty] of Object.entries(o.bag||{})){
            if(!qty)continue;
            if(!held.has(key))held.set(key,[]);
            held.get(key).push(name+'×'+qty);
        }
    }
    count(t.player,'玩家');
    const summary='小镇近况 · '+(t.lore?.name||'潮汐镇')+'。玩家所在地点为'+where(t)+'。'+(t.people.length)+' 位居民。';
    add('now','近况','当前场景',summary,'blue');
    add('player','背包','玩家背包','玩家携带 '+(brief(bag(t,t.player),18)||'无')+(t.market?.enabled?'，余额 '+t.player.cash:''));
    for(const [i,p] of t.people.entries()){
        count(p,p.name);
        const loc=activity(t,i).loc;
        const text=[p.name+' · '+p.job,p.trait,p.dna?.sex?'男':'女',races[p.dna?.race??0],looks[p.look],
            '日程地点 '+loc,'好感 '+p.bond,p.status,p.ties?.slice(0,2).join('、'),
            '随身物品 '+(brief(bag(t,p))||'无'),t.market?.enabled?'余额 '+p.cash:'',
            p.offer?'待领取 '+item(t,p.offer.id)[0]+'×'+p.offer.qty:'',
            ...p.log.slice(-4).map((s,j)=>(j%2?p.name:'玩家')+'说「'+s.slice(0,140)+'」')];
        add('npc/'+p.townId,'人物',p.name,text.filter(Boolean).join('\n'));
    }
    const props=new Map();
    for(const o of t.props){
        if(!props.has(o.kind))props.set(o.kind,[]);
        props.get(o.kind).push(paint[o.color]+' · '+pos(t,o));
    }
    for(const [k,a] of props)add('prop/'+k,'陈设',objects[k],objects[k]+' 共 '+a.length+' 件。'+brief(a,8));
    for(const [i,h] of t.shops.entries()){
        const base=t.atlas?cityLot(i):t.lore?generatedLot(i,t.lore.name):baseline[i];
        if(!h.townEdited&&['name','kind','floors','color','theme','model','service','interior'].every(k=>h[k]===base[k]))continue;
        const [x,z]=plots[i];
        add('lot/'+i,'建筑',h.name,[h.name,'地块 '+(i+1),pos(t,{x,z}),shops[h.kind],blueprints[h.model]?.name,
            h.floors+' 层',paint[h.color],h.interior,t.market?.enabled&&h.bag?'库存 '+(brief(bag(t,h))||'无'):''].filter(Boolean).join(' · '));
    }
    for(const [i,p] of (t.lore?.pins||[]).entries())add('pin/'+i,'地点',p.name,p.name+' · '+pos(t,p));
    for(const [i] of (t.relics||[]).entries())if(!held.has(String(i+10000)))held.set(String(i+10000),[]);
    for(const [k,a] of held){
        const [name,price]=item(t,+k);
        add('item/'+k,'物品',name,name+(price?' · 参考价 '+price:'')+' · 持有人 '+(brief(a,12)||'暂无'));
    }
    add('save','归档','小镇存档','仅供潮汐镇恢复。完整场景保存在本条的 tideTown.snapshot 字段。','off');
    return list;
}
// The public content is short. Full history is an extension field on that same NPC entry.
export function mergeMemory(data,t,make,base,revision){
    const old=archive(data);
    if(old?.revision!==base||old&&old.series!==t.townId)throw Error('世界书已有其他进度，请先从书中恢复或另建新书');
    const index=new Map();
    for(const e of Object.values(data.entries)){
        const m=e?.tideTown;
        if(m?.v!==1)continue;
        if(m.series!==t.townId||index.has(m.id))throw Error('记忆条目冲突，已停止写入');
        index.set(m.id,e);
    }
    for(const {id,type,name,content,mode} of cards(t)){
        const existing=index.get(id),e=existing||make();
        if(!e)throw Error('无法创建条目');
        index.delete(id);
        const m=e.tideTown??={v:1,series:t.townId,id};
        if(!existing)Object.assign(e,{constant:mode==='blue',disable:mode==='off',key:[],vectorized:false,
            selective:false,excludeRecursion:true,preventRecursion:true,matchWholeWords:false});
        if(m.removed){e.disable=m.wasOff;delete m.removed;delete m.wasOff;}
        const title='潮汐镇 · '+type+' · '+name;
        if(!existing||e.comment===m.title)e.comment=title;
        m.title=title;
        if(mode==='green'&&(!existing||e.key?.length===1&&e.key[0]===m.key)){
            m.key=safe(name).replaceAll('/','／');
            e.key=[m.key];
        }
        e.content=content;
        if(id==='save'){
            e.disable=true;e.constant=false;e.key=[];
            m.snapshot=structuredClone(t);delete m.snapshot.unsent;m.revision=revision;
        }
        if(id.startsWith('npc/')&&!m.history){
            const p=t.people.find(p=>'npc/'+p.townId===id);
            const pending=(t.unsent||[]).filter(x=>x.who===p.townId).length;
            const lines=p.log.slice(0,Math.max(0,p.log.length-pending*2));
            m.history=[];
            for(let j=0;j+1<lines.length;j+=2)m.history.push({id:token(),u:lines[j],v:lines[j+1]});
        }
    }
    for(const e of index.values()){
        const m=e.tideTown;
        if(!m.removed)m.wasOff=e.disable;
        m.removed=true;e.disable=true;
    }
    const people=new Map(Object.values(data.entries).filter(e=>e.tideTown?.id?.startsWith('npc/')).map(e=>[e.tideTown.id.slice(4),e.tideTown]));
    for(const {id,who,u,v} of t.unsent||[]){
        const m=people.get(who);
        if(!m)throw Error('居民有未写入对话，请先恢复该居民');
        if(!m.history.some(x=>x.id===id))m.history.push({id,u,v});
    }
    return data;
}
