// Each family owns its roof silhouette. The ten plans change massing and entrances.
export function structure(b,model,w,h,c){
 const {f,v}=model, p=b.part.bind(b),box=(...x)=>p('box',...x),tube=(...x)=>p('round',...x);
 const ink='#283445',sand='#f1dca4',copper='#b66a42',moss='#447248',ice='#c9eaf0',gold='#dfa448';
 const tile=['#34586d','#315569','#343448','#7d4236','#39294e','#206572','#673f38','#464580','#955334','#39774b','#e1b273','#356177'][f];
 const base=h+.14,side=v%2?1:-1;
 const cap=(x,y,z,r,a)=>p('roof',x,y+a/2,z,r,a,r,tile);
 const apex=(x,y,z,r,a)=>p('gable',x,y+a/2,z,r,a,r,tile);
 const arch=(x,y,z,d,col)=>tube(x,y,z,d,.18,d,col,Math.PI/2);
 if(f===0){
    for(let j=0;j<3;j++){box(-w*.24+w*.22*j,base+.57,0,w*.19,.16,7,ink,0,0,.31);box(w*.22*(j-1),base+.24,0,.13,.48,6,sand)}
 }else if(f===1||f===2){
    for(const s of [-1,1]){
      box(0,base+1.01,s*2.78,w+.68,.29,6,tile,s*.32);
      for(let j=-5;j<=5;j++)box(j*w/10,base+1.18,s*2.78,.07,.08,6,ink,s*.32);
      for(const a of [-1,1]){
        box(a*w*.47,h/2,s*5.27,.18,h,.24,f===1?'#943d2d':ink);
        if(f===1)box(a*w*.5,base+.31,s*5.6,1.25,.19,.36,tile,0,0,a*.46);
        else for(let j=0;j<3;j++)p('ball',a*(w*.42-j*.37),2.15,s*5.73,.31,.64,.31,j%2?sand:'#c54532');
      }
    }
    box(0,base+2,0,w+1,.23,.33,ink);
    if(f===1)for(let j=0;j<2;j++)apex(0,base+1.74+j*.82,0,3.3-j,1.12);
 }else if(f===3){
    for(const s of [-1,1])for(let j=-3;j<=3;j++)box(j*w/7,base+.46,4.91*s,w*.091,.92,.5,sand);
    for(const s of [-1,1]){tube(s*w*.39,base+.2,0,2.06,2,2.06,sand);cap(s*w*.39,base+1.2,0,2.41,2.64)}
 }else if(f===4||f===7){
    p('gable',0,base+1.78,0,w+.42,3.65,10.9,tile);
    for(const s of [-1,1]){
        const x=s*w*.41,z=f===4?4.52:s*3.8;
        tube(x,h*.5+1,z,1.42,h+2,1.42,f===4?ink:sand);cap(x,h+2,z,1.91,f===4?4:2.5);
        for(let j=0;j<h;j+=3.04)box(x,1.57+j,z+.71,.28,1.39,.07,ice);
    }
    if(f===7){tube(0,h+4,0,.15,2,.15,gold);p('leaf',0,h+5,0,1.15,1.7,1.15,'#b89df4')}
 }else if(f===5){
    for(let j=0;j<3;j++){tube(0,base+.63+j*.75,0,w*(.98-.18*j),.86,7-j,ink);tube(0,base+1+j*.75,0,w*(1-.18*j),.11,7.1-j,ice)}
    for(const s of [-1,1])p('light',s*w*.45,h*.5,5.38,.16,h,.21,'#62e9f4');
 }else if(f===6){
    for(let j=0;j<3;j++){const x=(j-1)*1.25,a=4-j*.68;tube(x,base+a/2,-2,1,a,1,copper);tube(x,base+a,-2,1.16,.35,1.16,ink)}
    for(const s of [-1,1]){tube(s*w*.37,base+1,3,1.7,2,1.7,ink);for(let j=0;j<3;j++)tube(s*w*.37,base+.3+.72*j,3,1.77,.12,1.77,gold)}
 }else if(f===8){
    for(let j=0;j<5;j++)p('gable',0,base+.35+j*.47,0,w+.5-j*.86,1.18,11-j*1.2,j%2?tile:copper);
    for(let j=-2;j<=2;j++)box(j*w*.21,base+.09,0,.21,.24,11.8,ink);
 }else if(f===9){
    for(let j=0;j<3;j++){const x=(j-1)*w*.29;tube(x,base+1,j-1,.53,2,.53,copper);for(let a=0;a<3;a++)p('leaf',x,base+1.43+a*.93,j-1,w*.57-a*.78,2.01,5-a*.95,a%2?moss:'#77a751')}
 }else if(f===10){
    p('ball',0,base,0,w*.88,w*.87,7,tile);
    for(const s of [-1,1]){const x=s*w*.4;tube(x,base+1.3,4,1.03,2.6,1.03,sand);p('ball',x,base+2.59,4,1.26,1.48,1.26,gold);tube(x,base+3.35,4,.08,1,.08,ink)}
 }else{
    for(const s of [-1,1]){box(s*w*.25,base+w*.22,0,w*.76,.34,11.36,ice,0,0,-s*.72);box(s*w*.25,base+w*.22-.25,0,w*.76,.3,11.36,tile,0,0,-s*.72)}
    box(-w*.29,base+1.43,-2,.91,2.91,.87,copper);
 }
 if(v===0){for(let j=-2;j<=2;j++)box(j*w*.17,base+.52,4.75,.23,1.13,.41,ink);box(0,base+1.12,4.75,w*.83,.18,.45,sand)}
 if(v===1){for(let j=0;j<4;j++)box(0,3.34,.3+1.6*j,w+.32,.12,.29,ink);for(const a of [-1,1])tube(a*w*.43,1.5,6,.18,3,.18,c)}
 if(v===2){for(let j=-2;j<=2;j++){box(j*w/5,base+.42,4.34,w*.18,.76,1.63,ice,.46);p('leaf',j*w/5,base+.26,5.25,.93,.8,.9,moss)}}
 if(v===3){box(w*.24,base+1.74,2,.75,3.45,.76,copper);for(let j=0;j<3;j++)box(w*.24,base+3.15+j*.16,2,.89,.11,.9,ink)}
 if(v===4){for(let j=-1;j<=1;j++){arch(w*.29*j,base+.48,5,.92,ink);arch(w*.29*j,base+.48,5.1,.56,gold)}}
 if(v===5){for(let j=0;j<3;j++)box(-w*.32+j*.81,3.55,5.51,.78,1,.37,ink);box(-w*.32+.81,4.12,5.51,2.69,.25,.72,c)}
 if(v===6){for(let s of [-1,1])for(let j=1;j<4;j++)box(s*w*.39,3*j+.4,5.38,1.45,.28,.97,c);box(0,2.57,5.65,3.5,.17,2.19,ink)}
 if(v===7){for(let s of [-1,1]){box(s*w*.44,1.46,5.98,.19,2.92,.19,ink);p('ball',s*w*.44,2.43,6.3,.5,.56,.5,gold)}box(0,2.89,6,w,.15,.61,c)}
 if(v===8){for(let s of [-1,1])for(let j=0;j<2;j++)tube(s*(w*.43-j*.7),h/2,5.46,.51,h,.51,sand);p('gable',0,h+.74,5.35,w,1.5,1.2,c)}
 if(v===9){const x=side*w*.22;box(x,base+1.42,3.67,2.4,3.4,2.86,ink);arch(x,base+1.76,5.15,2.05,sand);box(x,base+2.08,5.28,.09,.72,.08,ink);box(x+.22,base+1.76,5.28,.52,.09,.08,ink);apex(x,base+3,3.67,3.2,1.8)}
}
