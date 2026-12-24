// A chat and each of its slots require independent consent. Only the same save
// transaction may carry its summary. The export path never reads this envelope.
export const consentKey=(scope,key)=>'tide.share.'+JSON.stringify([scope,key]);
export function installScenePrompt(current,storage,busy){
    const ctx=current().c,events=ctx?.eventSource,types=ctx?.eventTypes;
    if(!events?.on||!types?.GENERATION_AFTER_COMMANDS||!ctx.setExtensionPrompt)return false;
    const id='tide-town-scene';
    let active;
    const clear=()=>{active=null;ctx.setExtensionPrompt(id,'',1,1,false,0);};
    // The host can also signal CHAT_CHANGED after asynchronously refreshing the same chat.
    if(types.CHAT_CHANGED)events.on(types.CHAT_CHANGED,()=>{if(!active?.())clear();});
    for(const type of [types.GENERATION_ENDED,types.GENERATION_STOPPED])if(type)events.on(type,clear);
    events.on(types.GENERATION_AFTER_COMMANDS,(type,options,dryRun)=>{
        clear();
        if(dryRun||busy()||options?.quiet_prompt||!['normal','continue','swipe','regenerate',undefined].includes(type))return;
        try{
            const {scope,ch,c}=current();
            if(!ch?.name||!c.getCurrentChatId?.()||c.groupId)return;
            const store=storage(),key=store.getItem('tide.active.'+scope)||'tide.town.v1.'+scope;
            const read=()=>store.getItem(consentKey(scope,key)),token=read();
            if(!token)return;
            const scene=JSON.parse(store.getItem(key))?._tideNote;
            if(scene?.token!==token||scene.name!==ch.name||typeof scene.text!=='string'||scene.text.length>4800)return;
            const valid=()=>!busy()&&current().scope===scope&&current().ch?.name===scene.name&&read()===token&&
                (store.getItem('tide.active.'+scope)||'tide.town.v1.'+scope)===key;
            active=valid;
            c.setExtensionPrompt(id,scene.text,1,1,false,0,valid);
        }catch{/* An unreadable slot must never break generation or reuse old notes. */}
    });
    return true;
}
