import * as T from './three.js';
import {curve,rgb,mixHex} from './shapes.js';

// Hair is built in head-local millimetres. A single surface description feeds
// both the skinned street mesh and the close-up, with different sample counts.
export const hairTones=['#c83451','#20757c','#f1c379','#495994','#ee87aa','#738b62','#714553','#b18273','#e1e6fa','#403955','#8652a5','#84c0e6'];
const {sin,cos,abs,PI,round,max,min,pow}=Math,TAU=2*PI;
const clamp=x=>min(1,max(0,x));
const V=(...p)=>new T.Vector3(...p);
const hairMaterial=new T.ShaderMaterial({
 side:T.DoubleSide,vertexColors:true,
 vertexShader:`
 attribute vec3 flow;
 varying vec3 vFlow,vDye,vN,vEye,vLocal;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   vFlow=flow; vDye=color; vN=normalMatrix*normal; vEye=-p.xyz; vLocal=position;
   gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 varying vec3 vFlow,vDye,vN,vEye,vLocal;
 void main(){
    vec3 N=normalize(vN),E=normalize(vEye);
    if(dot(N,E)<0.) N=-N;
    vec3 P=vLocal;
    float rim=1.-max(0.,dot(N,E));
    float x=vFlow.x, t=vFlow.y, id=vFlow.z;
    float lit=dot(N,normalize(vec3(-.48,.83,.59)));
    float light=smoothstep(-.13,.05,lit)*.4+smoothstep(-.3,.94,lit)*.6;
    vec3 c=vDye;
    if(id>=0.){
      float tip=smoothstep(.66,1.,t);
      float ink=smoothstep(.7,.97,abs(x));
      float streak=sin(14.*x+id+3.*t)*.025+.025*cos(25.*x-id);
      float soft=smoothstep(-90.,145.,P.y);
      c*=mix(vec3(.52,.43,.68),vec3(1.07,1.05,1.08),light*.55+soft*.45+streak);
      c=mix(c,c*vec3(.8,.69,1.14)+vec3(.026,.011,.045),tip*.82);
      // A common arc across the crown, broken into wedges on individual locks.
      float band=P.y-91.+.0016*P.x*P.x-6.*sin(.018*P.x+id*.41)-4.*x;
      float span=2.+8.*max(0.,1.-abs(x+.27*sin(id))*1.65);
      float shine=(1.-smoothstep(span*.6,span+1.4,abs(band)))*(.65+.35*sin(8.*id+4.*x));
      shine+=.42*(1.-smoothstep(1.,3.,abs(band-14.)))*(1.-smoothstep(.06,.22,abs(x-.24)));
      float sheen=exp(-.0015*band*band)*.16;
      float gloss=(sheen+.34*shine)*smoothstep(-.33,.45,lit)*(1.-ink);
      c+=gloss*(vec3(.18,.15,.23)+.64*vDye);
      c+=vec3(.085,.105,.17)*pow(rim,3.)*max(0.,N.x+.3);
      c*=1.-.52*ink-.23*smoothstep(.79,.97,rim);
    }else c*=.71+.35*light;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
 }`
});
export function hairMesh(cut,hue,glasses,level="portrait"){
 const {pos,dyes,indices,flow}=comb(cut,hue,level!=="far",glasses,level==="near");
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Uint8BufferAttribute(dyes,3,true));
 g.setAttribute('flow',new T.Float32BufferAttribute(flow,3));
 g.setIndex(indices);g.computeVertexNormals();
 return new T.Mesh(g,hairMaterial);
}
export function comb(cut,hue,fine=false,glasses=false,medium=false){
 const variant=Math.floor(cut/20);cut%=20;
 const pos=[],dyes=[],indices=[],flow=[];
 const tone=hairTones[hue],base=rgb(tone),shadow=rgb(mixHex(tone,'#251739',.38));
 const gold=rgb('#ffd28b'),ribbon=rgb('#362845');
 const alt=rgb(mixHex(tone,'#c5afec',hue===9?.066:.085));
 let serial=0;
 function patch(n,m,paint,row,wrap=true,cloth=false){
    if(medium){n=max(wrap?4:2,round(n*.68));m=max(1,round(m*.54))}
    const start=pos.length/3,stride=wrap?n:n+1,id=cloth?-1:serial++;
    for(let j=0;j<=m;j++){
      const t=j/m,point=row(t);
      for(let i=0;i<stride;i++){
        const [x,y,z,r=0,k=1]=point(i/n);
        pos.push(x,y,z);
        const q=255*k;
        dyes.push(min(255,round(paint.r*q)),min(255,round(paint.g*q)),min(255,round(paint.b*q)));
        flow.push(r,t,id);
        if(j&&i<n){
          const a=start+(j-1)*stride+i,b=i===stride-1?a-i:a+1;
          indices.push(a,b,b+stride,a,b+stride,a+stride);
        }
      }
    }
 }
 // Closed lenticular cross sections. The broad axis stays perpendicular
 // to the path even when a lock curls around the ears or back.
 function lock(points,angle=0,paint=base,thick=.46,small=false,cloth=false){
    if(!fine&&small)return;
    const n=fine?(small?6:10):5, last=points.length-1;
    let axis;
    patch(n,last*(fine?(small?2:points.length>24?2:4):1),paint,t=>{
       const h=t*last,[x,y,z,width]=curve(points,h),w=max(.17,width);
       const [a,b,c]=curve(points,max(0,h-.015)),[A,B,C]=curve(points,min(last,h+.015));
       const tangent=V(A-a,B-b,C-c).normalize();
       const normal=V(sin(angle),0,cos(angle));
       let side=normal.clone().cross(tangent);
       if(side.lengthSq()<.006)side=(axis||V(1,0,0)).clone();
       if(axis&&axis.dot(side)<0)side.negate();
       axis=side.normalize();
       const out=tangent.clone().cross(axis).normalize(),d=w*thick;
       return u=>{
         const r=sin(TAU*u),v=cos(TAU*u),s=r*w,l=d*v;
         return [x+s*axis.x+l*out.x,y+s*axis.y+l*out.y,z+s*axis.z+l*out.z,r,1-.15*abs(r)+.03*v];
       };
    },true,cloth);
 }
 const pair=[-1,1],hat=[4,9,14,19].includes(cut);
 const length=({1:321,3:262,9:375,10:169,11:641,14:144,18:547,19:119})[cut];
 const wave=({3:31,8:19,9:16,18:36})[cut]||0;
 const cropped=[0,4,5,8,15].includes(cut);
 const part=[0,35,-28,44,-15][variant]+[-19,-39,8,29,38,54,-27,1,29,-48,0,0,-12,-26,39,33,18,-56,-30,18][cut];
 const side=(s,pts,...rest)=>lock(pts.map(([x,...v])=>[s*x,...v]),...rest);
 // Foundation tucked behind the fringe. The nape follows the skull.
 patch(fine?64:18,fine?22:7,shadow,t=>u=>{
    const a=TAU*u,ca=cos(a),start=-.12+.66*ca+.03*cos(a*2);
    const b=start+(PI/2-start)*t,c=cos(b),k=1+.009*sin(14*a+1.7*t);
    return [141*sin(a)*c*k,18+155*sin(b),-10+158*ca*c*k,.1,.89+.09*sin(a*12+t*3)];
 });
 // Layered crown and nape. Long styles fan away from the neck, then
 // regroup at different lengths. Short styles break up the silhouette.
 const count=fine?17:11;
 for(let i=0;i<count;i++){
    const u=i/(count-1),a=1.16+u*(TAU-2.32),sa=sin(a),ca=cos(a),s=Math.sign(sa);
    const wavePhase=sin(a*5),v=cos(i*2.46),sideAmt=abs(sa);
    const r=fine?23:32,pts=[];
    for(const [y,w,h,q] of [[182,36,41,.45],[156,81,98,1],[99,119,138,1.14],[30,133,155,1.13],[-34,126,143,1.09]]){
       const b=a+.11*(1-y/190)*sin(a*2)+.14*y/190;
       pts.push([sin(b)*w+part*.45*clamp(y/170),y,cos(b)*h-11,r*q]);
    }
    if(length){
       const end=length*(.96+.085*v-.095*sideAmt),loops=length>420?8:5;
       for(let j=1;j<=loops;j++){
          const t=j/loops,f=sin(t*PI*.65),curl=wave*sin(t*length*.024+wavePhase)*f;
          const bob=cut===10||cut===14||cut===19;
          const x=sa*(131+(bob?-13:31)*f+curl+14*v*t*t+(bob?-10:13)*pow(t,4));
          const z=-15+ca*146-(bob?5:65)*f-(bob?-19:length>400?47:18)*t+wave*cos(t*length*.024+a)*f*.64;
          pts.push([x,-34-(end-34)*t,z,r*1.48*(1-t**4)]);
       }
    }else{
       const fall=cropped?124:117,flip=(cropped?19:2)*sideAmt;
       pts.push([sa*(116+flip*.49),-76+18*sideAmt,-12+ca*132,r*.86],
         [sa*(85+flip*1.96+18*v),-fall+36*sideAmt+14*v,-36+ca*(97+15*v),.2]);
    }
    lock(pts,a,i%3===0?shadow:base,.57);
    if(fine&&i%3===0)lock(pts.slice(2).map(([x,y,z,w],j)=>[x+sa*(15+j*1.2),y+v*7,z+ca*17,w*.097]),a,alt,.54,true);
 }
 // Raised temple layers and swept tips, separate from the long curtain.
 for(const s of pair){
    const flare=(cropped?17:cut===3||cut===18?17:4);
    const end=cropped?73:106;
    for(let j=0;j<4;j++){
       const q=j*.42,back=44*j;
       side(s,[[s*part*.56,181,2,9],[85,159,61-back*.52,29],[125,105,72-back,29],
         [137+2*sin(j),24,64-back,24],[131+flare*.25,-16-9*j,53-back,17],
         [116+flare*(1.1+.59*cos(4*j)),-end+33*cos(j*4)+14*j,36-back,0]],s*(.88+q),j%2?base:shadow,.51);
    }
 }

 // Each fringe groups locks by their root, bend and tip. The intervals
 // deliberately vary in width and overlap. Tip heights are relative to eyes.
 const bangs=[
 [[-93,-96,-117,29],[-64,-70,-84,5],[-42,-49,-26,31],[-14,-33,-9,-4],[12,9,35,28],[45,51,41,10],[73,82,116,19],[98,118,142,38]],
 [[-91,-109,-110,-19],[-61,-73,-93,21],[-33,-43,-75,38],[-4,-12,11,6],[31,22,78,31],[62,76,110,-17],[98,114,112,-68]],
 [[-94,-109,-106,0],[-58,-76,-98,36],[-24,-28,-56,56],[2,-11,12,6],[33,45,89,43],[72,90,109,4],[101,116,111,-49]],
 [[-92,-117,-148,25],[-57,-65,-85,7],[-28,-57,-111,17],[4,-15,-34,27],[28,18,45,5],[61,83,122,21],[92,114,106,-59]],
 [[-89,-107,-132,10],[-61,-82,-70,26],[-34,-37,-84,16],[1,-22,-28,0],[28,21,34,21],[58,75,99,41],[90,117,106,-12]],
 [[-98,-116,-142,8],[-69,-97,-85,-43],[-44,-71,-106,10],[-11,-34,-79,-15],[24,-2,-36,17],[54,63,100,60],[93,119,112,-24]],
 [[-93,-116,-120,11],[-60,-71,-104,36],[-28,-34,-71,59],[1,14,60,39],[36,56,96,14],[71,91,122,31],[98,119,107,-36]],
 [[-95,-105,-108,-4],[-63,-66,-89,25],[-34,-40,-24,19],[-6,-20,-4,36],[18,12,6,11],[44,46,78,26],[72,87,90,16],[101,113,121,-9]],
 [[-95,-108,-146,47],[-68,-86,-79,1],[-38,-61,-31,28],[-6,-27,-7,10],[24,13,57,33],[54,73,72,14],[85,117,137,36]],
 [[-96,-107,-96,-21],[-62,-70,-106,25],[-33,-23,7,4],[3,23,70,10],[35,50,102,27],[72,96,106,-11],[99,119,94,-86]],
 [],[[-98,-118,-112,-62],[-66,-85,-101,-8],[-36,-56,-86,31],[-13,-18,-47,52],[14,12,22,7],[40,56,85,31],[71,91,108,-10],[100,113,107,-65]],
 [[-94,-117,-110,-55],[-60,-81,-98,9],[-31,-56,-89,38],[-7,-16,-32,19],[20,15,66,49],[50,64,109,19],[90,118,98,-72]],
 [[-91,-115,-98,-41],[-59,-81,-76,23],[-31,-44,-12,10],[-2,4,42,34],[29,47,33,16],[62,67,99,24],[96,119,124,-14]],
 [[-96,-118,-103,-38],[-67,-77,-108,9],[-36,-42,-73,16],[-7,-26,-19,5],[26,12,-31,32],[53,65,93,44],[91,111,126,0]],
 [],[[-99,-107,-129,30],[-72,-79,-86,6],[-45,-63,-83,24],[-16,-28,-10,13],[12,-1,6,-11],[38,49,71,26],[65,73,86,10],[97,119,108,-23]],
 [[-92,-113,-97,-29],[-62,-84,-103,25],[-27,-5,52,37],[8,41,97,30],[44,77,108,9],[75,98,106,-59],[100,125,129,-35]],
 [[-96,-118,-138,21],[-60,-84,-94,3],[-33,-54,-106,29],[-9,-6,21,-5],[20,19,69,21],[54,62,109,2],[94,118,107,-56]],
 [[-89,-99,-108,11],[-58,-66,-82,24],[-27,-36,-46,17],[6,-7,-12,2],[33,36,68,19],[61,75,92,8],[94,114,91,-69]]
 ][cut];
 if(cut===10)for(let i=-5;i<=5;i++)bangs.push([i*20,i*20,i*21+3*sin(i),abs(i)===5?-25:26+4*cos(4*i)]);

 for(const [i,[x,m,end,y]] of bangs.entries()){
    const b=part*.57+x*.46,h=hat?152:187+4*cos(i*3),w=cut===10?14:23+5*sin(i*4+cut);
    const z=(a,b)=>b-.0034*a*a;
    const pts=[[part*.63+x*.24,h-4,14,6],[b,h-14,z(b,85),w*.88],
      [x,hat?107:123,z(x,134),w*1.09],[m,78,z(m,159),w],
      [m*.67+end*.33,30+y*.65,z(m,155),w*.55],[end,y,z(end,147),.24]];
    if(cut===10&&abs(x)<96){pts[4][1]=y+5;pts[4][3]=w*.91}
    for(let j=1;j<pts.length;j++){
       const t=j/5,q=pts[j];
       const dx=[0,31*t,18*sin(5*t+i),-45*t*t,13*sin(i*2+t)][variant];
       const x0=q[0];q[0]+=dx;q[2]+=.0034*(x0*x0-q[0]*q[0]);
       q[1]+=[0,8,17*cos(i*2),13,9*sin(i)][variant]*t;
    }
    if(glasses)for(const p of pts)if(p[1]<50)p[2]+=15;
    lock(pts,x*.005,variant===1&&i===2?rgb(mixHex(tone,'#ffe7cd',.73)):i%4===2?alt:base,.41);
    if(i%2===0)lock(pts.slice(1).map(([x,y,z,w],j)=>[x+w*.7+3*j,y-(j===4?7:0),z+w*.35,1.8*(j===4?.12:1)]),x*.005,alt,.48,true);
 }
 if(cut===15)for(const s of pair)for(let i=0;i<6;i++){
   const x=i*18+7;
   side(s,[[x,112-i*6,104-i*6,4],[x+9,148-9*i,121-i*7,20],[x+17,198-i*12,71,24],[x+19,194-10*i,-24,25],[x*1.2,143-i*11,-114,19],[x+43,77-i*10,-158,0]],s*.38,base,.54);
 }
 // Face-framing pieces, longer sidelocks, flicks and loose flyaways.
 const ends=[[52,44],[196,232],[112,68],[232,164],[57,45],[94,58],[151,103],[125,117],[93,75],[268,299],[151,148],[362,399],[157,118],[137,160],[122,154],[27,33],[115,98],[87,219],[317,353],[198,145]][cut];
 for(const s of pair){
   const len=ends[s<0?0:1]*[1,.7,1.25,s<0?.6:1.45,1.2][variant],curl=[2,3,6,8,9,12,13,17,18].includes(cut);
   const pts=[[69,149,76,11],[112,102,98,22],[121,48,93,18],[112,0,91,14]];
   for(let j=1;j<=5;j++){
      const t=j/5,w=curl?sin(t*len*.029)*18:0;
      pts.push([112+w+14*t-19*t*t+(cropped?12*t:0),-len*t,89+22*t+max(0,len*t-124)*.38+7*sin(t*6), (len>170?20:13)*(1-t**2.8)]);
   }
   side(s,pts,s*.68,base,.49);
   side(s,pts.map(([x,y,z,w],j)=>[x+11+10*sin(j*.88),y*1.09,z-4,w*.17]),s*.62,alt,.56,true);
   if([0,3,5,8,18].includes(cut)){
      side(s,[[39,181,37,1],[100,157,38,7],[143,88,30,8],[155,50,20,3],[163,52,16,0]],s*.7,base,.67,true);
      side(s,[[103,124,-41,16],[143,74,-38,23],[147,14,-56,12],[164,1,-78,0]],s*1.4,base,.6);
   }
 }
 // Conform all crown layers to one round volume. Project along the
 // radius to preserve the part and the direction of the bangs. Leave
 // the ends, ties, flyaways and headwear free to break the silhouette.
 for(let k=0;k<pos.length;k+=3){
    const x=pos[k],y=pos[k+1],z=pos[k+2]+9;
    if(y<=-47)continue;
    const a=clamp((y+47)/84),blend=a*a*(3-2*a);
    const radius=Math.hypot(x/154,(y-19)/160,z/169);
    const limit=radius>1?1+.18*(radius-1):radius;
    const scale=1+blend*(limit/max(radius,.001)-1);
    pos[k]=x*scale*(1+.018*Math.exp(-((y-12)**2)/4300));
    pos[k+1]=19+(y-19)*scale;
    pos[k+2]=z*scale-9;
 }
 if(variant)for(const s of pair){
   if(variant===2)for(let j=0;j<4;j++)side(s,[[64,121,-26,6],[118,119-j*25,-50,23],[155,98-j*34,-63,19],[190-8*j,112-j*42,-75,0]],s*.72,base,.51);
   if(variant===3&&s===1)for(let j=0;j<3;j++)side(s,[[75,109,-43,12],[115,69,-100,31],[159,6,-111,33],[174,-113-j*18,-94,31],[144,-213-j*26,-66,24],[186,-264-j*26,-51,0]],.5,j===1?alt:base,.66);
   if(variant===4)for(let j=0;j<3;j++)side(s,[[89,104,77,11],[132,19,81,23],[143,-99,90,19],[148,-150,104,15],[153+j*11,-221,122,25],[174+j*12,-328+j*34,138,0]],.4,j===2?alt:base,.49);
   if(variant===4)side(s,[[148,-142,102,20],[149,-159,107,20]],0,gold,1,false,true);
 }
 // Secondary wisps leave the dome below the widest point.
 for(const s of pair){
    if([0,3,5,8,18].includes(cut)){
       const y=18*sin(cut*2+s);
       side(s,[[96,116,31,4],[132,72,54,11],[143,24,48,10],[150,-13+y,30,7],[174,-28+y,18,0]],s*1.12,base,.44);
       side(s,[[115,61,39,2],[145,14,54,4],[150,-24,39,4],[159,-58+y,29,0]],s*.85,alt,.53,true);
       side(s,[[113,45,12,4],[129,-17,25,18],[135,-54,11,13],[158,-79+y,-3,0]],s*1.05,base,.51);
    }
    if([1,9,11,18].includes(cut)){
      side(s,[[126,31,54,7],[132,-60,26,21],[144,-135,-14,16],[166,-216,-22,12],[157,-273,21,0]],s*1.1,alt,.65);
    }
 }
 if([0,2,3,6,7,8,12,16,18].includes(cut)){
   const s=cut%2?1:-1,q=(cut%3)*5;
   side(s,[[12,158,38,6],[8,183,22,5],[35,203+q,18,4],[67,202+q,14,2],[82,186+q,8,0]],0,base,.6);
   side(s,[[12,162,22,5],[-9,186,16,4],[-32,187,18,2],[-46,178,0,0]],0,alt,.6,true);
 }
 // Rosette buns are wrapped with diagonal sections, not separate spheres.
 function bun(x,y,z,r){
   patch(fine?46:12,fine?21:7,base,t=>u=>{
     const a=TAU*u,b=PI*(t-.5),w=cos(b)*r,phase=a*9+b*5,k=1+.05*cos(phase);
     return [x+w*sin(a)*k,y+r*sin(b)*.91,z+w*cos(a)*k,.82*sin(.5*phase),.84+.14*cos(phase)];
   });
   for(const s of pair)lock([[x+s*r*.84,y+r*.23,z,6],[x+s*r*1.02,y+.08*r,z+21,8],[x+s*r*.7,y-r*.57,z+r*.63,9],[x,y-r*.9,z+r*.59,0]],0,alt,.59,true);
 }
 if(cut===2)bun(6,177,-79,72);
 if(cut===12)bun(-31,146,-111,82);
 if(cut===17)bun(20,-66,-142,86);
 if(cut===7)for(const s of pair)bun(s*135,121,-48,61);
 if(cut===6||cut===16)for(const s of cut===6?[1]:pair){
   const twin=cut===16;
   const count=fine?9:5;
   for(let j=0;j<count;j++){
     const a=TAU*j/count,c=cos(a),b=sin(a),r=fine?25:31;
     side(s,twin?[[111,108,-51,14],[157+18*c,123+13*b,-69,r],[196+34*c,78,-87+32*b,r*1.25],[209+41*c,-54,-112+39*b,r*1.33],[195+42*c,-191,-154+35*b,r*1.17],[211+51*c,-338+25*b,-191+34*b,r*.76],[258+60*c,-430+69*b,-163+41*b,0]]:
       [[0,126,-92,22],[10+24*c,179+22*b,-166,r],[44+43*c,164+38*b,-246,r*1.44],[107+60*c,62,-297+51*b,r*1.62],[137+59*c,-98,-306+51*b,r*1.43],[95+53*c,-266,-345+38*b,r],[121+49*c,-404+32*b,-366+36*b,r*.6],[203+49*c,-459+48*b,-360+29*b,0]],
       s*a,j%3?base:alt,.8);
   }
   side(s,twin?[[137,148,-45,12],[158,124,-38,16],[172,90,-56,9]]:[[5,200,-158,15],[25,177,-169,32],[21,144,-162,23]],0,ribbon,1,true,true);
 }
 if(cut===13)for(const s of pair){
   for(let j=0;j<3;j++){
     const strand=[];
     for(let i=0;i<=32;i++){
       const t=i/32,a=TAU*(3*t+j/3),r=1-.48*t;
       strand.push([117+64*sin(t*2.3)+22*r*cos(a),43-t*398,4+198*sin(t*1.51)+22*r*sin(2*a),26*r]);
     }
     side(s,strand,0,j===0?alt:j===1?base:shadow,.87);
   }
   side(s,[[165,-350,203,14],[173,-372,213,29],[190,-407,206,20],[218,-422,168,0]],0,base,.87);
   side(s,[[166,-337,198,29],[166,-354,202,28]],0,gold,1,false,true);
 }
 if(hat){
   const hatColor=rgb(({4:'#313b6a',9:'#453560',14:'#9e334f',19:'#40376c'})[cut]);
   if(cut===19){
     const shell=(u,t,e=0)=>{
       const a=(u-.5)*PI*1.52,r=1+.075*sin(PI*t);
       const roof=cos(a),drape=1-roof;
       return [(179+e)*r*sin(a),-19+(229+e)*roof+21*sin(PI*t)-48*t*t-46*drape*t,100-352*t+70*roof-35*drape*t,0,.87+.1*cos(13*a)];
     };
     patch(fine?56:18,12,hatColor,t=>u=>shell(u,t),false,true);
     patch(fine?56:18,1,gold,t=>u=>shell(u,.019+.018*t,2),false,true);
     patch(fine?56:18,3,hatColor,t=>u=>{const p=shell(u,1);return [p[0]*(1-t),p[1]*(1-t)-228*t,p[2]-24*t]},false,true);
   }else{
     const tilt=cut===14?-.24:cut===9?.11:0;
     const crown=(u,t,e=0)=>{
       const a=TAU*u,r=cos(t*PI/2)*(1+(cut===14?.24:.07)*sin(PI*t));
       const x=sin(a)*r*(169+e);
       return [x-32*t*(cut===14),95+131*sin(t*PI/2)+tilt*x,-7+cos(a)*r*(192+e),0,.93+.07*cos(a*6)];
     };
     patch(fine?56:16,fine?14:5,hatColor,t=>u=>crown(u,t),true,true);
     patch(fine?56:16,1,ribbon,t=>u=>crown(u,.09*t,2),true,true);
     patch(fine?56:16,1,gold,t=>u=>crown(u,.085+.014*t,3),true,true);
     if(cut!==14)patch(fine?60:20,5,cut===9?hatColor:ribbon,t=>u=>{
       const a=cut===9?TAU*u:(u-.5)*2.28,q=cut===9?1:cos(a*1.37),x=(156+146*t*q)*sin(a);
       return [x,100+tilt*x-24*t*q+12*t*sin(a*3),-6+(178+105*t*q)*cos(a),0,.94];
     },cut===9,true);
   }
 }
 return {pos,dyes,indices,flow};
}

