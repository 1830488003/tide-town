import {mayJoin,roadName,distanceLabel} from './car-trip.js';
import {reachDistance,activity} from './world.js';
import {types} from './fleet.js';

export function roadPanel(app,game,{el,open,button,close,notify,talk,canChat},finished){
    const t=app.t,done=Number.isInteger(finished),id=done?finished:t.passenger?.id;
    if(!done&&!game.driving)return;
    const p=t.people[id],r=done?p.lastTrip:t.passenger;
    open(done?'行车手记':r?'同车途中':'邀请同车',close);
    document.body.classList.add('road-open');
    if(done)app.roadPhoto=r.car;
    const card=el('section','','road-card');
    el('small',types[r?.car??game.vehicle]+'　/　'+(r?distanceLabel(r):'副驾空闲'),'',card);
    if(!r){
        el('strong',roadName(t,t.player),'',card);
        el('small','停车后，可邀请 5.5 米内的一位空闲居民。','',card);
        let count=0;
        game.crowd.map((n,i)=>({i,d:reachDistance(t,t.player,n)})).filter(a=>a.d<=5.5).sort((a,b)=>a.d-b.d).forEach(({i,d})=>{
            const npc=t.people[i];
            if(!mayJoin(t,game.crowd,i))return el('small',npc.name+' · '+activity(t,i).what+'，暂时没空');
            count++;
            button('邀请'+npc.name+' · #'+(i+1),()=>{
                if(app.t!==t||!game.invite(i))return notify('未能上车，请检查距离、日程或存档空间');
                close();notify(npc.name+'已坐上副驾 · 可出发');
            },'gold');
            el('small',npc.job+' · '+d.toFixed(1)+' 米');
        });
        if(!count)el('p',t.atlas&&!t.lore?'附近暂无空闲居民。可到朱雀水闸，在宫灯匠有空时邀请，也可在午间或傍晚沿街找人。':'附近暂无空闲居民。午间小聚和傍晚散步时再试试。');
    }else{
        el('strong','和'+p.name+'一起','',card);
        el('span','上车　'+roadName(t,r.from),'',card);
        el('span',(done?'下车　':'现在　')+roadName(t,r.to||t.player),'',card);
        if(r.bridge)el('small','沿途　听瀑桥 · '+(r.wheel?'水车转动':'水车停着'),'',card);

        if(canChat)button('和'+p.name+'聊这段路',()=>talk(id,done?'还记得我们刚才从哪里出发、在哪里下车的吗？':'我们现在在哪儿？这一路你看到了什么？'),'gold');
    }
    button(done?'走走看看':'继续驾驶',close,'primary');
    if(r)el('small',done?'下车后停留约 24 个镇内分钟，再继续原有日程。':'行驶满 3 米后一起下车，会留下共同回忆。读档不算下车。');
}
