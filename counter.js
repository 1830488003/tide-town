const roles=[/书店/,/咖啡/,/花店/,/面包/,/唱片/,/住宅/,/旅馆/,/厨师|餐厅/];

// A companion or shopper cannot fill a second role behind the counter.
export function counterHost(people,lot,kind,present){
    if(!Number.isInteger(kind)||!roles[kind])return -1;
    const available=p=>p && !p.roadStop && p.date==null && p.errand?.item==null;
    const n=people.length;
    let best=-1,bestScore=0;
    for(let i=0;i<n;i++){
        const p=people[i];
        if(!available(p))continue;
        if(present[i])return i;
        const score=Array.isArray(p.sites)&&p.sites.some(s=>s?.lot===lot)?2:
            roles[kind].test(p.job)?1:0;
        if(score>bestScore){best=i;bestScore=score}
    }
    if(best!==-1)return best;
    const start=((lot%n)+n)%n;
    for(let k=0;k<n;k++){
        const i=(start+k)%n;
        if(available(people[i]))return i;
    }
    return -1;
}
