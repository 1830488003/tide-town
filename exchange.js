import {item,goods,wearable,equipped,use,consumable} from './market.js';
import {record,signal} from './story.js';

export const ids=o=>Object.keys(o.bag||{}).map(Number).filter(id=>o.bag[id]>0);
export function category(id){return wearable(id)?'穿戴':consumable(id)?'消耗':id>=10000?'专属':'杂物';}
export function recipient(t,name){
    if(name==='{{user}}')return t.player;
    const found=t.people.filter(p=>p.name===name);
    return found.length===1?found[0]:null;
}
export function distribute(t,items){
    let added=0;
    for(const {name,owner,qty,price} of items){
        const o=recipient(t,owner);
        if(!o||!owner)continue;
        o.bag??={};
        let id=goods.findIndex(g=>g[0]===name);
        if(id<0){
            t.relics??=[];
            let n=t.relics.findIndex(a=>a[0]===name);
            if(n<0){
                if(t.relics.length>=1500)continue;
                n=t.relics.push([name,price||0])-1;
            }
            if(price&&!t.relics[n][1])t.relics[n][1]=price;
            id=n+10000;
        }
        // Retain zero-count keys as a record of previously distributed items.
        if(Object.hasOwn(o.bag,id))continue;
        o.bag[id]=qty;added++;
    }
    return added;
}
export function quote(t,id,mode){
    if(mode==='give'||mode==='receive')return 0;
    const price=item(t,id)?.[1];
    if(!price)return null;
    return mode==='buy'?price:Math.max(1,Math.floor(price*.55));
}
export function exchange(t,p,id,qty,mode,save){
    const index=t.people.indexOf(p);
    if(index<0||!['give','receive','buy','sell'].includes(mode)||!Number.isInteger(qty)||qty<1||qty>999||!Number.isSafeInteger(id)||!item(t,id))return '无效交易';
    const price=quote(t,id,mode),cost=price*qty;
    if(price===null||cost&&!t.market.enabled)return '此物品暂不可交易';
    if(mode==='receive'&&(!p.offer||p.offer.id!==id||p.offer.qty!==qty))return '礼物已失效';
    const [from,to]=mode==='give'||mode==='sell'?[t.player,p]:[p,t.player];
    if(!(from.bag[id]>=qty))return '物品数量不足';
    if((to.bag[id]||0)+qty>999)return '同类物品最多 999 件';
    if(equipped(t,from,id)&&from.bag[id]===qty)return '穿戴中，请先更换';
    if(cost&&(!(to.cash>=cost)||!(from.cash<=1e9-cost)))return '买方余额不足或卖方钱包已满';
    const snapshots=[from,to,t].map((x,i)=>Object.fromEntries((i===2?['story','avatar','drink']:['cash','bag','offer','bond','look','dna']).map(k=>[k,structuredClone(x[k])])));
    try{
        from.bag[id]-=qty;to.bag[id]=(to.bag[id]||0)+qty;
        if(cost){from.cash+=cost;to.cash-=cost;}
        if(mode==='receive'||p.offer?.id===id&&p.offer.qty>p.bag[id])delete p.offer;
        if(mode==='give'){
            p.bond=Math.min(100,p.bond+2);
            if(wearable(id))use(t,p,id);
        }
        const verb={receive:'收到',give:'赠送',buy:'购入',sell:'售出'}[mode];
        record(t,verb+' '+item(t,id)[0]+' × '+qty+(cost?' · 共 '+cost+' 枚':''),p.name,index);
        signal(t,verb,mode==='give'||mode==='receive'?index:id);
        if(!save())throw Error('保存失败');
        return '';
    }catch{
        [from,to,t].forEach((obj,i)=>{for(const [k,v] of Object.entries(snapshots[i]))if(v===undefined)delete obj[k];else obj[k]=v;});
        return '保存失败，交易已撤销';
    }
}

// Only the current reply can propose a transfer. The player confirms it separately.
export function gift(t,p,reply){
    const tags=[...reply.matchAll(/<gift>\s*([^<>]*)\s*<\/gift>/gi)];
    const text=reply.replace(/<gift>[\s\S]*?(?:<\/gift>|$)/gi,'').trim();
    const result={text};
    if(!text||tags.length>1)return result;
    const selected=ids(p).filter(id=>text.includes(item(t,id)[0]));
    let id,qty=1;
    if(tags.length){
        let v;
        try{v=JSON.parse(tags[0][1]);}catch{return result;}
        if(!v||!Number.isInteger(v.qty)||v.qty<1||v.qty>999||typeof v.name!=='string')return result;
        id=selected.find(j=>item(t,j)[0]===v.name);qty=v.qty;
    }else if(selected.length===1){
        id=selected[0];
    }
    if(id===undefined)return result;
    const name=item(t,id)[0];
    const line=text.match(/[^。！？!?\n；;]+[。！？!?\n；;]?/g)?.find(s=>s.includes(name)&&
        !/[?？]|不|别|没|拒绝|打算|想要|准备|以后|明天|如果|下次|等你|曾经|昨天|能否|要不要|会送|借给|假如|再送|将会|换取|给我|你把|你将|你送|你递|卖给|付钱|交换|愿意|是否|想送|想把|就送|才送|还给|给你看|吗[。！]?$/.test(s)&&
        /送给了?你|赠予了?你|递给了?你|交给了?你|塞进你|放入你|放在你手|放进你|送你|给了你|给你了|赠给你|你收下|你接过/.test(s));
    if(!line)return result;
    const [before,after]=line.split(name);
    const n=before.match(/(\d+|[一二两三四五六七八九十]+)[把本枚颗个只瓶支块条件包张份根封柄袋盒副套卷罐串朵片双]$/)?.[1]||after.match(/^\s*[×xX*]\s*(\d+)/)?.[1];
    if(n){
        const amount=/^\d+$/.test(n)?Number(n):['零','一','二','三','四','五','六','七','八','九','十'].indexOf(n.replace('两','二'));
        if(amount<1||tags.length&&qty!==amount)return result;
        qty=amount;
    }
    if(!tags.length&&/<\/?gift/i.test(reply))return result;
    if(qty>p.bag[id]||equipped(t,p,id)&&p.bag[id]===qty)return result;
    return {text,offer:{id,qty}};
}
