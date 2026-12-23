import {sizes} from './design.js';
import * as T from './three.js';
import {Batch} from './art.js';
import {solid} from './plazas.js';
import {cell} from './quarters.js';
import {blocked,free,plots,clamp,dist,wrap,land,near} from './world.js';
export const types=['海风跑车','海盐旅行车','日落小巴'];
const starts=[[-29,-20.71,-Math.PI/2],[2.46,7,0],[26,21.5,Math.PI/2]];
const specs=[[15,7,2.1],[12,5,1.9],[9,4,1.52]];
function vehicle(batch,i){
 const c=['#14abac','#d34835','#f1a62e'][i],metal='#182636',glass='#244254',chrome='#c3cdd0',ivory='#ffecd1';
 const p=batch.part.bind(batch),body=new T.Group();batch.root.add(body);
 const van=i===2,coupe=i===0,w=van?1.89:1.82,L=van?4.44:4.08,H=van?1.78:coupe?1.14:1.37;
 // A tapered unibody with a flat floor and bevelled shoulders.
 const rings=[[.22,.84,.86],[.36,1,.985],[.6,1,1],[.78,.975,.945],[.84,.93,.87]],verts=[],faces=[];
 for(let [y,a,f] of rings){let j=verts.length/3;
  for(let [x,z] of [[-.78,-1],[.78,-1],[1,-.91],[1,.9],[.8,1],[-.8,1],[-1,.9],[-1,-.91]])verts.push(x*w*.5*a,y,z*L*.5*f);
  if(j)for(let k=0;k<8;k++){let l=(k+1)%8;faces.push(j-8+k,j+k,j+l,j-8+k,j+l,j-8+l);}
 }
 for(let k=1;k<7;k++)faces.push(32,32+k+1,32+k);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals();
 const shell=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.27,metalness:.18,side:T.DoubleSide}));body.add(shell);
 p('shade',0,.015,0,w*1.35,.025,L*1.23,'#000000');
 const front=van?-1.77:coupe?-.93:-1.22,rear=van?2:coupe?1.42:1.79,mid=(front+rear)/2,rise=H-.76;
 const aft=van?.06:coupe?.61:.32,nose=van?.12:.49;
 const baseFront=front-.19,baseBack=rear+.15;
 const cabin=new T.BufferGeometry(),a=w*.44,b=w*(coupe?.343:.388);
 cabin.setAttribute('position',new T.Float32BufferAttribute([-a,.76,baseFront,a,.76,baseFront,a,.76,baseBack,-a,.76,baseBack,-b,H,front+nose,b,H,front+nose,b,H,rear-aft,-b,H,rear-aft],3));
 cabin.setIndex([0,4,5,0,5,1,1,5,6,1,6,2,2,6,7,2,7,3,3,7,4,3,4,0]);cabin.computeVertexNormals();
 body.add(new T.Mesh(cabin,new T.MeshStandardMaterial({color:'#233a4c',roughness:.27,side:T.DoubleSide})));
 const topMid=mid+(nose-aft)/2;
 p('box',0,H+.051,topMid,b*2+.09,.096,rear-front-nose-aft+.12,van?ivory:c);
 for(const s of [-1,1]){
  const end=s<0?front+nose:rear-aft,lean=s<0?nose+.19:aft+.15;
  p('box',0,.317,L*.485*s,w-.21,.155,.14,metal);
  p('box',0,.253,L*.49*s,1.27,.05,.13,chrome);
  p('box',0,.506,s*L*.503,.48,.136,.041,ivory);
  p('box',0,.508,s*L*.51,.32,.052,.025,metal);
  for(const a of [-1,1]){
   p('light',a*.591,.622,s*L*.491,.445,.139,.088,s===1?'#ff3427':'#fff5b8');
   const pillar=new T.Mesh(new T.BoxGeometry(.061,.061,1),shell.material);
   const start=new T.Vector3(a*b,H,end),finish=new T.Vector3(a*w*.44,.76,end+s*lean);
   pillar.position.lerpVectors(start,finish,.5);pillar.scale.z=start.distanceTo(finish);pillar.lookAt(finish);body.add(pillar);
  }
  p('box',s*(a+b)/2,.76+rise*.5,mid,.072,Math.hypot(rise,a-b),.125,metal,0,0,s*Math.atan2(a-b,rise));
  p('box',s*(w*.5-.069),.815,mid,.082,.046,rear-front+.23,chrome);
  p('box',s*(w*.5+.062),.947,front+.18,.26,.119,.182,metal);
  p('box',s*w*.498,.717,mid-.14,.043,.039,.249,chrome);
  for(let z of [-L*.319,L*.319]){
   p('round',s*w*.471,.347,z,.697,.256,.697,'#141920',0,0,Math.PI/2);
   p('round',s*(w*.471+.135),.347,z,.468,.025,.468,chrome,0,0,Math.PI/2);
   p('round',s*(w*.471+.15),.347,z,.33,.026,.33,metal,0,0,Math.PI/2);
   for(let j=0;j<5;j++)p('box',s*(w*.471+.17),.347,z,.021,.41,.027,chrome,j*Math.PI/5);
  }
 }
 if(coupe){for(let j of [-1,1])p('box',j*.38,.846,-1.37,.124,.012,.71,metal);p('box',0,.976,1.87,1.8,.078,.231,metal);for(let x of [-.55,.55])p('box',x,.889,1.87,.06,.147,.122,metal);}
 if(van)for(let x of [-.56,.56])p('box',x,H+.16,0,.063,.093,3.8,metal);
 // Door hinge at the front edge of the cabin. The driver moves sideways into the seat.
 const hinges=[];
 for(const side of [-1,1]){
   const hinge=new T.Group();hinge.position.set(side*(w*.5+.01),.63,front+.12);body.add(hinge);
   const door=new T.Mesh(new T.BoxGeometry(.061,.48,1.31),shell.material);door.position.z=.655;hinge.add(door);
   const trim=new T.Mesh(new T.BoxGeometry(.072,.035,1.32),new T.MeshLambertMaterial({color:chrome}));trim.position.set(0,.219,.655);hinge.add(trim);
   hinges.push(hinge);
 }
 batch.end();return hinges;
}
export function fleet(scene,app){
 const doors=[];
 const meshes=types.map((_,i)=>{const root=new T.Group();scene.add(root);doors.push(vehicle(new Batch(root),i));return root});
 let current=-1,speed=0,turn=0,obstacles=[];
 function sync(p=app.t.player){meshes.forEach((root,i)=>{
    const c=app.t.cars[i];root.position.set(near(c.x,p.x),0,near(c.z,p.z));root.rotation.y=c.r;
    root.visible=i===current||dist(c,p)<44;
 });}
 function build(){
  current=-1;speed=turn=0;app.t.cars??=starts.map(([x,z,r])=>({x,z,r}));sync();obstacles=[];
  for(let z of [0,20,-19.35])for(let x of [-40,-26,-12,12,26,40])for(let s of [-1,1])if(z>=0||s===-1)obstacles.push({x:x+3.1,z:z+s*(z<0?3.03:2.55)});
  for(let x of [-5,5])for(let z of [-14,-6,6,14,26,34])obstacles.push({x,z});
  for(let x of [-43,-36,-29,-22,-15,-8,8,15,22,29,36,43]){obstacles.push({x,z:-23.25});if(x%2===0)obstacles.push({x,z:3.24});else for(let z of [16.8,23.2])obstacles.push({x,z});}
 }
 function allowed(c){
  for(const m of [-1.17,0,1.17]){
    const x=wrap(c.x+m*Math.sin(c.r)),z=wrap(c.z+m*Math.cos(c.r)),q={x,z};
    if(!land(x,z,1.04)||solid(x,z,1.04)||blocked(x,z,1.13,1.26))return false;
    if(obstacles.some(o=>Math.hypot(cell(o.x-x),cell(o.z-z))<.995)||app.t.props.some(o=>dist(o,q)<1.18))return false;
    if(app.t.cars.some((o,j)=>j!==current&&[-1.1,0,1.1].some(a=>Math.hypot(wrap(x-o.x-a*Math.sin(o.r)),wrap(z-o.z-a*Math.cos(o.r)))<1.91)))return false;
  }
  return true;
 }
 function step(dt,x,z,brake){
   const [max,acc,steer]=specs[current],c=app.t.cars[current];
   speed=clamp(speed-z*acc*dt*(speed*z>0?2.45:1),-max*.46,max);
   if(brake||Math.abs(z)<.08)speed=Math.sign(speed)*Math.max(0,Math.abs(speed)-dt*(brake?18:2.75));
   turn+=(x-turn)*Math.min(1,dt*9);
   const steps=Math.max(1,Math.ceil(Math.abs(speed*dt)/.28));
   for(let j=0;j<steps;j++){
    const r=c.r-turn*steer*clamp(speed/4,-1,1)*dt/steps;
    const next={x:wrap(c.x-Math.sin(r)*speed*dt/steps),z:wrap(c.z-Math.cos(r)*speed*dt/steps),r};
    if(!allowed(next)){speed=0;break;}Object.assign(c,next);
   }
   Object.assign(app.t.player,{x:c.x,z:c.z});sync();return c.r;
 }
 function spot(i){
   const c=app.t.cars[i],co=Math.cos(c.r),si=Math.sin(c.r);
   for(const b of [0,.92,-.92,1.88,-1.88,2.52,-2.52])for(const a of [-1.65,1.65,-1.29,1.29,-2.14,2.14,0]){
     if(!a&&Math.abs(b)<2.5)continue;
     const x=wrap(c.x+co*a+si*b),z=wrap(c.z-si*a+co*b);
     if(free(x,z)&&walk(x,z)&&!app.t.props.some(p=>dist(p,{x,z})<.47))return {x,z};
   }
 }
 function leave(){
   if(current<0)return true;
   if(Math.abs(speed)>1.05)return false;
   const q=spot(current);if(!q)return false;
   Object.assign(app.t.player,q);current=-1;speed=0;return true;
 }
 function walk(x,z){
    return !obstacles.some(o=>Math.hypot(cell(x-o.x),cell(z-o.z))<.33)&&!app.t.cars.some(c=>{
        const a=wrap(x-c.x),b=wrap(z-c.z);
        return Math.abs(a*Math.cos(c.r)-b*Math.sin(c.r))<1.04&&Math.abs(a*Math.sin(c.r)+b*Math.cos(c.r))<2.14;
    });
 }
 return {build,step,leave,sync,walk,spot,detach(){current=-1;speed=turn=0;},hinge(i,s,t){doors[i][s>0?1:0].rotation.y=s*t*1.03;},enter(i){current=i;turn=speed=0;const {x,z,r}=app.t.cars[i];Object.assign(app.t.player,{x,z});return r;},get index(){return current},get speed(){return speed},brake(){speed=turn=0}};
}
