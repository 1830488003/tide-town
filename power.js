import {piers,terminalAt,shifts} from './piers.js';
export const depot={x:-106,z:72};
export const atDepot=p=>p&&Math.hypot(p.x-depot.x,p.z-depot.z)<4;
export const atPump=p=>p&&terminalAt(p)===piers[6];
export const circuits=['净水站','急救诊所','关卡照明'];
const effects=['补给棚开始灌装净水，诊所未接电，关口仍用警示灯','补给棚亮起急救标志，净水泵停转，关口仍用警示灯','关口双灯亮起，净水泵停转，诊所未接电'];
export function powerState(t){
 const line=t.atlas?.shifts?.[6];
 return line?line+'通电，'+effects[circuits.indexOf(line)]:'补给棚的三路电源都没接通';
}
export function localPower(t,pos){
 const line=t.atlas?.shifts?.[6];
 if(atPump(pos))return line?'泵站控制台显示'+line+'通电，'+shifts[line][1]:'泵站控制台三路指示灯均未亮起';
 if(atDepot(pos))return line?['蓝色指示灯亮，三个水桶正在接水','红色急救标志亮起，两侧放着药箱','两盏探照灯转动，地面引导灯亮起'][circuits.indexOf(line)]:'补给棚的三盏指示灯都暗着';
}
export function response(t,i,m){
 const p=t.people[i],line=t.atlas.shifts?.[6];
 if(p.homeCity!==6||p.date||p.errand||p.sites?.length||m<360||m>=1320||t.lore)return;
 const crew=t.people.flatMap((q,j)=>q.homeCity===6&&!q.date&&!q.errand&&!q.sites?.length?[j]:[]);
 if(crew[0]===i&&!t.atlas.results?.[6])return {x:piers[6].x-.72,z:piers[6].z+.7,what:'检查备用电池',loc:'折墙泵站'};
 if(!line||crew[1]!==i)return;
 const n=circuits.indexOf(line);
 return {...depot,x:depot.x+[-1.8,1.8,-1.45][n],z:depot.z-(n===2?1.3:.35),loc:'关口补给棚',what:['给配给桶灌净水','清点急救箱','核对关口照明'][n]};
}
