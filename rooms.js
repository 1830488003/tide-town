import {sizes} from './design.js';

// Layout affects scenery and movement only. Trading remains a separate world setting.
const rules=[
 ['school','学堂','#28584e',/书院|学堂|学校|教室|学院|私塾|学园|academy|school/i,9,143],
 ['clinic','诊室','#427579',/医院|医馆|医务|诊所|药房|药铺|治疗室|clinic|hospital/i,39,83],
 ['cinema','放映厅','#481f38',/影宫|影院|剧场|戏院|放映|cinema|theatre/i,119,109],
 ['workshop','工坊','#554034',/工坊|铁匠|作坊|工厂|修理|车间|workshop|forge/i,52,159],
 ['studio','工作室','#483956',/影棚|工作室|画室|乐坊|录音|唱片|琴房|studio/i,119,29],
 ['hall','议事厅','#613537',/会馆|议事|公会|大殿|议会|guild/i,210,143],
 ['tower','观测室','#263653',/观星|天文|观测|瞭望|塔$|observatory/i,53,207],
 ['market','集市','#89553d',/集市|商店|杂货|商场|超市|商行|市集|market|bazaar/i,50,33],
 ['inn','旅舍','#354662',/旅舍|客栈|旅店|旅馆|酒店|驿站|宾馆|hotel|\binn\b/i,40,204],
 ['book','阅览室','#393952',/书房|书店|书屋|书库|图书|藏馆|藏书|档案|library|bookstore/i,9,24],
 ['bakery','烘焙坊','#964531',/面包|烘焙|糕点|甜品|蛋糕|bakery/i,62,26],
 ['cafe','茶咖馆','#22473f',/咖啡|茶坊|茶室|茶楼|茶馆|茶饮|茶社|café|cafe|coffee/i,51,32],
 ['restaurant','餐厅','#73362e',/酒楼|食堂|酒馆|饭馆|饭店|餐厅|宴厅|长桌厅|厨房|restaurant|tavern/i,60,34],
 ['garden','花房','#366253',/花草|花圃|花房|花园|花店|温室|苗圃|garden/i,49,194],
 ['home','起居室','#70514a',/公寓|小院|住宅|府邸|民居|住所|别墅|之家|小屋|宅$|home|house/i,38,25]
];
export const roomTypes=rules.map(([key,label])=>({key,label}));
export const validRoom=key=>roomTypes.some(r=>r.key===key);
export function roomKind(h,lore){
 if(validRoom(h.interior))return h.interior;
 const infer=name=>rules.find(r=>r[3].test(name))?.[0];
 const named=infer(h.name);
 if(named)return named;
 for(const room of lore?.rooms||[]){
   if(room.at!==h.name)continue;
   const known=infer(room.name);
   if(known)return known;
 }
 return ['book','cafe','garden','bakery','studio','home','inn','restaurant'][h.kind]||'home';
}
export const roomName=(h,lore)=>{const key=roomKind(h,lore);return roomTypes.find(r=>r.key===key).label};
export function roomPlan(h,lot,lore){
 const key=roomKind(h,lore),[,label,wall,,rear,accent]=rules.find(r=>r[0]===key);
 const [w,d]=sizes[lot]||[9,9],half=Math.max(3.65,w/2),front=Math.max(4.08,d-4.2);
 const seed=lot*7+(h.model??0)*3+(h.color??0),flip=seed%2?1:-1;
 const seats=[],pieces=[],solids=[],x=half-1.49;
 const put=(id,x,z,w=0,d=0,y=0,r=0,tone=0)=>{
    pieces.push({id,x,z,y,r,tone});
    if(w&&d)solids.push({x,z,w,d});
 };
 const seat=(x,z,id=6)=>{seats.push({x,z});put(id,x,z,id===7?1.91:.5,id===7?.81:.51,0,Math.PI,1)};
 const desk=(x,z,id,a,b)=>{
    const [w,d,y]=({5:[1.2,1.2,.75],10:[1.58,.84,.75],42:[1.21,.66,.80],45:[1.91,.66,.96],46:[1.08,.66,.46]})[id];
    put(id,x,z,w,d);put(a,x-(b==null?0:w*.2),z,0,0,y,0,2);
    if(b!=null)put(b,x+w*.2,z,0,0,y,0,1);
 };
 const lounge=['home','hall','inn','clinic','cinema','garden','school','tower'].includes(key);
 const side=(s,id,z)=>put(id,s*(half-.47),z,.57,1.5,0,-s*Math.PI/2,1);
 for(const s of [-1,1]){
    const a=s*x;
    put(rear,s*(half-1.18),-3.57,1.65,.9,0,0,1);
    switch(key){
      case 'home':
        if(s===flip){put(8,a,.2,1.54,2.04,0,0,1);put(36,a+s*1.12,-.52,.52,.43);put(99,a+s*1.12,-.52,0,0,.52,0,2);put(198,a,2.27,1.15,.8)}
        else {desk(a,1.23,46,32,77);seat(a,2.47,7);side(s,9,-.55)}
        break;
      case 'inn':
        put(s===flip?56:55,a,.18,1.88,2.23,0,0,1);put(17,a,1.9,.68,.55);seat(a,2.96,11);break;
      case 'clinic':
        if(s===flip){put(59,a,.36,.95,2,0,0,1);put(39,a+s*.98,-.55,.79,.55);put(158,a,2.45,.78,.55)}
        else {desk(a,.2,42,83,140);seat(a,1.12);seat(a,2.67,7)}
        break;
      case 'cinema':
        for(const z of [.05,1.45,2.85])seat(a,z,7);
        break;
      case 'school':
        for(const z of [-.18,1.98]){desk(a,z,42,24,seed%2?140:143);seat(a,z+.84)}
        break;
      case 'workshop':
        side(s,52,-.55);desk(a,1.23,45,s===flip?159:189,103);seat(a,2.28,11);break;
      case 'studio':
        if(s===flip){put(144,a,-.15,.61,.55);put(150,a,1.03,.8,.75);put(119,a,2.41,.65,.55)}
        else {desk(a,.42,42,108,28);seat(a,1.38);seat(a,2.83,7)}
        break;
      case 'garden':
        for(let j=0;j<4;j++){const z=-.61+j*1.14;put(193+(j+seed+(s>0?0:2))%5,s*(half-.59),z,.76,.82,0,0,2)}
        put(49,a,.4,.81,.52);put(196,a,.4,0,0,.993);seat(a,2.46,11);break;
      case 'market':
        side(s,50,-.64);side(s,50,.79);desk(a,1.94,10,s===flip?86:89,33);seat(a,2.91,11);break;
      case 'tower':
        desk(a,.1,10,s===flip?111:206,207);seat(a,1.08);put(198,a,2.68,1.15,.8);break;
      case 'hall':
        desk(a,.71,10,143,96);seat(a,1.85,7);break;
      case 'book':
        side(s,9,-.4);side(s,9,1.1);desk(a,1.98,42,s===flip?101:140,24);seat(a,2.86);break;
      case 'bakery':
        desk(a,-.09,10,91,26);desk(a,1.94,5,90,74);seat(a,2.89);break;
      case 'restaurant':
        for(const z of [-.23,1.91]){desk(a,z,10,34,s===flip?72:75);seat(a,z+.91)}
        break;
      case 'cafe':
        for(const z of [-.29,1.92]){desk(a,z,5,s===flip?74:77,z>0?90:32);seat(a,z+.95)}
        break;
    }
 }
 return {key,label,wall,half,front,accent,seats,pieces,solids,lounge,flip,seed};
}
export function walkable(plan,x,z){
 return Math.abs(x)<=plan.half-.35&&z>=-1.18&&z<=plan.front-.31&&
   !plan.solids.some(o=>Math.hypot(Math.max(0,Math.abs(x-o.x)-o.w/2),Math.max(0,Math.abs(z-o.z)-o.d/2))<.245);
}
