import * as T from './three.js';
import {span,half,free,dist,local,wrap,safePoint} from './world.js';

// Each group is placed at its closest image. The city is wider than two
// view distances, so a sector never needs two simultaneous instances.
export function neighborhood(scene){
    const tiles=new T.Group();scene.add(tiles);
    const sectors=new Map(),signs=[];
    function build(blocks,labels){
        tiles.traverse(m=>{if(m.isInstancedMesh)m.dispose()});
        tiles.clear();sectors.clear();signs.length=0;
        const transform=new T.Matrix4(),color=new T.Color();
        for(const m of Object.values(blocks.list)){
            const bins=new Map();
            for(let i=0;i<m.count;i++){
                m.getMatrixAt(i,transform);
                const e=transform.elements;
                const cx=Math.floor((e[12]+half)/32)*32-half+16,cz=Math.floor((e[14]+half)/32)*32-half+16;
                const key=cx+','+cz;
                if(!sectors.has(key)){
                    const group=new T.Group();sectors.set(key,{cx,cz,group});tiles.add(group);
                }
                if(!bins.has(key))bins.set(key,[]);
                bins.get(key).push(i);
            }
            for(const [key,items] of bins){
                const part=new T.InstancedMesh(m.geometry,m.material,items.length);
                items.forEach((j,i)=>{
                    m.getMatrixAt(j,transform);part.setMatrixAt(i,transform);
                    m.getColorAt(j,color);part.setColorAt(i,color);
                });
                part.computeBoundingSphere();part.castShadow=m.castShadow;part.receiveShadow=m.receiveShadow;
                sectors.get(key).group.add(part);
            }
        }
        for(const src of labels.children){
            const copy=src.clone();tiles.add(copy);signs.push({copy,x:src.position.x,z:src.position.z});
        }
    }
    function focus(p,low){
        for(const {cx,cz,group} of sectors.values()){
            const dx=wrap(cx-p.x),dz=wrap(cz-p.z);
            group.visible=dx*dx+dz*dz<(low?88:110)**2;
            if(group.visible)group.position.set(Math.round((dx+p.x-cx)/span)*span,0,Math.round((dz+p.z-cz)/span)*span);
        }
        for(const {copy,x,z} of signs){
            const dx=wrap(x-p.x),dz=wrap(z-p.z);
            copy.visible=dx*dx+dz*dz<(low?24:39)**2;
            if(copy.visible){copy.position.x=p.x+dx;copy.position.z=p.z+dz}
        }
    }
    return {build,focus};
}

// Four-neighbor paths wrap at both edges. Queue entries are canonical cell IDs.
export function paths(cars,atlas=()=>false){
    const size=span*span,open=new Uint8Array(size),seen=new Int32Array(size),queue=new Int32Array(size);
    const id=(x,z)=>(z+half)*span+x+half;
    const point=k=>({x:k%span-half,z:Math.floor(k/span)-half});
    let dirty=true;
    function route(a,b){
        if(dirty){
            for(let x=-half;x<half;x++)for(let z=-half;z<half;z++)open[id(x,z)]=free(x,z,atlas())&&cars.walk(x,z)?1:0;
            dirty=false;
        }
        const dest=safePoint(b.x,b.z,atlas());
        // Never snap a fractional start across the narrow water beside a pier.
        // Check the final partial step as well, including wrapped map edges.
        const clear=(p,q)=>{
            const dx=wrap(q.x-p.x),dz=wrap(q.z-p.z),n=Math.ceil(Math.hypot(dx,dz)/.1);
            for(let j=1;j<=n;j++){
                const x=wrap(p.x+dx*j/n),z=wrap(p.z+dz*j/n);
                if(!free(x,z,atlas())||!cars.walk(x,z))return false;
            }
            return true;
        };
        const around=[];
        for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
            const q=local(Math.round(a.x)+x,Math.round(a.z)+z);
            if(open[id(q.x,q.z)])around.push(q);
        }
        const first=around.sort((l,r)=>dist(a,l)-dist(a,r)).find(q=>clear(a,q));
        if(!first)return [];
        const start=id(first.x,first.z);
        seen.fill(-1);seen[start]=start;queue[0]=start;
        let end=1;
        function add(k,from){if(open[k]&&seen[k]===-1){seen[k]=from;queue[end++]=k;}}
        for(let i=0;i<end;i++){
            const k=queue[i],p=point(k);
            if(dist(p,dest)<1.02&&clear(p,dest)){
                const result=[dest];
                for(let j=k;j!==start;j=seen[j])result.push(point(j));
                result.push(first);return result.reverse();
            }
            add(id(wrap(p.x+1),p.z),k);add(id(wrap(p.x-1),p.z),k);
            add(id(p.x,wrap(p.z+1)),k);add(id(p.x,wrap(p.z-1)),k);
        }
        return [];
    }
    function move(p,path,s){
        while(path?.length&&dist(p,path[0])<.13)path.shift();
        if(!path?.length)return null;
        const t=path[0],d=Math.atan2(wrap(t.x-p.x),wrap(t.z-p.z)),len=Math.min(s,dist(p,t));
        const {x,z}=local(p.x+Math.sin(d)*len,p.z+Math.cos(d)*len);
        if(free(x,z,atlas())&&cars.walk(x,z)){p.x=x;p.z=z;}else{path.length=0;path.blocked=true;}
        return d;
    }
    return {route,move,invalidate(){dirty=true;}};
}
