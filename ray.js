function rayPose(a,b){
	const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
	const len=Math.hypot(dx,dy,dz);
	if(len<1e-8)return null;
	const nx=dx/len,ny=dy/len,nz=dz/len;
	const rx=-Math.asin(ny);
	const ry=Math.atan2(nx,nz);
	return [(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,len,rx,ry];
}
export {rayPose};
