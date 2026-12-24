import {shuttlePhase,journey} from './phase.js';
// Keep the saved player on solid ground until arrival. A reload or cancellation
// during the tracking shot always leads back to the departure terminal.
export function startRide(app,game,destination,record){
 const town=app.t,origin={...town.player},side=Math.sign(origin.x-destination.x);
 const now=performance.now()/1000,{depart,arrive}=journey(now,side);
 const dialog=document.createElement('dialog'),status=document.createElement('strong');
 dialog.className='railride';dialog.setAttribute('aria-label','高轨接驳');dialog.append(status);
 const control=(name,fn)=>{const b=document.createElement('button');b.textContent=name;b.onclick=fn;dialog.append(b)};
 control('取消行程',()=>end(false));control('直接到站',()=>end(true));
 document.body.append(dialog);dialog.showModal();document.body.classList.add('riding');app.panel=true;
 const ride=app.ride={x:origin.x,side,clock:now};let frame;
 function end(ok){
    if(app.ride!==ride)return;
    cancelAnimationFrame(frame);delete app.ride;dialog.close();dialog.remove();document.body.classList.remove('riding');app.panel=false;
    if(!ok||app.t!==town)return;
    const story=structuredClone(town.story);game.jump(destination);
    record(town,'乘高轨列车抵达'+destination.name);
    if(!app.save()){game.jump(origin);town.story=story;app.notify('进度未保存，已退回出发站');return;}
    game.facePier();app.notify('已抵达'+destination.name);
 }
 dialog.oncancel=e=>{e.preventDefault();end(false)};
 dialog.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();e.preventDefault();end(false)}};
 function update(){
    const time=performance.now()/1000;
    if(time>=arrive)return end(true);
    const phase=shuttlePhase(time),waiting=time<depart;
    ride.clock=time;ride.x=waiting?origin.x:destination.dx+phase.x;
    const text=waiting?(phase.stop===side?'已上车，':'候车中，')+Math.ceil(depart-time)+' 秒后发车':destination.name+'方向 · '+Math.ceil(arrive-time)+' 秒到站';
    if(status.textContent!==text)status.textContent=text;
    frame=requestAnimationFrame(update);
 }
 update();
}
