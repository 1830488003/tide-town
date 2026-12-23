import {isGenerating} from '../../../../script.js';
import {world_info_depth} from '../../../world-info.js';
import {encounter,visibleReply,withEncounterScan} from './dialogue.js';

// Only load the scene after the player asks to enter.
let generating = false;
const getCtx = () => window.SillyTavern?.getContext?.();
function current(){
    const c=getCtx(),ch=c?.characters?.[c.characterId];
    return {c,ch,scope:JSON.stringify([ch?.avatar||c?.groupId||'',c?.getCurrentChatId?.()||''])};
}
async function books(){
    const {c,ch,scope}=current(),names=new Map();
    const add=(name,kind)=>{if(typeof name==='string'&&name&&!names.has(name))names.set(name,kind);};
    add(ch?.data?.extensions?.world,'角色主书');
    add(c?.chatMetadata?.world_info,'本次聊天');
    try{
        const wi=await import('../../../world-info.js');
        const avatar=ch?.avatar?.replace(/\.[^.]+$/,'');
        for(const n of wi.world_info?.charLore?.find(x=>x.name===avatar)?.extraBooks||[])add(n,'角色附加');
        add(c?.powerUserSettings?.persona_description_lorebook,'用户设定');
        for(const n of wi.selected_world_info||[])add(n,'全局');
        for(const n of wi.world_names||[])add(n,'书库');
    }catch{ /* The current character and file picker remain available. */ }
    const result=[...names].map(([name,kind])=>({name,kind}));
    if(ch?.data?.character_book?.entries?.length)result.splice(ch.data.extensions?.world?1:0,0,{name:ch.data.character_book.name||ch.name,kind:'卡内副本',embedded:true});
    return {scope,result};
}
async function loadBook(source,scope){
    const {c,ch,scope:active}=current();
    if(scope!==active)throw Error('聊天已切换，请重新打开世界书');
    const data=source.embedded?ch?.data?.character_book:await c?.loadWorldInfo?.(source.name);
    if(!data?.entries)throw Error('无法读取，试试卡内副本或选择文件');
    return data;
}
async function withModel(run){
    const ctx=getCtx();
    if(!ctx||ctx.onlineStatus==='no_connection')throw Error('请先连接酒馆模型');
    if(generating||isGenerating()||document.body.classList.contains('generating'))throw Error('酒馆正在生成，请稍候');
    generating=true;
    try{return await run(ctx);}
    finally{generating=false;}
}
const sceneURL = new URL('./town.html', import.meta.url);
function install() {
    if (document.getElementById('tide-launch')) return;
    const store = getCtx()?.accountStorage ?? localStorage;
    let ui = {};
    try { ui = JSON.parse(store.getItem('tide.launch') || '{}'); } catch {}
    const save = () => store.setItem('tide.launch', JSON.stringify(ui));
    const launch = document.createElement('button');
    launch.id = 'tide-launch';
    launch.title = '潮汐镇 · 点击进入，拖动移位';
    launch.setAttribute('aria-label','打开潮汐镇');
    launch.innerHTML = '<i class="fa-solid fa-water"></i>';
    document.body.append(launch);
    function position(){
        launch.style.left = Math.max(2,Math.min(innerWidth-46,ui.x ?? innerWidth-54))+'px';
        launch.style.top = Math.max(2,Math.min(innerHeight-46,ui.y ?? innerHeight*.38))+'px';
        launch.hidden = !!ui.hide;
    }
    position();
    window.addEventListener('resize',position);
    let drag, moved = false;
    launch.onpointerdown = e => {
        moved = false;
        drag = [e.clientX,e.clientY,launch.offsetLeft,launch.offsetTop];
        launch.setPointerCapture(e.pointerId);
    };
    launch.onpointermove = e => {
        if(!drag) return;
        const dx=e.clientX-drag[0], dy=e.clientY-drag[1];
        if(!moved && Math.hypot(dx,dy)<6) return;
        moved=true; ui.x=drag[2]+dx; ui.y=drag[3]+dy; position();
    };
    launch.onlostpointercapture=()=>{drag=null;if(moved)save();};
    launch.onclick=e=>{if(!moved || !e.detail) openTown();};
    const menu=document.createElement('div');
    menu.id='tide-wand'; menu.className='list-group-item flex-container flexGap5';
    menu.innerHTML='<i class="fa-solid fa-water"></i><span>潮汐镇 · 3D 社区</span>';
    menu.onclick=openTown;
    document.getElementById('extensionsMenu')?.append(menu);
    const settings=document.createElement('div');
    settings.id='tide-settings';
    settings.innerHTML='<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>潮汐镇 · 3D 社区</b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><button class="menu_button" type="button">进入潮汐镇</button><label class="checkbox_label"><input type="checkbox">显示可拖动浮钮</label></div></div>';
    settings.querySelector('button').onclick=openTown;
    const toggle=settings.querySelector('input');
    toggle.checked=!ui.hide;
    toggle.onchange=()=>{ui.hide=!toggle.checked;position();save();};
    (document.getElementById('extensions_settings2')||document.getElementById('extensions_settings'))?.append(settings);
    // Direct play link for browser testing. A normal tavern tab stays untouched.
    function handleLink(){
        if(location.hash==='#tide-town')openTown();
    }
    window.addEventListener('hashchange',handleLink);
    handleLink();
    function openTown(){
        if(document.getElementById('tide-frame'))return;
        const f=document.createElement('iframe');
        f.title='潮汐镇'; f.id='tide-frame'; f.src=sceneURL.href;
        const active=document.activeElement;
        function close(){try{f.contentWindow?.tideSave?.();}finally{f.remove(); if(location.hash==='#tide-town')history.replaceState(history.state,'',location.pathname+location.search); active?.focus?.();}}
        // Direct same-origin bridge, scoped to this frame only.
        f.tideBridge={store,close,books,loadBook,scope:()=>current().scope,
        ask(systemPrompt,prompt,responseLength=380){
            return withModel(ctx=>ctx.generateRaw({systemPrompt,prompt,responseLength,trimNames:false}));
        },
        story(system,prompt,responseLength,scope){
            return withModel(async ctx=>{
                if(!ctx.getCurrentChatId?.())throw Error('请先打开酒馆角色聊天');
                const active=()=>f.isConnected&&current().scope===scope;
                if(!active())throw Error('聊天已切换，请重新打开小镇');
                const quietPrompt=[system,'以下是当前镇内存档资料。',prompt,'只输出所要求的 JSON。'].join('\n');
                const result=await ctx.generateQuietPrompt({quietPrompt,skipWIAN:false,quietToLoud:true,responseLength,removeReasoning:true});
                if(!active())throw Error('聊天已切换，请重新打开小镇');
                return visibleReply(result);
            });
        },
        dialogue(turn,scope){
            return withModel(async ctx=>{
                if(!ctx.generateQuietPrompt)throw Error('请刷新酒馆以加载上下文接口');
                if(!ctx.getCurrentChatId?.())throw Error('请先打开酒馆角色聊天');
                const active=()=>f.isConnected&&current().scope===scope;
                if(!active())throw Error('聊天已切换，请重新打开小镇');
                const quietPrompt=encounter(ctx.name1,turn);
                const run=()=>ctx.generateQuietPrompt({
                    quietPrompt,skipWIAN:false,quietToLoud:true,removeReasoning:true,
                });
                const reply=world_info_depth===0&&turn.scan
                    ?await withEncounterScan(ctx,turn,quietPrompt,active,run)
                    :await run();
                if(!active())throw Error('聊天已切换，请重新打开小镇');
                return visibleReply(reply);
            });
        }, card(){
            const c=getCtx(),ch=c?.characters?.[c.characterId];
            if(!ch)return null;
            return {name:ch.name,trait:(ch.personality||ch.description||'').slice(0,120),line:(ch.first_mes||'').slice(0,100)};
        }};
        document.body.append(f); f.focus();
    }
}
const ctx=getCtx();
if(ctx?.eventSource && ctx.eventTypes?.APP_READY) ctx.eventSource.on(ctx.eventTypes.APP_READY,install);
else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
else install();
