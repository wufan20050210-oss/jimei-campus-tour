// Infill of campus railings and court fences: real bars close by, a drawn panel further away.
import * as T from 'three'
const {hypot,atan2,PI}=Math
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function fences({scene,list,doors,mobile}){
 const root=new T.Group();scene.add(root)
 const iron=canvas(1024,384,g=>{g.strokeStyle='#54676b';g.lineWidth=5;for(let i=0;i<30;i++){const x=(i+.5)/30*1024;g.beginPath();g.moveTo(x,8);g.lineTo(x,384);g.stroke()}})
 const link=canvas(512,448,g=>{g.strokeStyle='#5c7174';g.lineWidth=2.6;for(let i=-22;i<44;i++)for(const s of [-1,1]){g.beginPath();g.moveTo(i*24,0);g.lineTo(i*24+s*448,448);g.stroke()}})
 const mat=map=>new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false}),N=mobile?260:760
 const flat=(z0,z1)=>new T.PlaneGeometry(1,z1-z0).translate(0,(z0+z1)/2,0)
 const far=[new T.InstancedMesh(flat(.56,2.32),mat(iron),N),new T.InstancedMesh(flat(.8,3.48),mat(link),N)]
 const bars=(()=>{const p=[],n=[];const q=(a,b,c,d,nx,nz)=>{for(const v of [a,b,c,a,c,d]){p.push(...v);n.push(nx,0,nz)}},w=.0025,d=.011;for(let i=0;i<30;i++){const x=(i+.5)/30-.5,a=.56,b=2.32;q([x-w,a,d],[x+w,a,d],[x+w,b,d],[x-w,b,d],0,1);q([x+w,a,-d],[x-w,a,-d],[x-w,b,-d],[x+w,b,-d],0,-1);q([x+w,a,d],[x+w,a,-d],[x+w,b,-d],[x+w,b,d],1,0);q([x-w,a,-d],[x-w,a,d],[x-w,b,d],[x-w,b,-d],-1,0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));return g})()
 const near=new T.InstancedMesh(bars,new T.MeshStandardMaterial({color:0x5a6b6e,roughness:.6}),64);near.castShadow=true
 for(const m of [...far,near]){m.frustumCulled=false;m.count=0;root.add(m)}
 const board=canvas(760,168,g=>{g.fillStyle='#2f6f80';g.fillRect(0,0,760,168);g.fillStyle='#fff';g.font='600 74px "PingFang SC","Microsoft YaHei",sans-serif';g.textAlign='center';g.fillText('骑行止步 · 步行入场',380,110)})
 const sign=new T.InstancedMesh(new T.PlaneGeometry(1.86,.4),new T.MeshBasicMaterial({map:board}),doors.length*2),tmp=new T.Object3D()
 doors.forEach(([x,y,t],i)=>{for(const s of [0,1]){const a=t*PI/180+s*PI;tmp.position.set(x+Math.sin(a)*.032,3.2,-y+Math.cos(a)*.032);tmp.rotation.set(0,a,0);tmp.updateMatrix();sign.setMatrixAt(i*2+s,tmp.matrix)}});sign.frustumCulled=false;root.add(sign)
 let key='';const R=mobile?95:230,sorted=list.map(([a,b,c,d,k])=>({x:(a+c)/2,y:(b+d)/2,w:hypot(c-a,d-b),t:atan2(d-b,c-a),k}))
 return {update(x,y,bird){
  const q=[Math.round(x/5),Math.round(y/5),bird].join();if(q===key)return;key=q;root.visible=!bird;if(bird)return
  const n=[0,0,0]
  for(const f of sorted){const d=hypot(f.x-x,f.y-y);if(d>R)continue;const close=f.k===0&&d<(mobile?12:26)&&n[2]<64,j=close?2:f.k,m=close?near:far[f.k];if(n[j]>=(close?64:N))continue
   tmp.position.set(f.x,0,-f.y);tmp.rotation.set(0,f.t,0);tmp.scale.set(f.w,1,1);tmp.updateMatrix();m.setMatrixAt(n[j]++,tmp.matrix)}
  far[0].count=n[0];far[1].count=n[1];near.count=n[2];for(const m of [...far,near])m.instanceMatrix.needsUpdate=true;tmp.scale.setScalar(1)
 }}
}
