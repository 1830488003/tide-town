import {rayPose} from './ray.js';
import {litBowl,bowls,court} from './moon.js';
const slate='#46385e',ink='#292441',gold='#ecb970',ivory='#ffe9bb',pearl='#aaa1c2';
// Called inside the normal static city batch. Low houses get stepped gables,
// with a few round observatories and buttressed lancets at street height.
export function moonHouse(b,h,i,w,H,label){
    const p=b.part.bind(b),box=(...v)=>p('box',...v),post=(...v)=>p('round',...v);
    const lot=i%18,spire=[1,4,6].includes(lot),stone=[pearl,'#84799c','#b6a3b6'][lot%3];
    box(0,H/2,0,w,H,10,stone);box(0,.35,0,w+.18,.7,10.18,slate);
    for(const s of [-1,1]){
        for(const k of [-1,1]){
            const x=k*(w*.5-.34);
            post(x,H/2,s*4.86,.89,H+.23,.89,slate);
            post(x,.52,s*4.86,1.04,1.04,1.04,ink);
            for(let f=0;f<h.floors;f++){
                const y=f*3.04,u=k*w*.267;
                box(u,y+1.43,s*5.06,1.38,1.84,.17,ink);
                p('glass',u,y+1.44,s*5.18,1.08,1.62,.09,lot%2?'#8fdaf8':'#c795ed');
                box(u,y+1.46,s*5.26,.072,1.9,.13,gold);
                for(const d of [-1,1])box(u+d*.37,y+2.42,s*5.22,.13,1.21,.19,slate,0,0,d*.71);
                box(u,y+.49,s*5.18,1.68,.17,.41,slate);
                if(f)box(0,y+.04,s*5.09,1.23,.11,.21,gold);
            }
        }
        box(0,1.09,s*5.08,1.84,2.18,.27,ink);
        for(const k of [-1,1]){
            box(.4*k,1.08,s*5.25,.73,2.08,.1,'#674468');
            box(.16*k,1.03,s*5.34,.08,.51,.1,gold);
            box(k*1.11,1.2,s*5.2,.23,2.4,.4,slate);
        }
        label(2.6,5.49,Math.min(w-.3,4.1),ink,s);
        for(let j=0;j<4;j++)box(0,H+.39+j*.68,s*5.02,w*(1.02-j*.23),.73,.32,j%2?stone:slate);
        box(0,H+1.15,s*5.24,.81,.81,.13,gold,0,0,Math.PI/4);
        box(0,H+1.15,s*5.34,.53,.53,.13,ink,0,0,Math.PI/4);
        const a=Math.atan2(2.88,w*.52);
        box(s*w*.26,H+1.41,0,Math.hypot(w*.52,2.88),.29,10.44,slate,0,0,-s*a);
    }
    for(const s of [-1,1])for(const z of [-2.7,0,2.7]){
        const x=s*(w/2+.063);
        box(x,H*.45,z,.17,H*.78,1.22,slate);
        p('glass',x+s*.097,H*.45,z,.087,H*.72,.82,'#a698ed');
        for(let f=1;f<h.floors;f++)box(x+s*.18,f*3.04,z,.24,.14,1.37,gold);
    }
    if(spire){
        const u=(lot===4?-1:1)*w*.28,Y=H+(lot===6?5.7:2.6);
        post(u,Y/2,1.1,3.54,Y,3.54,stone);
        for(const y of [H,Y-.6,Y])post(u,y,1.1,3.92,.21,3.92,slate);
        p('roof',u,Y+2.87,1.1,4.26,5.8,4.26,'#51377f');
        p('leaf',u,Y+5.9,1.1,.56,1.18,.56,gold);
    }else if(lot%2)box(w*.31,H+1.56,2.56,.68,3.03,.82,ink);
    return true;
}
export function courtStone(b,a){
    const p=b.part.bind(b),box=(...v)=>p('box',...v),disc=(...v)=>p('round',...v);
    b.at(a.x,0,a.z);
    // Flat patterns never add an obstacle to the old route or the bench.
    disc(0,.027,-.6,11.38,.03,11.38,slate);
    disc(0,.05,-.6,11.16,.025,11.16,ink);
    for(let k=0;k<24;k++){
        const r=k*Math.PI/12;
        box(Math.sin(r)*5.14,.074,-.6+Math.cos(r)*5.14,.062,.025,k%3?.36:.75,gold,0,r);
        if(k%3===0)box(0,.079,-.6,.062,.02,8.35,pearl,0,r+Math.PI/8);
    }
    for(const q of bowls){
        const u=q.side*3.9;
        disc(u,.089,-.6,2.26,.03,2.26,q.tint);disc(u,.112,-.6,2.02,.024,2.02,slate);
        for(const r of [0,Math.PI/4])box(u,.133,-.6,1.12,.025,1.12,q.tint,0,r);
        disc(u,.157,-.6,.64,.026,.64,ink);
    }
    // The existing blocked footprint is a 1.93m radius at the north rim.
    b.at(a.x,0,a.z-4.85);
    disc(0,.43,0,3.44,.24,3.44,slate);disc(0,.56,0,3.25,.06,3.25,'#4ba7c3');
    for(const q of bowls){
        const u=q.side*1.2;
        disc(u,1.04,.46,.44,1,.44,slate);disc(u,1.53,.46,.97,.15,.97,gold);
        p('trunk',u,1.72,.46,1.04,.39,1.04,pearl,Math.PI);
        disc(u,1.94,.46,1.08,.095,1.08,gold);
        disc(u,2,.46,.9,.06,.9,q.tint);
    }
    // Off the bridge spans, on the narrow strip of open water beyond the rail.
    for(const [x,z,r,h] of [[-13.6,-50.5,2.1,7.4],[-10.5,-50.7,2.33,10.82],[-7.6,-50,1.9,5.32],[-24,-49.6,2.31,9.43]]){
        b.at(x,0,z);disc(0,h/2-.65,0,r*1.4,h+1.3,1.96,slate);
        for(let j=1;j*2.35<h;j++){
            disc(0,h-j*2.35,0,r*1.46,.11,2.06,pearl);
            for(const s of [-1,1])box(s*.46,h-j*2.35+1.08,.92,.21,1.29,.18,ivory);
        }
        disc(0,h-.3,0,r*1.55,.26,2.19,gold);p('roof',0,h+2.24,0,r*1.8,4.5,2.48,'#493073');
        p('leaf',0,h+4.62,0,.4,1.23,.4,ivory);
    }
    b.frame=null;
}
export function moonMotion(b,t,time){
    const p=b.part.bind(b),lit=litBowl(t),ready=t.atlas.results?.[5],color=lit?.tint||'#d1a2fc';
    // The district batch origin is at z=-28. All coordinates below share the plinth.
    const X=court.x,Z=court.z-4.85+28,y=4.65+.19*Math.sin(time*1.4);
    const draw=(kind,x,h,z,...a)=>p(kind,X+x,h,Z+z,...a);
    const beam=(a,d,r,c)=>{const [x,h,z,len,rx,ry]=rayPose(a,d);draw('light',x,h,z,r,r,len,c,rx,ry)};
    for(const s of [-1,1]){
        draw('roof',0,y+s*.98,0,2.25,2.01,2.25,color,s>0?0:Math.PI,time*.49);
        draw('roof',0,y+s*.19,0,2.33,.4,2.33,'#fff2bb',s>0?0:Math.PI,time*.49);
    }
    // Fine crystal edges and rune inlays stay readable during the night shift.
    for(let j=0;j<5;j++){
        const a=time*.49+j*2*Math.PI/5;
        const tip=[1.145*Math.sin(a),y,1.145*Math.cos(a)];
        for(const s of [-1,1])beam(tip,[0,y+s*1.98,0],.024,color);
    }
    for(let j=0;j<15;j++){
        const a=j*2.4+time*.42,r=1.69+.38*Math.sin(j);
        draw('leaf',r*Math.sin(a),y+.79*Math.sin(a*2),r*Math.cos(a),.19,.4,.19,j%3?color:ivory);
    }
    for(const q of bowls){
        const s=q.side,a=[s*3.9,.22,4.25],d=[s*1.2,2,.46];
        for(let j=0;j<8;j++){
            const angle=j*Math.PI/4;
            draw('light',a[0]+.93*Math.sin(angle),.142,a[2]+.93*Math.cos(angle),lit===q?.62:.25,.021,.047,q.tint,0,angle);
        }
        if(!ready||lit===q)beam([0,y-1.79,0],a,lit?.075:.034,q.tint);
        if(lit===q){
            beam(a,d,.048,q.tint);draw('ball',d[0],2.31,d[2],.64,.72,.64,q.tint);
            for(let j=0;j<8;j++){const h=(j*.23+time*.61)%1.74;draw('light',d[0]+.33*Math.sin(j*4+h),2+h,.48+.32*Math.cos(j*4+h),.073,.107,.073,q.tint,0,0,.72)}
        }
    }
    if(ready&&!lit)beam([0,y-1.77,0],[0,.58,0],.094,ivory);
}
// Decorative elevated passages cross the street above both doorways. Their
// spans are tied to the actual plots and disappear on a user remodel.
export function arcade(b,t,plots,sizes){
    const p=b.part.bind(b),box=(...v)=>p('box',...v);
    for(const [a,d] of [[96,92]]){
        if([a,d].some(i=>t.shops[i].townEdited||Math.floor(t.shops[i].model/10)!==7||t.shops[i].floors<2))continue;
        const x=plots[a][0]+sizes[a][0]/2-.23,u=plots[d][0]-sizes[d][0]/2+.23;
        const z=(plots[a][1]+plots[d][1])/2,w=u-x,h=6.25;
        b.at((x+u)/2,h,z);box(0,0,0,w,.44,2.38,slate);
        for(const s of [-1,1]){
            box(0,.96,s*1.14,w,.12,.19,gold);
            for(let k=0;k<=10;k++){
                const v=k/10-.5;
                box(v*w,.51,s*1.14,.11,.93,.12,ink);
                const rise=.34+Math.pow(v*2,4)*1.44;
                box(v*w,-rise/2,s*1.02,w/10+.01,rise,.36,slate);
                box(v*w,-rise,s*1.02,w/10+.02,.08,.42,gold);
            }
        }
        for(const k of [-1,0,1]){
            p('round',k*w*.29,-.71,0,.043,1,.043,gold);
            p('leaf',k*w*.29,-1.28,0,.39,.76,.39,'#9b93ff');
        }
    }
    b.frame=null;
}
export function moonLamp(b,x,z){
    const p=b.part.bind(b);
    p('round',x,.36,z,.75,.72,.75,ink);p('round',x,.72,z,.78,.08,.78,gold);
    for(const s of [-1,1])p('box',x+s*.22,1.43,z,.13,1.58,.16,slate,0,0,-s*.31);
    p('leaf',x,2.51,z,.62,1.43,.62,'#be9fff');
    p('light',x,2.49,z,.55,.09,.55,'#fff5b0',0,.78);
    for(const s of [-1,1])p('ball',x+s*.49,2.52+s*.36,z,.14,.21,.14,gold);
}
