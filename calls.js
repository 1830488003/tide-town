// A user gesture starts every cue. No external files or autoplay.
let audio;
export function playCall(i,pattern="SSL"){
 if(i!==1&&i!==2&&i!==4&&i!==7&&i!==9&&i!==10)return false;
 try{
   audio??=new AudioContext();
   if(audio.state==='suspended')audio.resume().catch(()=>{});
   const start=audio.currentTime+.03;
   const strike=(hz,at,life,volume,drum=false)=>{
     const osc=audio.createOscillator(),gain=audio.createGain();
     osc.frequency.setValueAtTime(hz,at);
     if(drum)osc.frequency.exponentialRampToValueAtTime(hz*.56,at+.08);
     gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(volume,at+.009);
     gain.gain.exponentialRampToValueAtTime(.0001,at+life);
     osc.connect(gain);gain.connect(audio.destination);osc.start(at);osc.stop(at+life+.02);
     osc.onended=()=>{osc.disconnect();gain.disconnect()};
   };
   if(i===9||i===10)strike(({低:392,中:523.25,高:i===10?784:659})[pattern]||392,start,.64,.075);
   else if(i===1){
     let at=start;
     for(const beat of pattern){
       strike(196,at,beat==='S'?.23:.94,.17,true);
       at+=beat==='S'?.4:.88;
     }
   }
   else if(i===4)[659,523,392].forEach((hz,k)=>{strike(hz,start+.29*k,1.3,.07);strike(2.01*hz,start+.29*k,.72,.024)});
   else if(i===2)[.092,.045,.02].forEach((gain,k)=>{
     strike(330,start+k*.29,.83,gain);strike(495,start+k*.29,.52,gain*.48);
   });
   else [784,392,523.25].forEach((hz,k)=>{
     strike(hz,start+k*.62,1.35,.067);strike(hz*2.7,start+k*.62,.44,.022);
   });
   return true;
 }catch{return false;}
}
