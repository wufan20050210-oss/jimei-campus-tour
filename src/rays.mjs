// Rays against the merged campus meshes. Every mesh is sorted once into columns of CELL metres; a ray only looks at the triangles
// of the columns it passes, which takes well under a millisecond instead of a tenth of a second.
import * as T from 'three'
const CELL=5,{floor,min,max,abs}=Math
function sort(mesh){
 const g=mesh.geometry,P=g.attributes.position.array,I=g.index.array,n=I.length/3,b=g.boundingBox||(g.computeBoundingBox(),g.boundingBox)
 const x0=b.min.x-.01,z0=b.min.z-.01,W=floor((b.max.x-x0)/CELL)+1,H=floor((b.max.z-z0)/CELL)+1,start=new Uint32Array(W*H+1),span=new Int16Array(n*4)
 for(let t=0;t<n;t++){
  const a=I[t*3]*3,c=I[t*3+1]*3,d=I[t*3+2]*3,xa=P[a],xb=P[c],xc=P[d],za=P[a+2],zb=P[c+2],zc=P[d+2]
  const i0=floor((min(xa,xb,xc)-x0)/CELL),i1=floor((max(xa,xb,xc)-x0)/CELL),j0=floor((min(za,zb,zc)-z0)/CELL),j1=floor((max(za,zb,zc)-z0)/CELL)
  span[t*4]=i0;span[t*4+1]=i1;span[t*4+2]=j0;span[t*4+3]=j1
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)start[j*W+i+1]++
 }
 for(let k=0;k<W*H;k++)start[k+1]+=start[k]
 const at=start.slice(0,-1),list=new Uint32Array(start[W*H])
 for(let t=0;t<n;t++)for(let j=span[t*4+2];j<=span[t*4+3];j++)for(let i=span[t*4];i<=span[t*4+1];i++)list[at[j*W+i]++]=t
 return {P,I,x0,z0,W,H,start,list}
}
function through(q,o,d,near,far,best){
 const {P,I,x0,z0,W,H,start,list}=q,ox=o.x,oy=o.y,oz=o.z,dx=d.x,dy=d.y,dz=d.z
 // where the ray enters and leaves the sorted area
 let t0=near,t1=min(far,best.t)
 for(const [a,b,lo,hi] of [[ox,dx,x0,x0+W*CELL],[oz,dz,z0,z0+H*CELL]]){if(abs(b)<1e-9){if(a<lo||a>hi)return;continue}const u=(lo-a)/b,v=(hi-a)/b;t0=max(t0,min(u,v));t1=min(t1,max(u,v))}
 if(t0>t1)return
 let i=min(W-1,max(0,floor((ox+dx*(t0+1e-5)-x0)/CELL))),j=min(H-1,max(0,floor((oz+dz*(t0+1e-5)-z0)/CELL)))
 const si=dx>0?1:-1,sj=dz>0?1:-1,ti=abs(dx)<1e-9?1e9:CELL/abs(dx),tj=abs(dz)<1e-9?1e9:CELL/abs(dz)
 let ni=abs(dx)<1e-9?1e9:(x0+(i+(si>0?1:0))*CELL-ox)/dx,nj=abs(dz)<1e-9?1e9:(z0+(j+(sj>0?1:0))*CELL-oz)/dz
 for(;;){
  for(let k=start[j*W+i],e=start[j*W+i+1];k<e;k++){
   const f=list[k]*3,a=I[f]*3,b=I[f+1]*3,c=I[f+2]*3,ax=P[a],ay=P[a+1],az=P[a+2],ux=P[b]-ax,uy=P[b+1]-ay,uz=P[b+2]-az,vx=P[c]-ax,vy=P[c+1]-ay,vz=P[c+2]-az
   const px=dy*vz-dz*vy,py=dz*vx-dx*vz,pz=dx*vy-dy*vx,det=ux*px+uy*py+uz*pz;if(det>-1e-12&&det<1e-12)continue
   const s=1/det,wx=ox-ax,wy=oy-ay,wz=oz-az,u=(wx*px+wy*py+wz*pz)*s;if(u<0||u>1)continue
   const qx=wy*uz-wz*uy,qy=wz*ux-wx*uz,qz=wx*uy-wy*ux,v=(dx*qx+dy*qy+dz*qz)*s;if(v<0||u+v>1)continue
   const t=(vx*qx+vy*qy+vz*qz)*s;if(t>=near&&t<best.t&&t<=far){best.t=t;best.f=f;best.q=q}
  }
  const n=min(ni,nj);if(n>t1||n>best.t)return
  if(ni<nj){i+=si;ni+=ti}else{j+=sj;nj+=tj}
  if(i<0||j<0||i>=W||j>=H)return
 }
}
const ab=new T.Vector3(),ac=new T.Vector3()
/** nearest hit on any of the meshes, in the shape of a three.js intersection, or null */
export function cast(meshes,o,d,near=0,far=1e9){
 const best={t:far,f:-1,q:null,m:null}
 for(const m of meshes){m.userData.sorted??=sort(m);const t=best.t;through(m.userData.sorted,o,d,near,far,best);if(best.t<t)best.m=m}
 if(!best.m)return null
 const {P,I}=best.q,[a,b,c]=[0,1,2].map(k=>I[best.f+k]*3);ab.set(P[b]-P[a],P[b+1]-P[a+1],P[b+2]-P[a+2]);ac.set(P[c]-P[a],P[c+1]-P[a+1],P[c+2]-P[a+2])
 return {distance:best.t,point:new T.Vector3().copy(o).addScaledVector(d,best.t),object:best.m,face:{a:I[best.f],b:I[best.f+1],c:I[best.f+2],normal:ab.clone().cross(ac).normalize()}}
}
export const prepare=m=>m.userData.sorted??=sort(m)
