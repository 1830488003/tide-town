const minute = m => Number.isFinite(m) && m >= 0 && m < 1440;
export function validDate(d,lots){
    return !!d && Number.isInteger(d.lot) && d.lot>=0 && d.lot<lots &&
        typeof d.arrived==='boolean' && minute(d.start) && (d.met===undefined || (minute(d.met)&&d.arrived));
}
// All deadlines use town time. Midnight is a valid meeting time.
export function appointment(date,now,npcAtDoor=false,playerAtDoor=false){
    const done = event => ({event,date:null,left:0});
    if(!date)return done('');
    const together=date.met!==undefined;
    const elapsed=(now-(date.met??date.start)+1440)%1440;
    const left=Math.ceil((together?90:120)-elapsed);
    if(left<=0)return done(together?'end':'miss');
    if(!together && npcAtDoor){
        if(playerAtDoor)return {event:'meet',date:{...date,met:now,arrived:true},left:90};
        if(!date.arrived)return {event:'arrive',date:{...date,arrived:true},left};
    }
    return {event:'',date,left};
}
export function companion(t){
    if(!Number.isInteger(t.indoor))return -1;
    return t.people.findIndex(p=>p.date?.met!==undefined && p.date.lot===t.indoor);
}
