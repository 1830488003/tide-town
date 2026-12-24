import * as T from './three.js';
import {recipe,readPart} from './appearance.js';
import {sculpt} from './face.js';
import {sew} from './tailor.js';

// Only the active portrait owns a high resolution mesh and a generated face texture.
export function showcase(person,index){
 const root=new T.Group();let head,suit,headKey,suitKey;
 const actor={root,update,pose(angle,time=0){
   root.rotation.y=angle;head.direction.value=Math.sin(angle+.45)*.81;
   head.base.rotation.set(.014*Math.sin(time*1.6),.028*Math.sin(time*1.2),.016*Math.sin(time*.7));
 },dispose(){head.dispose();suit.geometry.dispose();root.removeFromParent()}};
 function update(person,index){
   const p=recipe(person,index),d=p.dna;
   const h=JSON.stringify([readPart(p,'face'),readPart(p,'hair'),d.extra,d.pin,d.sex,d.race,d.coat]);
   const s=JSON.stringify([readPart(p,'outfit'),d.frame,d.waist,d.legs,d.skin,d.jewel,d.sex,d.race,d.coat]);
   if(h!==headKey){head?.dispose();head=sculpt(d,p.ink);root.add(head.base);headKey=h;}
   if(s!==suitKey){
     if(suit){suit.removeFromParent();suit.geometry.dispose()}
     suit=sew(d,p.look,p.color);root.add(suit);suitKey=s;
   }
   head.base.position.y=1.637+.084*(d.legs-50)/50;
   actor.height=root.scale.y=.985+.057*d.sex+.112*(d.height-50)/50;
   actor.tall=d.race===3;actor.eye=head.base.position.y*actor.height;
 }
 update(person,index);return actor;
}
export function makePortrait(renderer,canvas){
 const backdrop=document.getElementById('backdrop');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.04,10);
 const key=new T.DirectionalLight('#ffecd8',2.12),rim=new T.DirectionalLight('#ffdeb1',3.3);
 key.position.set(-3,4,4);rim.position.set(1,2,-3);scene.add(key,rim,new T.HemisphereLight('#fff8ed','#ecc1bb',1.64));
 let actor,active,stamp,elapsed;
 function exit(){if(active){actor?.dispose();actor=active=null;renderer.setViewport(0,0,innerWidth,innerHeight);backdrop.width=backdrop.height=1;}}
 function render(person,i,pos,dt,town,hide,level=0){
    const w=innerWidth,h=innerHeight;
    if(active!==person||stamp!==w+'x'+h){
      exit();active=person;stamp=w+'x'+h;elapsed=0;
      const bg=new T.PerspectiveCamera(54,w/h,.05,160);
      // From a mountain deck, look out over the valley instead of into the rock wall.
      const forward=level>0?1:-1;
      bg.position.set(pos.x,level+1.58,pos.z+forward*.3);
      bg.lookAt(pos.x+.8,level+(level>0?1.13:1.7),pos.z+forward*3);
      renderer.setViewport(0,0,w,h);hide.visible=false;renderer.render(town,bg);hide.visible=true;
      backdrop.width=Math.min(900,w);backdrop.height=Math.round(backdrop.width*h/w);
      backdrop.getContext('2d').drawImage(canvas,0,0,backdrop.width,backdrop.height);
    }
    if(!actor){actor=showcase(person,i);if(actor)scene.add(actor.root);else return;}
    elapsed+=dt;
    const panel=document.querySelector('aside').getBoundingClientRect(),stacked=panel.width>w*.72;
    const width=stacked?w:Math.max(1,panel.left),height=stacked?Math.max(1,panel.top+20):h;
    renderer.setViewport(0,h-height,width,height);camera.aspect=width/height;
    camera.position.set(0,actor.eye-.04,Math.max(2.07,1.44/camera.aspect)+.52*Math.exp(-elapsed*7));
    camera.lookAt(0,actor.eye-.16,0);camera.updateProjectionMatrix();
    actor.pose(-.08,elapsed);renderer.render(scene,camera);
 }
 function preview(state){
   const w=innerWidth,h=innerHeight,rect=document.querySelector('aside').getBoundingClientRect();
   const stacked=rect.width>w*.72;
   const width=stacked?w:Math.round(rect.left),height=Math.max(1,Math.floor(document.querySelector('.fitbar').getBoundingClientRect().top)-2);
   const id=state.revision+'-'+w+'-'+h;
   if(active!==state||stamp!==id){
      if(active!==state){exit();active=state;actor=showcase(state.person,state.index);scene.add(actor.root)}
      else actor.update(state.person,state.index);
      stamp=id;
   }
   const y=state.closeup?actor.eye+(actor.tall?.052:-.04):actor.eye*.569;
   const range=state.closeup?Math.max(actor.tall?1.65:1.36,1.24/(width/height)):Math.max(4.32*actor.height+.12,2.36/(width/height));
   camera.aspect=width/height;camera.position.set(0,y+.024,range);
   camera.lookAt(0,y,0);camera.updateProjectionMatrix();renderer.setViewport(0,h-height,width,height);
   actor.pose(state.turn);renderer.render(scene,camera);
 }
 return {exit,render,preview};
}

