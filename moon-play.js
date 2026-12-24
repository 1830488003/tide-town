import {moonKeeper,bowls,court,litBowl,moonState,atCourt,onRune} from './moon.js';
import {dist} from './world.js';
import {door} from './art.js';
import {record} from './story.js';
// Keep the choice and its witnessed action in one save transaction.
export function lightBowl(t,q,save){
    if(!bowls.includes(q)||!t.atlas?.results?.[5]||!onRune(t.player,q)||Number.isInteger(t.indoor)||litBowl(t)===q)return false;
    const prior=t.atlas.moon,story=structuredClone(t.story);
    t.atlas.moon=q.id;
    record(t,'探索 · 月相台 · 点亮'+q.label+'，月径连到'+t.shops[q.lot].name+'门前');
    if(save())return true;
    if(prior===undefined)delete t.atlas.moon;else t.atlas.moon=prior;
    t.story=story;return false;
}
export function moonPanel(app,game,{el,button,close,explore}){
    const t=app.t,p=t.player,lit=litBowl(t),site=atCourt(p);
    const entrance=lit&&door(lit.lot),back=lit&&dist(entrance,p)<2.6;
    el('h3','月相台 · 月影炼金');el('small',moonState(t));
    const keeper=t.people.findIndex((p,i)=>moonKeeper(t,i,t.time));
    if(keeper>=0&&site)el('small',t.people[keeper].name+(atCourt(game.crowd[keeper])?'正在月相台值守':'正赶往月相台')+' · 14 点至次日 2 点');
    if(game.driving)return el('small','下车后可沿桥前往月相台。');
    function walk(goal){
        const dest=game.landing(goal,goal===court.entry?3.6:1.19);
        if(!dest)return app.notify('星纹旁没有空地，请先挪开车辆或道具');
        close();game.walkTo(dest,()=>{if(app.t===t){app.save();explore();}});
    }
    function travel(q,returning){
        if(t!==app.t||game.driving||game.inside||litBowl(t)!==q)return;
        if(returning?dist(door(q.lot),p)>=2.6:!onRune(p,q))return;
        const before={...p},story=structuredClone(t.story),target=returning?q:door(q.lot);
        const dest=game.landing(target,returning?1.19:1.92);
        if(!dest)return app.notify('月径出口被挡住了，请先挪开车辆或道具');
        game.jump(dest);
        const name=returning?'月相台':t.shops[q.lot].name+'门前';
        record(t,'到达'+name+'（沿'+q.label+'月径）');
        if(!app.save()){game.jump(before);t.story=story;return app.notify('月径未保存，已退回原处');}
        close();if(returning)game.faceMoon();else game.faceDoor(q.lot);
        app.notify('已抵达'+name+' · 街坊见闻可沿月径折返');
    }
    if(back)button('沿'+lit.label+'月径返回月相台',()=>travel(lit,true),'gold');
    if(!site){if(!back)button('步行去月相台',()=>walk(court.entry));return;}
    if(!t.atlas.results?.[5])return el('small','先在「月晶折光」让两束月光重合，再走到地上的星纹选盏。');
    el('small','踩上星纹引光。银盏在西，金盏在东。点亮一盏会熄灭另一盏，可随时重选。');
    for(const q of bowls){
        const name=t.shops[q.lot].name;
        if(!onRune(p,q))button('走到'+q.label+'星纹 · '+name,()=>walk(q));
        else if(lit===q)button('沿月径去'+name,()=>travel(q,false),'gold');
        else button('点亮'+q.label+' · '+name,()=>{
            if(app.t!==t||game.inside||game.driving)return;
            if(!lightBowl(t,q,app.save))return app.notify('未能点亮，原有月径已保留');
            close();game.faceMoon();app.notify('已点亮'+q.label+' · 按互动键即可查看月径');
        },'gold');
    }
}
