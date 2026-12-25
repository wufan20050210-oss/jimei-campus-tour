// Shoulder launcher: a fast rocket, a fireball with rolling black smoke, a pressure ring, sparks and flying rubble. Nobody is hurt, everybody is sooty.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,tube,skin,ball} from './props.mjs'
const {PI,sin,cos,max,min,hypot,random}=Math
export const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const OLIVE=0x6f8060,DARK=0x343d3a,ORANGE=0xe2883a,CREAM=0xf6eeda
const cone=(z,r0,r1,l,c,n=14)=>{const g=new T.CylinderGeometry(r1,r0,l,n,1,true);g.rotateX(PI/2);g.translate(0,0,z);return paint(g,c)}
export function launcher(){ // points along +Z, grip hangs at the origin
 const l=[cone(.02,.075,.075,1.02,OLIVE),cone(-.6,.13,.075,.24,DARK),cone(.58,.075,.105,.14,DARK),cone(.24,.082,.082,.07,ORANGE),cone(-.2,.082,.082,.07,ORANGE)]
 l.push(tube([0,-.07,.1],[0,-.24,.07],.022,DARK,8),tube([0,-.07,-.2],[0,-.2,-.23],.02,DARK,8),tube([.0,.07,.16],[.0,.14,.16],.012,DARK,6),tube([0,.145,.06],[0,.145,.27],.026,DARK,8))
 for(const m of [mergeGeometries(l)]){const q=new T.Mesh(m,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}));q.castShadow=true;return q}
}
function shell(){
 const l=[cone(0,.055,.055,.3,CREAM),cone(.22,.055,.004,.15,ORANGE),cone(-.17,.035,.055,.05,DARK)]
 for(let i=0;i<4;i++){const g=new T.BoxGeometry(.008,.1,.11);g.translate(0,.09,-.13);g.rotateZ(i*PI/2+PI/4);l.push(paint(g,ORANGE))}
 return new T.Mesh(mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g)),skin)
}
// smoke and fire are one batch of camera-facing cards: the smoke half is drawn first, the glowing half on top of it
const CARD=`attribute vec4 at;attribute vec4 tone;attribute vec2 mode;varying vec2 u;varying vec4 c;varying float glow;varying float far;
void main(){u=uv;c=tone;glow=mode.y;vec4 v=modelViewMatrix*vec4(at.xyz,1.);float a=cos(mode.x),b=sin(mode.x);vec2 q=mat2(a,b,-b,a)*position.xy;v.xy+=q*at.w;far=-v.z;gl_Position=projectionMatrix*v;}`
const LOOK=`uniform sampler2D map;varying vec2 u;varying vec4 c;varying float glow;varying float far;
void main(){vec4 m=texture2D(map,u);float a=m.a*c.a*smoothstep(.25,1.3,far);if(a<.004)discard;vec3 k=c.rgb*(glow>.5?.55+.75*m.r:.62+.55*m.r);gl_FragColor=vec4(k,1.);
#include <colorspace_fragment>
gl_FragColor=vec4(gl_FragColor.rgb*a,glow>.5?a*.22:a);}`
const lumps=()=>canvas(128,128,g=>{ // a billow: many soft balls, brighter towards the upper left
 g.globalCompositeOperation='lighter';let s=5;const r=()=>(s=s*16807%2147483647)/2147483647
 for(let i=0;i<34;i++){const a=r()*6.28,q=Math.sqrt(r())*34,x=64+q*cos(a),y=64+q*sin(a),w=12+r()*17,l=150+Math.floor(80*(1-(x+y)/190)+r()*30),k=g.createRadialGradient(x,y,1,x,y,w);k.addColorStop(0,`rgba(${l},${l},${l},.34)`);k.addColorStop(1,`rgba(${l},${l},${l},0)`);g.fillStyle=k;g.fillRect(0,0,128,128)}
})
export function rocketry({scene,ground,mobile,flash:glare}){
 const root=new T.Group();scene.add(root)
 const NS=mobile?110:230,NF=mobile?60:130,N=NS+NF,geo=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1);geo.index=quad.index;geo.setAttribute('position',quad.attributes.position);geo.setAttribute('uv',quad.attributes.uv)
 const at=new T.InstancedBufferAttribute(new Float32Array(N*4),4),tone=new T.InstancedBufferAttribute(new Float32Array(N*4),4),mode=new T.InstancedBufferAttribute(new Float32Array(N*2),2);for(const a of [at,tone,mode])a.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('at',at);geo.setAttribute('tone',tone);geo.setAttribute('mode',mode);geo.instanceCount=N;for(let i=0;i<N;i++)mode.setX(i,random()*6.28),mode.setY(i,i>=NS?1:0)
 const cards=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:CARD,fragmentShader:LOOK,uniforms:{map:{value:lumps()}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation}));cards.frustumCulled=false;cards.renderOrder=6;root.add(cards)
 const P=Array.from({length:N},()=>({t:9,life:0})),head=[0,0],col=new T.Color(),c2=new T.Color()
 const card=(hot,o)=>{const n=hot?NF:NS,i=(hot?NS:0)+head[hot]++%n;Object.assign(P[i],{g:0,drag:1.6,o0:.85,c1:null,wait:0,spin:(random()-.5)*.9},o,{t:0});return P[i]},puff=o=>card(0,o),blaze=o=>card(1,o)
 // the pressure wave: a ring over the ground and a thin shell in the air
 const ringM=new T.MeshBasicMaterial({color:0xfff2cf,transparent:true,side:T.DoubleSide,depthWrite:false}),ring=new T.Mesh(new T.RingGeometry(.8,1,64).rotateX(-PI/2),ringM);root.add(ring)
 const waveM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying float e;void main(){vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=1.-abs(dot(n,normalize(v.xyz)));gl_Position=projectionMatrix*v;}',fragmentShader:'uniform float k;varying float e;void main(){gl_FragColor=vec4(vec3(1.,.95,.86)*pow(e,2.2)*(1.-smoothstep(.9,1.,e))*k,1.);}'}),wave=new T.Mesh(new T.SphereGeometry(1,32,20),waveM);root.add(wave);let boomT=9,size=1
 const burnt=canvas(256,256,g=>{let s=11;const r=()=>(s=s*16807%2147483647)/2147483647,q=g.createRadialGradient(128,128,4,128,128,112);q.addColorStop(0,'rgba(24,20,18,.92)');q.addColorStop(.4,'rgba(38,32,28,.7)');q.addColorStop(1,'rgba(60,52,46,0)');g.fillStyle=q;g.fillRect(0,0,256,256);g.translate(128,128);for(let i=0;i<46;i++){const a=r()*6.28,l=60+r()*66;g.strokeStyle=`rgba(28,23,20,${.2+.35*r()})`;g.lineWidth=1+r()*5;g.beginPath();g.moveTo(cos(a)*26,sin(a)*26);g.lineTo(cos(a+.05)*l,sin(a+.05)*l);g.stroke()}})
 const marks=Array.from({length:8},()=>{const m=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:burnt,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.visible=false;m.renderOrder=1;root.add(m);return {m,t:99}});let mi=0
 // rubble: lumps that fly, bounce and stay for a while; and sparks, drawn as short glowing streaks
 const M=mobile?60:130,lump=new T.IcosahedronGeometry(.5,0);{const p=lump.attributes.position,k={};for(let i=0;i<p.count;i++){const n=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(),s=k[n]??=.65+random()*.6;p.setXYZ(i,p.getX(i)*s*1.25,p.getY(i)*s*.8,p.getZ(i)*s)}lump.computeVertexNormals()}
 const chips=new T.InstancedMesh(lump,new T.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true}),M),bits=Array.from({length:M},()=>({t:99,life:0})),tmp=new T.Object3D();for(let i=0;i<M;i++)chips.setColorAt(i,col.setHex(0xcfc6b6));chips.frustumCulled=false;chips.castShadow=!mobile;root.add(chips)
 const K=mobile?36:90,streaks=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffc566,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),K),sparks=Array.from({length:K},()=>({t:9,life:0})),dir=new T.Vector3(),Zed=new T.Vector3(0,0,1);streaks.frustumCulled=false;streaks.renderOrder=7;root.add(streaks);let bi=0,si=0,warm=4
 const shells=[],later=[]
 const TONES=[0xcfc6b6,0xb9afa1,0xa8a096,0xb06a54,0x9b8f80,0xd9d2c4]
 /** one burst of fire and smoke; n: way out of the wall */
 function burst(x,y,z,s,n){
  const F=mobile?9:20,S=mobile?7:15,out=k=>{const a=random()*6.28,e=random()*1.7-.5,c=cos(e),v=[c*cos(a),sin(e),c*sin(a)];if(n){const d=v[0]*n.x+v[1]*n.y+v[2]*n.z;if(d<0)for(const [i,q] of [[0,n.x],[1,n.y],[2,n.z]])v[i]-=2*d*q;for(const [i,q] of [[0,n.x],[1,n.y],[2,n.z]])v[i]+=q*.7}return v.map(q=>q*k)}
  for(let i=0;i<2;i++)blaze({c:0xfff6da,c1:0xffb648,x,y,z,vx:0,vy:0,vz:0,life:.2,s0:3*s,s1:9.5*s,o0:1})
  for(let i=0;i<F;i++){const [vx,vy,vz]=out((3.5+random()*8)*s);blaze({c:i%3?0xffb03a:0xffe08a,c1:0xc23208,x:x+vx*.04,y:y+vy*.04,z:z+vz*.04,vx,vy:vy+1.2,vz,drag:4.2,g:-1.6,life:.34+random()*.5,s0:1.1*s,s1:(2.7+random()*2)*s,o0:.95})}
  for(let i=0;i<S;i++){const [vx,vy,vz]=out((2.4+random()*5.5)*s);puff({c:i%4?0x221d1a:0x4a4039,c1:0x8a8178,x,y:y+.2,z,vx,vy:vy+1.4+random()*2,vz,drag:2.6,g:-1.15,wait:.05+random()*.13,life:1.7+random()*1.7,s0:1.2*s,s1:(3.6+random()*2.4)*s,o0:.86})}
 }
 // rings that widen on the water
 const pools=Array.from({length:14},()=>{const m=new T.Mesh(ring.geometry,new T.MeshBasicMaterial({color:0xf4fbfc,transparent:true,depthWrite:false,side:T.DoubleSide}));m.visible=false;m.renderOrder=3;root.add(m);return {m,t:9,k:1}});let pi_=0
 const api={shells,
  /** metal on stone: a spray of sparks away from the wall */
  sparks(x,h,z,n=8,vx=0,vz=0){for(let i=0;i<n;i++){const b=sparks[si++%K],a=random()*6.28,v=2+random()*5;Object.assign(b,{t:0,life:.18+random()*.3,x,y:h,z,vx:vx+v*cos(a),vy:1+random()*4,vz:vz+v*sin(a)})}},
  /** burning: k 0…1, or only smouldering */
  flame(x,h,z,k,old){if(!old&&random()<.55)blaze({c:random()<.4?0xffe08a:0xffa030,c1:0xc22f08,x:x+(random()-.5)*.8,y:h+random()*.2,z:z+(random()-.5)*.8,vx:0,vy:1.4+random()*1.6,vz:0,drag:1,life:.3+random()*.35,s0:.35+.5*k,s1:.12,o0:.9});if(random()<.35+.3*k)puff({c:0x26211e,c1:0x77706a,x:x+(random()-.5)*.6,y:h+.4,z:z+(random()-.5)*.6,vx:(random()-.5)*.5,vy:1.5+random(),vz:(random()-.5)*.5,drag:.5,life:1.4+random()*1.2,s0:.4,s1:1.4+1.4*k,o0:.35+.4*k})},
  /** rubber smoke or dust kicked up */
  haze(x,h,z,k=1,c=0xd9d6cf){puff({c,c1:c,x,y:h+.12,z,vx:(random()-.5)*.8,vy:.35+random()*.4,vz:(random()-.5)*.8,drag:1.4,g:-.2,life:.6+random()*.6,s0:.25,s1:.9+.7*k,o0:.34*k})},
  ripple(x,z,k=1,sea=-.5){const r=pools[pi_++%pools.length];r.t=0;r.k=k;r.m.position.set(x,sea+.014+.0006*(pi_%9),z)},
  splash(x,h,z,k=1){
   const q=Math.sqrt(k);for(let i=0;i<(mobile?26:54)*k;i++){const a=random()*6.28,r=random(),v=(.5+2.1*r)*q;puff({c:0xf0f9fb,c1:0xd3e8ee,x:x+cos(a)*.28,y:h+.05,z:z+sin(a)*.28,vx:v*cos(a),vy:(1-r*.55)*(2.6+random()*3.6)*q,vz:v*sin(a),g:11,drag:.3,life:.55+random()*.5,s0:.1+.1*random(),s1:.2+.32*random(),o0:.9})}
   for(let i=0;i<10*k;i++){const a=random()*6.28;puff({c:0xf4fbfc,x,y:h+.08,z,vx:2.6*cos(a)*q,vy:.35,vz:2.6*sin(a)*q,drag:2.4,life:.8,s0:.35,s1:1.1*q,o0:.5})}
   for(let i=0;i<4;i++)pools[(pi_+i)%pools.length].wait=i*.16;for(let i=0;i<4;i++)api.ripple(x,z,1.1*q+.25*i)
  },
  /** a handful of drops thrown up by a hand or a foot */
  flick(x,h,z,vx=0,vz=0,n=5){for(let i=0;i<n;i++)puff({c:0xf3fafb,c1:0xd6e9ee,x:x+(random()-.5)*.26,y:h+.03,z:z+(random()-.5)*.26,vx:vx*.4+(random()-.5)*1.3,vy:.9+random()*1.6,vz:vz*.4+(random()-.5)*1.3,g:10,drag:.4,life:.32+random()*.26,s0:.05+.05*random(),s1:.12+.10*random(),o0:.85})},
  drop(x,y,z){puff({c:0xdff0f4,x,y,z,vx:0,vy:-.2,vz:0,g:9,drag:.1,life:.4,s0:.07,s1:.06,o0:.9})},
  launch(from,to,check,done){
   const d=to.clone().sub(from),len=max(.01,d.length()),m=shell();m.position.copy(from);d.divideScalar(len);m.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),d);root.add(m)
   shells.push({m,d,len,s:0,from:from.clone(),check,done,p:0,v:max(120,len/.26)})   // never more than a quarter of a second in the air
   for(let i=0;i<6;i++)puff({c:0xe9e4d8,x:from.x-d.x*1.3,y:from.y-d.y*1.3,z:from.z-d.z*1.3,vx:-d.x*6+(random()-.5)*3,vy:-.4+random()*.8,vz:-d.z*6+(random()-.5)*3,drag:4,life:.24+random()*.2,s0:.2,s1:.8,o0:.5})
   blaze({c:0xffe2a0,c1:0xff8a2a,x:from.x+d.x*.7,y:from.y+d.y*.7,z:from.z+d.z*.7,vx:0,vy:0,vz:0,life:.09,s0:.5,s1:1.3,o0:1})
  },
  /** three.js coordinates; o.n: normal of the wall that was hit */
  explode(x,h,z,wet,o={}){
   const g=ground(x,-z,h),low=h-g<2.2,n=o.n,s=(wet?.8:1.38)*(o.k||1);boomT=0;size=s;later.length=0;ring.position.set(x,(wet?(o.sea??-.46):g)+.1,z);ring.userData.on=low||wet;wave.position.set(x,h,z);glare?.(x,h,z)
   if(wet){for(let i=0;i<(mobile?26:60);i++){const a=random()*6.28,r=random(),v=(1+3.6*r);puff({c:0xe3f3f6,c1:0xcfe6ec,x:x+cos(a)*.5,y:h+.2,z:z+sin(a)*.5,vx:v*cos(a),vy:(1-r*.6)*(8+random()*7),vz:v*sin(a),g:11,drag:.35,life:1.3+random()*.8,s0:.5,s1:1.5,o0:.85})}for(let i=0;i<20;i++){const a=random()*6.28;puff({c:0xf4fbfc,x,y:h,z,vx:9*cos(a),vy:.6,vz:9*sin(a),drag:2.6,life:.9,s0:.6,s1:2.2,o0:.6})}return}
   burst(x,h+(low?.35:0),z,s,n)
   // two or three later bursts beside it
   for(let i=0;i<(mobile?1:3);i++){const a=random()*6.28,q=1+random()*1.3;later.push([.09+i*.1+random()*.04,x+cos(a)*q+(n?.x||0)*.8,h+random()*1.5,z+sin(a)*q+(n?.z||0)*.8,.42+random()*.25,n])}
   // dust rolling away over the ground
   if(low||n){const y=low?g:ground(x+(n?.x||0),-z-(n?.z||0),h);for(let i=0;i<(mobile?14:34);i++){const a=i/(mobile?14:34)*6.28+random()*.2,v=7+random()*7;if(n&&cos(a)*n.x+sin(a)*n.z<-.15)continue;puff({c:0xb7aa98,c1:0xd5ccbd,x:x+(n?.x||0)*.6,y:y+.45,z:z+(n?.z||0)*.6,vx:v*cos(a),vy:.25+random()*.7,vz:v*sin(a),drag:2.7,g:-.1,wait:low?0:.25,life:1.3+random()*1.3,s0:.7,s1:2.6+random()*1.6,o0:.6})}}
   if(low){const k=marks[mi++%marks.length];k.t=0;k.m.visible=true;k.m.position.set(x,g+.014,z);k.m.scale.setScalar(8.5);k.m.rotation.y=random()*6}
   const B=mobile?26:62;for(let i=0;i<B;i++){const b=bits[bi++%M],a=random()*6.28,v=2.5+random()*9,q=[v*cos(a),2+random()*10,v*sin(a)];if(n){const d=q[0]*n.x+q[2]*n.z;if(d<0){q[0]-=2*d*n.x;q[2]-=2*d*n.z}q[0]+=n.x*3.5;q[2]+=n.z*3.5}
    const r=random();Object.assign(b,{t:0,life:3.4+random()*2.2,x:x+(n?.x||0)*.4,y:h+.2,z:z+(n?.z||0)*.4,vx:q[0],vy:q[1],vz:q[2],r:random()*6,w:(random()-.5)*18,k:.07+.4*r*r*r,tail:r>.86,p:0});chips.setColorAt((bi-1)%M,col.setHex(TONES[floor6(random())]))}chips.instanceColor.needsUpdate=true
   for(let i=0;i<(mobile?26:60);i++){const b=sparks[si++%K],a=random()*6.28,e=random()*1.5-.2,v=9+random()*17;Object.assign(b,{t:0,life:.35+random()*.65,x,y:h+.2,z,vx:v*cos(e)*cos(a),vy:v*sin(e)+3,vz:v*cos(e)*sin(a)});if(n){const d=b.vx*n.x+b.vz*n.z;if(d<0){b.vx-=2*d*n.x;b.vz-=2*d*n.z}}}
  },
  /** nothing in the air, nothing burnt: for a fresh start */
  clear(){for(const s of shells){root.remove(s.m);s.m.geometry.dispose()}shells.length=later.length=0;for(const p of [...P,...bits,...sparks])p.t=99,p.life=0;for(const k of marks){k.t=99;k.m.visible=false}for(const r of pools){r.t=9;r.wait=0;r.m.visible=false}boomT=9},
  update(dt){
   for(let i=shells.length-1;i>=0;i--){const s=shells[i];let left=dt*s.v,end=null
    while(left>0&&!end){const ds=min(.3,left);left-=ds;s.s+=ds;const x=s.from.x+s.d.x*s.s,y=s.from.y+s.d.y*s.s,z=s.from.z+s.d.z*s.s;if(s.s>=s.len||s.check(x,y,z))end=[x,y,z];else s.m.position.set(x,y,z)}
    s.m.rotateZ(dt*14);const b=s.trail||0;for(let q=b;q<s.s&&q<b+40;q+=1.15){puff({c:0xf2eee4,x:s.from.x+s.d.x*q,y:s.from.y+s.d.y*q,z:s.from.z+s.d.z*q,vx:(random()-.5)*.5,vy:.15+random()*.3,vz:(random()-.5)*.5,life:.5+random()*.5,s0:.2,s1:.75,o0:.6});s.trail=q+1.15}
    if(end){root.remove(s.m);s.m.geometry.dispose();shells.splice(i,1);s.done(...end)}
   }
   for(let i=later.length-1;i>=0;i--){const l=later[i];l[0]-=dt;if(l[0]<=0){later.splice(i,1);burst(l[1],l[2],l[3],l[4],l[5])}}
   let any=false;for(let i=0;i<N;i++){const p=P[i];if(p.t>=p.life){if(at.array[i*4+3]){at.array[i*4+3]=0;any=true}continue}any=true
    if(p.wait>0){p.wait-=dt;at.array[i*4+3]=0;continue}
    p.t+=dt;const k=min(1,p.t/p.life),f=Math.exp(-p.drag*dt);p.vx*=f;p.vz*=f;p.vy=p.vy*(p.g>0?1:f)-p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt
    at.setXYZW(i,p.x,p.y,p.z,p.s0+(p.s1-p.s0)*Math.sqrt(k));col.set(p.c);if(p.c1)col.lerp(c2.set(p.c1),min(1,k*1.4));const a=p.o0*(i<NS?min(1,k*9)*(1-k)**.8:1-k*k);tone.setXYZW(i,col.r,col.g,col.b,p.g>5&&p.y<-.52?0:a);mode.setX(i,mode.getX(i)+(p.spin||0)*dt)}
   if(any)for(const a of [at,tone,mode])a.needsUpdate=true;cards.visible=any||warm>0
   boomT+=dt;const w=min(1,boomT/.42),e=min(1,boomT/.24);ring.visible=warm>0||w<1&&!!ring.userData.on;ring.scale.setScalar(.5+15*size*Math.sqrt(w));ringM.opacity=warm>0?0:.75*(1-w);wave.visible=warm>0||e<1;wave.scale.setScalar(1+10*size*Math.sqrt(e));waveM.uniforms.k.value=warm>0?0:.42*(1-e)**1.5
   for(const r of pools){if(r.wait>0){r.wait-=dt;r.m.visible=false;continue}r.t+=dt;const e=r.t/1.7;r.m.visible=e<1;if(e<1){r.m.scale.setScalar(.35+2.1*r.k*Math.sqrt(e));r.m.material.opacity=.55*(1-e)}}
   for(const k of marks)if(k.m.visible){k.t+=dt;k.m.material.opacity=min(1,(40-k.t)/8);if(k.t>40)k.m.visible=false}
   let on=0;bits.forEach((b,i)=>{b.t+=dt;const live=b.t<b.life;if(live){on++;b.vy-=17*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.vy<0||b.y<1){const g=ground(b.x,-b.z,b.y+.1)+b.k*.35;if(b.y<g){b.y=g;b.vy*=-.3;b.vx*=.5;b.vz*=.5;b.w*=.4}}b.r+=b.w*dt;if(b.tail&&b.t<.8&&(b.p-=dt)<=0){b.p=.035;puff({c:0x3a322c,c1:0x8a8178,x:b.x,y:b.y,z:b.z,vx:0,vy:.3,vz:0,life:.6+random()*.4,s0:.25,s1:.9,o0:.55})}}
    if(live||b.shown){b.shown=live;tmp.position.set(b.x||0,b.y||-9,b.z||0);tmp.rotation.set(b.r||0,b.r*1.3||0,0);tmp.scale.setScalar(live?b.k*min(1,(b.life-b.t)*2):0);tmp.updateMatrix();chips.setMatrixAt(i,tmp.matrix);chips.instanceMatrix.needsUpdate=true}})
   chips.visible=!!on||warm>0
   let hot=0;sparks.forEach((b,i)=>{b.t+=dt;const live=b.t<b.life;if(live){hot++;const f=Math.exp(-1.6*dt);b.vx*=f;b.vz*=f;b.vy=b.vy*f-13*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
    if(live||b.shown){b.shown=live;const v=Math.hypot(b.vx,b.vy,b.vz)||1,k=1-b.t/b.life;tmp.position.set(b.x,b.y,b.z);tmp.quaternion.setFromUnitVectors(Zed,dir.set(b.vx/v,b.vy/v,b.vz/v));if(live)tmp.scale.set(.035*k+.01,.035*k+.01,.1+v*.035);else tmp.scale.setScalar(0);tmp.updateMatrix();streaks.setMatrixAt(i,tmp.matrix);streaks.instanceMatrix.needsUpdate=true}})
   streaks.visible=!!hot||warm>0;if(warm>0){if(warm===4){const z=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<M;i++)chips.setMatrixAt(i,z);for(let i=0;i<K;i++)streaks.setMatrixAt(i,z);chips.instanceMatrix.needsUpdate=streaks.instanceMatrix.needsUpdate=true}warm--}   // drawn once, invisibly, while the campus loads: the first shot must not wait for the graphics card
  }}
 return api
}
const floor6=r=>Math.min(5,Math.floor(r*6))
