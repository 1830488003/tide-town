import * as T from './three.js';
import {citizen} from './citizen.js';
export function makePortrait(renderer,canvas){
 const backdrop=document.getElementById('backdrop');
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,.04,10);
 const key=new T.DirectionalLight('#ffecd8',2.12),rim=new T.DirectionalLight('#ffdeb1',3.3);
 key.position.set(-3,4,4);rim.position.set(1,2,-3);scene.add(key,rim,new T.HemisphereLight('#fff8ed','#ecc1bb',1.64));
 let actor,active,stamp,elapsed;
 function exit(){if(active){actor?.dispose();actor=active=null;renderer.setViewport(0,0,innerWidth,innerHeight);backdrop.width=backdrop.height=1;}}
 function render(person,i,pos,dt,town,hide){
    const w=innerWidth,h=innerHeight;
    if(active!==person||stamp!==w+'x'+h){
      exit();active=person;stamp=w+'x'+h;elapsed=0;
      const bg=new T.PerspectiveCamera(54,w/h,.05,160);
      bg.position.set(pos.x,1.58,pos.z-.3);bg.lookAt(pos.x+.8,1.7,pos.z-3);
      renderer.setViewport(0,0,w,h);hide.visible=false;renderer.render(town,bg);hide.visible=true;
      backdrop.width=Math.min(900,w);backdrop.height=Math.round(backdrop.width*h/w);
      backdrop.getContext('2d').drawImage(canvas,0,0,backdrop.width,backdrop.height);
    }
    if(!actor){actor=citizen(person,i,true);if(actor)scene.add(actor.root);else return;}
    elapsed+=dt;
    const panel=document.querySelector('aside').getBoundingClientRect(),stacked=panel.width>w*.72;
    const width=stacked?w:Math.max(1,panel.left),height=stacked?Math.max(1,panel.top+20):h;
    renderer.setViewport(0,h-height,width,height);camera.aspect=width/height;
    camera.position.set(0,actor.eye-.04,Math.max(2.07,1.44/camera.aspect)+.52*Math.exp(-elapsed*7));
    camera.lookAt(0,actor.eye-.16,0);camera.updateProjectionMatrix();
    actor.pose(0,0,-.08,0,elapsed,false,false,true);renderer.render(scene,camera);
 }
 function preview(state){
   const w=innerWidth,h=innerHeight,rect=document.querySelector('aside').getBoundingClientRect();
   const stacked=rect.width>w*.72;
   const width=stacked?w:Math.round(rect.left),height=stacked?Math.round(rect.top)-46:h;
   const id=state.revision+'-'+w+'-'+h;
   if(active!==state||stamp!==id){
      exit();active=state;stamp=id;actor=citizen(state.person,state.index,true);scene.add(actor.root);
   }
   const y=state.closeup?actor.eye-.039:actor.eye*.59;
   const range=state.closeup?Math.max(1.43,1.56/(width/height)):Math.max(4.93,2.52/(width/height))*actor.height;
   camera.aspect=width/height;camera.position.set(0,y+.024,range);
   camera.lookAt(0,y,0);camera.updateProjectionMatrix();renderer.setViewport(0,h-height,width,height);
   actor.pose(0,0,state.turn,0,0);renderer.render(scene,camera);
 }
 return {exit,render,preview};
}

