// The figures the visitor can put on: each has its own proportions, joints and face. What the frog's movements say in the frog's measures
// (a hand on the belly, a finger at the mouth, a foot on the pedal) is carried over to the body of the figure that is worn.
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const V=(x,y,z)=>new T.Vector3(x,y,z),{min,max,abs,sign}=Math,clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,k)=>a+(b-a)*k
export const LOOKS=[
 {k:'frog',n:'奶蛙',s:'校园里的老朋友',power:'超级弹跳',color:'#f2b632'},
 {k:'nezha',n:'哪吒',s:'我命由我不由天',power:'风火轮',color:'#d8402c'},
 {k:'aobing',n:'敖丙',s:'东海龙宫三太子',power:'冰封',color:'#4f86d8'},
 {k:'thanos',n:'灭霸',s:'戴着无限手套来上课',power:'响指',color:'#8d6bb5'},
 {k:'niulai',n:'牛来',s:'不慌不忙的老黄牛',power:'蛮牛冲撞',color:'#c8973c'},
 {k:'nailong',n:'奶龙',s:'笑起来停不住',power:'大笑声波',color:'#f6c22f'}]
/** measures the pose code needs; the frog's own are the reference */
export const FROG={k:'frog',H:1.35,hip:.432,ride:.25,sit:.4,back:-.14,mid:.62,lie:.3,fall:.87,cam:1.09,seen:[.98,.84,2.5],carry:[-.33,.93,.1],fist:[.74,1],top:1.35}
const UNDER={nezha:.395,thanos:.954,aobing:.863,niulai:.36,nailong:.10},REACH={nailong:1.25,niulai:1.12},AHEAD={nezha:.11,niulai:.10,nailong:.05},STOOP={nezha:.24,niulai:.06},REAR={nailong:.07,niulai:.03}   // how far in front of the seat back they sit, and further still at a steering wheel
export function measures(k,J){
 const h=J.H/1.35,u=UNDER[k],arm=Math.hypot(...J.arm.map((v,i)=>v-J.wrist[i]))+.09
 return {k,J,H:J.H,ik:true,hip:J.leg[1],thigh:Math.hypot(J.leg[1]-J.knee[1],J.leg[2]-J.knee[2])+.07,ride:.633-u+.025,ahead:AHEAD[k]||0,rear:REAR[k]||0,stoop:STOOP[k]||0,sit:.70-u+.02,back:-.14,mid:J.H*.46,lie:J.back+.05,fall:J.H*.46+.25,cam:1.09*(.35+.65*h),top:J.top,reach:REACH[k]||1,
  seen:(()=>{const f=(J.top-J.mouth[0])*2.5+.18,y=J.top-f*.47;return [y+.1,y,f/.4617]})(),carry:[-(J.arm[0]+.055),J.arm[1]+.115,.06],fist:[.44/arm,.44/arm]}}
// ---- the front of a body: how far it stands out at (x, y), measured from the trunk's joint
function front(torso,skip){
 const NX=18,NY=64,D=.034,Y0=-.55,Z=new Float32Array(NX*NY).fill(-9),W=new Float32Array(NY),p=V();torso.updateMatrixWorld(true);const inv=torso.matrixWorld.clone().invert(),M=new T.Matrix4()
 torso.traverse(m=>{if(!m.isMesh)return;let q=m;while(q&&q!==torso){if(skip.test(q.name))return;q=q.parent}const a=m.geometry.attributes.position;M.multiplyMatrices(inv,m.matrixWorld)
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(M);const x=abs(p.x)/D|0,y=((p.y-Y0)/D)|0;if(y<0||y>=NY)continue;W[y]=max(W[y],abs(p.x));if(x<NX)Z[y*NX+x]=max(Z[y*NX+x],p.z)}})
 for(let r=0;r<3;r++)for(let y=0;y<NY;y++)for(let x=0;x<NX;x++){const i=y*NX+x;if(Z[i]>-8)continue;let b=-9;for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=x+u,Y=y+v;if(X>=0&&X<NX&&Y>=0&&Y<NY)b=max(b,Z[Y*NX+X])}if(b>-8)Z[i]=-20-b}
 for(let i=0;i<Z.length;i++)if(Z[i]<-9)Z[i]=-(Z[i]+20)-.02
 const at=(A,x,y,n)=>{const X=clamp(x/D-.5,0,n-1.001),Y=clamp((y-Y0)/D-.5,0,NY-1.001),i=X|0,j=Y|0,u=X-i,v=Y-j,g=(a,b)=>max(-.05,A[b*n+a]);return lerp(lerp(g(i,j),g(min(i+1,n-1),j),u),lerp(g(i,j+1),g(min(i+1,n-1),j+1),u),v)}
 return {deep:Z.reduce((a,b)=>max(a,b),0),z:(x,y)=>at(Z,abs(x),y,NX),w:y=>{const j=clamp((y-Y0)/D|0,1,NY-2);return max(W[j-1],W[j],W[j+1],.03)}}
}
// ---- an arm or a leg that bends in the vertex shader, so that finely modelled limbs cost nothing on the processor
const BEND=`uniform vec4 qe,qf;uniform vec3 pe,pf;uniform float so,an;
vec3 turnq(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 partq(vec4 q,float w){return normalize(mix(vec4(0.,0.,0.,1.),q.w<0.?-q:q,w));}
float wElbow(vec3 p){return smoothstep(-so,so,pe.y-p.y);}float wAnkle(vec3 p){return an*smoothstep(-.05,.02,pf.y-p.y);}
void bendP(inout vec3 p){vec3 o=p;float w=wElbow(o),u=wAnkle(o);p=turnq(partq(qe,w),o-pe)+pe;if(u>0.)p=mix(p,turnq(qf,o-pf)+turnq(qe,pf-pe)+pe,u);}
void bendN(vec3 o,inout vec3 n){float w=wElbow(o),u=wAnkle(o);vec3 m=turnq(partq(qe,w),n);if(u>0.)m=mix(m,turnq(qf,n),u);n=m;}
`
function limb(node,e,h,soft,ankle){
 const U={qe:{value:new T.Vector4(0,0,0,1)},qf:{value:new T.Vector4(0,0,0,1)},pe:{value:e.clone()},pf:{value:(ankle||V(0,-9,0)).clone()},so:{value:soft},an:{value:ankle?1:0}},made=new Map(),meshes=[]
 const wire=(m,normal)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=BEND+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nbendP(transformed);');if(normal)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nbendN(position,objectNormal);')};m.customProgramCacheKey=()=>'bend'+(normal?1:0);return m}
 node.updateMatrixWorld(true);const inv=node.matrixWorld.clone().invert(),M=new T.Matrix4(),depth=wire(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}),false)
 node.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone(),a=g.attributes.position,n=g.attributes.normal,P=new Float32Array(a.count*3),Q=new Float32Array(a.count*3),p=V();M.multiplyMatrices(inv,m.matrixWorld);const N=new T.Matrix3().getNormalMatrix(M)
  for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(M).toArray(P,i*3);p.fromBufferAttribute(n,i).applyMatrix3(N).normalize().toArray(Q,i*3)}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));g.computeBoundingSphere();g.boundingSphere.radius+=.5;m.geometry=g;m.frustumCulled=false;meshes.push(m)})
 for(const m of meshes){let k=m;while(k!==node){k.position.set(0,0,0);k.quaternion.identity();k.scale.setScalar(1);k=k.parent}if(!made.has(m.material))made.set(m.material,wire(m.material.clone(),true));m.material=made.get(m.material);m.customDepthMaterial=depth}
 const A=e.length(),L=h.clone().sub(e).length(),E0=e.clone().normalize(),F0=h.clone().sub(e).normalize(),O={node,parts:meshes,e,h,elbow:new T.Quaternion(),end:new T.Quaternion(),reach:A+L,
  solve(t,pole,out,K=1){t.multiplyScalar(1/K);const d=t.length(),D=clamp(d,abs(A-L)+.03,(A+L)*.996),dir=t.clone().normalize(),k=(A*A+D*D-L*L)/(2*A*D),s=Math.sqrt(max(0,1-k*k)),side=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize(),el=dir.clone().multiplyScalar(A*k).addScaledVector(side,A*s)
   out.s.setFromUnitVectors(E0,el.clone().normalize());const f=dir.multiplyScalar(D).sub(el).normalize().applyQuaternion(out.s.clone().invert());out.e.setFromUnitVectors(F0,f);out.far=d/D;return out},
  skin(){U.qe.value.copy(O.elbow);U.qf.value.copy(O.end)}}
 return O
}
/** coat tails: a hem that can be taken up, so that they neither hang into a wheel nor through the floor */
const HEM={u:'uniform float hem;',p:'float dn=max(0.,-transformed.y);if(dn>hem){transformed.xz*=(.144+.163*hem)/(.144+.163*dn);transformed.y=-hem-.012*(dn-hem);}',n:''}
/** a panel in front that lies on the thighs and falls straight down from the knees; hem.x = its length to the knee, yz = which way is down, w = how much of the rest shows */
const FOLD={u:'uniform vec4 hem;',p:'float dn=-transformed.y-hem.x;if(dn>0.){transformed.y=-hem.x;transformed.yz+=hem.yz*dn*hem.w;}',n:'if(-position.y>hem.x)objectNormal.yz=vec2(-hem.y*objectNormal.y+hem.z*objectNormal.z,-hem.z*objectNormal.y-hem.y*objectNormal.z);'}
/** a tail that is part of the body: pressed flat against the back of a seat */
const PRESS={u:'uniform vec2 hem;',p:'if(transformed.y<hem.y&&transformed.z<hem.x){transformed.z=hem.x+.02*(transformed.z-hem.x);transformed.x*=.62;}',n:''}
function tails(node,W=HEM,value=9,skip=null){
 const hem={value},made=new Map(),M=new T.Matrix4(),N=new T.Matrix3(),list=[];node.updateMatrixWorld(true);const inv=node.matrixWorld.clone().invert()
 const wire=m=>{m.onBeforeCompile=s=>{s.uniforms.hem=hem;s.vertexShader=W.u+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+W.p).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+W.n)};m.customProgramCacheKey=()=>W.u+W.p.length;return m},depth=wire(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}))
 node.traverse(m=>{if(!m.isMesh)return;let q=m;while(skip&&q!==node){if(skip.test(q.name))return;q=q.parent}list.push(m)})
 for(const m of list){const g=m.geometry.clone(),a=g.attributes.position,n=g.attributes.normal,P=new Float32Array(a.count*3),Q=new Float32Array(a.count*3),p=V();M.multiplyMatrices(inv,m.matrixWorld);N.getNormalMatrix(M);for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(M).toArray(P,i*3);p.fromBufferAttribute(n,i).applyMatrix3(N).normalize().toArray(Q,i*3)}g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(Q,3));m.geometry=g;m.frustumCulled=false}
 for(const m of list){let k=m;while(k!==node){k.position.set(0,0,0);k.quaternion.identity();k.scale.setScalar(1);k=k.parent}if(!made.has(m.material))made.set(m.material,wire(m.material.clone()));m.material=made.get(m.material);m.customDepthMaterial=depth}
 node.userData.hem=hem
}
let mirror=null
/** gives a freshly loaded figure its limbs, its face switches and the table that carries poses over from the frog */
export function dress({frog,rig,rest,J,k,base,gl}){
 mirror??=(()=>{const g=new T.PMREMGenerator(gl),t=g.fromScene(new RoomEnvironment(),.04).texture;g.dispose();return t})()
 if(rig.Coat)tails(rig.Coat);if(rig.Skirt)tails(rig.Skirt,FOLD,new T.Vector4(9,-1,0,1));if(k==='nailong')tails(rig.Torso,PRESS,new T.Vector2(-9,0),/^(Arm|Skirt|Coat)|_lid|_mouth/);
 const mats=new Set(),lids=[],mouths=[],props=[];const alive={};frog.traverse(m=>{if(!m.isMesh)return;mats.add(m.material);if(/^Face_|^Bag$/.test(m.name))alive[m.name.replace('Face_','').toLowerCase()]=m;m.castShadow=m.receiveShadow=true;if(/_lid$/.test(m.parent?.name)||/_lid$/.test(m.name))lids.push(m);else if(/_mouth$/.test(m.name)||/_mouth$/.test(m.parent?.name))mouths.push(m);else if(/_prop$/.test(m.name)||/_prop$/.test(m.parent?.name))props.push(m)})
 for(const m of mats){m.transparent=true;m.userData.o=m.opacity;m.side=T.FrontSide;m.envMap=mirror;m.envMapIntensity=.3;if(m.map)m.map.anisotropy=4}
 for(const q of [...lids,...mouths,...props]){q.visible=false;if(!props.includes(q))q.castShadow=false}
 const d=(a,b,s)=>V(s*(a[0]-b[0]),a[1]-b[1],a[2]-b[2]),arms={},legs={},soft=clamp((J.arm[1]-J.elbow[1])*.32,.05,.075)
 for(const s of [-1,1]){const w=d(J.wrist,J.arm,s),e=d(J.elbow,J.arm,s);arms[s]=limb(rig['Arm'+s],e,w.clone().addScaledVector(w.clone().sub(e).normalize(),.055),soft);const kn=d(J.knee,J.leg,s),an=d(J.ankle,J.leg,s);legs[s]=limb(rig['Leg'+s],kn,an,clamp(-kn.y*.28,.035,.09),an)}
 const ty=J.torso[1],body=front(rig.Torso,/^(Arm|Skirt|Coat|Face_|Bag)|_lid|_mouth/),old=base.front,own=[-ty,0,(J.arm[1]-ty)*.52,J.arm[1]-ty,J.mouth[0]-(J.eye[1]-J.mouth[0])*.5-ty,J.mouth[0]-ty,J.eye[1]-ty,J.H-ty],his=[-.38,0,.29,.56,.655,.742,.836,.97]
 const level=y=>{let i=1;while(i<7&&his[i]<y)i++;return own[i-1]+(own[i]-own[i-1])*(y-his[i-1])/(his[i]-his[i-1])},r=(J.leg[1]-J.ankle[1])/.36
 const map={r,hand(s,x,y,z){const Y=y>.97?level(.97)+(y-.97):level(y),w0=old.w(y),w1=body.w(Y),a=abs(x),X=a<w0?a*w1/w0:w1+(a-w0)*max(1,min(r,1.4)),f0=old.z(a,y),near=a<w0&&z>f0*.6;return [sign(x)*X,Y,near?z-f0+body.z(X,Y)+.012:z]},
  foot(s,x,y,z){return [sign(x)*max(.02,J.ankle[0]+(abs(x)-.13)*min(1.5,r)),J.ankle[1]+(y-.072)*r,z*r]}}
 return {arms,legs,lids,mouths,props,mats,map,alive:alive.eyes?alive:null,back:-J.back,touch:th=>{let l=0;for(let y=ty*-1+.05;y<J.H-ty;y+=.03)l=max(l,body.z(0,y)*Math.sin(th)-(y+ty)*Math.cos(th));return l}}
}
export const survey=torso=>front(torso,/^(Arm|Cheek)/)
