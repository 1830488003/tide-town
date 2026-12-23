import {parks} from './plazas.js';
import {record,signal} from './story.js';
import {setup,shopping,arriveShop,serviceOf} from './market.js';
import {sizes,seat} from './design.js';
import {streetLife} from './streets.js';
import {assignWardrobe,starter} from './appearance.js';
import * as T from './three.js';
import {makePortrait} from './portrait.js';
import {Batch,scenery,door,style} from './art.js';
import {neighborhood,paths} from './loop.js';
import {front} from './quarters.js';
import {span as citySpan,free,safePoint,dist,clamp,plots,activity,wrap,near,local,half} from './world.js';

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
    const sun=new T.DirectionalLight('#fff0d6',2.08),sky=new T.HemisphereLight('#fffdf3','#ffdcc3',1.9);
    sun.position.set(132,152,-96);scene.add(sun,sky);
    sun.castShadow=true;scene.add(sun.target);
    Object.assign(sun.shadow.camera,{left:-85,right:85,top:85,bottom:-85,near:1,far:430});
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);
    sun.shadow.bias=-.00042;sun.shadow.normalBias=.035;
    scene.background=new T.Color('#88d8fa');scene.fog=new T.Fog('#b9e8ef',20,73);
    const labels=new T.Group(),district=neighborhood(scene);
    const blocks=new Batch(new T.Group()),actors=new T.Group();scene.add(actors);
    const climate=weather(scene,renderer),cars=fleet(scene,app),room=coffeeRoom();
    const {route,move,invalidate}=paths(cars);
    const heroData=starter,streets=streetLife(scene);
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
       const who=app.t.people.findIndex(p=>p.sites?.some(s=>s.lot===i)&&/店长|店员|咖啡|服务|老板/.test(p.job));
       const at=app.t.people.findIndex(p=>p.sites?.some(s=>s.lot===i));
       const alt=app.t.people.findIndex(p=>[/书店/,/咖啡/,/花店/,/面包/,/唱片/,/住宅/,/旅馆/,/厨师|餐厅/][app.t.shops[i].kind].test(p.job));
       return who>=0?who:at>=0?at:alt>=0?alt:i%app.t.people.length;
    }
    function enter(i){
       stop();residents.reset();app.t.indoor=i;const j=host(i);room.enter(app.t.shops[i],j,i,app.t.lore);record(app.t,'进入'+app.t.shops[i].name);
       const hits=signal(app.t,'进入',i);
       app.save();app.notify(hits.length?'已更新 · '+hits.join('、'):'靠近居民交谈，靠近座位坐下',1600);
    }
    function leave(){stop();room.release();delete app.t.indoor;if(hero)actors.add(hero.root);climate.refresh();app.save();}
    function build(reset=false){
        setup(app.t);assignWardrobe(app.t.people,app.t.lore?.name);
        if(hero){hero.dispose();hero=null;}
        stop();invalidate();cars.build();climate.refresh();
        residents.reset();room.release();
        if(indoor()){
           const j=host(app.t.indoor);room.enter(app.t.shops[app.t.indoor],j,app.t.indoor,app.t.lore);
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
        crowd=app.t.people.map((p,i)=>{
            if(crowd[i]&&!reset)return crowd[i];
            const a=activity(app.t,i);
            const pos=shopping(app.t,p)?{x:p.errand.x,z:p.errand.z}:app.t.lore?safePoint(a.x,a.z):i===0?{x:-1.6,z:2.5}:i===1?{x:2.2,z:-1}:safePoint(a.x,a.z);
            return {...pos,ang:i*2,walk:0,walking:false,path:[],goal:'',rest:i%4+2};
        });
    }
    function resize(){
        const w=innerWidth,h=innerHeight;if(renderer.shadowMap.enabled===app.low)renderer.shadowMap.needsUpdate=true;renderer.shadowMap.enabled=!app.low;camera.far=app.low?63:84;scene.fog.far=app.low?57:73;camera.aspect=w/h;camera.fov=over?clamp(39+(1.1-w/h)*23,39,58):clamp(54+(1.15-w/h)*36,54,82);camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt((app.low?515000:1400000)/(w*h))));
        renderer.setSize(w,h,false);
    }
    function stop(){if(boarding){cars.hinge(boarding.i,boarding.side,0);boarding=null;}keys={};stick=[0,0];gesture=null;auto=arrive=null;seated=false;cars.brake();}
    window.addEventListener('blur',stop);window.addEventListener('resize',resize);
    window.addEventListener('keydown',e=>{
        if(app.panel || e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return;
        if((e.code==='KeyE'||e.code==='KeyF')&&!e.repeat)app.interact();
        if(e.code==='Space'){keys.Space=1;e.preventDefault();}
        if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){keys[e.code]=1;e.preventDefault();}
    });
    window.addEventListener('keyup',e=>delete keys[e.code]);
    const ray=new T.Raycaster(),ndc=new T.Vector2(),v=new T.Vector3(),to=new T.Vector3();
    function walkTo(pos,fn){
        if(driving()||indoor()||boarding)return;
        seated=false;auto=route(player(),pos);arrive=fn;
        if(!auto.length){arrive=null;app.notify('找不到路线，请换一个位置');}
    }
    function transition(i,point,into){
      const c=app.t.cars[i],side=Math.sign(wrap(point.x-c.x)*Math.cos(c.r)-wrap(point.z-c.z)*Math.sin(c.r))||1;
      boarding={i,point,side,into,t:0};
    }
    function park(){
      const i=cars.index;
      if(!cars.leave()){app.notify('请先松开油门，停车后再下车');return;}
      invalidate();if(hero)hero.root.visible=true;freeYaw=yaw;angle=yaw+Math.PI;stop();transition(i,{...player()},false);yaw=over?fixedYaw:freeYaw;resize();app.save();
    }
    function board(i){
      if(dist(player(),app.t.cars[i])>3.7){app.notify('请走近车辆');return;}
      stop();transition(i,{...player()},true);driveOffset=0;yaw=cars.enter(i);resize();climate.refresh();app.save();app.notify('前后加减速，左右转向，停稳后下车');
    }
    function carSpot(i){const c=app.t.cars[i];return cars.spot(i)??safePoint(c.x+3,c.z);}
    function tap(x,y){
        if(driving()||indoor()||boarding)return;
        let closest=40,which=null;
        const test=(pos,k,id,height)=>{
            v.set(near(pos.x,player().x),height,near(pos.z,player().z)).project(camera);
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
        if(gesture.moved&&driving()){driveOffset=gesture.offset-dx*.006;return;}
        if(gesture.moved&&!over){freeYaw=yaw=gesture.yaw-dx*.006;pitch=clamp(gesture.pitch+dy*.004,.11,1.12);}
    };
    canvas.onpointerup=e=>{
        if(gesture?.id===e.pointerId&&!gesture.moved&&!gesture.fit)tap(e.clientX,e.clientY);
        gesture=null;
    };
    canvas.onpointercancel=()=>gesture=null;
    canvas.onwheel=e=>{e.preventDefault(); if(app.panel)return;if(driving()||indoor())return;if(over)fieldRange=clamp(fieldRange+e.deltaY*.012,13,31);else zoom=clamp(zoom+e.deltaY*.01,3.8,16);};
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
            record(app.t,'在'+a.name+'长椅坐下');
            const hits=signal(app.t,'坐下',app.t.shops.length+a.i-1);
            app.save();if(hits.length)app.notify('已更新 · '+hits.join('、'));
    }
    function actions(){
        if(boarding)return {name:boarding.into?'上车中…':'下车中…',run:()=>{}};
        if(driving())return {name:'下车',run:park};
        if(indoor()){const a=room.action();if(a.kind==='leave')a.run=leave;
            if(a.kind==='order'&&(!app.t.market.enabled||serviceOf(app.t,app.t.indoor)===1))a.name='交谈 · '+app.t.people[a.index].name;
            if(a.name==='坐下'){const run=a.run;a.run=()=>{run();record(app.t,'在'+app.t.shops[app.t.indoor].name+'坐下');const hits=signal(app.t,'坐下',app.t.indoor);app.save();if(hits.length)app.notify('已更新 · '+hits.join('、'));}}
            return a;}
        const p=player(),choices=[];
        const offer=(target,r,name,run)=>{const d=dist(p,target);if(d<=r)choices.push({name,run,d:d/r+(name.startsWith('交谈')?.52:name.startsWith('坐下 · ')?-.4:0)})};
        for(const a of parks)offer(a.seat,1.88,'坐下 · '+a.name,()=>sitInPark(a));
        app.t.cars.forEach((c,i)=>offer(c,3.85,'驾驶 · '+types[i],()=>board(i)));
        app.t.shops.forEach((h,i)=>offer(door(i),2.1,'进入 · '+h.name,()=>app.shop(i)));
        app.t.props.forEach((a,i)=>{if(seat(a.kind)&&!seated)offer(a,1.88,'坐下',()=>app.select('prop',i))});
        crowd.forEach((a,i)=>offer(a,2.64,'交谈 · '+app.t.people[i].name,()=>app.select('npc',i)));
        if(seated)return {name:'起身',run:stop};
        return choices.sort((a,b)=>a.d-b.d)[0];
    }
    function updateResidents(dt){
        const rate=app.speed;
        if(!rate)return;
        app.t.time=(app.t.time+dt*rate*1.6)%1440;
        for(const p of app.t.people)if(p.errand&&p.errand.item==null&&(p.errand.until-Math.floor(app.t.time)+1440)%1440>24)delete p.errand;
        let pathBudget=2,settled=false;
        crowd.forEach((n,i)=>{
            if(app.talking!==i&&(!indoor()||room.index!==i)){
                const person=app.t.people[i],trip=shopping(app.t,person);
                const a=activity(app.t,i),goal=trip?'#shop:'+person.errand.lot:a.loc;
                if(n.goal!==goal)n.path.length=0;
                n.rest-=dt*rate;
                if(pathBudget>0 && (goal!==n.goal||(!n.path.length&&n.rest<=0))){
                    const roam=!trip&&n.goal===goal;
                    let dest=a;
                    if(roam)dest=safePoint(a.x+Math.sin(i+tick)*5.5,a.z+Math.cos(i+tick)*2.1);
                    n.goal=goal;n.path=route(n,dest);n.rest=trip?1.5:6+i%9;pathBudget--;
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
        if(settled)app.save();
    }
    function sim(dt){
        elapsed+=dt;
        if(!hero){hero=citizen(app.t.avatar??heroData,-1);if(hero)actors.add(hero.root);}
        const inside=indoor();
        if(previousRoom!==inside){previousRoom=inside;document.body.classList.toggle('inside',inside);}
        document.body.classList.toggle('motoring',driving());
        if(!app.panel||app.talking>=0)updateResidents(dt);
        if(app.studio){portrait.preview(app.studio);return;}
        if(app.autoCamera && app.talking>=0 && crowd[app.talking]){
            cutDepth.value=0;
            portrait.render(app.t.people[app.talking],app.talking,inside?{x:0,z:2}:crowd[app.talking],dt,inside?room.scene:scene,actors);
            return;
        }
        portrait.exit();
        const p=player(),oldX=p.x,oldZ=p.z,k=c=>keys[c]||0;
        const x=k('KeyD')+k('ArrowRight')-k('KeyA')-k('ArrowLeft')+stick[0],
            z=k('KeyS')+k('ArrowDown')-k('KeyW')-k('ArrowUp')+stick[1];
        if(inside){if(hero)hero.root.visible=true;room.render(renderer,hero,app,x,z,dt,elapsed);if(tick%4===0)app.hud(crowd,yaw,over);return;}
        if(hero&&hero.root.parent!==actors)actors.add(hero.root);
        let walking=false,s=dt*(k('ShiftLeft')?6.35:3.13);
        if(boarding){
            boarding.t=Math.min(1,boarding.t+dt/.78);
            if(boarding.t===1){cars.hinge(boarding.i,boarding.side,0);boarding=null;}
        }else if(driving()){
            yaw=cars.step(dt,x,z,k('Space'))+driveOffset;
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
        if(arrive&&!auto?.length){const fn=arrive;arrive=null;fn();return;}
        
        cars.sync(p);
        if(walking)step+=s*(k('ShiftLeft')?1.98:2.99);
        shade.clear();
        sitAmount=clamp(sitAmount+(seated?1:-1)*dt*3.2,0,1);
        if(hero){hero.root.visible=!driving();hero.pose(p.x,p.z,angle,walking?step:0,elapsed,sitAmount,walking&&k('ShiftLeft'));}
        if(boarding&&hero){
           const {i,point,side,t,into}=boarding,c=app.t.cars[i],f=into?t:1-t;
           const slide=clamp((f-.25)/.55,0,1),lean=clamp((f-.21)/.39,0,1);
           const d=side*(1.53-slide*1.28),dx=c.x+d*Math.cos(c.r),dz=c.z-d*Math.sin(c.r),u=clamp(f*3,0,1);
           hero.root.visible=f<.72;
           hero.pose(near(point.x,p.x)+wrap(dx-point.x)*u,near(point.z,p.z)+wrap(dz-point.z)*u,c.r-side*1.57,f<.28?Math.sin(15*f):0,elapsed,false,false,false,lean);
           cars.hinge(i,side,Math.sin(Math.PI*f));
        }
        if(!driving())shade.part('shade',p.x,.022,p.z,.8,.013,.59,'#111122');
        const daylight=clamp((Math.cos((app.t.time-725)*Math.PI/720)+.28)*2,0,1);
        sky.intensity=.54+daylight*.96;sun.intensity=.18+daylight*2.23;
        sky.color.set('#829ee5').lerp(stars.set('#e5f3ff'),daylight);sun.color.set('#ff9a54').lerp(stars.set('#ffe3bf'),daylight);
        windows.emissive.set('#ffba6b').multiplyScalar(.66*(1-daylight));lamp.color.set('#fffae5');
        scene.background.set('#263a63').lerp(tint.set('#91dbfb'),daylight);
        scene.fog.color.set('#304873').lerp(tint.set('#c7ebf1'),daylight);
        const high=over&&!driving();
        const look=driving()?.257:high?.84:pitch,range=driving()?7.54:high?fieldRange:zoom;
        cutDepth.value=high?range-1.08:0;
        to.set(p.x,high?.94:driving()?1.02:1.26-.52*sitAmount,p.z);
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
        camera.position.copy(to).addScaledVector(vec,span);
        if(!high)to.y+=driving()?.19:Math.min(.43,span*.061);
        camera.lookAt(to);
        if(Math.hypot(sun.target.position.x-p.x,sun.target.position.z-p.z)>24){
            sun.target.position.set(p.x,0,p.z);sun.position.set(p.x+132,152,p.z-96);renderer.shadowMap.needsUpdate=true;
        }
        district.focus(p,app.low);streets.show(app.t);
        residents.draw(app,camera,crowd,p,elapsed,shade);shade.end();
        // The reduced reflection pass skips animated meshes on mobile.
        actors.visible=!app.low;
        climate.update(camera,app.t.time,daylight,dt,app.low,tick);
        actors.visible=true;renderer.render(scene,camera);
        if(tick%4===0){
            let seen=0;
            const tags=document.getElementById('tags');
            const visible=[];
            if(!app.panel&&!driving())crowd.forEach((n,i)=>{
                const d=dist(n,p);
                if(!residents.shown(i)||d>(over?6.2:7.3)||d<.2)return;
                tmp.set(near(n.x,p.x),2.52,near(n.z,p.z)).project(camera);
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
    return {build,resize,stop,actions,enter,leave,walkTo,carSpot,board,
        deliver:room.deliver,
        refreshOutfit(player=false){if(player){hero?.dispose();hero=null;}else{residents.reset();room.refresh();}},
        faceDoor(i){if(!over){yaw=freeYaw=front(i)<0?Math.PI:0;angle=yaw+Math.PI;pitch=.23;zoom=5.1;}},get speed(){return cars.speed},get driving(){return driving()},get inside(){return indoor()},get host(){return room.index},
        beach(i=0){if(indoor())leave();stop();if(driving()){cars.detach();invalidate();}Object.assign(player(),carSpot(i));freeYaw=app.t.cars[i].r+(i===0?.26:0);angle=freeYaw+Math.PI;pitch=.213;this.view(false);climate.refresh();},
        view(next=!over){
            stop();over=app.over=next;yaw=over?fixedYaw:freeYaw;resize();climate.refresh();return over;
        },
        sit(i){const chair=app.t.props[i];if(indoor())leave();stop();if(driving()){cars.detach();invalidate();}Object.assign(player(),{x:chair.x,z:chair.z});if(!over){yaw=freeYaw=Math.PI;pitch=.25;}angle=0;seated=true;record(app.t,'在户外坐下');app.save();},
        get crowd(){return crowd;},get yaw(){return yaw;},
        visit(a){
            this.jump(a.entry);
            if(!cars.walk(player().x,player().z)){
                const nearby=[-1.25,1.25,-2.6,2.6,-4,4].map(dx=>({...a.entry,x:a.entry.x+dx})).find(q=>free(q.x,q.z)&&cars.walk(q.x,q.z));
                if(nearby)Object.assign(player(),nearby);
            }
            if(!over){yaw=freeYaw=.13;pitch=.155;zoom=6.2}
            angle=Math.PI;record(app.t,'到达'+a.name);
        },
        jump(pos){stop();if(indoor())leave();if(driving()){cars.detach();invalidate();}Object.assign(player(),safePoint(pos.x,pos.z));climate.refresh();},
        place(){let a=player();return safePoint(a.x-Math.sin(yaw)*2.5,a.z-Math.cos(yaw)*2.5);}};
}
