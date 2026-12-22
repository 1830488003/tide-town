import * as T from './three.js';
import {span,half,free,dist,local,wrap,safePoint} from './world.js';

// Only the static scenery is tiled. The nine visible tile positions share per-sector
// instance buffers, geometry, textures and materials. The world still has one save.
export function neighborhood(scene){
    const tiles=new T.Group();scene.add(tiles);
    const units=[],offsets=[-span,0,span];
    function build(blocks,labels){
        for(const m of units)m.dispose();
        units.length=0;tiles.clear();
        const sectors=new Map();
        const transform=new T.Matrix4(),color=new T.Color();
        for(const m of Object.values(blocks.list)){
            // Frustum culling the individual sectors avoids submitting nine whole towns.
            const bins=new Map();
            for(let i=0;i<m.count;i++){
                m.getMatrixAt(i,transform);
                const e=transform.elements;
                const cell=Math.floor((e[12]+half)/32)+10*Math.floor((e[14]+half)/32);
                if(!bins.has(cell))bins.set(cell,[]);
                bins.get(cell).push(i);
            }
            for(const [cell,items] of bins){
                const part=new T.InstancedMesh(m.geometry,m.material,items.length);
                items.forEach((j,i)=>{
                    m.getMatrixAt(j,transform);part.setMatrixAt(i,transform);
                    m.getColorAt(j,color);part.setColorAt(i,color);
                });
                part.computeBoundingSphere();
                part.castShadow=m.castShadow;part.receiveShadow=m.receiveShadow;
                if(!sectors.has(cell))sectors.set(cell,[]);
                sectors.get(cell).push(part);
            }
        }
        for(const x of offsets)for(const z of offsets){
            const tile=new T.Group();tile.position.set(x,0,z);tiles.add(tile);
            for(const group of sectors.values())for(const part of group){
                const copy=x||z?new T.InstancedMesh(part.geometry,part.material,0):part;
                if(copy!==part){
                    copy.instanceMatrix=part.instanceMatrix;copy.instanceColor=part.instanceColor;
                    copy.count=part.count;copy.boundingSphere=part.boundingSphere;
                    copy.castShadow=part.castShadow;copy.receiveShadow=part.receiveShadow;
                }
                tile.add(copy);units.push(copy);
            }
            tile.add(labels.clone());
            tile.updateMatrixWorld(true);
            tile.traverse(m=>{m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false;});
        }
    }
    return {build};
}

// Four-neighbor paths wrap at both edges. Queue entries are canonical cell IDs.
export function paths(cars){
    const size=span*span,open=new Uint8Array(size),seen=new Int32Array(size),queue=new Int32Array(size);
    const id=(x,z)=>(z+half)*span+x+half;
    const point=k=>({x:k%span-half,z:Math.floor(k/span)-half});
    let dirty=true;
    function route(a,b){
        if(dirty){
            for(let x=-half;x<half;x++)for(let z=-half;z<half;z++)open[id(x,z)]=free(x,z)&&cars.walk(x,z)?1:0;
            dirty=false;
        }
        const dest=safePoint(b.x,b.z),first=safePoint(Math.round(a.x),Math.round(a.z));
        const start=id(first.x,first.z);
        seen.fill(-1);seen[start]=start;queue[0]=start;
        let end=1;
        function add(k,from){if(open[k]&&seen[k]===-1){seen[k]=from;queue[end++]=k;}}
        for(let i=0;i<end;i++){
            const k=queue[i],p=point(k);
            if(dist(p,dest)<1.02){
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
        if(free(x,z)&&cars.walk(x,z)){p.x=x;p.z=z;}else path.length=0;
        return d;
    }
    return {route,move,invalidate(){dirty=true;}};
}
