// A zone of the campus is one big mesh for everything that asks questions of it. To be drawn it is cut into squares that share its corners: only squares
// in view are sent to the card, the nearest first, so that hidden walls are never coloured in.
import * as T from 'three'
const {floor,min,max,hypot}=Math
export function tile(mass,size=64){
 const g=mass.geometry,P=g.attributes.position.array,I=g.index.array,n=I.length/3,cell=new Int32Array(n),count=new Map(),K=g.attributes.kind?.array,wet=t=>K&&K[I[t*3]]===19&&P[I[t*3]*3+1]<-.5&&P[I[t*3]*3+1]>-.52   // the lake is drawn by lake.mjs; here it only stops what falls into it
 for(let t=0;t<n;t++){if(wet(t)){cell[t]=-1;continue}const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,k=(floor((P[a]+P[b]+P[c])/3/size)+500)*1000+floor((P[a+2]+P[b+2]+P[c+2])/3/size)+500;cell[t]=k;count.set(k,(count.get(k)||0)+3)}
 // slivers come last in every square, sorted by the distance from which they are thinner than a pixel anyway
 const fine=new Uint8Array(n);for(let t=0;t<n;t++){if(cell[t]<0)continue;const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2],wx=vx-ux,wy=vy-uy,wz=vz-uz,area=hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx),w=area/max(hypot(ux,uy,uz),hypot(vx,vy,vz),hypot(wx,wy,wz),1e-6);fine[t]=w<.075?3:w<.17?2:w<.32?1:0}
 const parts=new Map();for(const [k,m] of count)parts.set(k,{I:new Uint32Array(m),n:0,b:[1e9,1e9,1e9,-1e9,-1e9,-1e9],to:[0,0,0,0]})
 for(let l=0;l<4;l++){for(let t=0;t<n;t++){if(cell[t]<0||fine[t]!==l)continue;const q=parts.get(cell[t]),b=q.b;for(let j=0;j<3;j++){const v=I[t*3+j],p=v*3;q.I[q.n++]=v;b[0]=min(b[0],P[p]);b[1]=min(b[1],P[p+1]);b[2]=min(b[2],P[p+2]);b[3]=max(b[3],P[p]);b[4]=max(b[4],P[p+1]);b[5]=max(b[5],P[p+2])}}for(const q of parts.values())q.to[l]=q.n}
 const list=[];for(const q of parts.values()){const h=new T.BufferGeometry();for(const k in g.attributes)h.setAttribute(k,g.attributes[k]);h.setIndex(new T.BufferAttribute(q.I,1));const [a,b,c,d,e,f]=q.b;h.boundingBox=new T.Box3(new T.Vector3(a,b,c),new T.Vector3(d,e,f));h.boundingSphere=h.boundingBox.getBoundingSphere(new T.Sphere())
  const m=new T.Mesh(h,mass.material);m.castShadow=mass.castShadow;m.receiveShadow=mass.receiveShadow;m.matrixAutoUpdate=false;m.raycast=()=>{};m.name='tile';m.userData.to=q.to;list.push(m);mass.add(m)}
mass.userData.tiles=list;mass.layers.set(9);return mass
}
/** nearest squares first */
export const REACH=[520,300,125]
export function nearest(masses,x,z,y=0,k=1,horizon=Infinity){for(const s of masses)for(const m of s.userData.tiles||[]){const b=m.geometry.boundingBox,dx=max(b.min.x-x,0,x-b.max.x),dz=max(b.min.z-z,0,z-b.max.z);const d=hypot(dx,dz),e=hypot(d,max(0,y-b.max.y))*k,to=m.userData.to;m.visible=d<horizon||b.max.y>42||b.max.y<.5&&d<horizon*1.35;m.castShadow=d<Math.max(98,y*1.95)||!Number.isFinite(horizon);if(!m.visible)continue;m.renderOrder=-900+min(800,floor(d*.8));if(to)m.geometry.setDrawRange(0,to[e>REACH[0]?0:e>REACH[1]?1:e>REACH[2]?2:3])}}
