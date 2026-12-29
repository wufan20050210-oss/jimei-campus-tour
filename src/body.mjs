// People with a skeleton: one skinned mesh each (one draw call), knees, elbows, a neck and a waist, and a loose body for when they are thrown about.
import * as T from 'three'
import {FOLK} from './folk.mjs'
import {lamplit} from './surface.mjs'
import {B,SHY,BUILD,LOOK,TEACHERS,GUARD,DRIVER,HOLD,buildOf,cut,wardrobeSheet} from './cast.mjs'
export {B,LOOK,TEACHERS,GUARD,DRIVER}
const {PI,sin,cos,abs,max,min,hypot,sqrt,exp,acos}=Math
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),clamp=(v,a,b)=>max(a,min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},lerp=(a,b,k)=>a+(b-a)*k
const PARENT=[-1,0,1,1,1,3,4,0,0,7,8,2,2,2,2]
export const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,metalness:0,alphaTest:.5,alphaToCoverage:true,side:T.DoubleSide}),sooty=cloth.clone();sooty.color.set(0x6f645c)
// hair and hems are single sheets seen from both sides: they keep the light of the side they were made for
export const even=m=>{const b=m.onBeforeCompile,k=m.customProgramCacheKey;m.customProgramCacheKey=()=>k.call(m)+'|even';m.onBeforeCompile=(s,g)=>{b.call(m,s,g);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;nonPerturbedNormal=normal;')};return m}
even(lamplit(cloth));even(lamplit(sooty))
// turned to dust: the cloth falls apart in grains, glowing at the edge
export const DUST={value:0},dusty=even(lamplit(sooty.clone()));dusty.color.set(0xffffff);{const b=dusty.onBeforeCompile,k=dusty.customProgramCacheKey;dusty.customProgramCacheKey=()=>k.call(dusty)+'|dust';dusty.onBeforeCompile=(s,g)=>{b.call(dusty,s,g);s.uniforms.uDust=DUST;s.fragmentShader='uniform float uDust;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
{vec3 gq=floor(vPw*52.);float gh=fract(sin(dot(gq,vec3(12.9898,78.233,37.719)))*43758.5453),gw=.5+.5*sin(vPw.x*7.+vPw.y*4.3+sin(vPw.z*6.)*1.7),ge=uDust*1.75-(.55*gw+.45*gh)-.12;if(ge>.32)discard;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.19,.14)*(.6+.8*gh),smoothstep(-.28,.12,ge));}`)}}
/** a person standing on the origin of .g and looking along +Z. arms, fore, legs, shins: right side first */
export function person(k,phone,L=LOOK[k%LOOK.length]){
 if(!cloth.map){cloth.map=sooty.map=dusty.map=wardrobeSheet();cloth.needsUpdate=sooty.needsUpdate=dusty.needsUpdate=true}
 const bones=PARENT.map(()=>new T.Bone());PARENT.forEach((p,i)=>p>=0&&bones[p].add(bones[i]))
 const g=new T.Group(),m=new T.SkinnedMesh(cut(L,{phone:!!phone}),cloth);m.castShadow=true;m.add(bones[0]);g.add(m)
 const p={g,mesh:m,bones,hips:bones[B.hips],spine:bones[B.spine],head:bones[B.head],eyes:bones[B.eyes],lips:bones[B.lips],say:bones[B.say],glee:bones[B.glee],arms:[bones[B.armR],bones[B.armL]],fore:[bones[B.foreR],bones[B.foreL]],legs:[bones[B.legR],bones[B.legL]],shins:[bones[B.shinR],bones[B.shinL]],tone:k}
 /** other clothes, and with them another body */
 p.wear=(L,ph=false)=>{const b=buildOf(L);p.L=L;p.phone_=ph;p.with_=p.far_=p.sit_=false;m.geometry=cut(L,{phone:ph});if(p.build!==b){p.build=b;bones.forEach((q,i)=>{const o=PARENT[i]<0?[0,0,0]:b.AT[PARENT[i]],a=b.AT[i];q.position.set(a[0]-o[0],a[1]-o[1],a[2]-o[2]);q.rotation.set(0,0,0);q.scale.setScalar(1)});p.arms_=null;const f=m.matrixWorld.clone();g.position.set(0,0,0);g.rotation.set(0,0,0);g.scale.setScalar(1);const o=g.parent;o?.remove(g);g.updateMatrixWorld(true);if(!p.skel){p.skel=new T.Skeleton(bones);m.bind(p.skel,new T.Matrix4())}else p.skel.calculateInverses();o?.add(g);void f}
  p.size=b.size*(L.size||1);g.scale.setScalar(p.size);p.tall=b.tall*p.size;p.rl=b.rl;p.say.scale.setScalar(1e-3);p.glee.scale.setScalar(1e-3);m.boundingSphere=new T.Sphere(V(0,b.tall/2,0),1.9);return p}
 /** put what he carries into his hands, or away */
 p.carry=on=>{on=!!(on&&p.L.kit);if(on!==p.with_){p.with_=on;m.geometry=cut(p.L,{phone:p.phone_,kit:on,far:p.far_,sit:p.sit_})}return on}
 /** simpler drawing for people further off */
 p.away=on=>{if(on!==p.far_||(!on&&p.detail!==FOLK.revision)){p.detail=FOLK.revision;p.far_=on;m.geometry=cut(p.L,{phone:p.phone_,kit:p.with_,far:on,sit:p.sit_})}}
 /** skirts and tied jackets lie differently on a seat */
 p.sits=on=>{if(on!==p.sit_){p.sit_=on;m.geometry=cut(p.L,{phone:p.phone_,kit:p.with_,far:p.far_,sit:on})}}
 return p.wear(L,!!phone)
}
/** a living face at time t: blinks; o.talk 0–1 moves the mouth, o.glee laughs, o.wow stares, o.shut closes the eyes */
export function live(p,t,o={}){
 if(!p.L.head)return;const k=p.tone*1.618+(p.L.size||1)*7,T_=t+k*3.1,per=2.6+(k%1)*2.2,b=T_%per,dbl=((T_/per|0)%4===3)?.24:9,near=x=>max(0,1-abs(x-.07)/.07),bl=max(near(b),near(b-dbl)),shut=o.shut?1:bl,glee=o.glee?1:0
 p.eyes.scale.set(glee?1e-3:1+.10*shut,glee?1e-3:(o.wow?1.14:1)*(1-.86*shut),glee?1e-3:1);p.glee.scale.setScalar(glee?1:1e-3)
 const a=o.talk?clamp(.5+.38*sin(T_*13)+.30*sin(T_*7.3+k)+.22*sin(T_*21.7),.12,1.2)*o.talk:0,shy=SHY.has(p.L.face),open=glee?1.05:o.wow?.85:a
 if(shy&&open>.05){p.lips.scale.setScalar(1e-3);p.say.scale.set(o.wow?.55:.72+.18*(1-min(1,open)),open,1)}else{p.say.scale.setScalar(1e-3);p.lips.scale.set(o.wow?.62:1,o.talk?.45+.65*a:o.wow?1.2:1,1)}}
/** the hands go where HOLD says; the chest must be posed before */
const hv=V(),hp=V(),hq=new T.Quaternion()
export function hold(p,what=p.L.kit){const h=HOLD[what],b=p.build;if(!h)return;for(const i of [0,1]){if(!h.hands[i])continue;const s=i?1:-1;hv.set(...h.hands[i]);hv.x-=s*b.SX;hv.y-=b.SHO;limb(p.arms[i],p.fore[i],b.arm[i],b.fore[i],hv,hp.set(...h.pole[i]))}}
/** seated on something: hips where the seat is */
export function seated(p,thigh=-1.36,knee=1.36){p.sits(true);for(const i of [0,1]){p.legs[i].rotation.set(thigh,0,(i?-1:1)*-.05);p.shins[i].rotation.set(knee,0,0)}return p}
/** one hand (0 right, 1 left) to a point given where the person stands */
export const reach=(p,i,x,y,z,pole=[.6,-1,-.2])=>{const b=p.build,s=i?1:-1,o=p.g.position;hv.set((x-o.x)/p.size,(y-o.y)/p.size-b.SPINE,(z-o.z)/p.size).applyQuaternion(hq.copy(p.spine.quaternion).invert());hv.x-=s*b.SX;hv.y-=b.SHO-b.SPINE;limb(p.arms[i],p.fore[i],b.arm[i],b.fore[i],hv,hp.set(s*pole[0],pole[1],pole[2]))}
/** put a seated person so that his hip joints are at height h */
export const sitAt=(p,x,h,z)=>{p.g.position.set(x,h-p.build.HIP*p.size,z);return p}
// ---- two-bone limbs: put the end of a limb at t (in the frame of the parent bone, from the joint), elbow or knee towards pole
const dir=V(),side=V(),el=V(),f_=V(),q1=Q()
export function limb(up,low,R1,R2,t,pole){
 const a=R1.length(),b=R2.length(),D=clamp(t.length(),abs(a-b)+.02,(a+b)*.998),k=clamp((a*a+D*D-b*b)/(2*a*D),-1,1),s=sqrt(max(0,1-k*k));dir.copy(t).normalize();side.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize()
 el.copy(dir).multiplyScalar(a*k).addScaledVector(side,a*s);up.quaternion.setFromUnitVectors(f_.copy(R1).normalize(),t=el.clone().normalize());f_.copy(dir).multiplyScalar(D).sub(el).normalize().applyQuaternion(q1.copy(up.quaternion).invert());low.quaternion.setFromUnitVectors(side.copy(R2).normalize(),f_)
}
// ---- the loose body: thirteen points and the distances between them
const N=13,[SR,SL,HR,HL,HD,ER,EL,PR,PL,KR,KL,FR,FL]=Array.from({length:N},(_,i)=>i)
const RAD=[.1,.1,.105,.105,.15,.045,.045,.04,.04,.055,.055,.05,.05],MASS=[1,1,1.3,1.3,1,.45,.45,.3,.3,.6,.6,.45,.45]
/** the loose body of a build at its size: how far its points are apart and how thick it is */
const PAIRS=[[SR,SL],[HR,HL],[SR,HR],[SL,HL],[SR,HL],[SL,HR],[HD,SR],[HD,SL],[HD,HR],[HD,HL],[SR,ER],[SL,EL],[ER,PR],[EL,PL],[HR,KR],[HL,KL],[KR,FR],[KL,FL]]
const APART=[[PR,SR,.17],[PL,SL,.17],[FR,HR,.3],[FL,HL,.3],[KR,KL,.12],[FR,FL,.1],[ER,HR,.17],[EL,HL,.17],[PR,HD,.17],[PL,HD,.17],[KR,SR,.3],[KL,SL,.3],[PR,HL,.14],[PL,HR,.14]]
const loosed=new Map(),limp=n=>{const b=n.build,k=(n.L.folk||n.L.build)+n.size;let q=loosed.get(k);if(q)return q;const p=[],Z=n.size,{SX,SHO,HX,HIP}=b;p[SR]=V(-SX,SHO,0);p[SL]=V(SX,SHO,0);p[HR]=V(-HX,HIP,0);p[HL]=V(HX,HIP,0);p[HD]=V(0,b.headY,.01);for(const [i,e,h,kn,f] of [[0,ER,PR,KR,FR],[1,EL,PL,KL,FL]]){p[e]=p[i?SL:SR].clone().add(b.arm[i]);p[h]=p[e].clone().add(b.fore[i]);p[kn]=p[i?HL:HR].clone().add(b.leg[i]);p[f]=p[kn].clone().add(b.shin[i]).setY(.05*b.rl)}
 const guard=n.L.build==='guard',R=RAD.map(r=>r*Z);R[HD]=b.headR*Z;if(guard){R[SR]=R[SL]=.15;R[HR]=R[HL]=.13;R[KR]=R[KL]=.10;R[FR]=R[FL]=.08;R[ER]=R[EL]=.07;R[PR]=R[PL]=.06}
 q={bonds:PAIRS.map(([a,b])=>[a,b,p[a].distanceTo(p[b])*Z]),apart:APART.map(([a,b,d])=>[a,b,min(d*Z*(guard?b===HD?2.2:.6:1),p[a].distanceTo(p[b])*Z*.95)]),rad:R};loosed.set(k,q);return q}
const tv=V(),xa=V(),ya=V(),za=V(),mat=new T.Matrix4(),qa=Q(),qb=Q(),qc=Q()
/** let go of a person n: velocity (three.js axes), and the turn it gets with it */
export function loosen(n,v,spin){
 n.outer.updateMatrixWorld(true);const p=n.rag?.p||Array.from({length:N},()=>V()),o=n.rag?.o||Array.from({length:N},()=>V()),at=(b,i)=>p[i].setFromMatrixPosition(b.matrixWorld),end=(b,i,r)=>p[i].copy(r).applyMatrix4(b.matrixWorld)
 at(n.arms[0],SR);at(n.arms[1],SL);at(n.legs[0],HR);at(n.legs[1],HL);p[HD].set(0,n.build.headY-n.build.NECK,.01).applyMatrix4(n.head.matrixWorld);at(n.fore[0],ER);at(n.fore[1],EL);end(n.fore[0],PR,n.build.fore[0]);end(n.fore[1],PL,n.build.fore[1]);at(n.shins[0],KR);at(n.shins[1],KL);end(n.shins[0],FR,n.build.shin[0]);end(n.shins[1],FL,n.build.shin[1])
 const c=V();for(const i of [SR,SL,HR,HL])c.addScaledVector(p[i],.25);const H=1/90
 for(let i=0;i<N;i++){tv.copy(p[i]).sub(c).cross(spin).negate().add(v);if(i>HD)tv.multiplyScalar(.85+.3*Math.random());o[i].copy(p[i]).addScaledVector(tv,-H)}
 n.rag={p,o,rest:0,acc:0,g:null,age:0,hit:0}
}
/** one frame of tumbling. env: ground(x,y,h), solid(x,y,r,h), carts(point,r,velocity) */
export function tumble(n,dt,env){
 const R=n.rag,{p,o}=R,H=1/90,{bonds:BONDS,apart:APART,rad:RAD}=limp(n);R.acc=min(R.acc+dt,.06);R.age+=dt
 if(!R.g||(R.tick=(R.tick||0)+1)%2===0){R.g??=new Float32Array(N);const h=env.ground((p[HR].x+p[HL].x)/2,-(p[HR].z+p[HL].z)/2,min(p[HR].y,p[HL].y));for(let i=0;i<N;i++)R.g[i]=env.ground(p[i].x,-p[i].z,min(p[i].y,h+.5))}
 let fast=0,bump=0;const bag=n.L.bag?n.size:0;let lie=0
 while(R.acc>=H){R.acc-=H;if(bag){axes(p[SR],p[SL],p[HR],p[HL]);lie=ease(za.y*1.4)}
  for(let i=0;i<N;i++){const a=p[i],b=o[i],vx=(a.x-b.x)*.9985,vy=(a.y-b.y)*.9985-12.5*H*H,vz=(a.z-b.z)*.9985;b.copy(a);a.x+=vx;a.y+=vy;a.z+=vz}
  for(let it=0;it<5;it++){
   for(const [i,j,d] of BONDS){tv.copy(p[j]).sub(p[i]);const l=tv.length()||1e-6,w=(l-d)/l,a=MASS[j]/(MASS[i]+MASS[j]);p[i].addScaledVector(tv,w*a);p[j].addScaledVector(tv,-w*(1-a))}
   for(const [i,j,d] of APART){tv.copy(p[j]).sub(p[i]);const l=tv.length()||1e-6;if(l<d){const w=(l-d)/l*.5;p[i].addScaledVector(tv,w);p[j].addScaledVector(tv,-w)}}
   for(let i=0;i<N;i++){const g=R.g[i]+RAD[i]+(bag&&i<4?(i<2?.235:.150)*bag*lie:0);if(p[i].y<g){if(it===0){bump=max(bump,(o[i].y-p[i].y)/H);const k=.42;o[i].x+=(p[i].x-o[i].x)*k;o[i].z+=(p[i].z-o[i].z)*k;const vy=p[i].y-o[i].y;o[i].y=g+vy*.22}p[i].y=g}}
  }
  // knees bend one way, elbows the other
  axes(p[SR],p[SL],p[HR],p[HL]);for(const [h,k,f,s] of [[HR,KR,FR,1],[HL,KL,FL,1],[SR,ER,PR,-1],[SL,EL,PL,-1]]){tv.copy(p[h]).add(p[f]).multiplyScalar(.5).sub(p[k]);const e=tv.dot(za)*s;if(e>-.005){const w=min(.02,e+.005)*.5;p[k].addScaledVector(za,s*w);p[f].addScaledVector(za,-s*w)}}
 }
 // walls, trees, vehicles
 for(const i of [HD,SR,SL,HR,HL,PR,PL,KR,KL,FR,FL]){const a=p[i],b=o[i],r=RAD[i]*.9,h=min(max(0,a.y-RAD[i]),(R.g[i]||0)+.85);env.carts?.(a,b,r)
  if(env.solid(a.x,-a.z,r,h)){const sx=R.sx||(R.sx=[]),q=sx[i];if(q&&!env.solid(q[0],-q[1],r,h)){const vx=a.x-b.x,vz=a.z-b.z;a.x=q[0];a.z=q[1];b.x=a.x+vx*.3;b.z=a.z+vz*.3;bump=max(bump,hypot(vx,vz)/H*.5)}else{const c=i<4?HD:HR;a.x+=(p[c].x-a.x)*.25;a.z+=(p[c].z-a.z)*.25;b.x=a.x;b.z=a.z}}
  else{(R.sx||=[])[i]=[a.x,a.z]}}
 for(let i=0;i<4;i++)fast=max(fast,p[i].distanceTo(o[i])/H)
 R.rest=fast<.35?R.rest+dt:0;R.fast=fast;return bump
}
function axes(sr,sl,hr,hl){xa.copy(sl).sub(sr).add(hl).sub(hr).normalize();ya.copy(sr).add(sl).sub(hr).sub(hl).normalize();za.crossVectors(xa,ya).normalize();xa.crossVectors(ya,za)}
/** the skeleton follows the points; outer stands under the hips and keeps its own turn */
export function drape(n,ground){
 const {p}=n.rag,O=n.outer,b=n.build;tv.copy(p[HR]).add(p[HL]).multiplyScalar(.5);n.x=tv.x;n.y=-tv.z;const g=ground;O.position.set(tv.x,g,tv.z);O.quaternion.setFromEuler(O.rotation);qa.copy(O.quaternion).invert();n.hips.position.set(0,(tv.y-g)/n.size,0)
 // pelvis and chest each from their own pair of points
 xa.copy(p[HL]).sub(p[HR]).normalize();ya.copy(p[SR]).add(p[SL]).sub(p[HR]).sub(p[HL]).normalize();za.crossVectors(xa,ya).normalize();xa.crossVectors(ya,za);qb.setFromRotationMatrix(mat.makeBasis(xa,ya,za));n.hips.quaternion.copy(qa).multiply(qb)
 xa.copy(p[SL]).sub(p[SR]).normalize();za.crossVectors(xa,ya).normalize();xa.crossVectors(ya,za);qc.setFromRotationMatrix(mat.makeBasis(xa,ya,za));n.spine.quaternion.copy(qb).invert().multiply(qc)
 const aim=(b,rest,from,to,Qp)=>{tv.copy(p[to]).sub(p[from]).normalize().applyQuaternion(q1.copy(Qp).invert());b.quaternion.setFromUnitVectors(f_.copy(rest).normalize(),tv);return Q().copy(Qp).multiply(b.quaternion)}
 n.head.quaternion.setFromUnitVectors(f_.set(0,1,0),tv.copy(p[HD]).sub(el.copy(p[SR]).add(p[SL]).multiplyScalar(.5)).normalize().applyQuaternion(q1.copy(qc).invert()))
 for(const [i,s,e,h,H_,k,f] of [[0,SR,ER,PR,HR,KR,FR],[1,SL,EL,PL,HL,KL,FL]]){aim(n.fore[i],b.fore[i],e,h,aim(n.arms[i],b.arm[i],s,e,qc));aim(n.shins[i],b.shin[i],k,f,aim(n.legs[i],b.leg[i],H_,k,qb))}
}
/** lying: which way the head points and whether the face is up */
export function lying(n){const {p}=n.rag;axes(p[SR],p[SL],p[HR],p[HL]);return {head:Math.atan2(ya.x,-ya.z),up:za.y>0}}
// ---- poses: hip height and turn, then every joint; a pose can be mixed with where the body is now
export const still=()=>({y:.7,hips:Q(),spine:Q(),head:Q(),limbs:Array.from({length:8},Q)})
const list=n=>[...n.arms,...n.fore,...n.legs,...n.shins]
export function take(n,P=still()){P.y=n.hips.position.y;P.hips.copy(n.hips.quaternion);P.spine.copy(n.spine.quaternion);P.head.copy(n.head.quaternion);list(n).forEach((b,i)=>P.limbs[i].copy(b.quaternion));return P}
export function mix(n,P,k){n.hips.position.y=lerp(P.y,n.hips.position.y,k);n.hips.quaternion.slerpQuaternions(P.hips,qa.copy(n.hips.quaternion),k);n.spine.quaternion.slerpQuaternions(P.spine,qa.copy(n.spine.quaternion),k);n.head.quaternion.slerpQuaternions(P.head,qa.copy(n.head.quaternion),k);list(n).forEach((b,i)=>b.quaternion.slerpQuaternions(P.limbs[i],qa.copy(b.quaternion),k))}
/** set joints by angle; y counts for legs of .7, whatever the build: x = forwards(-) or back(+), z = outwards for arms */
export function pose(n,o){
 n.hips.position.set(0,(o.y??.7)*n.rl,o.z||0);n.hips.rotation.set(o.pitch||0,o.turn||0,o.roll||0);n.spine.rotation.set(o.bend||0,o.twist||0,o.lean||0);n.head.rotation.set(o.nod||0,o.look||0,o.tip||0)
 for(const i of [0,1]){const s=i?1:-1;n.arms[i].rotation.set(o.arm?.[i]||0,0,s*((o.out?.[i]??.06)+n.build.splay*max(0,cos(o.arm?.[i]||0))));n.fore[i].rotation.set(o.elbow?.[i]??-.18,0,-s*(o.fold?.[i]||0));n.legs[i].rotation.set(o.leg?.[i]||0,0,s*(o.wide||0));n.shins[i].rotation.set(o.knee?.[i]||0,0,0)}
}
