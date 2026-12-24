export function grove(b,x,z,seed,type){
const r=n=>{seed=(seed*9301+49297+type*7)%233280;return seed/233280*n};
const palette=[['#204738','#33604d','#559168'],['#b25a72','#e8919b','#ffd2bd'],['#b27028','#df9e31','#ffcd53'],['#1c4f41','#3d7555','#7a9a44'],['#1d4034','#305a4b','#46755b'],['#49743e','#67983d','#95af58']][type];
const c=v=>palette[Math.max(0,Math.min(2,Math.floor((v-.25)*4+r(.5))))];
const p=(k,px,py,pz,w,h,d,col,rx,ry,rz)=>b.part(k,x+px,py,z+pz,w,h,d,col,rx||0,ry||0,rz||0);
const H=3.9+r(2.3);
if(type===1||type===3)p('leaf',0,H*.91,0,2.5,2.2,2.5,palette[1]);
if(type===0){p('trunk',0,H*.3,0,.5,H*.6,.5,'#5a3d28');const n=6;for(let i=0;i<n;i++){const t=i/n,s=H*(.28+t*.72),w=2.2-t*1.9;p('roof',r(.2)-.1,s,0,w,H*.3,w,c(.25+t*.55),0,r(360),0)}}
else if(type===1){p('trunk',0,H*.43,0,.36,H*.86,.45,'#4a3222');for(let i=0;i<7;i++){const a=i*Math.PI*2/7,d=.66+r(.46);p('ball',Math.cos(a)*d,H*.85+r(.5),Math.sin(a)*d,1.6,1.3,1.6,c(.85-r(.15)),0,0,0)}}
else if(type===2){p('trunk',0,H*.45,0,.5,H*.9,.5,'#4d3626');for(let i=0;i<5;i++){const a=i*2.4,s=H*(.7+i*.12);p('ball',Math.cos(a)*.6,s,Math.sin(a)*.6,1.8-i*.25,1.1,1.8-i*.25,c(.78+i*.04),0,0,0)}}
else if(type===3){p('trunk',0,H*.5,0,.55,H, .55,'#553a26');for(let i=0;i<5;i++){const a=i*Math.PI*2/5,d=.98;p('leaf',Math.cos(a)*d,H*1.02,Math.sin(a)*d,2,1.1,2,c(.4+i*.08),0,a,0)}}
else if(type===4){p('trunk',0,H*.3,0,.4,H*.6,.4,'#4a3322');for(let i=0;i<6;i++){const t=i/6;p('roof',0,H*(.4+t*.9),0,1.2-t*.9,H*.4,1.2-t*.9,c(.28+t*.4),0,r(360),0)}}
else{for(let i=0;i<8;i++){const a=i*Math.PI*2/8,d=.35+r(.55);p('ball',Math.cos(a)*d,.5+r(.8),Math.sin(a)*d,1.2,1,1.2,c(.55+r(.25)),0,0,0)}}
}