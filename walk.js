function normX(x){
  x=(x+144)%288;
  if(x<0)x+=288;
  return x-144;
}
function walkPoint(side,u){
  u=Math.max(0,Math.min(1,u));
  side=side?1:0;
  var x;
  if(side===0){
    x=-120-48*u;
  }else{
    x=120+48*u;
  }
  return {x:normX(x),z:-24};
}
function walkProgress(side,x){
  side=side?1:0;
  var d = side===0 ? normX(-120 - x) : normX(x - 120);
  var p=d/48;
  return Math.max(0,Math.min(1,p));
}
export {walkPoint,walkProgress};
