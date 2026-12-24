// Keep the launcher independent of optional host and dialogue modules.
import {installScenePrompt} from './host-note.js';
let generating = false;
function getCtx(){
    try { return window.SillyTavern?.getContext?.(); }
    catch (error) { console.warn('[潮汐镇] 酒馆上下文尚未就绪', error); }
}
function storage(){
    const account=getCtx()?.accountStorage;
    if(account?.getItem && account?.setItem)return account;
    try { return window.localStorage; } catch { return null; }
}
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
    const tavern=await import('../../../../script.js').catch(()=>null);
    // 1.14 exposes is_send_press but has no isGenerating().
    if(generating||(tavern?.isGenerating?.() ?? tavern?.is_send_press)||document.body.classList.contains('generating'))throw Error('酒馆正在生成，请稍候');
    generating=true;
    try{return await run(ctx);}
    finally{generating=false;}
}
const sceneURL = new URL('./town.html', import.meta.url);
function install() {
    if (document.getElementById('tide-launch')) return;
    const store = storage();
    let notes=installScenePrompt(current,storage,()=>generating);
    const enableNotes=()=>notes||(notes=installScenePrompt(current,storage,()=>generating));
    // Keep phone preferences separate from the old desktop pixel coordinates.
    const mobile = matchMedia('(pointer: coarse), (max-width: 1000px)');
    const storageKey = () => mobile.matches ? 'tide.launch.mobile.v2' : 'tide.launch';
    function readUI(){
        try {
            const value = JSON.parse(store.getItem(storageKey()));
            if(value && typeof value==='object' && !Array.isArray(value))return value;
        } catch {}
        return {};
    }
    let ui=readUI();
    function save(){
        try { store.setItem(storageKey(), JSON.stringify(ui)); }
        catch { console.warn('潮汐镇浮钮位置未能保存'); }
    }
    const launch = document.createElement('button');
    launch.id = 'tide-launch';
    launch.type = 'button';
    launch.title = '潮汐镇 · 点击进入，拖动移位';
    launch.setAttribute('aria-label','打开潮汐镇');
    launch.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M2 7q2.5-4 5 0t5 0 5 0 5 0M2 13q2.5-4 5 0t5 0 5 0 5 0M2 19q2.5-4 5 0t5 0 5 0 5 0"/></svg><span>潮汐镇</span>';
    document.body.append(launch);
    const viewport=window.visualViewport;
    const clamp01=n=>Math.min(1,Math.max(0,n));
    function bounds(){
        const w=Math.min(document.documentElement.clientWidth, viewport?.width || innerWidth);
        const h=Math.min(document.documentElement.clientHeight, viewport?.height || innerHeight);
        const style=getComputedStyle(launch);
        const safe=edge=>parseFloat(style.getPropertyValue('--tide-'+edge))||0;
        const x=safe('left')+12, y=safe('top')+(mobile.matches?Math.min(64,Math.max(44,h*.09)):(h>310?64:8));
        const width=Math.max(0,w-x-12-safe('right')-launch.offsetWidth);
        const height=Math.max(0,h-y-(h>310?78:8)-safe('bottom')-launch.offsetHeight);
        return {x:x+(viewport?.offsetLeft||0),y:y+(viewport?.offsetTop||0),width,height};
    }
    function position(){
        launch.hidden=ui.hide===true;
        if(launch.hidden)return;
        const b=bounds();
        const fraction=(ratio,old,start,length,fallback)=>clamp01(Number.isFinite(ratio)?ratio:
            Number.isFinite(old)&&length>0?(old-start)/length:fallback);
        launch.style.left=Math.round(b.x+b.width*fraction(ui.rx,ui.x,b.x,b.width,mobile.matches?0:1))+'px';
        launch.style.top=Math.round(b.y+b.height*fraction(ui.ry,ui.y,b.y,b.height,mobile.matches?0:.36))+'px';
    }
    let pending=false,drag=null,moved=false;
    function schedule(){
        if(pending)return;
        pending=true;
        requestAnimationFrame(()=>{pending=false;position()});
    }
    position();
    window.addEventListener('resize',schedule);
    window.addEventListener('pageshow',schedule);
    viewport?.addEventListener('resize',schedule);
    viewport?.addEventListener('scroll',schedule);
    if(window.ResizeObserver)new ResizeObserver(schedule).observe(launch);
    launch.onpointerdown=e=>{
        if(!e.isPrimary || e.button!==0)return;
        moved=false;
        const r=launch.getBoundingClientRect();
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:r.left,top:r.top};
        launch.setPointerCapture(e.pointerId);
    };
    launch.onpointermove=e=>{
        if(!drag || drag.id!==e.pointerId)return;
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
        if(!moved && Math.hypot(dx,dy)<(e.pointerType==='touch'?10:6))return;
        moved=true;
        const b=bounds();
        if(b.width)ui.rx=clamp01((drag.left+dx-b.x)/b.width);
        if(b.height)ui.ry=clamp01((drag.top+dy-b.y)/b.height);
        position();
    };
    // Mobile browsers can suppress click immediately after a drag.
    launch.onpointerup=e=>{
        if(drag?.id!==e.pointerId || e.pointerType!=='touch')return;
        if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=10)moved=true;
        if(!moved)openTown();
    };
    launch.onlostpointercapture=e=>{
        if(drag?.id!==e.pointerId)return;
        drag=null;
        if(moved)save();
    };
    launch.onclick=e=>{if(!moved || !e.detail)openTown()};
    const menu=document.createElement('div');
    menu.id='tide-wand'; menu.className='list-group-item flex-container flexGap5';
    menu.innerHTML='<i class="fa-solid fa-water"></i><span>潮汐镇 · 3D 社区</span>';
    menu.onclick=openTown;
    const settings=document.createElement('div');
    settings.id='tide-settings';
    settings.innerHTML='<div class="inline-drawer"><div class="inline-drawer-toggle inline-drawer-header"><b>潮汐镇 · 3D 社区 <small>v1.8.8</small></b><div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div></div><div class="inline-drawer-content"><button class="menu_button" type="button">进入潮汐镇</button><button type="button" class="menu_button" id="tide-reset">重置浮钮位置</button><label class="checkbox_label"><input type="checkbox">显示可拖动浮钮</label></div></div>';
    settings.querySelector('button').onclick=openTown;
    const toggle=settings.querySelector('input');
    toggle.checked=!launch.hidden;
    settings.querySelector('#tide-reset').onclick=()=>{
        ui={};toggle.checked=true;position();save();
    };
    const onDeviceChange=()=>{
        drag=null;moved=false;ui=readUI();position();toggle.checked=!launch.hidden;
    };
    if(mobile.addEventListener)mobile.addEventListener('change',onDeviceChange);
    else mobile.addListener?.(onDeviceChange);
    toggle.onchange=()=>{ui.hide=!toggle.checked;position();save();};
    // The wand template can arrive after DOMContentLoaded. Reuse the same nodes.
    function attach(){
        const panel=document.getElementById('extensions_settings2')||document.getElementById('extensions_settings');
        if(panel && settings.parentNode!==panel)panel.append(settings);
        if(!menu.isConnected)document.getElementById('extensionsMenu')?.append(menu);
        return settings.isConnected && menu.isConnected;
    }
    if(!attach()){
        const observer=new MutationObserver(()=>{if(attach())observer.disconnect();});
        observer.observe(document.body,{childList:true,subtree:true});
        setTimeout(()=>observer.disconnect(),15000);
    }
    const ctx=getCtx();
    if(ctx?.eventSource?.on && ctx.eventTypes?.APP_READY){
        ctx.eventSource.on(ctx.eventTypes.APP_READY,()=>{enableNotes();attach();schedule();});
    }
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
        let closing=false;
        async function close(){
            if(closing)return;
            closing=true;
            let saved;
            try{saved=await f.contentWindow?.tideSave?.();}
            catch{saved=false;}
            closing=false;
            if(saved===false&&!confirm('小镇保存或世界书同步未完成。仍要退出吗？取消可留在小镇重试或导出备份。'))return;
            f.remove();
            if(location.hash==='#tide-town')history.replaceState(history.state,'',location.pathname+location.search);
            active?.focus?.();
        }
        // Direct same-origin bridge, scoped to this frame only.
        const memory=async()=> (await import('./book-bridge.js')).bookBridge(current);
        f.tideBridge={store:storage(),close,books,loadBook,
        chatName(){const {c,ch}=current();return !c?.groupId&&c?.getCurrentChatId?.()&&enableNotes()?ch?.name:'';},memory:{
            read:async(...args)=>(await memory()).read(...args),
            bind:async(...args)=>(await memory()).bind(...args),
            sync:async(...args)=>(await memory()).sync(...args),
        },scope:()=>current().scope,
        ask(systemPrompt,prompt,responseLength=380){
            return withModel(ctx=>ctx.generateRaw({systemPrompt,prompt,responseLength,trimNames:false}));
        },
        story(system,prompt,responseLength,scope){
            return withModel(async ctx=>{
                if(!ctx.getCurrentChatId?.())throw Error('请先打开酒馆角色聊天');
                const active=()=>f.isConnected&&current().scope===scope;
                if(!active())throw Error('聊天已切换，请重新打开小镇');
                const quietPrompt=[system,'以下是当前镇内存档资料。',prompt,'只输出所要求的 JSON。'].join('\n');
                const {visibleReply}=await import('./dialogue.js');
                if(!active())throw Error('聊天已切换，请重新打开小镇');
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
                const [{encounter,visibleReply,withEncounterScan},worldInfo]=await Promise.all([
                    import('./dialogue.js'),import('../../../world-info.js').catch(()=>null),
                ]);
                if(!active())throw Error('聊天已切换，请重新打开小镇');
                const quietPrompt=encounter(ctx.name1,turn);
                const run=()=>ctx.generateQuietPrompt({
                    quietPrompt,skipWIAN:false,quietToLoud:true,removeReasoning:true,
                });
                const reply=worldInfo?.world_info_depth===0&&turn.scan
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
// Do not gate the UI on APP_READY: onboarding or another extension can delay it.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',install,{once:true});
else install();
