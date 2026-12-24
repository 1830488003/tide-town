import {archive,mergeMemory,token} from './memory.js';

async function post(c,method,payload){
    const response=await fetch('/api/worldinfo/'+method,{method:'POST',headers:c.getRequestHeaders(),
        body:JSON.stringify(payload),cache:'no-store',signal:AbortSignal.timeout?.(20000)});
    if(!response.ok)throw Error('世界书读写失败 HTTP '+response.status);
    return response.json();
}
export async function read(c,name){
    const data=await post(c,'get',{name});
    if(!data?.entries||typeof data.entries!=='object'||Array.isArray(data.entries))throw Error('请选择酒馆书库中的标准世界书');
    return data;
}
export async function write(c,wi,active,config,town){
    const {name,revision,pending}=config;
    const check=()=>{if(!active())throw Error('聊天或写入目标已经切换');};
    check();
    const data=await read(c,name),previous=archive(data);
    check();
    if(previous&&previous.series===town.townId&&previous.revision===pending){
        wi.worldInfoCache.set(name,data);
        return {revision:pending,repeat:true};
    }
    if(config.create){
        if(!/^潮汐镇记忆-[0-9a-f]{16}$/.test(name)||wi.world_names.includes(name)||Object.keys(data.entries).length)throw Error('书名已存在，请重新建书');
    }else if(!wi.world_names.includes(name))throw Error('目标世界书不存在，请核对书名');
    const cache=wi.worldInfoCache.get(name);
    if(cache&&JSON.stringify(cache)!==JSON.stringify(data))throw Error('书库与编辑器内容不同，请保存编辑并刷新酒馆');
    const next=mergeMemory(data,town,()=>wi.createWorldInfoEntry(name,data),revision,pending);
    check();
    // ST's saveWorldInfo does not inspect HTTP errors. Use the same endpoint, then refresh
    // the host cache and notify listeners only after a confirmed write.
    const result=await post(c,'edit',{name,data:next});
    if(!result?.ok)throw Error('酒馆没有确认保存');
    wi.worldInfoCache.set(name,next);
    if(config.create)await c.updateWorldInfoList();
    c.reloadWorldInfoEditor?.(name,false);
    if(c.eventTypes?.WORLDINFO_UPDATED)await c.eventSource.emit(c.eventTypes.WORLDINFO_UPDATED,name,next);
    return {revision:pending,repeat:false};
}
export function bookBridge(current){
    function context(scope){
        const state=current();
        if(scope!==state.scope||!state.c?.getRequestHeaders)throw Error('聊天已切换或酒馆尚未就绪');
        return state.c;
    }
    return {
        async read(name,scope){return read(context(scope),name);},
        async bind(name,scope){
            const c=context(scope),wi=await import('../../../world-info.js');
            context(scope);
            if(!wi.world_names.includes(name)||!c.getCurrentChatId?.())throw Error('请先打开聊天并检查书名');
            if(c.chatMetadata.world_info&&c.chatMetadata.world_info!==name)throw Error('当前聊天已绑定其他书，请在酒馆中管理绑定');
            c.chatMetadata.world_info=name;
            await c.saveMetadata();
        },
        async sync(store,key,scope,town){
            const wi=await import('../../../world-info.js');
            const run=async()=>{
                const get=()=>JSON.parse(store.getItem(key)||'null');
                const config=get();
                if(!config?.enabled||config.series!==town.townId)throw Error('回写已关闭或场景已切换');
                const active=()=>current().scope===scope&&get()?.enabled&&get()?.series===config.series&&get()?.name===config.name;
                const c=context(scope);
                if(!config.pending){config.pending=token();store.setItem(key,JSON.stringify(config));}
                const result=await write(c,wi,active,config,town);
                if(get()?.pending===config.pending){
                    const next={...get(),revision:result.revision,create:false,updated:Date.now()};
                    delete next.pending;
                    store.setItem(key,JSON.stringify(next));
                }
                if(result.repeat&&active()){
                    if(!wi.world_names.includes(config.name))await c.updateWorldInfoList();
                    const next=get();
                    next.pending=token();store.setItem(key,JSON.stringify(next));
                    const confirmed=await write(c,wi,active,next,town);
                    if(get()?.pending===next.pending){
                        const done={...get(),revision:confirmed.revision,updated:Date.now()};
                        delete done.pending;store.setItem(key,JSON.stringify(done));
                    }
                }
            };
            const job=()=>navigator.locks?.request?navigator.locks.request('tide-town-book',run):run();
            const result=queue.then(job,job);
            queue=result.catch(()=>{});
            return result;
        }
    };
}
let queue=Promise.resolve();
