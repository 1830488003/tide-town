import * as T from './three.js';
export const rgb=k=>new T.Color(k);
export const bell=(x,w)=>Math.exp(-x*x/(w*w));
export const mixHex=(a,b,t)=>'#'+rgb(a).lerp(rgb(b),t).getHexString();
export function curve(rows,t){
 const i=Math.min(rows.length-2,Math.floor(t)),r=t-i;
 return rows[i].map((b,j)=>{const a=rows[Math.max(0,i-1)][j],c=rows[i+1][j],d=rows[Math.min(rows.length-1,i+2)][j];return b+.5*r*(c-a+r*(2*a-5*b+4*c-d+r*(3*b-a-3*c+d)))});
}
