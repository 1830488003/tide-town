import {followCar,disembark,takeSeat} from './car-trip.js';
import {millAt} from './mill.js';
import {millFree} from './mill-play.js';
import {atLine,launch,paperPose} from './flight.js';
import {skyAt} from './sky.js';
import {skyPose} from './sky-path.js';
import {available} from './river-visit.js';
import {atStop,wayName,coveAt,paperSign} from './chimes.js';
import {bankAt,afloat,expire} from './banks.js';
import {office,wingAt,assignment,nearPost} from './relay.js';
import {advanceRelay} from './relay-play.js';
import {advanceShoal} from './tide.js';
import {onQuay} from './port.js';
import {projector} from './port-art.js';
import {atMark,inField,field} from './campus.js';
import {bowls,onRune,court,atCourt,litBowl} from './moon.js';
import {elevation,pierAt,ridgeHit,terminalAt,eastStation} from './piers.js';
import {cityMotion} from './city-motion.js';
import {discover} from './atlas.js';
import {counterHost} from './counter.js';
import {appointment,companion} from './appointment.js';
import {encounter as meeting} from './encounter.js';
import {parks,plazaName} from './plazas.js';
import {bindWorld} from './experience.js';
import {record,signal} from './story.js';
import {setup,shopping,arriveShop,serviceOf} from './market.js';
import {sizes,seat,items as objects} from './design.js';
import {streetLife} from './streets.js';
import {assignWardrobe,starter} from './appearance.js';
import * as T from './three.js';
import {makePortrait} from './portrait.js';
import {Batch,scenery,door,style,intersectsPaper} from './art.js';
import {neighborhood,paths} from './loop.js';
import {front} from './quarters.js';
import {span as citySpan,free as walkable,safePoint as safe,dist,reachDistance,clamp,plots,activity,wrap,near,local,half} from './world.js';

import {residentsView} from './crowd.js';
import {citizen} from './citizen.js';
import {weather} from './weather.js';
import {fleet,types} from './fleet.js';
import {coffeeRoom} from './cafe.js';
export function start(canvas,app){
    const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:app.low?'low-power':'high-performance'});
    renderer.shadowMap.enabled=!app.low;
    renderer.shadowMap.autoUpdate=false;
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.08,84);
    const preview=projector(renderer,scene);
    const sun=new T.DirectionalLight('#fff0d6',2.08),sky=new T.HemisphereLight('#fffdf3','#ffdcc3',1.9);
    sun.position.set(132,152,-96);scene.add(sun,sky);
    sun.castShadow=true;scene.add(sun.target);
    Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,near:1,far:430});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
    sun.shadow.bias=-.00042;sun.shadow.normalBias=.035;
    scene.background=new T.Color('#88d8fa');scene.fog=new T.Fog('#b9e8ef',20,73);
    const labels=new T.Group(),district=neighborhood(scene),drawMotion=cityMotion(scene);
    const blocks=new Batch(new T.Group()),actors=new T.Group();scene.add(actors);
    const climate=weather(scene,renderer),cars=fleet(scene,app),room=coffeeRoom();
    const free=(x,z)=>walkable(x,z,app.t.atlas),safePoint=(x,z)=>safe(x,z,app.t.atlas);
    const {route,move,invalidate}=paths(cars,()=>app.t.atlas);
    const heroData=starter,streets=streetLife(scene);
    let walk=null,skyView=false;
    let boarding=null,hero=null,elapsed=0,driveOffset=0,arrive=null,previousRoom;

    const indoor=()=>Number.isInteger(app.t.indoor);
    const driving=()=>cars.index>=0;
    const shade=new Batch(actors),residents=residentsView(actors);
    const lamp=new T.MeshBasicMaterial();
    const windows=new T.MeshStandardMaterial({roughness:.27,metalness:.15});
    const foliage=new T.MeshLambertMaterial({side:T.DoubleSide});
    const wall=new T.MeshLambertMaterial();
    const stars=new T.Color();
    const portrait=makePortrait(renderer,canvas);
    const fixedYaw=.42;
    let fieldRange=20, freeYaw=-1.36;
    let crowd=[],yaw=app.over?fixedYaw:freeYaw,pitch=.175,zoom=5.28,over=app.over,angle=freeYaw+Math.PI,step=0,auto=null,seated=false;
    let sitAmount=0;let tick=0,last=0,clock=0,stick=[0,0],keys={},gesture=null;
    const player=()=>app.t.player;
    const cutDepth={value:0};
    const sceneryMaterial=new T.MeshLambertMaterial();
    // Soften the cut through close roofs and trees between the fixed camera and the player.
    sceneryMaterial.onBeforeCompile=shader=>{
        shader.uniforms.cutDepth=cutDepth;
        shader.fragmentShader='uniform float cutDepth;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
            #include <clipping_planes_fragment>
            if(cutDepth>0.0 && vViewPosition.z<cutDepth){
                float front=cutDepth-vViewPosition.z;
                float r=length(vViewPosition.xy);
                float amount=1.0-smoothstep(1.0,2.1,r);
                if (r<1.0 || (front>0.45 && fract(dot(floor(gl_FragCoord.xy),vec2(.75488,.56984))) < amount)) discard;
            }`);
    };
    for(const material of [wall,foliage,windows]){
        material.onBeforeCompile=shader=>{
           sceneryMaterial.onBeforeCompile(shader);
           if(material===windows){
              shader.vertexShader='varying vec3 pane;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\npane=(instanceMatrix*vec4(transformed,1.)).xyz;');
              shader.fragmentShader='varying vec3 pane;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',              'vec2 u=vec2(pane.x+pane.z,pane.y);float lightOn=step(.51,fract(sin(dot(floor(u*vec2(.51,.333)),vec2(4.79,11.87)))*873.));float edge=mod(u.y,3.04);float streak=sin(.55*u.x+u.y*.92);outgoingLight*=.45+.49*lightOn+.33*edge/3.;outgoingLight+=vec3(.034,.079,.102)*smoothstep(.15,.83,streak)*(.55+edge*.32);outgoingLight*=.87+.13*step(.045,fract(u.x*.69));\n#include <opaque_fragment>');
           }
           if(material===wall){
             shader.vertexShader='varying vec3 facade;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nfacade=(instanceMatrix*vec4(transformed,1.)).xyz;');
             shader.fragmentShader='varying vec3 facade;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nvec2 tile=vec2((facade.x+facade.z)*1.95+mod(floor(facade.y*5.7),2.)*.5,facade.y*5.7);vec2 line=fract(tile);diffuseColor.rgb*=.88+.12*smoothstep(.0,.06,min(line.x,line.y))+.048*fract(sin(dot(floor(tile),vec2(13.71,7.83)))*1884.);');
           }
        };
        material.customProgramCacheKey=()=>material===wall?'wall':material===windows?'windows':'facade';
    }
    function host(i){
       const t=app.t;
       if(t.emptyCounter===i)return -1;
       const present=t.people.map((p,j)=>!p.date&&crowd[j]&&activity(t,j).lot===i&&dist(crowd[j],door(i))<3.2);
       const index=counterHost(t.people,i,t.shops[i].kind,present);
       // Keep an empty counter empty across reloads until the player exits.
       if(index<0)t.emptyCounter=i;
       return index;
    }
    function faceCity(){
        if(over||driving()||!app.t.atlas)return;
        freeYaw=yaw=-.415;pitch=.21;zoom=6.9;angle=yaw+Math.PI;
    }
    function enter(i){
       if(driving())return;
       stop();residents.reset();delete app.t.emptyCounter;app.t.indoor=i;const j=host(i);room.enter(app.t.shops[i],j,i,app.t.lore);record(app.t,'进入'+app.t.shops[i].name);
       const friend=app.t.people[companion(app.t)];
       if(friend)record(app.t,'与'+friend.name+'一起走进'+app.t.shops[i].name,friend.name,companion(app.t));
       const hits=signal(app.t,'进入',i);
       app.save();app.notify(hits.length?'已更新 · '+hits.join('、'):j<0?'柜台暂时无人，可以自由探索':'探索房间可查物件，靠近柜台交谈',1600);
    }
    function leave(){stop();room.release();delete app.t.indoor;delete app.t.emptyCounter;if(hero)actors.add(hero.root);climate.refresh();app.save();}
    function build(reset=false){
        skyView=false;
        climate.setAtlas(app.t.atlas);setup(app.t);assignWardrobe(app.t.people,app.t.lore?.name);
        if(hero){hero.dispose();hero=null;}
        stop();invalidate();cars.build();climate.refresh();
        residents.reset();room.release();
        if(indoor()){
           const j=host(app.t.indoor);room.enter(app.t.shops[app.t.indoor],j,app.t.indoor,app.t.lore);
        }else if(app.t.passenger){
           driveOffset=0;yaw=cars.enter(app.t.passenger.car);
        }else if(!cars.walk(player().x,player().z)){
           const parked=app.t.cars.findIndex(c=>dist(c,player())<1.1);
           const exit=parked>=0&&cars.spot(parked);
           if(exit)Object.assign(player(),exit);
           else for(const [x,z] of [[1.7,0],[-1.7,0],[0,2.4],[0,-2.4],[3,0],[-3,0]]){
             const q=safePoint(player().x+x,player().z+z);if(cars.walk(q.x,q.z)){Object.assign(player(),q);break;}
           }
        }
        seated=false;
        scenery(blocks,app.t,labels);
        for(const [kind,m] of Object.entries(blocks.list))if(kind!=='shade'){m.material=({wall,glass:windows,light:lamp,frond:foliage})[kind]||sceneryMaterial;m.receiveShadow=true;m.castShadow=true;}
        district.build(blocks,labels);streets.show(app.t,true);renderer.shadowMap.needsUpdate=true;
        bindWorld(app.t,()=>({crowd,walk,host:room.index,driving:driving()}));
        crowd=app.t.people.map((p,i)=>{
            if(p.roadStop&&activity(app.t,i).roadStop)return {...p.roadStop,ang:i*2,walk:0,walking:false,path:[],goal:'',rest:0};
            if(crowd[i]&&!reset){crowd[i].goal="";return crowd[i];}
            const a=activity(app.t,i);
            const pos=app.t.atlas?.relay?.phase<2&&assignment(app.t,i)?safePoint(app.t.atlas.relay.x,app.t.atlas.relay.z):shopping(app.t,p)?{x:p.errand.x,z:p.errand.z}:p.date?.arrived||app.t.lore||app.t.atlas?safePoint(a.x,a.z):i===0?{x:-1.6,z:2.5}:i===1?{x:2.2,z:-1}:safePoint(a.x,a.z);
            return {...pos,ang:i*2,walk:0,walking:false,path:[],goal:'',rest:i%4+2};
        });
        followCar(app.t,crowd);
    }
    const fieldOfView=(aspect,fixed)=>fixed?clamp(39+(1.1-aspect)*23,39,58):clamp(54+(1.15-aspect)*36,54,82);
    function resize(){
        const w=innerWidth,h=innerHeight;if(renderer.shadowMap.enabled===app.low)renderer.shadowMap.needsUpdate=true;renderer.shadowMap.enabled=!app.low;camera.far=app.low?63:84;scene.fog.far=app.low?57:73;camera.aspect=w/h;camera.fov=fieldOfView(w/h,over);camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt((app.low?515000:1400000)/(w*h))));
        renderer.setSize(w,h,false);
    }
    function clearLane(p){return free(p.x,p.z)&&cars.walk(p.x,p.z)&&!app.t.props.some(q=>dist(p,q)<.47);}
    function leaveWalk(){
        if(!walk)return;
        const n=crowd[walk.id];
        if(n){n.walking=false;n.goal='';n.path=[];n.rest=0;}
        walk=null;
    }
    function stop(){leaveWalk();if(boarding){cars.hinge(boarding.i,boarding.side,0);boarding=null;}keys={};stick=[0,0];gesture=null;auto=arrive=null;seated=false;cars.brake();}
    window.addEventListener('blur',stop);window.addEventListener('resize',resize);
    window.addEventListener('keydown',e=>{
        if(app.panel || e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return;
        if((e.code==='KeyE'||e.code==='KeyF')&&!e.repeat)app.interact();
        if(e.code==='Space'){keys.Space=1;e.preventDefault();}
        if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){keys[e.code]=1;e.preventDefault();}
    });
    window.addEventListener('keyup',e=>delete keys[e.code]);
    const ray=new T.Raycaster(),ndc=new T.Vector2(),v=new T.Vector3(),to=new T.Vector3();
    // Portals must not leave the player inside a parked car or beyond return range.
    function landing(target,radius){
        for(const r of [0,.5,.92,1.18,1.55,1.9,2.21,2.75,3.55]){
            if(r>radius)break;
            for(let k=0;k<(r?16:1);k++){
                const angle=k*Math.PI/8,x=target.x+r*Math.cos(angle),z=target.z+r*Math.sin(angle);
                if(free(x,z)&&cars.walk(x,z)&&!app.t.props.some(p=>dist(p,{x,z})<.47))return {x,z};
            }
        }
    }
    function walkTo(pos,fn){
        if(driving()||indoor()||boarding)return;
        leaveWalk();seated=false;auto=route(player(),pos);arrive=fn;
        if(!auto.length){arrive=null;app.notify('找不到路线，请换一个位置');}
    }
    function transition(i,point,into){
      const c=app.t.cars[i],side=Math.sign(wrap(point.x-c.x)*Math.cos(c.r)-wrap(point.z-c.z)*Math.sin(c.r))||1;
      boarding={i,point,side,into,t:0};
    }
    function park(){
      const i=cars.index;
      const trip=app.t.passenger;
      if(trip){
         const error=disembark(app.t,crowd,cars,clearLane,app.save);
         if(error)return app.notify(error);
      }else if(!cars.leave()){app.notify('请先松开油门，停车后再下车');return;}
      invalidate();if(hero)hero.root.visible=true;freeYaw=yaw;angle=yaw+Math.PI;stop();transition(i,{...player()},false);yaw=over?fixedYaw:freeYaw;resize();
      if(trip){if(trip.meters>=3)app.tripReceipt(trip.id);else app.notify('已一起下车，未满 3 米，不计出游');}
      else app.save();
    }
    function travelLocked(){
      if(!app.t.passenger)return false;
      app.notify('请先停车，和乘客一起下车');return true;
    }
    function board(i){
      if(driving()||indoor())return;
      if(reachDistance(app.t,player(),app.t.cars[i])>3.7){app.notify('请走近车辆');return;}
      stop();transition(i,{...player()},true);driveOffset=0;yaw=cars.enter(i);resize();climate.refresh();app.save();app.notify('前后加减速，停稳再下车');
    }
    function carSpot(i){const c=app.t.cars[i];return cars.spot(i)??safePoint(c.x+3,c.z);}
    function tap(x,y){
        if(driving()||indoor()||boarding)return;
        let closest=40,which=null;
        const test=(pos,k,id,height)=>{
            v.set(near(pos.x,player().x),height+elevation(app.t,pos.x,pos.z),near(pos.z,player().z)).project(camera);
            if(v.z>1||v.z<0)return;
            let d=Math.hypot((v.x+1)*innerWidth/2-x,(1-v.y)*innerHeight/2-y);
            if(d<closest){closest=d;which=[k,id];}
        };
        app.t.cars.forEach((p,i)=>test(p,'car',i,.85));
        crowd.forEach((p,i)=>{if(residents.shown(i))test(p,'npc',i,1.14)});
        app.t.props.forEach((p,i)=>test(p,'prop',i,.85));
        for(const a of parks)if(dist(a.seat,player())<28)test(a.seat,'bench',a.i-1,.53);
        if(which){
            if(which[0]==='bench'){
                const a=parks[which[1]],sit=()=>{if(dist(player(),a.seat)<1.88)sitInPark(a)};
                if(dist(player(),a.seat)<1.88)sit();else walkTo(a.entry,sit);
            }else app.select(...which);
            return;
        }
        ndc.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(ndc,camera);
        let hit=-1,depth=Infinity;
        plots.forEach(([a,b],i)=>{
            a=near(a,player().x);b=near(b,player().z);if(Math.hypot(a-player().x,b-player().z)>40)return;
            const [w,d]=sizes[i];const box={min:new T.Vector3(a-w/2,0,b-d/2),max:new T.Vector3(a+w/2,app.t.shops[i].floors*3.04+1,b+d/2)};
            if(ray.ray.intersectBox(box,v)&&v.distanceTo(camera.position)<depth){hit=i;depth=v.distanceTo(camera.position);}
        });
        const rise=app.t.atlas?ridgeHit(ray.ray,near):Infinity;
        if(rise<depth&&rise<65){
            ray.ray.at(rise,v);const q=local(v.x,v.z);
            if(free(q.x,q.z))walkTo(q,null);
            return;
        }
        if(hit!==-1){app.select('shop',hit);return;}
        const r=ray.ray;
        if(r.direction.y>=-.01)return;
        r.at(-r.origin.y/r.direction.y,v);
        const q=local(v.x,v.z);if(dist(player(),v)<half&&v.distanceTo(camera.position)<65&&free(q.x,q.z))walkTo(q,null);
    }
    canvas.onpointerdown=e=>{
        if(app.studio){canvas.setPointerCapture(e.pointerId);gesture={id:e.pointerId,x:e.clientX,turn:app.studio.turn,fit:true};return;}
        if(app.panel){app.close();return;}
        canvas.setPointerCapture(e.pointerId);
        gesture={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,offset:driveOffset,moved:false};
    };
    canvas.onpointermove=e=>{
        if(gesture?.id!==e.pointerId)return;
        if(gesture.fit){if(app.studio)app.studio.turn=gesture.turn+(e.clientX-gesture.x)*.012;return;}
        const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
        if(Math.hypot(dx,dy)>6)gesture.moved=true;
        if(gesture.moved)skyView=false;
        if(gesture.moved&&driving()){driveOffset=gesture.offset-dx*.006;return;}
        if(gesture.moved&&!over){freeYaw=yaw=gesture.yaw-dx*.006;pitch=clamp(gesture.pitch+dy*.004,.11,1.12);}
    };
    canvas.onpointerup=e=>{
        if(gesture?.id===e.pointerId&&!gesture.moved&&!gesture.fit)tap(e.clientX,e.clientY);
        gesture=null;
    };
    canvas.onpointercancel=()=>gesture=null;
    canvas.onwheel=e=>{e.preventDefault(); if(app.panel)return;if(driving()||indoor())return;skyView=false;if(over)fieldRange=clamp(fieldRange+e.deltaY*.012,13,31);else zoom=clamp(zoom+e.deltaY*.01,3.8,16);};
    const pad=document.getElementById('pad'),thumb=pad.firstElementChild;
    function joy(e){
        const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
        const scale=Math.max(r.width*.31,Math.hypot(x,y));
        stick=[x/scale,y/scale]; thumb.style.transform='translate('+stick[0]*29+'px,'+stick[1]*29+'px)';
    }
    pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);joy(e);};
    pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))joy(e);};
    pad.onlostpointercapture=()=>{stick=[0,0];thumb.style.transform='';};
    function sitInPark(a){
        const p=player();
            if(!cars.walk(a.seat.x,a.seat.z))return app.notify('长椅被占用');
            stop();Object.assign(p,a.seat);angle=Math.PI;seated=true;if(!over){yaw=freeYaw=2.36;pitch=.17;zoom=3.45}
            record(app.t,'在'+plazaName(app.t,a)+'长椅坐下');
            const hits=signal(app.t,'坐下',app.t.shops.length+a.i-1);
            app.save();if(hits.length)app.notify('已更新 · '+hits.join('、'));
    }
    function actions(){
        if(walk)return {name:walk.mill?'中止送水':'中止散步',run:()=>{const line=walk.mill?'已中止过桥，水闸状态未变':'散步已中止，河灯状态未变';stop();app.notify(line)}};
        if(boarding)return {name:boarding.into?'上车中…':'下车中…',run:()=>{}};
        if(driving())return {name:app.t.passenger?'一起下车':'下车',run:park};
        if(indoor()){const a=room.action();if(a.kind==='leave'){a.name='探索房间';a.run=app.explore;}
            if(a.kind==='inspect')a.run=()=>app.inspect(a.object);
            if(a.kind==='order'&&(!app.t.market.enabled||serviceOf(app.t,app.t.indoor)===1))a.name='交谈 · '+app.t.people[a.index].name;
            if(a.name==='坐下'){const run=a.run;a.run=()=>{run();record(app.t,'在'+app.t.shops[app.t.indoor].name+'坐下');const hits=signal(app.t,'坐下',app.t.indoor);app.save();if(hits.length)app.notify('已更新 · '+hits.join('、'));}}
            return a;}
        const p=player(),choices=[];
        const offer=(target,r,name,run)=>{const d=reachDistance(app.t,p,target);if(d<=r)choices.push({name,run,d:d/r+(name.startsWith('交谈')?.52:name.startsWith('坐下 · ')?-.4:0)})};
        for(const a of parks)offer(a.seat,1.88,'坐下 · '+plazaName(app.t,a),()=>sitInPark(a));
        app.t.cars.forEach((c,i)=>offer(c,3.85,'驾驶 · '+types[i],()=>board(i)));
        app.t.shops.forEach((h,i)=>offer(door(i),2.1,'进入 · '+h.name,()=>app.shop(i)));
        app.t.props.forEach((a,i)=>{if(seat(a.kind)&&!seated)offer(a,1.88,'坐下',()=>app.select('prop',i))});
        app.t.props.forEach(a=>{if(!seat(a.kind))offer(a,1.74,'查看 · '+objects[a.kind],()=>app.inspect(objects[a.kind]))});
        crowd.forEach((a,i)=>offer(a,2.64,'交谈 · '+app.t.people[i].name,()=>app.select('npc',i)));
        if(!seated&&app.t.atlas&&millAt(p)>=0)return {name:millAt(p)?'引水浇花':'朱雀水闸',choices,run:()=>app.millPanel(choices)};
        if(!seated&&app.t.atlas&&atLine(p))return {name:'纸飞机',run:()=>app.flightPanel(choices)};
        if(!seated&&app.t.atlas&&skyAt(p)>=0)return {name:'摘星廊',run:()=>app.skyPanel(choices)};
        if(!seated&&app.t.atlas&&paperSign(app.t.atlas,coveAt(p)))return {name:'岸边听曲',run:()=>app.music(choices)};
        if(!seated&&app.t.atlas&&atStop(p)>=0)return {music:true,name:'双城传谱',run:()=>app.music(choices)};
        if(seated)return {name:'起身',run:stop};
        if(app.t.atlas&&onQuay(p)&&!choices.some(c=>c.name.startsWith('驾驶')))return {name:choices.length?'灯塔岸互动':'露天电影',run:()=>app.cinema(choices.sort((a,b)=>a.d-b.d))};
        if(app.t.atlas&&inField(p)&&(atMark(app.t)||dist(p,field.entry)<.65||!choices.length))return {name:'社团招新',run:app.explore};
        if(app.t.atlas&&(bowls.some(q=>onRune(p,q))||dist(p,court.entry)<.6)){
            return app.t.atlas.results?.[5]?{name:'月影炼金',run:app.explore}:{name:'月晶折光',run:app.alignMoon};
        }
        const exit=litBowl(app.t);
        if(exit&&dist(p,door(exit.lot))<=2.1)return {name:'进入 · '+app.t.shops[exit.lot].name,run:()=>app.shop(exit.lot)};
        const a=app.t.atlas&&terminalAt(p);
        if((app.t.atlas?.ordersDone&2)&&bankAt(p)===1)return {relay:true,name:'北埠乘船',run:()=>app.relay(choices)};
        if(a?.i===1&&nearPost(p,a)||app.t.atlas&&wingAt(p)>=0)return {relay:true,name:a?'击鼓传令':'驿廊办事',run:()=>app.relay(choices)};
        if(a?.i===8)return {name:'看潮收网',run:()=>app.fish(choices)};
        if(a?.i===6)return {name:'应急配电',run:()=>app.power(choices)};
        if(a?.i===2||a?.i===3){
           const active=app.t.atlas.shifts?.[a.i],ready=app.t.atlas.results?.[a.i];
           const name=a.i===2?(active?'选择界门出口':ready?'界门补齿':'界门校准'):
              active?(a===eastStation?'搭乘西行列车':'搭乘东行列车'):ready?'查看放行条件':'调度航线';
           return {name,run:()=>app.transfer(a)};
        }
        return choices.sort((a,b)=>a.d-b.d)[0];
    }
    let lastMeeting=-1,cooldown=0;
    function meet(dt){
        cooldown=Math.max(0,cooldown-dt*app.speed);
        if(cooldown||tick%12)return;
        for(let i=0;i<crowd.length;i++){
            const a=crowd[i];
            if(app.t.passenger?.id===i||app.t.people[i].date||a.walking||a.path.length||app.talking===i||indoor()&&room.index===i)continue;
            for(let j=i+1;j<crowd.length;j++){
                const b=crowd[j];
                if(app.t.passenger?.id===j||app.t.people[j].date||b.walking||b.path.length||app.talking===j||indoor()&&room.index===j||reachDistance(app.t,a,b)>2.55)continue;
                const left=activity(app.t,i),right=activity(app.t,j);
                if(left.loc!==right.loc||left.phase==='rest'||dist(a,left)>2.6||dist(b,right)>2.6)continue;
                const key=i+':'+j+':'+left.loc+':'+Math.floor(app.t.time/180);
                if(lastMeeting===key)continue;
                const x=app.t.people[i],y=app.t.people[j],note=meeting(x,y,left.loc,app.t.time);
                if(app.t.story?.events.slice(-18).some(e=>e.text===note))continue;
                lastMeeting=key;cooldown=54;
                a.ang=Math.atan2(wrap(b.x-a.x),wrap(b.z-a.z));b.ang=a.ang+Math.PI;
                record(app.t,'偶遇 · '+note,x.name,i,j);
                if(!indoor()&&dist(player(),a)<9)app.notify(note);
                return;
            }
        }
    }
    function updateResidents(dt){
        const rate=app.speed;
        if(!rate)return;
        advanceShoal(app.t,dt*rate*1.6);
        app.t.time=(app.t.time+dt*rate*1.6)%1440;expire(app.t);
        for(const p of app.t.people)if(p.errand&&p.errand.item==null&&(p.errand.until-Math.floor(app.t.time)+1440)%1440>24)delete p.errand;
        let pathBudget=2,settled=false;
        crowd.forEach((n,i)=>{
            const resident=app.t.people[i],q=resident.roadStop;
            if(app.t.passenger?.id===i||walk?.id===i)return;
            if(q&&(resident.date||resident.errand||(app.t.time-q.at+1440)%1440>=24))delete resident.roadStop;
            if(resident.roadStop){n.walking=false;return;}
            if(resident.date){
                const target=activity(app.t,i);
                const atDoor=dist(n,target)<1.45;
                const nearPlayer=!indoor()&&!driving()&&dist(player(),target)<2.7;
                const result=appointment(resident.date,app.t.time,atDoor,nearPlayer);
                if(result.event){
                    settled=true;
                    if(result.date)resident.date=result.date;
                    else delete resident.date;
                    if(result.event==='meet'){
                        const line='如约在'+target.loc+'门前与'+resident.name+'碰面';
                        record(app.t,line,resident.name,i);
                        resident.bond=Math.min(100,resident.bond+1);
                        app.notify(line+' · 街坊见闻可一起进屋');
                    }else if(result.event==='arrive'){
                        app.notify(resident.name+'已到'+target.loc+'门前');
                    }else{
                        const line=(result.event==='end'?'结束了与':'错过了与')+resident.name+'在'+target.loc+'的约定';
                        record(app.t,line,resident.name,i);
                        if(!app.panel)app.notify(line);
                    }
                }
                if(resident.date?.arrived&&atDoor){
                    n.walking=false;n.path.length=0;n.goal='';
                    if(nearPlayer)n.ang=Math.atan2(wrap(player().x-n.x),wrap(player().z-n.z));
                    return;
                }
            }
            if(app.talking!==i&&(!indoor()||room.index!==i)){
                const person=app.t.people[i],trip=shopping(app.t,person);
                const a=activity(app.t,i),goal=trip?'#shop:'+person.errand.lot:[a.lot,a.loc,a.what].join('|');
                if(n.goal!==goal)n.path.length=0;
                n.rest-=dt*rate;
                if(pathBudget>0 && (goal!==n.goal||(!n.path.length&&n.rest<=0&&(trip||dist(n,a)>1.25)))){
                    n.goal=goal;n.path=route(n,a);n.rest=trip?1.5:11+i%9;pathBudget--;
                }
                const d=move(n,n.path,dt*(1.12+i%4*.13)*Math.min(rate,2));
                n.walking=d!==null;
                if(n.walking){n.ang=d;n.walk+=dt*6.4;}
                if(trip){
                    const result=arriveShop(app.t,person,n,dt*Math.min(rate,2));
                    if(result){
                       if(result.worn)residents.forget(i);
                       n.path=[];n.goal='';n.rest=0;settled=true;
                       record(app.t,result.note);
                    }
                }
            }else if(app.talking===i){n.ang=Math.atan2(wrap(player().x-n.x),wrap(player().z-n.z));n.walking=false;}
        });
        const status=advanceRelay(app.t,crowd,app.save,indoor()?[room.index,companion(app.t)]:undefined);
        if(status)app.notify(status);
        if(!walk)meet(dt);
        if(settled)app.save();
    }
    function sim(dt){
        elapsed+=dt;
        if(!hero){hero=citizen(app.t.avatar??heroData,-1);if(hero)actors.add(hero.root);}
        const inside=indoor();
        if(previousRoom!==inside){previousRoom=inside;document.body.classList.toggle('inside',inside);}
        document.body.classList.toggle('motoring',driving());
        const chattingOnDate=app.talking>=0&&app.t.people[app.talking]?.date?.met!==undefined;
        if(!app.panel||(app.talking>=0&&!chattingOnDate))updateResidents(dt);
        if(app.studio){portrait.preview(app.studio);return;}
        if(app.autoCamera && app.talking>=0 && crowd[app.talking]){
            cutDepth.value=0;
            portrait.render(app.t.people[app.talking],app.talking,inside?{x:0,z:2}:crowd[app.talking],dt,inside?room.scene:scene,actors,inside?0:elevation(app.t,crowd[app.talking].x,crowd[app.talking].z));
            return;
        }
        portrait.exit();
        const p=player(),oldX=p.x,oldZ=p.z,k=c=>keys[c]||0;
        const x=k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft')+stick[0],
            z=k('KeyS')+k('ArrowDown')-k('KeyW')-k('ArrowUp')+stick[1];
        if(inside){if(hero)hero.root.visible=true;room.render(renderer,hero,app,x,z,dt,elapsed);if(tick%4===0)app.hud(crowd,yaw,over);return;}
        if(hero&&hero.root.parent!==actors)actors.add(hero.root);
        let walking=false,s=dt*(k('ShiftLeft')?6.35:3.13);
        if(walk&&Math.hypot(x,z)>.09)leaveWalk();
        if(walk){
            const {id,k,guest,done}=walk,n=crowd[id];
            const u=Math.min(1,walk.u+dt/6.4),q=walk.player(u),r=guest?.(u);
            if(!clearLane(q)||r&&(!clearLane(r)||!(walk.mill?millFree(app.t,id):available(app.t,id,k)))){
                leaveWalk();app.notify('路上遇阻或同伴另有安排，散步已中止');return;
            }
            angle=Math.atan2(q.x-p.x,q.z-p.z);Object.assign(p,q);walking=true;
            if(n){n.ang=Math.atan2(r.x-n.x,r.z-n.z);Object.assign(n,r);n.walking=true;n.walk+=dt*7;
                const stop=app.t.people[id].roadStop;
                if(stop){stop.x=r.x;stop.z=r.z;stop.at=app.t.time;}}
            walk.u=u;
            if(u===1){angle=walk.mill?Math.PI/2:Math.PI;if(n)n.ang=angle;leaveWalk();done();return;}
        }else if(boarding){
            boarding.t=Math.min(1,boarding.t+dt/.78);
            if(boarding.t===1){cars.hinge(boarding.i,boarding.side,0);boarding=null;}
        }else if(driving()){
            yaw=cars.step(dt,x,z,k('Space'))+driveOffset;
            if(app.t.passenger)followCar(app.t,crowd,p.x-oldX,p.z-oldZ);
        }else
        if(Math.hypot(x,z)>.09){
            angle=Math.atan2(x,z)+yaw;auto=arrive=null;seated=false;
            const nx=wrap(p.x+s*Math.sin(angle)),nz=wrap(p.z+s*Math.cos(angle));
            const ox=p.x,oz=p.z;
            if(free(nx,p.z)&&cars.walk(nx,p.z))p.x=nx;if(free(p.x,nz)&&cars.walk(p.x,nz))p.z=nz;walking=p.x!==ox||p.z!==oz;
        }else if(auto?.length){
            const d=move(p,auto,s);if(d!==null){angle=d;walking=true;}
        }
        if(Math.abs(p.x-oldX)>half||Math.abs(p.z-oldZ)>half){
          const region=app.t.region??=[0,0];
          region[0]+=Math.round((oldX-p.x)/citySpan);region[1]+=Math.round((oldZ-p.z)/citySpan);
          streets.show(app.t);record(app.t,'跨入街区 '+region.join(' / '));climate.refresh();
        }
        if(arrive&&!auto?.length){
            const fn=arrive;arrive=null;
            if(auto?.blocked)app.notify('路线被挡住了，请换个位置再试');else fn();
            return;
        }
        
        const arrival=discover(app.t);
        if(arrival){
           const line='初到'+arrival.name+' · '+(walk?.mill?'听瀑桥':atCourt(app.t.player)?'打开街坊见闻，调转月晶、点亮星纹':arrival.clue);
           record(app.t,line);if(app.save())app.notify(line,2800);
        }
        cars.sync(p);
        if(walking)step+=s*(k('ShiftLeft')?1.98:2.99);
        shade.clear();
        sitAmount=clamp(sitAmount+(seated?1:-1)*dt*3.2,0,1);
        const level=elevation(app.t,p.x,p.z);
        if(hero){hero.root.visible=!driving();hero.pose(p.x,p.z,app.flight?Math.PI:angle,walking?step:0,elapsed,sitAmount,walking&&k('ShiftLeft'));hero.root.position.y+=level;
            if(app.flight&&app.flight.u<.21){
                const u=app.flight.u;hero.reach(u<.045?1.3+u*2.5:1.4125*(.21-u)/.165);
            }
        }
        if(boarding&&hero){
           const {i,point,side,t,into}=boarding,c=app.t.cars[i],f=into?t:1-t;
           const slide=clamp((f-.25)/.55,0,1),lean=clamp((f-.21)/.39,0,1);
           const d=side*(1.53-slide*1.28),dx=c.x+d*Math.cos(c.r),dz=c.z-d*Math.sin(c.r),u=clamp(f*3,0,1);
           hero.root.visible=f<.72;
           hero.pose(near(point.x,p.x)+wrap(dx-point.x)*u,near(point.z,p.z)+wrap(dz-point.z)*u,c.r-side*1.57,f<.28?Math.sin(15*f):0,elapsed,false,false,false,lean);
           cars.hinge(i,side,Math.sin(Math.PI*f));
        }
        if(!driving()&&!app.sky&&(!app.sail||app.sail.empty))shade.part('shade',p.x,.029+level,p.z,.8,.013,.59,'#111122');
        const daylight=clamp((Math.cos((app.t.time-725)*Math.PI/720)+.28)*2,0,1);
        sky.intensity=.54+daylight*.96;sun.intensity=.18+daylight*2.23;
        sky.color.set('#829ee5').lerp(stars.set('#e5f3ff'),daylight);sun.color.set('#ff9a54').lerp(stars.set('#ffe3bf'),daylight);
        windows.emissive.set('#ffba6b').multiplyScalar(.66*(1-daylight));lamp.color.set('#fffae5');
        scene.background.set('#263a63').lerp(tint.set('#91dbfb'),daylight);
        scene.fog.color.set('#304873').lerp(tint.set('#c7ebf1'),daylight);
        const high=over&&!driving();
        const look=driving()?.257:high?.84:pitch,range=driving()?7.54:high?fieldRange:zoom;
        cutDepth.value=high?range-1.08:0;
        to.set(p.x,level+(high?.94:driving()?1.02:1.26-.52*sitAmount),p.z);
        if(!high&&!driving()&&(app.t.atlas?.ordersDone&2)){
            const east=office(1),distance=Math.hypot(p.x-east.x,p.z-east.z);
            const u=clamp((3.25-distance)/2.25,0,1);
            const blend=u*u*(3-2*u)*Math.max(0,1-Math.abs(Math.atan2(Math.sin(yaw+.65),Math.cos(yaw+.65)))*1.4)*Math.min(1,range/8)*Math.min(1,camera.aspect*1.42);
            to.x+=(-82.62-p.x)*blend;to.z+=(-129.4-p.z)*blend;
        }
        const passenger=crowd[app.landingGuest];
        if(!high&&passenger&&app.panel){
            // Aim the pair at the center of the area left clear by the side sheet.
            const inset=innerWidth>640?Math.min(innerWidth*.6,375+Math.min(25,innerWidth*.025)):0;
            const width=2*range*Math.tan(camera.fov*Math.PI/360)*camera.aspect;
            to.z=(p.z+passenger.z)*.5+width*inset/(2*innerWidth);
        }
        const vec=v.set(Math.sin(yaw)*Math.cos(look),Math.sin(look),Math.cos(yaw)*Math.cos(look));
        let span=range;
        if(!high){
            ray.set(to,vec);
            for(let i=0;i<plots.length;i++){
                const a=near(plots[i][0],p.x),b=near(plots[i][1],p.z);
                const [w,d]=sizes[i];const bounds={min:lo.set(a-w/2-.48,0,b-d/2-.7),max:hi.set(a+w/2+.48,app.t.shops[i].floors*3.04+2,b+d/2+.7)};
                if(ray.ray.intersectBox(bounds,tmp))span=Math.min(span,Math.max(1.35,tmp.distanceTo(to)-.35));
            }
        }
        if(!high&&app.t.atlas&&[1,7].includes(pierAt(p.x,p.z)?.i)&&!(level>6&&Math.abs(yaw+1.26)<.2))cutDepth.value=span-.94;
        if(!high&&!driving()&&app.t.atlas&&wayName(p))cutDepth.value=span-.85;
        camera.position.copy(to).addScaledVector(vec,span);
        if(!high)to.y+=driving()?.19:Math.min(.43,span*.061);
        if(app.ride){
            const {x}=app.ride,side=app.ride.side;
            if(hero)hero.root.visible=false;
            camera.position.set(x+side*(app.low?17:8),app.low?14.1:12.3,-113.7);to.set(x,8.35,-128);
            cutDepth.value=0;
        }
        if(app.sail){
            const s=app.sail,boat=afloat(s.u,elapsed);
            if(!s.empty&&hero){
               hero.pose(boat.x,boat.z+.58,Math.PI,0,elapsed,true);
               hero.root.position.y+=boat.y+.15;
            }
            cutDepth.value=0;
            const scale=camera.aspect<.8?1.22:1;
            camera.position.set(boat.x-3.42*scale,3.25*scale,boat.z+2.1*scale);
            to.set(boat.x,.99,boat.z);cutDepth.value=camera.position.distanceTo(to)-.18;
        }
        if(walking||driving()||skyAt(p)<0||seated)skyView=false;
        // Preserve the saved camera and yaw while using the bridge framing in either mode.
        const fov=fieldOfView(camera.aspect,over&&!skyView&&!app.sky&&!app.flight&&!app.flightResult&&!walk?.mill&&app.millView===undefined);
        if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
        if(skyView&&!app.sky){
            // Approach from the open roadway so adjacent eaves cannot obscure the whole bridge.
            const narrow=camera.aspect<.82,side=skyAt(p),center=98.765;
            const sign=side?1:-1;
            camera.position.set(center+sign*(narrow?3.1:1.75),2.06,narrow?10.3:8.23);
            to.set(center+sign*(narrow?1.18:.91),5.41,-9.41);cutDepth.value=narrow?14:11;
            if(document.body.classList.contains('sky-result')){
                if(innerWidth>640||innerWidth>innerHeight){
                    const inset=innerWidth-document.querySelector('aside').getBoundingClientRect().left;
                    camera.setViewOffset(innerWidth,innerHeight,inset/2,0,innerWidth,innerHeight);
                }else camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.166,innerWidth,innerHeight);
            }
        }
        if(app.sky){
            const {side,u}=app.sky,r=skyPose(u,side);
            if(hero){hero.pose(r.x,r.z,u===.5?Math.PI:r.angle,r.walking&&u!==.5?u*91:0,elapsed,false,false);hero.root.position.y+=r.y;}
            const focus=r.x+.44,high=Math.min(1,r.y/5.46),narrow=camera.aspect<.82;
            const distZ=narrow?Math.min(14.5,5.78/camera.aspect):10.8;
            camera.position.set(focus*.69+98.765*.31,r.y+2.4,r.z+distZ);
            to.set(focus,r.y+1.15+high*.77,r.z-.5);cutDepth.value=distZ-1.6;
            if(innerHeight<=520&&innerWidth>innerHeight){
               camera.setViewOffset(innerWidth,innerHeight,(Math.min(innerWidth*.42,245)+8)/2,0,innerWidth,innerHeight);
            }else if(!narrow)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.046,innerWidth,innerHeight);
        }
        if(app.coveView!==undefined){
            const s=app.coveView?1:-1,center=s*136.26;
            const wide=innerWidth>640||innerWidth>innerHeight;
            // Shift the projection, so near companions and distant lights remain aligned.
            if(wide){
                const inset=innerWidth-document.querySelector('aside').getBoundingClientRect().left;
                camera.setViewOffset(innerWidth,innerHeight,inset/2,0,innerWidth,innerHeight);
            }
            camera.position.set(center,wide?5.4:5.95,-20.4);
            to.set(center,.72,wide?-26.85:-23.9);
            cutDepth.value=4.2;
        }
        if(app.flight||app.flightResult){
            const g=app.flight||app.t.atlas.glider,u=app.flight?g.u:1;
            const r=paperPose(g,u),X=launch.x+r.x,Z=launch.z-r.z;
            const narrow=innerWidth<innerHeight,low=!narrow&&innerHeight<=520;
            const zoomIn=Math.min(1,Math.max(0,(u-.72)/.28));
            const d=(narrow?4.7:5.7)-zoomIn*(narrow&&innerHeight<=610?2.08:2.7);
            const lift=app.flight?Math.sin(u*Math.PI)**2:0;
            camera.position.set(X+(.93+lift*1.34)*(1-zoomIn),r.y+1.93+zoomIn*.55+lift*2.35,Z+d-lift*.68);
            to.set(X,r.y+.13,Z-1.42*(1-zoomIn));cutDepth.value=Math.max(0,d-2.7);
            if(app.flight){
                const rect=document.querySelector('.glider-ui').getBoundingClientRect();
                if(low)camera.setViewOffset(innerWidth,innerHeight,(innerWidth-rect.left)/2,0,innerWidth,innerHeight);
                else camera.setViewOffset(innerWidth,innerHeight,0,(innerHeight-rect.top)*.46,innerWidth,innerHeight);
            }else if(innerWidth>640||!narrow){
                const inset=innerWidth-document.querySelector('aside').getBoundingClientRect().left;
                camera.setViewOffset(innerWidth,innerHeight,inset/2,0,innerWidth,innerHeight);
            }else {
                const top=document.querySelector('aside').getBoundingClientRect().top;
                camera.setViewOffset(innerWidth,innerHeight,0,(innerHeight-top)/2,innerWidth,innerHeight);
            }
        }
        if(walk?.mill){
            // Look across the pair towards the working wheel as they cross the city boundary.
            const narrow=camera.aspect<.82;
            camera.position.set(narrow?-99.68:-100.9,3.54,p.z-3.01);
            to.set(narrow?-92.25:-91.61,1.42,p.z+.61);cutDepth.value=4.4;
        }else if(app.millView!==undefined){
            const south=app.millView===1,narrow=innerWidth<=640&&innerHeight>=innerWidth;
            const rect=document.querySelector('aside').getBoundingClientRect();
            camera.position.set(-99.35,south?4.38:3.76,south?-29.37:-53.17);
            to.set(-90.56,south?1.12:1.75,south?-32.51:-48.39);cutDepth.value=4.8;
            camera.setViewOffset(innerWidth,innerHeight,narrow?0:(innerWidth-rect.left)/2,narrow?(innerHeight-rect.top)/2:0,innerWidth,innerHeight);
        }
        if(app.roadPhoto!==undefined){
            // A souvenir frame aligned with the actual parked car and its two doors.
            const car=app.t.cars[app.roadPhoto],r=car.r+.28;
            const rect=document.querySelector('aside').getBoundingClientRect(),stacked=rect.width>innerWidth*.7;
            const length=stacked?Math.max(6,3.35/camera.aspect):Math.max(7,5.6*innerHeight/Math.max(rect.left,1));
            const x=near(car.x,p.x),z=near(car.z,p.z);
            to.set(x,level+.82,z);
            camera.position.set(x+Math.sin(r)*length,level+length*.57,z+Math.cos(r)*length);
            camera.setViewOffset(innerWidth,innerHeight,stacked?0:(innerWidth-rect.left)/2,stacked?(innerHeight-rect.top)/2:0,innerWidth,innerHeight);
            cutDepth.value=length-1.6;
        }
        camera.lookAt(to);
        if(Math.hypot(sun.target.position.x-p.x,sun.target.position.z-p.z)>24){
            sun.target.position.set(p.x,0,p.z);sun.position.set(p.x+132,152,p.z-96);renderer.shadowMap.needsUpdate=true;
        }
        drawMotion(app.t,elapsed,app.ride?.clock??performance.now()/1000,app.sail,app.sky,app.flight);district.focus(app.ride?{x:app.ride.x,z:-128}:p,app.low);streets.show(app.t);
        residents.draw(app,camera,crowd,p,elapsed,shade);shade.end();
        // The reduced reflection pass skips animated meshes on mobile.
        actors.visible=!app.low;
        climate.update(camera,app.t.time,daylight,dt,app.low,tick);
        actors.visible=true;preview(app.shot,elapsed);renderer.render(scene,camera);
        if(camera.view?.enabled)camera.clearViewOffset();
        if(tick%4===0){
            let seen=0;
            const tags=document.getElementById('tags');
            const visible=[];
            if(!app.panel&&!driving())crowd.forEach((n,i)=>{
                const d=dist(n,p);
                if(!residents.shown(i)||d>(over?6.2:7.3)||d<.2)return;
                tmp.set(near(n.x,p.x),2.52+elevation(app.t,n.x,n.z),near(n.z,p.z)).project(camera);
                const x=(tmp.x+1)*innerWidth/2,y=(1-tmp.y)*innerHeight/2;
                if(tmp.z>0&&tmp.z<1&&x>46&&x<innerWidth-46&&y>110&&y<innerHeight-126&&
                !(Math.abs(x-innerWidth/2)<50&&y>innerHeight*.38)) visible.push({x,y,i,d});
            });
            const drawn=[];
            for(const a of visible.sort((a,b)=>a.d-b.d)){
                if(drawn.some(t=>Math.abs(a.x-t.x)<86&&Math.abs(a.y-t.y)<37))continue;
                const tag=tags.children[seen++];
                tag.hidden=false;tag.textContent=app.t.people[a.i].name;tag.style.left=a.x+'px';tag.style.top=a.y+'px';
                tag.onclick=()=>app.select('npc',a.i);drawn.push(a);if(seen>=(innerWidth<620?2:3))break;
            }
            for(let j=seen;j<tags.children.length;j++)tags.children[j].hidden=true;
        }
        if(tick%5===0)app.hud(crowd,yaw,over);
    }
    const tint=new T.Color(),tmp=new T.Vector3(),lo=new T.Vector3(),hi=new T.Vector3();
    function frame(ms){
        requestAnimationFrame(frame);
        if(document.hidden||ms-last<1000/(app.low?30:60)-1)return;
        const dt=Math.min(.09,(ms-last)/1000);last=ms;tick++;clock+=dt;
        sim(dt); if(clock>12){clock=0;app.save();}
    }
    build();resize();requestAnimationFrame(frame);
    return {build,resize,stop,actions,faceCity,enter,leave,walkTo,carSpot,board,landing,
        clearLane,leaveWalk,get vehicle(){return cars.index},
        invite(id){return !boarding&&takeSeat(app.t,crowd,cars,id,app.save)},
        callCar(){
            const t=app.t,q={x:-96,z:-51.22,r:Math.PI};
            if(driving()||indoor()||!t.atlas||millAt(player())!==0||!cars.allowed(q,0)||[player(),...crowd].some(n=>Math.abs(wrap(n.x-q.x))<1.38&&Math.abs(wrap(n.z-q.z))<2.64))return false;
            const prior=t.cars[0];t.cars[0]=q;
            if(!app.save()){t.cars[0]=prior;return false;}
            invalidate();cars.sync();return true;
        },
        paperHand(){
            if(!hero)return;
            const p=player();hero.pose(p.x,p.z,Math.PI,0,elapsed);
            return hero.reach(1.3);
        },
        clearFlight(p,wing,r){
            return free(p.x,p.z)&&cars.walk(p.x,p.z)&&!app.t.props.some(q=>intersectsPaper(q,p,wing,r));
        },
        stroll(trip,done){stop();walk=trip;walk.done=done;},
        faceMill(k){if(!over){yaw=freeYaw=k?-1.06:-2.06;pitch=.21;zoom=6.72;angle=Math.PI/2;}},
        faceLawn(){if(!over){yaw=freeYaw=0;pitch=.21;zoom=5.28;angle=Math.PI;}},
        faceSky(side,landed=false){
            skyView=landed||!over;
            if(!over){yaw=freeYaw=0;pitch=.21;zoom=5.8;angle=landed?0:Math.PI;}
        },
        facePath(side){if(!over){yaw=freeYaw=side?-1.31:1.31;pitch=.12;zoom=5.1;angle=yaw+Math.PI;}},
        facePort(){if(!over){yaw=freeYaw=0;pitch=-.06;zoom=10.2;angle=Math.PI;}},
        faceField(){
            if(over||!inField(player()))return;
            yaw=freeYaw=Math.atan2(player().x-field.monument.x,player().z-field.monument.z)*.77;
            pitch=.28;zoom=innerWidth<innerHeight?9.5:8.5;angle=yaw+Math.PI;
        },
        faceMoon(){if(!over){yaw=freeYaw=Math.atan2(player().x-court.monument.x,player().z-court.monument.z);pitch=.17;zoom=innerWidth<innerHeight?9.35:8.1;angle=yaw+Math.PI;}},
        deliver:room.deliver,
        refreshOutfit(player=false){if(player){hero?.dispose();hero=null;}else{residents.reset();room.refresh();}},
        faceDepot(){if(!over){yaw=freeYaw=0;pitch=.19;zoom=innerWidth<innerHeight?7:6.3;angle=Math.PI;}},
        faceLanding(i){
            const guest=crowd[i],north=bankAt(player())===1;
            if(!guest||over)return;
            app.landingGuest=i;
            yaw=freeYaw=-Math.PI/2;pitch=.14;zoom=innerWidth<innerHeight?5.4:4.75;
            angle=yaw+(north ? .35 : -.35);
            guest.ang=yaw+(north ? -.35 : .35);
        },
        facePier(){if(!over){
            const a=pierAt(player().x,player().z),summit=a?.i===7&&elevation(app.t,player().x,player().z)>6;
            if((app.t.atlas?.ordersDone&2)&&bankAt(player())===1){yaw=freeYaw=-2.44;pitch=.27;zoom=7.2;angle=yaw+Math.PI;return;}
            if(a?.i===1){yaw=freeYaw=wingAt(player())===1?-.65:wingAt(player())===0?.52:.08;pitch=wingAt(player())===1?.31:.16;zoom=wingAt(player())>=0?(innerWidth<innerHeight?9.5:8.1):9.6;angle=yaw+Math.PI;return;}
            if(a?.i===8){yaw=freeYaw=2.33;pitch=.17;zoom=innerWidth<innerHeight?8.5:7.5;angle=yaw+Math.PI;return;}
            if(a?.i===2||a?.i===3){yaw=freeYaw=a.i===2?.48:player().x>a.dx?.49:-.49;pitch=a.i===2?.24:.12;zoom=a.i===2?8.7:11.5;angle=yaw+Math.PI;return;}
            yaw=freeYaw=summit?-1.26:.04;pitch=summit?.34:.21;zoom=summit?6.3:5.8;angle=yaw+Math.PI;
        }},
        faceDoor(i){if(!over){yaw=freeYaw=front(i)<0?Math.PI:0;angle=yaw+Math.PI;pitch=.23;zoom=5.1;}},get speed(){return cars.speed},get driving(){return driving()},get inside(){return indoor()},get host(){return room.index},
        beach(i=0){if(travelLocked())return false;if(indoor())leave();stop();if(driving()){cars.detach();invalidate();}Object.assign(player(),carSpot(i));freeYaw=app.t.cars[i].r+(i===0?.26:0);angle=freeYaw+Math.PI;pitch=.213;this.view(false);climate.refresh();},
        view(next=!over){
            stop();skyView=false;over=app.over=next;yaw=over?fixedYaw:freeYaw;resize();climate.refresh();return over;
        },
        sit(i){if(travelLocked())return false;const chair=app.t.props[i];if(indoor())leave();stop();if(driving()){cars.detach();invalidate();}Object.assign(player(),{x:chair.x,z:chair.z});if(!over){yaw=freeYaw=Math.PI;pitch=.25;}angle=0;seated=true;record(app.t,'在户外坐下');app.save();},
        get crowd(){return crowd;},get yaw(){return yaw;},
        visit(a){if(travelLocked())return false;
            const dest=app.t.atlas&&(a===court||a===field)?landing(a.entry,3.6):a.entry;
            if(!dest){app.notify(plazaName(app.t,a)+'入口被挡住了，请先清出空地');return false;}
            this.jump(dest);
            if(!cars.walk(player().x,player().z)){
                const nearby=[-1.25,1.25,-2.6,2.6,-4,4].map(dx=>({...a.entry,x:a.entry.x+dx})).find(q=>free(q.x,q.z)&&cars.walk(q.x,q.z));
                if(nearby)Object.assign(player(),nearby);
            }
            if(app.t.atlas&&a===field&&!over){yaw=freeYaw=0;pitch=.28;zoom=innerWidth<innerHeight?10:8.5;}else if(app.t.atlas&&a.i===5)this.faceMoon();else if(!over){yaw=freeYaw=.13;pitch=.155;zoom=6.2}
            angle=Math.PI;record(app.t,'到达'+plazaName(app.t,a));
        },
        jump(pos){if(travelLocked())return false;skyView=false;stop();if(indoor())leave();if(driving()){cars.detach();invalidate();}Object.assign(player(),safePoint(pos.x,pos.z));climate.refresh();},
        place(){let a=player();return safePoint(a.x-Math.sin(yaw)*2.5,a.z-Math.cos(yaw)*2.5);}};
}
