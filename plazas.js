import {quarters,borough,cell} from './quarters.js';

// New decks only occupy former water. Preserve every old crossing and lot ID.
// [name, left & right bridge of the square, road centre, west & east termini, paving]
const plans=[null,
 ['樱桥庭园',-19,0,-36,-33,0,'#dfb3ad'],
 ['王冠水庭',19,33,-39,0,33,'#9ca8bd'],
 ['星环广场',0,19,-38,-19,33,'#7ad3d8'],
 ['铜轮码头',-33,-19,-37,-33,19,'#d79b5d'],
 ['月相台',-19,0,-39,-19,19,'#b7a3e2'],
 ['风车市集',19,33,-36,-33,33,'#e3bf75'],
 ['林间花园',0,19,-37,0,19,'#95c479'],
 ['极光水晶庭',-33,-19,-39,-33,0,'#8ebce0']
];
export const plazas=plans.map((a,i)=>{
 if(!a)return null;
 const [name,l,r,z,west,east,tint]=a,[dx,dz,area]=quarters[i],x=(l+r)/2;
 return {i,name,area,l,r,x,z,west,east,tint,dx,dz,
    seat:{x:x+dx,z:z+dz+4.6},entry:{x:x+dx,z:z+dz+3.42},monument:{x:x+dx,z:z+dz-4.85}};
});
export const parks=plazas.slice(1);
export function plazaName(t,a){return t.atlas&&a?.i===4?'白榆操场':t.atlas&&a?.i===2?'星砂水庭':t.atlas&&a?.i===1?'上林苑':t.atlas&&a?.i===7?'听松涧':t.atlas&&a?.i===6?'巡防哨场':t.atlas&&a?.i===8?'归帆埠头':a?.name;}
export function terrace(x,z,margin=0){
 const a=plazas[borough(x,z)];
 if(!a)return;
 x=cell(x);z=Math.abs(cell(z)-a.z);
 if(x>=a.l&&x<=a.r&&z<=8-margin||x>=a.west&&x<=a.east&&z<=2.85-margin)return a;
}
export function landmark(x,z){
 const a=terrace(x,z);
 return a&&cell(x)>a.l&&cell(x)<a.r?a:null;
}
export function solid(x,z,radius){
 const a=landmark(x,z);
 if(!a)return false;
 const dx=cell(x)-a.x,dz=cell(z)-a.z;
 return Math.hypot(dx,dz+4.85)<1.93+radius||
     radius>.5&&Math.abs(dx)<1.09+radius&&Math.abs(dz-4.6)<.34+radius||
     Math.abs(Math.abs(dx)-2.7)<.56+radius&&Math.abs(dz-5.8)<.56+radius;
}
// Generate the ground masks from the same street plan used by routing.
const f=x=>x.toFixed(2);
export const plazaShader=parks.map(a=>
 'if(abs(city.x-('+f(a.dx)+'))<48. && abs(city.y-('+f(a.dz)+'))<48.){'+
 'float off=abs(uv.y-('+f(a.z)+'));'+
 'terrace=uv.x>='+f(a.l)+'&&uv.x<='+f(a.r)+'&&off<=8.;'+
 'spur=uv.x>='+f(a.west)+'&&uv.x<='+f(a.east)+'&&off<=2.85;'+
 'if(spur){dz=off;rw=2.45;}'+
 'if(terrace)garden=vec3('+[1,3,5].map(j=>f((parseInt(a.tint.slice(j,j+2),16)/255)**2)).join(',')+');}'
).join('\n');
