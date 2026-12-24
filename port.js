import {titles} from './keepsakes.js';
export const quay={x:-11,z:-23.7};
export const onQuay=p=>p&&Math.hypot(p.x-quay.x,p.z-quay.z)<=3.55;
export const wide='拉远，纳入两侧白帆';
export function validPort(a){
 if(a.film===undefined)return a.screened===undefined;
 return a.results?.[0]===wide&&titles.includes(a.film)&&Array.isArray(a.screened)&&
    a.screened.includes(a.film)&&a.screened.length<=titles.length&&
    new Set(a.screened).size===a.screened.length&&a.screened.every(x=>titles.includes(x));
}
export function portShift(t,i,minute){
 const eligible=p=>p.homeCity===0&&!p.date&&!p.errand&&!p.sites?.length&&(!t.lore||/灯塔|摄影|导演|放映|影迷|电影/.test(p.job));
 if(minute<900||minute>=1320||!eligible(t.people[i])||t.people.findIndex(eligible)!==i)return;
 return {x:-9.3,z:-24.65,loc:'灯塔岸',what:t.atlas.film?'照看'+t.atlas.film+'放映牌':'巡视露天放映场'};
}
export function portState(t){
 return t.atlas?.film?'灯塔岸正在展映'+t.atlas.film+'，海报上没有观众名单':'灯塔岸的放映牌还空着';
}
// The camera and the framing test use the same horizontal angle and vertical FOV.
export const angles=[-.38,0,.38],lenses=[32,46,64];
export const landmarks=[[-11,12.5,-35],[-26,5,-42],[8,5,-49]];
export function compose(camera,pan,lens){
 camera.aspect=5/3;camera.fov=lenses[lens];camera.updateProjectionMatrix();
 camera.position.set(-11,9.6,-20);camera.lookAt(-11+Math.sin(angles[pan])*15,5.9,-20-Math.cos(angles[pan])*15);
 camera.updateMatrixWorld();
}
