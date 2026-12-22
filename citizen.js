import * as T from './three.js';
import {colors} from './world.js';
import {appearance,swatches,eyes} from './appearance.js';
export {looks,styleOf} from './appearance.js';
const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const hairColors=['#922d28','#176559','#e7b26c','#2c4470','#c05f83','#597247','#683c28','#ac7853','#dee2eb','#241d29','#724778','#71bace'];
const fabrics=['#ad3638','#14726c','#d59137','#33598c','#ca6680','#527058','#754334','#bd9271','#ecece6','#252a36','#825799','#32989e'];
const black='#1a1622',dark='#222b40',white='#fff4dd',gold='#eabc66',pi=Math.PI;
const mix=(c,a)=>new T.Color(c).multiplyScalar(a);
export function citizen(person,i,detail=false){
 const {look:v,dna:d}=appearance(person,i);
 const f=k=>(d[k]-50)*.02;
 const root=new T.Group(),bones=[],verts=[],idx=[],col=[],joint=[],weight=[];
 const height=.985+.112*f('height'),lift=.084*f('legs'),base=.91+lift;
 const shirt=fabrics[person.color],hair=hairColors[person.ink],skin=swatches[d.skin];
 const edge=[1,3,7,10,15,17].includes(v)?white:gold;
 const accent=v===13?'#65f2eb':edge;
 const trousers=[8,13].includes(v)?mix(shirt,.37):[dark,'#353444','#394159','#2d3730'][v%4];
 function bone(name,x,y,z,parent=root){
    const b=new T.Bone();b.name=name;b.position.set(x,y,z);parent.add(b);b.idInRig=bones.length;bones.push(b);return b;
 }
 const hips=bone('hip',0,base,0),body=bone('chest',0,.12,0,hips),head=bone('head',0,.46,0,body);
 // Sweep profiles around the vertical axis. Store only the visible cut and clothing.
 // A single mesh shares its shader with the rest of the town.
 function surface(b,c,fn,u,h,open=false){
   const start=verts.length/3,step=open?u+1:u,C=new T.Color(c);
   for(let j=0;j<=h;j++)for(let k=0;k<step;k++){
     const [x,y,z,shade=1,other,m=0]=fn(2*pi*k/u,j/h,j,k/u);
     verts.push(x,y+lift*Math.min(1,Math.max(0,y/.91)),z);
     col.push(Math.min(255,Math.round(C.r*shade*255)),Math.min(255,Math.round(C.g*shade*255)),Math.min(255,Math.round(C.b*shade*255)));
     joint.push(b.idInRig,other?.idInRig||0,0,0);const a=Math.round(m*255);weight.push(255-a,a,0,0);
     if(j&&k<u){const l=start+(j-1)*step+k,r=k===step-1?l-k:l+1;idx.push(l,r,r+step,l,r+step,l+step);}
   }
 }
 function ball(b,c,x,y,z,w,h,t,r=0,U=detail?12:7,H=detail?7:4){
    surface(b,c,(a,v)=>{const q=pi*(v-.5),X=w*Math.sin(a)*Math.cos(q),Y=h*Math.sin(q);return [x+X*Math.cos(r)-Y*Math.sin(r),y+X*Math.sin(r)+Y*Math.cos(r),z+t*Math.cos(a)*Math.cos(q)]},U,H);
 }
 function loft(b,c,x,rows,U=detail?16:9){
    surface(b,c,(a,t,j)=>{const [y,w,h,z=0,offset=0]=rows[j];return [x+offset+w*Math.sin(a),y,z+h*Math.cos(a)]},U,rows.length-1);
 }
 function band(b,c,x,y,z,w,h,t){loft(b,c,x,[[y-h,w,t,z],[y+h,w,t,z]],detail?20:11)}
 // A tapered lock, piping or trim, following a sequence of elliptical cross sections.
 function lock(b,c,path,U=detail?9:5){
   surface(b,c,(a,t,j)=>{const [x,y,z,w,h=w]=path[j];return [x+w*Math.sin(a),y,z+h*Math.cos(a),.8+.24*Math.cos(a)+.11*Math.sin(3*a)]},U,path.length-1);
 }
 const shoulder=.207+.046*f('frame'),waist=.165+.04*f('waist'),bust=shoulder*.65+.067;
 const skirt=[1,2,3].includes(d.bottom),coat=d.bottom===4,short=d.bottom===5;
 const hem=[.89,.626,.44,.236,.65,.58][d.bottom]-.092*f('length'),legs=[];
 const sleeve=d.arm,sw=.066+f('sleeve')*.018+(sleeve===3?.048:0);
 for(const side of [-1,1]){
    const x=side*.103,leg=bone('thigh'+side,x,0,0,hips),calf=bone('shin'+side,0,-.418-lift*.47,.02,leg),foot=bone('foot'+side,0,-.4-lift*.44,-.02,calf);
    legs.push(leg);
    const pants=skirt||short?skin:trousers;
    loft(leg,pants,x,[[.434,.057,.06,.02],[.49,.066,.072,.013],[.61,.075,.085,.003],[.79,.095,.109,-.005],[.864,.095,.108,-.004],[.889,.083,.086]]);
    if(short)loft(leg,trousers,x,[[hem,.102,.127],[.81,.105,.122],[.89,.094,.1]]);
    ball(leg,pants,x,.486,.015,.065,.066,.07);
    loft(calf,pants,x,[[.075,.055,.062],[.145,.052,.061],[.246,.056,.063,-.012],[.356,.072,.076,-.015],[.43,.06,.064],[.49,.061,.067,.016]]);
    if([4,8,11,12,13,17,19].includes(v)){
      loft(calf,dark,x,[[.074,.066,.078],[.203,.063,.071,-.011],[.382,.079,.084,-.01]]);
      band(calf,accent,x,.37,-.01,.082,.086*.05,.086);
    }
    loft(foot,[0,7,10,15].includes(v)?white:black,x,[[.025,.073,.14,.054],[.063,.075,.144,.054],[.102,.068,.13,.04],[.15,.061,.078,0],[.151,0,0]],10);
    band(foot,v===13?accent:dark,x,.033,.055,.076,.02,.146);
    if(!skirt&&!coat&&!short){
       const end=.104-.026*f('length'),width=.06+.014*f('flare');
       loft(calf,trousers,x,[[end,width,.074],[.18,width,.068],[.35,.073,.082,-.012],[.425,.062,.066]]);
    }
    const arm=bone('arm'+side,side*shoulder,.36,0,body),elbow=bone('elbow'+side,.056*side,-.30,0,arm);
    const ax=side*shoulder,X=ax+side*.056;
    const cloth=[0,3,8,15,17].includes(v)?white:shirt;
    const armColor=sleeve===0?skin:cloth;
    if(!sleeve)loft(arm,skin,ax,[[1.048,.053,.061,0,.056*side],[1.176,.059,.069,0,.04*side],[1.267,.055,.062,0,.037*side]]);
    const cuff=sleeve===0?1.235:1.074,cw=sleeve===0?Math.max(.085,sw+.016):sleeve===3?.084:Math.max(.063,sw);
    loft(arm,cloth,ax,[[cuff,cw,cw+.015,0,.053*side],[1.34,.083,.101,0,.016*side],[1.414,.079,.087],[1.438,.067,.072,0,-.013*side],[1.449,.044,.048,0,-.032*side],[1.451,0,0,0,-.045*side]]);
    if(!sleeve)band(arm,accent,ax+.055*side,cuff+.005,0,cw+.003,.009,cw+.019);
    ball(arm,armColor,X,1.077,0,.058,.068,.064);
    if(sleeve<2)loft(elbow,skin,X,[[.804,.044,.043,.039],[.935,.05,.054,.017],[1.02,.058,.059,.006],[1.097,.058,.063]]);
    if(sleeve){
      const end=sleeve===1?.957:.847;
      loft(elbow,cloth,X,[[end,sw,sw+.01,.03],[1.019,sleeve===3?.087:.067,sleeve===3?.091:.073,.009],[1.114,.065,.071]]);
      band(elbow,accent,X,end+.006,.03,sw+.004,.011,sw+.014);
    }
    ball(elbow,skin,X,.765,.048,.043,.091,.058,-side*.058);
    ball(elbow,skin,X-side*.029,.76,.092,.02,.052,.024);
 }
 const fold=(d.bottom===1? .015:.005),spread=.283+f('flare')*.057+(d.bottom===3?.025:0);
 if(!skirt&&!coat)loft(hips,trousers,0,[[.824,.205,.135],[.883,.222,.155],[.974,waist+.024,.15]],18);
 if(skirt||coat){
   const drape=(c,rows)=>surface(hips,c,(a,t,j)=>{
     const [y,w,h]=rows[j],x=Math.sin(a),pleat=fold*Math.cos(12*a)*Math.min(1,Math.max(0,(.94-y)*10));
     return [x*(w+pleat),y,(h+pleat)*Math.cos(a),.94+6*pleat,legs[x>0?1:0],Math.min(.99,Math.max(0,(.94-y)*2.65))*(.5+.49*Math.tanh(Math.abs(x)*4))];
   },detail?48:24,rows.length-1);
   const fabric=v===1||v===17?trousers:shirt;
   drape(fabric,[[hem,spread,.215],[hem+.05,spread-.006,.213],[.843,.233,.178],[.974,waist+.027,.15]]);
   drape(accent,[[hem+.011,spread+.005,.22],[hem+.026,spread+.004,.219]]);
 }
 const outline=[[.955,waist+.017,.136],[.981,waist+.015,.136],[1.037,waist+.006,.126],[1.145,waist,.124],[1.29,bust,.154,.007],[1.382,bust+.012,.125],[1.435,bust,.106],[1.47,.09,.078],[1.476,.05,.05]];
 loft(body,shirt,0,outline,detail?28:14);
 band(body,d.pattern===4?accent:dark,0,.964,0,waist+.044,d.pattern===4?.034:.024,.17);
 if(d.pattern===4||d.pattern===3)ball(body,gold,0,.964,.172,.039,.028,.009);
 if(d.pattern===2)for(let y of [1.052,1.096,1.14])band(body,mix(shirt,.44),0,y,0,waist+.01,.01,.131);
 if(d.pattern===3||d.collar===1)for(let y of [1.047,1.13,1.214,1.297])ball(body,gold,0,y,y<1.17?.13:.158,.01,.01,.009);
 if(d.pattern===1||v===13)for(let side of [-1,1])lock(body,accent,[[side*.126,1.359,.117,.012],[side*.088,1.268,.163,.012],[side*.106,1.191,.125,.007]]);
 if(v===0){
    ball(body,dark,0,1.19,-.144,.184,.259,.102);ball(body,'#bf5a33',0,1.143,-.215,.156,.168,.061);
    for(const a of [-1,1])ball(body,dark,a*.138,1.318,.096,.026,.172,.037,-.158*a);
 }
 if(v===5||v===8)ball(body,dark,0,1.192,.134,.023,.276,.037,.66);
 if(v===1||v===3){
    loft(body,'#8f5438',0,[[.843,.257,.197],[1.033,waist+.033,.161],[1.289,.149,.17],[1.331,.121,.156]]);
    band(body,dark,0,1.004,0,.225,.024,.172);
    for(let s of [-1,1])ball(body,'#723d28',s*.088,1.371,.124,.016,.099,.026,-.26*s);
 }
 band(body,skin,0,1.48,0,.064,.092,.067);
 if(d.collar===0)band(body,accent,0,1.46,0,.108,.01,.092);
 if(d.collar===1)for(const a of [-1,1])lock(body,white,[[a*.064,1.486,.071,.016],[a*.082,1.433,.118,.043,.018],[a*.01,1.262,.172,.003]]);
 if(d.collar===2){
   band(body,v===9?gold:'#a72b39',0,1.475,0,.142,.051,.137);
   lock(body,'#a72b39',[[-.082,1.49,.113,.054],[-.117,1.305,.146,.046,.023],[-.061,1.141,.135,.048,.019]]);
 }
 if(d.collar===3)band(body,mix(shirt,.55),0,1.493,0,.099,.046,.085);
 if(d.collar===4){
    // Crossing lapels and a fine inner binding, one panel continuing to the belt.
    lock(body,white,[[.064,1.478,.059,.014,.006],[.057,1.414,.119,.024,.009],[0,1.33,.16,.022,.008]]);
    lock(body,accent,[[-.067,1.478,.061,.016,.009],[-.061,1.419,.121,.023,.009],[.008,1.323,.174,.02,.008],[.086,1.215,.137,.018,.008],[waist*.85,1.096,.076,.013,.008],[waist*.91,1,.063,.01,.006]]);
    lock(body,white,[[-.05,1.47,.07,.005],[-.043,1.42,.133,.005],[.024,1.327,.174,.004],[.102,1.219,.133,.004]]);
    ball(body,gold,.093,1.211,.141,.013,.012,.008);
 }
 if(d.collar===5){
   const c=mix(shirt,.51);
   loft(body,c,0,[[1.21,shoulder+.136,.205],[1.364,shoulder+.09,.173],[1.464,.162,.13],[1.524,.083,.086]]);
   band(body,accent,0,1.217,0,shoulder+.14,.01,.21);
   ball(body,gold,.021,1.39,.166,.037,.038,.016);
   if(v===19)loft(body,c,0,[[.578,.342,.102,-.18],[1.3,shoulder+.057,.08,-.107]]);
 }
 // Face: contours are sampled from the same profile that places eyelids, brows and lips.
 const F=.132+.019*f('face'),J=F*(.78+.15*f('jaw')),chin=1.505-.021*f('chin'),cut=d.cut;
 const lid=1.637,eyeX=.053+.012*f('space'),eyeSize=1+.22*f('eyes'),slope=f('tilt')*.23;
 const profile=[[chin,.02,.032,.068],[chin+.012,J*.64,.075,.043],[1.55,J,.105,.019],[1.597,F*.962,.13,.004],[lid,F,.137],[1.686,F*.99,.14],[1.735,F*.928,.13],[1.79,F*.582,.081],[1.808,.014,.026]];
 loft(head,skin,0,profile,detail?40:16);
 const zFace=(x,y)=>{
    let i=1;while(i<profile.length-1&&profile[i][0]<y)i++;
    const [y0,w0,h0,z0=0]=profile[i-1],[y1,w1,h1,z1=0]=profile[i],t=(y-y0)/(y1-y0);
    return z0+(z1-z0)*t+(h0+(h1-h0)*t)*Math.sqrt(Math.max(0,1-(x/(w0+(w1-w0)*t))**2));
 };
 const nose=.018+.009*f('nose');
 loft(head,skin,0,[[1.583,.006,.01,.129],[1.59,.016,.014+nose*.38,.134],[1.597,.015,.013+nose*.42,.133+nose*.49],[1.607,.011,.01+nose*.4,.132],[1.635,.01,.008,.13],[1.66,.011,.005,.128]],detail?16:7);
 const mouth=.032+.011*f('mouth'),lip=mix('#a34245',d.skin>3?.65:1);
 const lipZ=zFace(0,1.554);ball(head,lip,0,1.554,lipZ,mouth,.0065,.005);
 ball(head,'#712d38',0,1.556,lipZ+.004,mouth*.94,.0023,.002);
 if(detail)ball(head,'#e48b71',0,1.551,lipZ+.005,mouth*.43,.002,.0016);
 for(const side of [-1,1]){
    const x=side*eyeX,z=zFace(x,lid),sx=.032*eyeSize,sy=.0155*eyeSize;
    ball(head,skin,side*F,1.61,0,.022,d.extra===7?.073:.038,.023,d.extra===7?-side*.87:0);
    if(d.extra===3||d.extra===4){ball(head,gold,side*(F+.009),1.58,.018,.009,.009,.01);
      if(d.extra===3){band(head,gold,side*(F+.009),1.557,.018,.002,.02,.002);ball(head,accent,side*(F+.009),1.533,.018,.008,.018,.009);}
    }
    function line(c,y,ax,h,depth,bend,tilt){
       surface(head,c,(a,t,j)=>{
          const r=t*2-1,X=x+side*r*ax,Y=y+bend*(1-r*r)+tilt*r+Math.sin(a)*h*(1-.66*r*r);
          return [X,Y,zFace(X,Y)+depth+Math.cos(a)*h*.69];
       },detail?7:4,detail?14:6);
    }
    // A lens shaped white bounded by two curves, conforming to the cheek.
    surface(head,'#fff6ee',(a,t,j,u)=>{
      const r=2*u-1,X=x+side*r*sx,Y=lid+sy*(2*t-1)*(1-r*r)+slope*r*sx;
      return [X,Y,zFace(X,Y)+.003];
    },detail?14:6,detail?5:2,true);
    const pupil=eyes[d.iris];
    ball(head,black,x,lid,z+.003,.014*eyeSize,.016*eyeSize,.006);
    ball(head,pupil,x,lid-.002,z+.006,.012*eyeSize,.013*eyeSize,.005);
    ball(head,'#1c1421',x,lid+.002,z+.009,.008*eyeSize,.011*eyeSize,.005);
    ball(head,'#ffffff',x-.004,lid+.005,z+.014,.0044,.0044,.0024,0,6,4);
    line(black,lid,sx*1.14,.0037,.008,sy,slope*sx+.002);
    if(detail)line('#8c5141',lid,sx,.0013,.005,-sy,slope*sx);
    line(hair,1.662+.009*f('brow'),sx*1.14,.005+.002*f('brow'),.005,.009,.004+.008*f('brow'));
    if(d.extra===1||d.extra===2){
       const R=d.extra===1?.028:.038,zone=d.extra===1?gold:black;
       surface(head,zone,(a,t)=>{
          const b=t*pi*2,r=.003*Math.sin(a);
          return [x+(Math.min(.043,eyeX-.004)+r)*Math.cos(b),lid+(R+r)*Math.sin(b),.159+.003*Math.cos(a)-side*.009*Math.cos(b)];
       },detail?7:4,detail?28:12);
       ball(head,zone,0,1.645,.169,eyeX-.034,.003,.003);
       lock(head,zone,[[side*(eyeX+.041),1.64,.151,.003],[side*(F+.012),1.638,.044,.003],[side*(F+.012),1.622,-.012,.003]]);
    }
 }
 if(d.extra===5)loft(head,hair,0,[[chin-.016,.028,.037,.06],[chin+.009,J*.68,.085,.043],[1.539,J,.108,.019]],16);
 if(d.extra===6)loft(head,dark,0,[[chin,.061,.084,.05],[1.548,J+.011,.136,.021],[1.605,F,.16,.005]],18);
 // Rounded scalp and tapered curls. No inactive styles are added to the mesh.
 const cap=cut===19?mix(shirt,.5):hair,hw=F+.023+(cut===19?.034:0);
 surface(head,cap,(a,t)=>{
    const start=-.43+.75*Math.cos(a)+.11*Math.cos(a*2);
    const q=start+(pi/2-start)*t;
    return [hw*Math.cos(q)*Math.sin(a),1.64+.193*Math.sin(q),-.011+.186*Math.cos(a)*Math.cos(q),.91+.1*Math.sin(a*8)];
 },detail?38:14,detail?12:6);
 const long=[1,10,11,18,19].includes(cut),curl=[3,8,13,18].includes(cut);
 if(long||curl){
    const y=({1:1.324,10:1.482,11:.986,18:1.214,19:1.425})[cut]||1.505;
    loft(head,cap,0,[[y,hw*.87,.052,-.14],[y+.06,hw+.01,.084,-.127],[1.625,hw,.126,-.074],[1.746,hw*.82,.113,-.043]],detail?22:12);
 }
 // Vary the part, hairline, side sweep, fullness and fringe across cuts.
 const part=[-.6,-.62,.14,.56,-.48,.78,.28,0,.72,.53,0,-.1,.07,-.32,-.64,.7,.07,.35,-.67,0][cut];
 const locks=cut===10?11:detail?9:7;
 const hat=[4,9,14,19].includes(cut),swept=[2,6,12,15,17].includes(cut);
 for(let j=0;j<locks;j++){
    const u=j/(locks-1)*2-1;
    const fall=cut===10?0:(u<part?-1:1)*(.016+.028*Math.min(1,Math.abs(u-part)));
    const X=u*hw*.84,topX=X*.66-fall*.55,topY=hat?1.735:1.807;
    const edgeY=cut===10?1.668+.006*Math.sin(j*4):swept?1.709+.009*Math.cos(j):1.684+.023*Math.cos((u-part)*3)+.007*Math.sin(j*6);
    const depth=.162-.064*u*u;
    const t=hat?.025:.031;
    const curve=[];
    for(let k=0;k<=6;k++){
       const q=k/6,tip=Math.max(.035,1-Math.pow(q,3)),a=q*pi*.5;
       curve.push([topX+(X+fall*.54-topX)*q,topY+(edgeY-topY)*(1-Math.cos(a)),depth*(hat?.72+.32*q:.37+.65*Math.sin(a*1.14)),t*tip*(.58+Math.sin(a)),.023*tip]);
    }
    if(cut!==19)lock(head,mix(hair,.8+.11*(j%4)),curve);
 }
 for(let s of [-1,1]){
    const x=hw*s;
    if(long||cut===17)lock(head,cap,[[x*.67,1.77,.066,.023],[x*.89,1.683,.079,.032],[x,1.551,.066,.031],[x*.91,cut===11?1.241:1.42,.112,.006]]);
    else lock(head,hair,[[x*.77,1.768,.038,.023],[x*.89,1.699,.069,.032],[x*.88,1.603,.061,.003]]);
    if([7,16,13].includes(cut)){
       ball(head,hair,x,1.747,-.071,.079,.078,.084);
       band(head,accent,x,1.708,-.065,.058,.014,.052);
       if(cut===16)lock(head,hair,[[x,1.736,-.054,.031],[x*1.34,1.598,-.07,.062],[x*1.44,1.349,-.106,.054],[x*1.65,1.195,-.144,.008]]);
       if(cut===13)for(let k=0;k<8;k++)ball(head,hair,x*1.15+.011*Math.sin(k*3),1.676-.057*k,.039+k*.018,.047-.002*k,.053,.043);
    }
    if(curl)for(let k=0;k<(cut===8?4:8);k++){
       const t=k*.93;
       ball(head,mix(hair,.82+.12*(k%3)),s*(hw+.023*Math.sin(t)),1.731-k*(cut===18?.063:.028),.03+.048*Math.cos(2*t),.057,.069,.064,0,detail?9:6,detail?6:4);
    }
 }
 if([2,12,17].includes(cut)){
   const y=cut===17?1.57:1.842,z=cut===17?-.184:-.106;
   ball(head,hair,0,y,z,.097,.094,.1);
   if(cut===12){ball(head,gold,0,y,z,.17,.005,.006,.21);ball(head,gold,.17,y+.035,z,.022,.022,.02);}
 }
 if(cut===6)lock(head,hair,[[0,1.81,-.129,.034],[0,1.751,-.199,.074],[.022,1.54,-.208,.058],[.037,1.38,-.211,.014]]);
 if([4,9,14].includes(cut)){
   const c=cut===9?'#be8748':shirt;
   ball(head,c,cut===14?.018:0,1.774,-.014,hw+.044,.111,.221,cut===14?.15:0,detail?24:12,detail?12:7);
   if(cut===9){ball(head,c,0,1.72,0,.294,.014,.265);band(head,dark,0,1.742,0,hw+.05,.012,.203);}
   if(cut===4)ball(head,c,0,1.723,.141,.184,.015,.136);
   if(cut===14)ball(head,gold,-.074,1.753,.188,.016,.016,.008);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('color',new T.Uint8BufferAttribute(col,3,true));
 g.setAttribute('skinIndex',new T.Uint8BufferAttribute(joint,4));
 g.setAttribute('skinWeight',new T.Uint8BufferAttribute(weight,4,true));
 g.setIndex(idx);g.computeVertexNormals();
 const packed=new Int16Array(g.attributes.normal.array.length);
 g.attributes.normal.array.forEach((v,k)=>packed[k]=Math.round(v*32767));
 g.setAttribute('normal',new T.Int16BufferAttribute(packed,3,true));
 const mesh=new T.SkinnedMesh(g,material);root.add(mesh);root.updateMatrixWorld(true);
 mesh.bind(new T.Skeleton(bones));mesh.frustumCulled=false;
 const joints=Object.fromEntries(bones.map(b=>[b.name,b]));
 root.scale.set(1,height,1);
 const phase=v*.49;
 function pose(x,z,angle,stride,time,sit=false,run=false,chat=false,bend=0){
    root.position.set(x,sit?-.265:-.24*bend,z);root.rotation.y=angle;
    const w=Math.sin(stride),a=run?.78:.49,motion=stride!==0;
    joints.hip.position.y=base+(motion?.046*Math.abs(w):.004*Math.sin(phase+time*2.7));
    joints.chest.rotation.set(bend*.65+(run?.155:.018),motion?w*.085:.012*Math.sin(phase+time),0);
    joints.head.rotation.set(bend*.34+.019*Math.sin(time*2.2),chat?.11*Math.sin(time*.95)+.07:motion?-.055*w:.19*Math.sin(phase+time*.9),.012*Math.cos(time));
    for(const s of [-1,1]){
        const lift=motion?Math.max(0,s*Math.cos(stride)):0;
        joints['thigh'+s].rotation.x=sit?-1.49:-w*s*a-lift*.22-.91*bend;
        joints['shin'+s].rotation.x=sit?1.49:1.04*bend+.04+lift*(run?1.21:.66);
        joints['foot'+s].rotation.x=sit?0:w*s*a*.35;
        joints['arm'+s].rotation.set(sit?-.49:w*s*a+.09-.79*bend,0,s*(sit?.16:.024));
        joints['elbow'+s].rotation.x=sit?-.81:run?-1.23:-.16-.24*Math.max(0,-s*w);
    }
 }
 return {root,pose,height,eye:(1.637+lift)*height,dispose(){mesh.skeleton.dispose();g.dispose();root.removeFromParent()}};
}


