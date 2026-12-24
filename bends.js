// Periodic deformation in two triangular steps. weather.js applies the inverse.
export function bend(x,z,dx,dz){
 const u=Math.max(0,Math.min(1,(z+19)/13,(39-z)/12));
 const X=x+u*(3.65*Math.sin((z+dz)*Math.PI/48+.65+dx*.017))*Math.cos(x*Math.PI/96);
 const Z=z+u*(3.05*Math.sin((X+dx)*Math.PI/36+dz*.027)+1.12*Math.cos((X+dx)*Math.PI/16));
 return [X,Z];
}
export function streetMap(g,dx,dz){
 const line=(x,z,x1,z1,width,col)=>{
   g.beginPath();g.lineWidth=width;g.strokeStyle=col;
   for(let i=0;i<=32;i++){
     const [a,b]=bend(x+(x1-x)*i/32,z+(z1-z)*i/32,dx,dz);
     if(i)g.lineTo(dx+a,dz+b);else g.moveTo(dx+a,dz+b);
   }
   g.stroke();
 };
 for(const z of [-19.35,0,20,39.5])line(-48,z,48,z,z<0?6:z===0?5:3.7,'#fffcf2');
 for(const x of [-48,-33,-19,0,19,33,48]){
   const main=x===0||Math.abs(x)===48;
   line(x,-48,x,48,main?(x===0?7.6:3.7):2.65,main?'#fffcf2':'#eae6d8');
 }
}
