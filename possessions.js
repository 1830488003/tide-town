// Only read explicit fields. Unknown owners stay unassigned until preview.
const counts='\\d{1,5}|[一二两三四五六七八九十]{1,3}';
const unit='[把本枚颗个只瓶支块条件包张份根封柄袋盒副套卷罐串朵片双]';
function number(s){
    if(/^\d+$/.test(s))return Number(s);
    const digit=x=>'零一二三四五六七八九'.indexOf(x.replace('两','二'));
    const [a,b]=s.split('十');
    return b===undefined?digit(a):(a?digit(a):1)*10+digit(b);
}
const prefix=new RegExp('^('+counts+')'+unit);
const suffix=new RegExp('(?:\\s*[xX×*]\\s*('+counts+')'+unit+'?|('+counts+')'+unit+')$');
function parse(raw,amount){
    let name=raw.normalize('NFKC').replace(/\([^()]*\)/g,'').split(/——|[:：]/)[0]
        .replace(/^[-\s"'【《「\[*]+|[\s"'】》」\]*。]+$/g,'').trim();
    if(/^(?:没有|暂无|无$|无主|不持有|未持有|未携带|想要|想买|计划|希望|可能|曾经|失去|丢失|可获得|待定|未知|空$|none$|null$|n\/a$)|借给|送给|代管|归还|保管|半[把份捆]|[<>={}#$|?？!！]/i.test(name))return;
    const m=name.match(prefix)||name.match(suffix);
    if(m)name=name.replace(m[0],'').trim();
    const qty=number(amount||m?.[1]||m?.[2]||'1');
    if(!name||/[\x00-\x1f]/.test(name)||name.length>24||!/\p{L}/u.test(name)||qty<1||qty>999||!Number.isInteger(qty))return;
    return {name,qty};
}
const held=/^(?:随身物品|随身携带|携带物品|随身道具|物品栏|背包(?:物品)?|持有物(?:品)?|标志性物品|物品|道具|装备|关键装备|重要道具|武器|饰品|信物|定情信物|signature_item|inventory|belongings|possessions|key_items|equipment|weapon|items)$/i;
const holder=/^(?:当前持有者|持有者|所有者|拥有者|归属|owner|holder|owned_by)$/i;
const itemKey=/^(?:物品名(?:称)?|道具名(?:称)?|装备名(?:称)?|物品详情|item_name)$/i;
const personKey=/^(?:姓名|姓名字号|人物姓名|角色姓名|角色名|人物名|人物名称|角色名称|character_name)$/i;
const tidy=x=>x.replace(/[（(].*$/,'').replace(/["'。*]/g,'').trim();
export function extractItems(entries,people){
    const result=[],seen=new Map(),byId=new Map(),prices=new Map();
    for(const p of people.values())for(const ref of p.refs){
        if(!byId.has(ref))byId.set(ref,p.name);
        else if(byId.get(ref)!==p.name)byId.set(ref,'');
    }
    for(const {title,body,id} of entries){
        if(result.length>=1200)break;
        if(/任务|事件|奖励|战利品|商店|掉落|模板|规则|指令|示例|状态栏|格式|人物总览|分布表/.test(title)||/<script|<style|<map_data>|{{(?:setvar|run|getvar)/i.test(body))continue;
        const rows=body.split(/\r?\n/).map(line=>{
            const m=line.replace(/\*\*/g,'').match(/^\s*[-#*]*\s*["']?([^:："'{}\n]{1,30})["']?\s*[:：]\s*(.*?)\s*$/);
            return m?[m[1].trim(),m[2]]:['',line.trim()];
        });
        const named=rows.some(([k])=>personKey.test(k));
        const itemEntry=rows.some(([k])=>itemKey.test(k)||holder.test(k))||/物品详情|道具档案|物品档案|装备档案/.test(title);
        let who=byId.get(id)||'',single='',owner='',amount='',price=0,listing=false;
        function add(raw,to,qty,cost=0){
            if(result.length>=1200)return;
            const item=parse(raw,qty);
            if(!item)return;
            if(/^(?:玩家|主角|\{\{user\}\}|player)$/i.test(to))to='{{user}}';
            const key=JSON.stringify([to||id,item.name]);
            if(cost)prices.set(item.name,cost);
            if(seen.has(key)){
                const existing=seen.get(key);
                if(qty)existing.qty=item.qty;
                return;
            }
            const entry={...item,owner:to,ref:id,price:cost};
            seen.set(key,entry);result.push(entry);
        }
        function flush(){
            if(single)add(single,owner,amount,price);
            single=owner=amount='';price=0;
        }
        for(const [k,v] of rows){
            if(!k&&listing&&/^[-*]\s+/.test(v)){add(v,who);continue;}
            listing=false;
            if(personKey.test(k)||(/^name$/i.test(k)&&!itemEntry&&!named&&people.has(tidy(v)))){who=tidy(v);continue;}
            if(holder.test(k)){owner=tidy(v);continue;}
            if(itemKey.test(k)||(itemEntry&&/^(?:名称|name|物品|道具)$/i.test(k))){
                if(single&&tidy(single)!==tidy(v))flush();
                single=v;continue;
            }
            if(/^(?:数量|物品数量|quantity|count)$/i.test(k))amount=v.match(/^[\d一二两三四五六七八九十]+/)?.[0];
            if(/^(?:价格|单价|price)$/i.test(k)&&/^\d{1,6}(?:枚|金币)?$/.test(v))price=parseInt(v,10);
            const namedBag=k.match(/^(.{1,16})的(随身物品|背包|物品栏|装备|物品登记)$/);
            if(!held.test(k)&&!namedBag)continue;
            listing=!v;
            const target=namedBag?.[1]||who;
            if(/^(?:没有|暂无|不持有|未携带|想要|想买|计划|希望|可能|曾经|失去|丢失|无[，、,])/i.test(v))continue;
            for(const part of v.replace(/[（(][^()（）]*[）)]/g,'').split(/[、，,;；。]/))add(part,target);
        }
        if(!single&&owner)single=title.replace(/^(?:物品|道具|装备)[：:·\s-]+/,'');
        flush();
    }
    for(const x of result)x.price ||= prices.get(x.name)||0;
    return result;
}
