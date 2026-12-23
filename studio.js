import {groups,choices,looks,cuts,tailoring,workshop} from './appearance.js';
import {themes,themeOf,firstOf,hairVariants} from './catalog.js';
import {paint} from './world.js';

export function studio(app,person,index,main){
 const edits=workshop(person,index),{dna}=person;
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
 const toolbar=create(main,'div','','fit-toolbar'),tabs=create(toolbar,'div','','fit-tabs'),pages=[],buttons=[],widgets=[];
 const parts=['face','hair','body','outfit','accessory'],names=['脸型','发型','体型','服装','配饰'];
 const bar=create(toolbar,'div','','fit-actions'),random=create(bar,'button','','primary'),undo=create(bar,'button','上一个'),reset=create(bar,'button','还原本区');
 let active,filter=themeOf(person.look);
 function availability(){
    if(!active)return;
    undo.disabled=!edits.canUndo(active);reset.disabled=!edits.canReset(active);
 }
 function update(){widgets.forEach(fn=>fn());availability();state.revision++}
 random.onclick=()=>{if(edits.roll(active,filter))update()};
 undo.onclick=()=>{if(edits.undo(active))update()};
 reset.onclick=()=>{if(edits.reset(active))update()};
 function tab(i){
    pages.forEach((p,j)=>{p.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j));});
    active=parts[i];bar.hidden=!active;
    if(active){random.textContent='随机'+names[i];availability();zoom(i===0||i===1||i===4)}
    main.scrollTop=0;
 }
 for(const [i,title] of ['捏脸','发型','体型','服装','配饰','档案'].entries()){
    const b=create(tabs,'button',title);b.onclick=()=>tab(i);buttons.push(b);
    pages.push(create(main,'div','','fit-page'));
 }
 function field(parent,title,obj,key,options){
    const l=create(parent,'label',title),select=create(l,'select');select.name=key;
    options.forEach((s,i)=>select.add(new Option(s,i)));
    select.onchange=()=>{
        const v=+select.value;
        edits.apply(active,key==='look'?{look:v,...tailoring(v)}:{[key]:v});update();
    };
    widgets.push(()=>select.value=String(obj[key]));
 }
 function slider(page,group){
    for(const [key,title] of group){
       const l=create(page,'label','','fit-range');create(l,'span',title);
       const input=create(l,'input'),out=create(l,'output');
       input.type='range';input.min=0;input.max=100;input.name=key;input.setAttribute('aria-label',title);
       let prior;
       input.oninput=()=>{
         prior??=dna[key];dna[key]=+input.value;out.value=input.value;state.revision++;availability();
       };
       input.onchange=()=>{
          const next=+input.value;if(prior!=null)dna[key]=prior;prior=undefined;
          edits.apply(active,{[key]:next});update();
       };
       widgets.push(()=>{prior=undefined;out.value=input.value=dna[key]});
    }
 }
 const shortcut=create(pages[0],'button','性别与种族 · 进入体型');shortcut.onclick=()=>tab(2);
 const face=create(pages[0],'div','','grid');
 field(face,'肤色',dna,'skin',choices.skin);field(face,'瞳色',dna,'iris',choices.iris);slider(pages[0],groups[0]);
 function picker(page,label,key,list,change){
   const l=create(page,'label',label),e=create(l,'select');e.name=key;
   list.forEach((s,i)=>e.add(new Option(s,i)));
   e.onchange=()=>{change(+e.value);update()};return e;
 }
 const base=picker(pages[1],'发型','cut',cuts.slice(0,20),v=>edits.apply('hair',{cut:v+20*Math.floor(dna.cut/20)}));
 const variant=picker(pages[1],'发束造型','variant',hairVariants,v=>edits.apply('hair',{cut:v*20+dna.cut%20}));
 widgets.push(()=>{base.value=dna.cut%20;variant.value=Math.floor(dna.cut/20)});field(pages[1],'发色',person,'ink',paint);
 const identity=create(pages[2],'div','','grid');
 field(identity,'性别',dna,'sex',choices.sex);
 field(identity,'种族',dna,'race',choices.race);
 field(pages[2],'耳尾与毛色',dna,'coat',choices.coat);
 create(pages[2],'small','随机体型会保留性别、种族和毛色。切换性别后可以单独搭配发型和服装。');
 slider(pages[2],groups[1]);
 const theme=picker(pages[3],'服装题材','theme',themes,t=>{
    const look=firstOf(t)+(t?person.look%8:person.look%24);
    edits.apply('outfit',{look,...tailoring(look)});
 });
 const outfit=picker(pages[3],'成套造型','look',[],look=>edits.apply('outfit',{look,...tailoring(look)}));
 widgets.push(()=>{
    filter=themeOf(person.look);theme.value=filter;
    if(outfit.dataset.theme!==String(filter)){
       outfit.replaceChildren();outfit.dataset.theme=filter;
       looks.forEach((title,i)=>{if(themeOf(i)===filter)outfit.add(new Option(title,i))});
    }
    outfit.value=person.look;
 });
 create(pages[3],'small','随机服装只在当前题材内选择。');
 const wear=create(pages[3],'div','','grid');
 for(const [key,label] of [['collar','衣领'],['arm','袖型'],['bottom','下装'],['pattern','装饰']])field(wear,label,dna,key,choices[key]);
 field(pages[3],'主色',person,'color',paint);
 slider(pages[3],groups[2]);
 field(pages[4],'面部配饰与特征',dna,'extra',choices.extra);
 field(pages[4],'发饰',dna,'pin',choices.pin);field(pages[4],'项链',dna,'jewel',choices.jewel);
 create(pages[4],'small','各区独立随机。「上一个」只撤回本区改动，保存后生效。');
 update();tab(0);
 return pages[5];
}
