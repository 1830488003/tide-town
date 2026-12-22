import {appearance,groups,choices,looks,cuts,tailoring} from './appearance.js';
import {paint} from './world.js';

export function studio(app,person,index,main){
 const {look,dna}=appearance(person,index);
 Object.assign(person,{look,dna,hair:dna.cut%5});
 const state=app.studio={person,index,revision:0,turn:0,closeup:true};
 const create=(parent,tag,text='',cls='')=>{
    const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
 };
 document.body.classList.add('styling');
 const stage=create(document.body,'div','','fitbar');
 const preview=create(stage,'button','全身');
 const rotate=create(stage,'button','转身');
 const home=create(stage,'button','正面');
 create(stage,'span','拖动人物旋转');
 function zoom(close){state.closeup=close;preview.textContent=close?'全身':'特写';}
 preview.onclick=()=>zoom(!state.closeup);rotate.onclick=()=>state.turn+=Math.PI/2;home.onclick=()=>state.turn=0;
 const tabs=create(main,'div','','fit-tabs'),pages=[],buttons=[],widgets=[];
 const current=JSON.stringify(person);
 const redraw=()=>{state.revision++};
 function tab(i){
    pages.forEach((p,j)=>{p.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j));});
    zoom(i===0||i===1);main.scrollTop=0;
 }
 for(const [i,title] of ['捏脸','发型','体型','服装','档案'].entries()){
    const b=create(tabs,'button',title);b.onclick=()=>tab(i);buttons.push(b);
    pages.push(create(main,'div','','fit-page'));
 }
 function field(parent,title,obj,key,options){
    const l=create(parent,'label',title),select=create(l,'select');
    options.forEach((s,i)=>select.add(new Option(s,i)));
    select.onchange=()=>{
        obj[key]=+select.value;
        if(key==='look')Object.assign(dna,tailoring(person.look));
        update();
    };
    widgets.push(()=>select.value=String(obj[key]));
 }
 function slider(page,group){
    for(const [key,title] of group){
       const l=create(page,'label','','fit-range');create(l,'span',title);
       const input=create(l,'input'),out=create(l,'output');
       input.type='range';input.min=0;input.max=100;input.setAttribute('aria-label',title);
       input.oninput=()=>{dna[key]=+input.value;out.value=input.value;redraw()};
       widgets.push(()=>{out.value=input.value=dna[key]});
    }
 }
 function update(){person.hair=dna.cut%5;widgets.forEach(fn=>fn());redraw()}
 const face=create(pages[0],'div','','grid');
 field(face,'肤色',dna,'skin',choices.skin);field(face,'瞳色',dna,'iris',choices.iris);slider(pages[0],groups[0]);
 field(pages[1],'发型',dna,'cut',cuts);field(pages[1],'发色',person,'ink',paint);field(pages[1],'配饰与特征',dna,'extra',choices.extra);
 slider(pages[2],groups[1]);
 field(pages[3],'成套造型',person,'look',looks);
 const wear=create(pages[3],'div','','grid');
 for(const [key,label] of [['collar','衣领'],['arm','袖型'],['bottom','下装'],['pattern','装饰']])field(wear,label,dna,key,choices[key]);
 field(pages[3],'主色',person,'color',paint);
 slider(pages[3],groups[2]);
 const bar=create(main,'div','','grid fit-actions');
 create(bar,'button','随机外观').onclick=()=>{
    const r=n=>Math.floor(Math.random()*n);
    for(const [k] of groups.flat())dna[k]=r(91)+5;
    Object.assign(person,{look:r(looks.length),color:r(paint.length),ink:r(paint.length)});
    Object.assign(dna,tailoring(person.look),{skin:r(6),iris:r(6),extra:r(choices.extra.length),cut:r(cuts.length)});
    update();
 };
 create(bar,'button','恢复原样').onclick=()=>{
    const saved=JSON.parse(current);Object.assign(dna,saved.dna);
    Object.assign(person,{look:saved.look,color:saved.color,ink:saved.ink});state.turn=0;update();
 };
 update();tab(0);
 return pages[4];
}
