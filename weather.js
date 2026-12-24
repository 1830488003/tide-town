import {plazaShader} from './plazas.js';
import * as T from './three.js';
const noise=`
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
`;
export function weather(world,renderer){
 const atlas={value:0},time={value:0},day={value:1},gold={value:0},sunDir={value:new T.Vector3()},light={atlas,time,day,gold,sunDir};
 const sky=new T.Mesh(new T.SphereGeometry(82,48,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:light,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float day,gold,time;uniform vec3 sunDir; varying vec3 dir;${noise}
 void main(){vec3 v=normalize(dir);float h=max(v.y,0.);float s=clamp(dot(v,sunDir),0.,1.);
 vec3 top=mix(vec3(.006,.013,.055),vec3(.028,.22,.53),day);
 vec3 haze=mix(vec3(.07,.08,.19),vec3(.85,.91,.94),day);haze=mix(haze,vec3(1.,.41,.165),gold*.96);
 vec3 sky=mix(haze,top,pow(smoothstep(-.04,.83,h),.56));vec2 uv=v.xz/(h+.15)*vec2(2.,4.)+time*.003;
 float clouds=smoothstep(.55,.83,.57*grain(uv)+.27*grain(uv*2.7)+.16*grain(uv*7.));
 sky=mix(sky,mix(haze,vec3(1.),.26),clouds*smoothstep(0.,.26,h)*.82);
 sky+=vec3(1.,.665,.36)*(pow(s,14.)*.34+pow(s,250.)*.82+smoothstep(.99934,.99966,s)*1.8)*day;
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`}));world.add(sky);
 const rt=new T.WebGLRenderTarget(512,288,{generateMipmaps:false});const mirror=new T.PerspectiveCamera(),proj={value:new T.Matrix4()},reflect={value:rt.texture};
 const surface=new T.MeshLambertMaterial();surface.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{...light,proj,reflectMap:reflect});
 shader.vertexShader='varying vec3 wp;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nwp=(modelMatrix*vec4(transformed,1.)).xyz;');
 shader.fragmentShader='varying vec3 wp;uniform sampler2D reflectMap;uniform mat4 proj;uniform float time,day,gold,atlas;\n'+noise+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 uv=mod(wp.xz+48.,96.)-48.;vec2 q=abs(uv);float grit=hash(floor(uv*160.));float speckle=grain(q*8.);float clouds=grain(q*.78);
 vec2 origin=wp.xz-uv;
 vec2 district=mod(origin+144.,288.)-144.;
 vec2 flatUV=uv;
 float sweep=3.05*sin((uv.x+district.x)*.0872664626+district.y*.027)+1.12*cos((uv.x+district.x)*.196349541);
 for(int j=0;j<4;j++){
   float blend=clamp(min((flatUV.y+19.)/13.,(39.-flatUV.y)/12.),0.,1.);
   flatUV.y=uv.y-sweep*blend;
   flatUV.x=uv.x-blend*3.65*sin((flatUV.y+district.y)*.065449847+.65+district.x*.017)*cos(flatUV.x*.032724923);
 }
 q=abs(flatUV);
 float dx=min(min(abs(q.x-19.),abs(q.x-33.)),abs(q.x-48.));
 float dz=min(min(q.y,abs(flatUV.y-39.5)),min(abs(flatUV.y-20.),abs(flatUV.y+19.35)));
 float rw=uv.y< -14.&&uv.y> -24.?3.:flatUV.y>10.?1.85:2.45;
 bool channel=uv.y< -26.2||uv.y>42.6;
 vec2 city=mod(wp.xz+144.,288.)-144.;
 bool terrace=false,spur=false;
 vec3 garden=vec3(.5);
 if(channel){
    ${plazaShader}
 }
 bool sea=channel&&!terrace&&!spur&&dx>2.65&&q.x>4.65;
 bool coast=(uv.y< -22.4||uv.y>42.1)&&!channel;
 float alley=q.x>40.||channel?1.88:1.32;
 bool road=(dz<rw||dx<alley||q.x<3.86)&&!sea;
 vec3 albedo=vec3(.55,.484,.413);
 if(road){
    albedo=vec3(.077,.086,.102)*(.54+grit*.43+speckle*.36+clouds*.42);
    bool lane=dz<rw&&dx>2.&&q.x>4.1;
    if(lane&&(dz<.045&&fract(uv.x*.3125)>.44||abs(dz-rw+.19)<.04))albedo=vec3(.825,.74,.57);
    if(dz>rw&&((q.x>40.&&dx<.043&&fract(uv.y*(37./96.))>.55)||abs(q.x-.082)<.032))albedo=vec3(.92,.56,.11);
    if(!channel&&dz>rw+.22&&dz<rw+1.23&&(q.x<3.5||dx<1.6)&&fract(uv.x*1.36)>.39)albedo=vec3(.78,.765,.69);
    if(dx<alley&&q.x<40.&&!channel&&dz>rw)albedo=mix(vec3(.32,.27,.23),vec3(.44,.39,.34),step(.06,fract(flatUV.y*2.4)))*(.9+.15*grit);
    if(dz<1.93&&q.x>4.1&&q.x<5.4&&fract(uv.y*1.44)>.39)albedo=vec3(.8,.78,.7);
    if(dz>rw&&abs(q.x-3.63)<.055)albedo=vec3(.91,.859,.674);
 }else if(!sea){
    vec2 grid=fract(uv*(coast?vec2(3.9,.45):vec2(1.25,1.25)));
    if(terrace){
        albedo=mix(garden,vec3(.8,.72,.61),.23+.23*step(.5,fract(uv.x*.5+uv.y*.5)));
        grid=fract(uv*vec2(1.,2.));
    }
    if(!terrace&&!coast&&dz>rw+1.12&&dx>alley+1.02&&q.x>5.&&grain(wp.xz*.12)>.45)albedo=vec3(.225,.347,.151);
    if(coast)albedo=vec3(.42,.215,.112);
    albedo*=.77+grit*.12+clouds*.13+.137*hash(floor(uv*1.25));
    albedo*=.7+.3*smoothstep(.0,.034,min(grid.x,grid.y));
 }
 if(atlas>.5 && road){
    bool stone=(district.x< -48. && district.y< -48.) || (abs(district.x)<48. && district.y>48.) || (district.x>48. && abs(district.y)<48.);
    if(district.y< -48. && abs(district.x)<48.){
       float arc=abs(fract(length(uv*vec2(.75,1.))*.31)-.5);
       albedo=mix(vec3(.135,.095,.075)*(.74+.32*grit),vec3(.62,.31,.095),1.-smoothstep(.007,.023,arc));
    }else if(stone){
       vec2 paver=uv*vec2(.74,1.41);
       paver.x+=.5*mod(floor(paver.y),2.);
       vec2 seam=abs(fract(paver)-.5);
       vec3 stoneTint=district.y>48.?vec3(.235,.316,.298):district.x>48.?vec3(.242,.219,.289):vec3(.315,.276,.241);
       albedo=stoneTint*(.69+.27*hash(floor(paver))+.11*grit+.17*speckle)*mix(1.,.68,smoothstep(.466,.49,max(seam.x,seam.y)));
    }else if(district.y>48.){
       albedo=mix(vec3(.32,.195,.091),vec3(.415,.29,.177),clouds)*(.78+.22*grit);
       if(channel)albedo*=.63+.37*smoothstep(0.,.06,fract(uv.y*2.4));
    }else if(district.x>48. && district.y< -48. && (abs(dz-rw+.25)<.065||abs(q.x-3.47)<.057))albedo=vec3(.05,.9,1.);
 }
 diffuseColor.rgb=albedo;
 `).replace('#include <opaque_fragment>',`
 vec4 mp=proj*vec4(wp,1.);vec2 st=mp.xy/mp.w*.5+.5;
 float grazing=pow(1.-clamp(normalize(cameraPosition-wp).y,0.,1.),2.);
 if(sea){
    vec2 seaUV=vec2(uv.x,uv.y>42.6?uv.y-96.:uv.y);
    float wave=grain(seaUV*vec2(.61,2.77)+vec2(time*.31,time*.49))+.34*grain(seaUV*vec2(2.,11.)-time*.41);
    vec3 reflection=texture2D(reflectMap,clamp(st+vec2((wave-.6)*.051,wave*.068),.002,.998)).rgb;
    outgoingLight=mix(vec3(.021,.235,.259)*(.3+.81*day)*(.36+wave),reflection,.16+.52*grazing);
    outgoingLight+=smoothstep(1.02,1.31,wave)*vec3(.45,.53,.44)*day;
 }else if(road){
   vec2 ripple=vec2(speckle-.5,speckle+grit*.17-.59)*vec2(.005,.021);
   float wet=.11+.58*smoothstep(.41,.82,clouds*.7+speckle*.3);
   vec3 reflection=texture2D(reflectMap,clamp(st+ripple,.001,.999)).rgb;
   if(atlas>.5 && (district.y>48. || district.x< -48. && district.y< -48.))wet*=.09;
   outgoingLight=mix(outgoingLight,reflection,wet*(.043+.48*grazing));
 }
 #include <opaque_fragment>`);
 };
 const ground=new T.Mesh(new T.PlaneGeometry(330,330),surface);ground.rotation.x=-Math.PI/2;ground.position.y=-.018;ground.receiveShadow=true;world.add(ground);
 const look=new T.Vector3();let dirty=true;
 function update(camera,t,d,dt,low,frame){
   ground.position.x=camera.position.x;ground.position.z=camera.position.z;time.value+=dt;day.value=d;gold.value=Math.min(1,Math.max(0,1-Math.abs(d-.47)*2.1));
   sunDir.value.set(t<720?1:-1,.08+.47*d,-.37).normalize();sky.position.copy(camera.position);sky.scale.setScalar(camera.far*.985/82);
   if(!dirty&&frame%(low?9:4)!==0)return;
   dirty=false;mirror.copy(camera,false);look.set(0,0,-1).applyQuaternion(camera.quaternion);look.y*=-1;mirror.position.y*=-1;mirror.up.set(0,-1,0);mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld();proj.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   ground.visible=false;renderer.setRenderTarget(rt);renderer.render(world,mirror);renderer.setRenderTarget(null);ground.visible=true;
 }
 return {update,setAtlas(v){atlas.value=v?1:0;dirty=true},refresh(){dirty=true}};
}
