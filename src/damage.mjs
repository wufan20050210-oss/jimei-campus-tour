// What a rocket does to a building: a ragged hole with broken concrete, bent bars and a heap of rubble below. All of them stay, however many buildings one goes for;
// the shader opens the ones near the camera, farther ones are a black patch. Everything is repaired on the way back to the home page.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,skin} from './props.mjs'
import {holes} from './surface.mjs'
const {PI,sin,cos,abs,max,min,hypot}=Math,SLOTS=holes.list.length,ROCKS=18,EDGE=18,BARS=10
/** outline of a hole of radius 1 at angle a; the shader uses the same sum */
export const ragged=(a,s)=>.88+.09*sin(3*a+s)+.06*sin(5*a+2.3*s)+.045*sin(11*a+1.7*s)
const rnd=s=>{let a=Math.floor(s*1e4)+7;return()=>{a=a*1664525+1013904223>>>0;return a/4294967296}}
const frame=n=>{const u=(abs(n.y)>.9?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).cross(n).normalize();return [u,n.clone().cross(u)]}
function bowl(seed){ // the broken inside, radius 1, opening towards +Z
 const r=rnd(seed),A=34,R=[[1.03,.02],[1.02,-.14],[.97,-.3],[.8,-.44],[.52,-.6],[.24,-.66],[0,-.7]],P=[],C=[],c0=new T.Color(0xb9b1a4),c1=new T.Color(0x4b4641),c=new T.Color(),V=R.map(([q,z],i)=>Array.from({length:A},(_,j)=>{const a=j/A*2*PI,k=q*ragged(a,seed)*(i>1?1+(r()-.5)*.13:1);return [k*cos(a),k*sin(a),z+(i>1&&i<6?(r()-.5)*.13:0)]}))
 for(let i=0;i<R.length-1;i++)for(let j=0;j<A;j++){const k=(j+1)%A,q=[V[i][j],V[i][k],V[i+1][k],V[i+1][j]];for(const t of [[0,1,2],[0,2,3]]){c.copy(c0).lerp(c1,min(1,(i+r()*.7)/4.6));for(const v of t){P.push(...q[v]);C.push(c.r,c.g,c.b)}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();return g
}
const rock=()=>{const g=new T.IcosahedronGeometry(.5,0),p=g.attributes.position,r=rnd(3);const m={};for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();const s=m[k]??=.72+r()*.5;p.setXYZ(i,p.getX(i)*s*1.2,p.getY(i)*s*.85,p.getZ(i)*s)}g.computeVertexNormals();return paint(g,0xffffff)}
const bar=()=>{const c=new T.CatmullRomCurve3([[0,0,-.3],[0,0,0],[.05,.02,.24],[.17,.06,.4]].map(p=>new T.Vector3(...p)));return paint(new T.TubeGeometry(c,8,.016,5),0x7a5b48)}
const patch=seed=>{const P=[[0,0,0]],I=[];for(let j=0;j<34;j++){const a=j/34*2*PI,k=ragged(a,seed);P.push([k*cos(a),k*sin(a),0]);I.push(0,j+1,(j+1)%34+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P.flat(),3));g.setIndex(I);return g}
export function damage({scene,block,ground,ray,mobile,route}){
 const N=mobile?24:64,slot=new Array(SLOTS).fill(null),dark=new T.MeshBasicMaterial({color:0x2c2825});tmp2=new T.Vector3();let turn=0
 const root=new T.Group();scene.add(root);const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,flatShading:true})
 const list=[],make=(g,n)=>{const m=new T.InstancedMesh(g,mat,n);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.count=n;for(let i=0;i<n;i++)m.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));m.setColorAt(0,new T.Color(1,1,1));root.add(m);return m},rocks=make(rock(),N*(ROCKS+EDGE)),bars=make(bar(),N*BARS),tmp=new T.Object3D(),col=new T.Color(),TONE=[0xb8b0a3,0xa79f93,0x9b7363,0xc8c1b5,0x8f8980]
 // drawn once, too small to see, while the campus loads: the first hit must not wait for the graphics card
 const first=new T.Mesh(bowl(1),mat);first.scale.setScalar(1e-5);first.frustumCulled=false;first.receiveShadow=first.castShadow=true;root.add(first);for(const m of [rocks,bars])m.visible=true;const first2=new T.Mesh(patch(1),dark);first2.scale.setScalar(1e-5);first2.frustumCulled=false;first.add(first2);let warm=5
 const limit=N,off=i=>{holes.open[i]=0;holes.list[i].set(0,-999,0,0);slot[i]=null}
 const open=(h,i)=>{slot[i]=h;holes.list[i].set(h.p.x,h.p.y,h.p.z,h.r);holes.dir[i].copy(h.n);holes.seed[i]=h.seed;holes.open[i]=h.thin?2:1;h.patch.visible=false;h.mesh.visible=!h.thin}
 /** the shader has room for a few: they go to the holes that matter most from here */
 function share(eye,look){
  const v=new T.Vector3(),w=h=>{v.copy(h.p).sub(eye);const d=v.length();return d*(v.dot(look)<-6?3:1)*(slot.includes(h)?.85:1)/(.5+h.r)}
  const best=list.length<=SLOTS?list:list.map(h=>[w(h),h]).sort((a,b)=>a[0]-b[0]).slice(0,SLOTS).map(q=>q[1])
  for(let i=0;i<SLOTS;i++)if(slot[i]&&!best.includes(slot[i])){const h=slot[i];off(i);h.patch.visible=true;h.mesh.visible=false}
  for(const h of best)if(!slot.includes(h)){const i=slot.indexOf(null);if(i>=0)open(h,i)}
 }

 /** how wide the wall is around p: largest radius that is backed by something on (nearly) every side */
 function room(p,n,want){const [u,v]=frame(n),o=new T.Vector3(),d=n.clone().negate();for(const r of [want,want*.88,want*.76,want*.64,want*.52,want*.42,want*.33,.55,.38]){if(r>want)continue;let miss=0;for(let i=0;i<10;i++){const a=i/10*2*PI;o.copy(p).addScaledVector(u,cos(a)*r*1.02).addScaledVector(v,sin(a)*r*1.02).addScaledVector(n,.9);const t=ray(o,d,1.75);if(t==null||t<.2)miss++;if(miss>1)break}if(miss<=1)return r}return .3}
 function build(h){
  const [u,v]=frame(h.n),B=new T.Matrix4().makeBasis(u,v,h.n),q=new T.Quaternion().setFromRotationMatrix(B),r=rnd(h.seed+h.r),base=h.i*(ROCKS+EDGE)
  if(h.mesh){root.remove(h.mesh,h.patch);h.mesh.geometry.dispose();h.patch.geometry.dispose()}
  h.patch=new T.Mesh(patch(h.seed),dark);h.patch.position.copy(h.p).addScaledVector(h.n,.04);h.patch.quaternion.copy(q);h.patch.scale.setScalar(h.r);h.patch.visible=false;root.add(h.patch)
  h.mesh=new T.Mesh(bowl(h.seed),mat);h.mesh.position.copy(h.p);h.mesh.quaternion.copy(q);h.mesh.scale.set(h.r,h.r,h.r<.36?.22:h.open?.42:min(1.5,max(.62,.3+.32*h.r))*1.38);h.mesh.receiveShadow=true
  if(h.open){const g=h.mesh.geometry;g.setDrawRange(0,34*6*2)}root.add(h.mesh)
  const put=(m,k,x,y,z,s,a)=>{tmp.position.set(x,y,z);tmp.scale.set(...s);if(a)tmp.rotation.set(...a);tmp.updateMatrix();m.setMatrixAt(k,tmp.matrix)}
  for(let i=0;i<EDGE;i++){const a=(i+r()*.6)/EDGE*2*PI,k=h.r*ragged(a,h.seed)*(1+.02*r());let s=(.1+.15*r())*min(2,.6+h.r*.42);const o=h.p.clone().addScaledVector(u,k*cos(a)).addScaledVector(v,k*sin(a)),t=h.thin?ray(o.clone().addScaledVector(h.n,.7),h.n.clone().negate(),1.9):0;if(t==null)s=0;else if(h.thin){o.addScaledVector(h.n,.7-t-.16);s*=1.5}else o.addScaledVector(h.n,-.05-.08*r());put(rocks,base+i,o.x,o.y,o.z,[s*1.5,s,s],[r()*6,r()*6,r()*6]);rocks.setColorAt(base+i,col.setHex(TONE[Math.floor(r()*5)]))}
  // rubble at the foot of the wall
  const f=h.p.clone().addScaledVector(h.n,.75),g=ground(f.x,-f.z,h.p.y),W=.55+.42*h.r,near=route&&route(f.x,-f.z)<2.1;h.heap=[f.x,-f.z]
  for(let i=0;i<ROCKS;i++){const k=base+EDGE+i,t=i/ROCKS,s=(.14+.36*r()**1.8)*min(1.7,.7+.35*h.r)*(near?.4:1),a=(r()-.5)*2,o=f.clone().addScaledVector(u,a*W*1.25).addScaledVector(h.n,(r()-.45)*W*(near?.4:.95)),y=ground(o.x,-o.z,h.p.y);put(rocks,k,o.x,(y??g)+s*.22+(t>.72?s*.55:0),o.z,abs(h.n.y)>.6&&h.p.y-g<1?[0,0,0]:[s*1.3,s,s*1.1],[r()*.8,r()*6,r()*.8]);rocks.setColorAt(k,col.setHex(TONE[Math.floor(r()*5)]))}
  for(let i=0;i<BARS;i++){const a=(i+.5*r())/BARS*2*PI,k=h.r*ragged(a,h.seed)*.98;tmp.quaternion.copy(q);tmp.rotateZ(a+PI*(.8+.4*r()));tmp.position.copy(h.p).addScaledVector(u,k*cos(a)).addScaledVector(v,k*sin(a)).addScaledVector(h.n,-.2);tmp.scale.setScalar(h.r<.5||h.thin?0:.7+.5*r());tmp.updateMatrix();bars.setMatrixAt(h.i*BARS+i,tmp.matrix)}
  rocks.instanceMatrix.needsUpdate=bars.instanceMatrix.needsUpdate=rocks.instanceColor.needsUpdate=true;rocks.visible=bars.visible=true
  let i=slot.indexOf(h);if(i<0)i=slot.indexOf(null);if(i<0){i=turn++%SLOTS;const o=slot[i];o.patch.visible=true;o.mesh.visible=false}open(h,i)
  rocks.count=list.length*(ROCKS+EDGE);bars.count=list.length*BARS
  // the heap stands in the way only where nobody has to pass
  h.dyn.on=false;if(!near&&abs(h.n.y)<.6&&h.p.y-g<14){const w=W*.95,d=W*.62,U=[u.x,-u.z],M=[h.n.x,-h.n.z];h.dyn.p=[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[f.x+U[0]*a+M[0]*b,-f.z+U[1]*a+M[1]*b]);h.dyn.want=true}else h.dyn.want=false
 }
 const api={list,
  /** p, n in three.js coordinates. Returns 'hole', 'bigger' or '' when there is nothing broad enough to break */
  hit(p,n,want=2.5){
   n=n.clone().normalize();const old=list.find(h=>h.n.dot(n)>.8&&h.p.distanceTo(p)<h.r*1.05+.35)
   if(old){const r=min(old.thin?2.4:5.4,old.r*1.32+.2),q=old.p.clone().lerp(p,.22),fit=old.thin?r:room(q,n,r);if(fit>old.r+.03){old.p.copy(q);old.r=fit;build(old)}return 'bigger'}
   const full=want*(.9+.2*((p.x*7.3+p.z*3.1)%1+1)%1);let r=room(p,n,full),thin=false
   if(r<1.1){ // something narrow: look for a broader place right beside it, else break clean through
    const [u,v]=frame(n),d=n.clone().negate();let b=null;for(const l of [.7,1.3])for(let i=0;i<8;i++){const q=p.clone().addScaledVector(u,cos(i*PI/4)*l).addScaledVector(v,sin(i*PI/4)*l),t=ray(q.clone().addScaledVector(n,.5),d,1);if(t==null)continue;q.addScaledVector(n,.5-t);const k=room(q,n,full);if(k>=1.1&&(!b||k>b[0]+.2))b=[k,q]}
    if(b){r=b[0];p=b[1]}else{r=max(r,1.2);thin=true}
   }
   api.last=[r,p.toArray(),n.toArray()]
   const back=p.clone().addScaledVector(n,-1.5),open=abs(n.y)<.5&&!block(back.x,-back.z,.25,back.y)&&ray(p.clone().addScaledVector(n,-.35),n.clone().negate(),1.3)==null
   let h;if(list.length>=limit){h=list.shift();h.dyn.on=h.dyn.want=false;const s=slot.indexOf(h);if(s>=0)off(s)}else h={i:list.length,dyn:{p:[[0,0],[0,0],[0,0]],on:false,what:'wall'}}
   if(!h.known){h.known=true;block.dyn.push(h.dyn)}
   Object.assign(h,{p:p.clone(),n,r,open,thin,seed:((p.x*3.7+p.y*1.9+p.z*5.3)%6.28+6.28)%6.28});list.push(h);build(h);return 'hole'},
  /** the heap becomes solid once the frog is clear of it */
  update(x,y,cam){if(cam&&list.length>SLOTS&&(api.n=(api.n||0)+1)%12===0)share(cam.position,cam.getWorldDirection(tmp2));if(warm&&!--warm){first.visible=false;if(!list.length)rocks.visible=bars.visible=false}for(const h of list)if(h.dyn.want&&!h.dyn.on&&hypot(x-h.heap[0],y-h.heap[1])>1.6)h.dyn.on=true},
  repair(){for(const h of list){root.remove(h.mesh,h.patch);h.mesh.geometry.dispose();h.patch.geometry.dispose();h.mesh=h.patch=null;h.dyn.on=h.dyn.want=false}for(let i=0;i<SLOTS;i++)off(i);list.length=0;block.dyn.splice(0,block.dyn.length,...block.dyn.filter(d=>d.what!=='wall'));rocks.visible=bars.visible=false;const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<rocks.count;i++)rocks.setMatrixAt(i,z);for(let i=0;i<bars.count;i++)bars.setMatrixAt(i,z)}}
 return api
}
