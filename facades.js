// A visual override for the generic residential fallback of legacy world books.
// This never mutates the canonical shop ID, kind, site links or story data.
export function districtType(h){
 if(h.kind!==5)return '';
 for(const [key,re] of [
  ['school',/初中|高中|中学|学院|大学|学校|小学/],['market',/便利|超市|杂货|商店/],['stationery',/文具|礼品|画材/],
  ['arcade',/街机|游戏厅|网吧|电玩/],['mall',/购物|商场|百货/],['cinema',/影城|电影|剧场|影院/],['sport',/体育|健身|球场/],
  ['aquarium',/水族|海洋馆|海豚/],['club',/酒吧|ktv|夜店|舞厅/i],['lane',/巷|坊|胡同/]
 ])if(re.test(h.name))return key;
 return '';
}
export function dress(b,h,i,w,H,sign){
 const k=districtType(h),p=b.part.bind(b),box=(...r)=>p('box',...r),lit=(...r)=>p('light',...r),slate='#192833',ivory='#fff1d2',red='#aa432e',teal='#007573';
 const ring=(x,y,z,size,c,depth=.12)=>p('round',x,y,z,size,depth,size,c,Math.PI/2);
 const stripe=(y,z,len,c)=>lit(0,y,z,len,.081,.09,c);
 for(let s of [-1,1]){
  const z=s*5.87;
  if(k==='market'||k==='stationery'){
    const palette=k==='market'?['#008e70','#ff8d24','#b72926']:['#ffc445','#ef5353','#0092b2'];
    palette.forEach((c,j)=>box(0,3.38+j*.149,s*5.46,w+.1,.146,.18,c));
    for(let a of [-1,1]){
     box(a*3.79,.98,s*5.57,.79,1.96,.51,a===1?red:teal);
     lit(a*3.79,1.41,s*5.84,.64,.77,.027,'#b1e6e9');
     for(let q=0;q<3;q++)box(a*3.79,1.13+q*.244,s*5.88,.59,.071,.04,slate);
     box(a*3.79,.53,s*5.85,.54,.27,.03,slate);
    }
    if(k==='stationery')for(let q=0;q<3;q++){
     p('round',q*.56-1.11,H+.84,s*3.67,.43,1.52,.43,palette[q],0,0,-.22);
     p('roof',q*.56-.92,H+1.79,s*3.67,.43,.52,.43,ivory,0,0,-.22);
    }
  }
  if(k==='school'){
    for(let x of [-4.18,-2.62,2.62,4.18]){box(x,1.46,s*5.69,.36,2.92,.52,ivory);box(x,.36,s*5.69,.54,.72,.68,red);}
    box(0,3.3,s*5.34,9.3,.28,1.41,red);
    box(0,H+.39,s*4.77,2.86,2.54,.7,red);ring(0,H+.61,s*5.22,1.97,slate);ring(0,H+.61,s*5.33,1.72,ivory);
    box(.11,H+.83,s*5.43,.082,.55,.09,slate,0,0,-.48);box(-.23,H+.59,s*5.43,.68,.069,.09,slate);
    box(0,H+1.7,s*4.74,3.13,.14,1.06,ivory);
  }
  if(k==='mall'||k==='cinema'){
    for(let a of [-1,1])for(let q=0;q<4;q++){
      const x=a*(3.92-.28*q);box(x,H*.52,s*5.68,.22,H,.45,slate);lit(x,H*.52,z+s*.05,.094,H*.94,.08,k==='mall'?'#ffc271':'#ff4a53');
    }
    if(k==='cinema'){
     box(0,3.89,s*5.83,6.52,1.32,.56,slate);
     sign('C I N E M A',3.92,s*6.14,5.65,1.05,'#b5343d');
     for(let n=-8;n<=8;n++)for(const r of [-1,1])p('ball',n*.362,3.9+r*.592,s*6.18,.096,.096,.096,'#ffe692');
    }else{
     for(let j=0;j<3;j++)box(0,H+.32+.41*j,0,8-j*1.9,.45,6-j*.72,j%2?teal:slate);
     sign('G A L L E R I A',3.8,s*5.97,5.64,.72,'#3e474c');
    }
  }
  if(k==='arcade'||k==='club'){
    const light=k==='club'?'#ff57ad':i%2?'#bca2ff':'#51e7ff';
    for(let q=0;q<3;q++){
      stripe(3.43+q*.24,s*5.59,8.48-q*.68,light);
      for(let a of [-1,1])lit(a*(3.68+.21*q),1.31,s*5.51,.086,2.46,.096,light);
    }
    sign(k==='club'?'N I G H T   /   K T V':'A R C A D E',4.79,s*5.92,5.6,1.13,k==='club'?'#922768':'#224988');
    if(k==='arcade')for(let j of [-2,-1,0,1,2])for(let y of [0,1,2]){
      if(y===2&&Math.abs(j)===2||y===1&&Math.abs(j)===1)continue;
      lit(j*.45,H+.46+y*.46,s*4.76,.39,.39,.32,light);
    }
  }
  if(k==='sport'||k==='aquarium'){
    const color=k==='sport'?'#ce452d':'#006e9d';
    for(let n=-3;n<=3;n++){
      const x=1.27*n;
      box(x,H+.57-.055*n*n,s*4.85,1.33,1.15,.88,color);
      if(k==='aquarium'){
       ring(x,H+.59-.055*n*n,s*5.41,.83,ivory);ring(x,H+.59-.055*n*n,s*5.52,.66,'#206587');
      }else box(x,H+1-.056*n*n,s*4.81,1.38,.26,2,ivory,0,0,-n*.077);
    }
    for(let n of [-1,1]){
      if(k==='aquarium')for(let j=0;j<3;j++)lit(n*(3.47+.31*j),1.46,s*5.58,.086,2.52,.075,'#87efff');
      else{p('round',n*3.49,H+1.66,s*3.7,.12,3,.12,slate);box(n*3.49,H+3.03,s*3.7,1.72,.92,.16,slate);lit(n*3.49,H+3.03,s*3.81,1.53,.71,.12,'#ffecb3');}
    }
  }
  if(k==='lane'||h.kind===7){
   for(let q of [-3,-2,2,3]){p('ball',q,2.08,s*5.85,.45,.61,.45,'#eb4934');box(q,2.39,s*5.85,.23,.09,.23,slate);lit(q,1.74,s*5.85,.053,.18,.053,'#fac450');}
  }
 }
}
