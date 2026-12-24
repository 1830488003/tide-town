const iron='#2c383c',rust='#ac4b23',gold='#ffb938',bone='#f1e1b8',steel='#647175';
// Static supports stay on the water side of the rail, outside vehicle lanes.
export function fort(b){
 b.frame=null;
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 for(const x of [-13.5,-6.5]){
   box(x,2,-27.4,.32,4.2,.38,iron);
   box(x,2,-29.6,.28,4.2,.33,iron);
   box(x,2,-28.5,.16,4.5,.16,rust,.54);
   for(let j=0;j<5;j++)box(x,1.16+.43*j,-27.4,.38,.23,.43,gold);
 }
 box(-10,2,-29.9,7,4,.19,steel);
 box(-10,4.02,-28.39,7.9,.2,4.52,rust,-.1);
 for(let i=0;i<12;i++)box(-13.6+i*.65,4.13,-28.39,.09,.1,4.49,iron,-.1);
 box(-10,3.68,-26.96,7,.56,.26,iron);
 box(-10,.24,-28.1,7,.52,3.5,iron);
 for(const x of [-12,-10,-8])box(x,.83,-27.4,1.79,.7,1.01,'#955637');
 // Asymmetric elevated lattice lookout and damaged rotor.
 for(const x of [-23,-29])for(const z of [-29,-35]){
   box(x,5,z,.47,12,.47,iron);
   for(const a of [-1,1])box(x,5,-32,.26,12.2,.27,steel,.52*a);
 }
 for(const s of [-1,1])box(-26,5,-29,.29,12.2,.24,rust,0,0,.52*s);
 box(-26,10.35,-32,7.3,.43,7.3,rust);
 box(-26,11.35,-32,6,1.9,5.7,steel);
 box(-26,12.85,-32,5.75,1.12,5.3,'#192f35');
 for(let i=-2;i<=2;i++)box(-26+i*1.31,12.85,-29.27,.16,1.28,.16,gold);
 box(-26,13.6,-32,7,.36,7,iron,.075);
 box(-24,15.1,-32,.12,4,.12,iron);box(-23.1,16.6,-32,1.8,.95,.11,gold);
 const x=10,z=-39;
 p('trunk',x-1,8,z,1.58,20,1.58,steel,0,0,-.1);
 for(let j=0;j<3;j++){
   const a=.44+j*2.0944,h=j===1?3.5:9.2;
   box(x+Math.sin(a)*h/2,18+Math.cos(a)*h/2,z+.8,.91,h,.29,bone,0,0,-a);
   box(x+Math.sin(a)*(h-.55),18+Math.cos(a)*(h-.55),z+.8,.97,1.13,.34,rust,0,0,-a);
 }
 p('round',x,18,z+.85,2.2,2,2.2,iron,Math.PI/2);
 for(const u of [-39,-27,-12,9,24,39]){
   box(u,.017,-19.35,3.16,.023,4.32,'#525354',0,.06);
   for(let j=0;j<8;j++)box(u-1.33+j*.38,.034,-19.35,.052,.015,4.09,steel,0,.06);
   for(const v of [-21.38,-17.32])for(let k=0;k<5;k++)box(u-1.22+k*.58,.05,v,.33,.016,.34,gold,0,.5);
 }
}
export function supply(b,line,time){
 const p=b.part.bind(b),box=(...v)=>p('box',...v);
 const water=line==='净水站',med=line==='急救诊所',watch=line==='关卡照明';
 for(const [i,on] of [water,med,watch].entries()){
    const x=-12+i*2;
    p('light',x,3.68,1.21,1.66,.21,.13,on?['#55dcff','#ff6643','#fff6a8'][i]:'#3e5156');
 }
 if(water)for(const x of [-12,-10,-8]){
   p('round',x,1.58,.59,1.14,.87,1.14,'#2687be');
   p('round',x,2.03,.59,1.16,.09,1.16,'#95ecff');
   p('round',x,2.93,.57,.27,.92,.27,iron,Math.PI/2);
   p('round',x,2.49,.94,.1,.92,.1,'#51c8f4');
   p('light',x,2.89-(time*1.7% .8),1.01,.055,.19,.055,'#cdfbff');
 }
 if(med){
    box(-10,2.35,.48,2,2,.41,'#a92d21');
    for(const a of [0,1])p('light',-10,2.35,.72,a?1.55:.47,a?.47:1.55,.06,'#fff6dc');
    for(const x of [-12,-8]){box(x,1.56,.71,1.38,.76,.7,bone);box(x,1.56,1.09,.24,.78,.07,rust)}
 }
 if(watch)for(const x of [-12,-8]){
    const a=.65*Math.sin(time+x);
    p('round',x,1.94,.65,.24,1.53,.24,iron);
    p('round',x,2.64,.65,1.19,1.1,1.19,gold,Math.PI/2,a);
    p('light',x+.59*Math.sin(a),2.64,.65+.59*Math.cos(a),1.05,.095,1.05,'#fffbd5',Math.PI/2,a);
    for(let j=0;j<9;j++)p('light',x+(x===-12?-1:1)*j*.04,.06,2.7+j*1.32,.28,.05,.74,'#ffdf7c');
 }
}
