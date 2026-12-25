// Trees drawn with leaf cards: soft and leafy close by, a plain rounded crown far away. Kinds 0-2 street trees, 3-4 pale blossom, 5 banyan, 6 bauhinia.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {SIEVE,see,lens} from './surface.mjs'
import {AIR,LAMP,air,lay} from './air.mjs'
// Upright ridges on the bark. Fade out fine features before they become sub-pixel.
const BARK=`
float barkSeed(vec2 p){
 vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
}
float barkField(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(barkSeed(i),barkSeed(i+vec2(1,0)),f.x),mix(barkSeed(i+vec2(0,1)),barkSeed(i+vec2(1)),f.x),f.y);
}
`
const RIDGES=`
{
 vec2 bp=vec2(vWs.x+vWs.z*.71,vWs.y);
 float fade=1.-smoothstep(.009,.075,fwidth(bp.x)+.35*fwidth(bp.y));
 float mottled=barkField(bp*vec2(8.,3.));
 float ridges=barkField(bp*vec2(54.,3.)+mottled*2.);
 diffuseColor.rgb*=.86+.26*mottled+fade*.42*(ridges-.55);
 diffuseColor.rgb*=.74+.26*smoothstep(.03,.65,vWs.y);
 diffuseColor.rgb*=1.-.18*uWet;
}
`
const {PI,sin,cos,hypot,floor}=Math
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
/** a bunch of leaves on a transparent ground; white, so that every tree can tint it */
function leaves(blossom){
 const s=256,c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d')
 const n=blossom?74:92
 for(let i=0;i<n;i++){
  const a=rnd()*2*PI,r=Math.sqrt(rnd())*s*.4,x=s/2+r*cos(a),y=s/2+r*sin(a),l=(blossom?17:23)*(.75+rnd()*.6),w=l*(blossom?.42:.3),v=150+floor(rnd()*105)
  g.save();g.translate(x,y);g.rotate(a+(rnd()-.5)*2.2);g.fillStyle=`rgb(${v},${v},${v})`;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(-l*.1,-w*1.5,l,0);g.quadraticCurveTo(-l*.1,w*1.5,-l,0);g.fill()
  if(!blossom){g.strokeStyle=`rgba(255,255,255,.35)`;g.lineWidth=1.4;g.beginPath();g.moveTo(-l*.8,0);g.lineTo(l*.8,0);g.stroke()}
  g.restore()
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.generateMipmaps=true;return t
}
/** cards scattered over a ball of radius one, lit as if the ball were solid */
function puff(n,size){
 const p=[],nm=[],uv=[],ix=[]
 for(let i=0;i<n;i++){
  const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.39996,d=new T.Vector3(r*cos(a),y,r*sin(a)),q=.74+.2*rnd(),c=d.clone().multiplyScalar(q)
  const f=new T.Vector3(d.x+(rnd()-.5)*1.1,d.y+(rnd()-.5)*1.1+.15,d.z+(rnd()-.5)*1.1).normalize(),u=new T.Vector3(0,1,0).cross(f);if(u.lengthSq()<.01)u.set(1,0,0);u.normalize();const v=f.clone().cross(u),t=rnd()*2*PI,s=size*(.85+.4*rnd()),o=p.length/3
  const U=u.clone().multiplyScalar(cos(t)).addScaledVector(v,sin(t)),V=v.clone().multiplyScalar(cos(t)).addScaledVector(u,-sin(t))
  for(const [k,l] of [[-1,-1],[1,-1],[1,1],[-1,1]]){const w=c.clone().addScaledVector(U,k*s).addScaledVector(V,l*s);p.push(w.x,w.y,w.z);const e=w.clone().multiplyScalar(.55).add(d).normalize();nm.push(e.x,e.y*.9+.18,e.z);uv.push((k+1)/2,(l+1)/2)}
  ix.push(o,o+1,o+2,o,o+2,o+3)
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g
}
function limb(a,b,r0,r1,n=5){const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),g=new T.CylinderGeometry(r1,r0,d.length(),n,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return g}
function trunk(kind){ // scale one: about ten metres tall
 const l=[]
 if(kind===5){ // several stems grown together, roots over the ground, hanging aerial roots
  for(let i=0;i<4;i++){const a=i*1.7,b=a+.5;l.push(limb([.26*cos(a),-.1,.26*sin(a)],[.17*cos(a),2.3+.5*(i%2),.17*sin(a)],.29,.18,6),limb([.17*cos(a),2.2+.5*(i%2),.17*sin(a)],[(.8+.5*(i%3)/2)*cos(b),4.4+.4*(i%2),(.8+.5*(i%3)/2)*sin(b)],.17,.11),limb([(.8+.5*(i%3)/2)*cos(b),4.35+.4*(i%2),(.8+.5*(i%3)/2)*sin(b)],[(1.7+.4*i)*cos(b+.3),6.5+.5*(i%3),(1.7+.4*i)*sin(b+.3)],.11,.045))}
  for(let i=0;i<8;i++){const a=i*.785+.2,r=1.1+.5*rnd();l.push(limb([.3*cos(a),.24,.3*sin(a)],[r*cos(a+.2),-.04,r*sin(a+.2)],.11,.035,4))}
  for(let i=0;i<11;i++){const a=i*2.4,r=1.0+1.4*rnd();l.push(limb([r*cos(a),4.9,r*sin(a)],[r*cos(a)*.98,1.5+1.6*rnd(),r*sin(a)*.98],.02,.012,3))}
 }else{
  const h=kind===6?1.9:2.7,m=kind>2&&kind!==6?4:3;l.push(limb([0,-.1,0],[.05,h,.03],.27,.19,7))
  for(let i=0;i<m+1;i++){const a=i*2.3+kind,r=1.4+.5*rnd(),z=h+1.7+rnd()*.7;l.push(limb([.05,h-.1,.03],[r*cos(a),z,r*sin(a)],.15,.08),limb([r*cos(a),z-.03,r*sin(a)],[1.7*r*cos(a+.35),z+1.7,1.7*r*sin(a+.35)],.08,.03,4))}
 }
 return mergeGeometries(l.map(g=>{g.deleteAttribute('uv');return g}))
}
// crowns: puffs at x, height, z with their radii, for a tree of scale one
export const CROWN=[0,1,2,3,4,5,6].map(k=>{
 const l=[],put=(n,r,h,q,e)=>{for(let i=0;i<n;i++){const a=i*2*PI/n+k+rnd()*.7,b=r*(.85+.3*rnd());l.push([b*cos(a),h+(rnd()-.5)*.8,b*sin(a),q*(.88+.26*rnd()),e])}}
 if(k===5){put(6,2.7,5.7,1.5,.78);put(4,1.7,7.2,1.6,.85);put(2,.7,8.4,1.45,.9);put(4,3.3,4.9,1.05,.75);put(1,0,6.2,1.5,.8)}
 else if(k===6){put(6,1.95,4.9,1.4,.8);put(4,1.1,6.1,1.35,.85);put(1,0,6.7,1.2,.9)}
 else if(k>2){put(6,2.35,5.8,1.25,.85);put(4,1.35,7.0,1.3,.85);put(1,0,8.0,1.1,.9)}
 else{put(6,2.3,5.9,1.6,.86);put(4,1.35,7.4,1.55,.9);put(1,0,8.5,1.45,.95);put(3,1.2,5.3,1.3,.8)}
 return l})
/** an instance does not carry a colour but its place in the table of the season, see season.mjs, and a little variation */
export const shade=(c,t,i,s=0)=>c.setRGB((i<0?40+t:t*4+i%4)/255,((s*7.31+i*.37)%1+1)%1,((s*3.7719+.137)%1+1)%1,T.LinearSRGBColorSpace)
let kit=null
export function woods(mobile){
 if(kit)return kit
 const lf=leaves(false),bl=leaves(true),mat=m=>new T.MeshStandardMaterial({map:m,alphaTest:.42,side:T.DoubleSide,roughness:.92,color:0xffffff})
 // light comes through the leaves: no black undersides
 const veil=(s,near,tint,foot)=>{s.uniforms.uSee=see.at;s.uniforms.uLens=lens;lay(s);if(tint){s.uniforms.uPal=air.uPal;s.uniforms.uFar=air.uFar;s.vertexShader='uniform vec3 uPal[28];uniform vec3 uFar[7];varying float vUp;\n'+s.vertexShader.replace('#include <color_vertex>','vColor=vec3(1.);\n#ifdef USE_INSTANCING_COLOR\n{int i=int(instanceColor.r*255.+.5);vColor=(i<40?uPal[i]:uFar[i-40])*(1.+(instanceColor.g-.5)*.16);float w=instanceColor.b;vColor*=mix(vec3(1.10,1.03,.80),vec3(.84,.95,1.06),smoothstep(.12,.88,w))*(.86+.30*fract(w*7.31));if(w>.945)vColor*=vec3(1.42,1.16,.62);else if(w<.035)vColor*=vec3(1.30,.86,.72);'+(near?'vColor*=mix(vec3(.77,.95,1.04),vec3(1.69,1.65,1.52),smoothstep(-.9,.62,normal.y));':'')+'}\n#endif').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvUp=objectNormal.y;')}s.vertexShader='varying vec3 vWs;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWs=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=(foot?BARK:'')+'varying vec3 vWs;\n'+(tint?'varying float vUp;\n':'')+(tint&&!near?`float clump=0.;float tn1(vec3 p){vec3 a=fract(mod(p,711.)*vec3(.1031,.1130,.1377));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}float tn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(tn1(i),tn1(i+vec3(1.,0.,0.)),f.x),mix(tn1(i+vec3(0.,1.,0.)),tn1(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(tn1(i+vec3(0.,0.,1.)),tn1(i+vec3(1.,0.,1.)),f.x),mix(tn1(i+vec3(0.,1.,1.)),tn1(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}\n`:'')+SIEVE+AIR+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(tint?''+(near?'':'{vec3 cq=vWs*.85;float ca=tn3(cq)+.55*tn3(cq*2.6+7.)+.3*tn3(cq*6.3+3.),cf=1.-smoothstep(260.,900.,distance(vWs,cameraPosition))*.55;clump=(ca-.92)*cf;diffuseColor.rgb*=1.+clump*1.05;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.24,1.10,.66),cf*.7*smoothstep(1.,1.4,ca));diffuseColor.rgb*=mix(.62,1.,smoothstep(-.75,.35,vUp));}')+'diffuseColor.rgb*=1.-.14*uWet;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.90,.95)*(.80+.20*diffuseColor.g),uSnow*smoothstep('+(near?'.10,.62':'.18,.72')+',vUp)*.92);':'')+(foot?'if(vWs.y<1.10+.05*sin(vWs.x*7.+vWs.z*9.)&&vWs.z>-830.&&vWs.z<1262.&&abs(vWs.x)<430.)diffuseColor.rgb=vec3(.74,.73,.69);':'')+(foot?RIDGES:'')+'if(sieve(vWs,0.,'+(near?'1.5':'.9')+')'+(near?'||(uSee.w>.01&&smoothstep(2.6,1.1,distance(vWs,cameraPosition))>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))':'')+')discard;')}
 const soft=m=>{m.onBeforeCompile=s=>{veil(s,true,true);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;').replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,diffuseColor.rgb*.57*uDay,.23);if(uLamps>.01)outgoingLight+=diffuseColor.rgb*'+LAMP+'*seen(vWs.xz).r*(1.-smoothstep(4.5,10.,vWs.y))*uLamps*.80;if(uLamps>.01){vec2 cq=floor(vWs.xz/23.);float up_=fract(sin(dot(cq,vec2(12.9898,78.233)))*43758.5453);vec2 cf=abs(fract(vWs.xz/23.)-.5)*2.;outgoingLight+=diffuseColor.rgb*mix(vec3(.62,1.,.42),vec3(1.,.86,.46),step(.5,fract(up_*7.)))*step(.70,up_)*(1.-smoothstep(.72,1.,max(cf.x,cf.y)))*exp(-max(vWs.y-1.,0.)/3.6)*max(0.,.55-.45*vNormal.y)*uLamps*.95;}\n#include <opaque_fragment>')};return m}
 return kit={leaf:soft(mat(lf)),bloom:soft(mat(bl)),bark:Object.assign(new T.MeshStandardMaterial({color:0x94897b,roughness:.95}),{onBeforeCompile:s=>veil(s,false,false,true)}),near:puff(mobile?20:34,.5),far:new T.IcosahedronGeometry(1,2),tiny:new T.IcosahedronGeometry(1,1),plain:Object.assign(new T.MeshStandardMaterial({color:0xffffff,roughness:.95}),{onBeforeCompile:s=>{veil(s,false,true);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float det=dot(px,r1);vec3 g=sign(det)*(dFdx(clump)*r1+dFdy(clump)*r2);normal=normalize(abs(det)*normal-g*.75);}')}}),stems:[0,1,2,3,4,5,6].map(trunk),stick:new T.CylinderGeometry(.13,.27,5.4,5,1,true).translate(0,2.6,0)}
}
const BUDS=Array.from({length:15},(_,i)=>{const y=1-1.72*(i+.5)/15,r=Math.sqrt(1-y*y),a=i*2.39996+.4;return [r*cos(a),y,r*sin(a),.85+.3*((i*7)%5)/5]})
/** a crown made of many small ones */
const lump=(x,y,z)=>{const l=hypot(x,y,z)||1;let m=0;for(const [a,b,c,k] of BUDS){const d=Math.acos(Math.min(1,(x*a+y*b+z*c)/l))/(.60*k);if(d<1)m=Math.max(m,Math.sqrt(1-d*d)*k)}return (.80+.30*m)*(y<-.45*l?.86:1)}
export function grove(trees,mobile){
 const k=woods(mobile),g=new T.Group(),tmp=new T.Object3D(),col=new T.Color(),NEAR=mobile?34:74,MID=mobile?80:150,cap=mobile?1400:5200
 const make=(geo,m,n)=>{const q=new T.InstancedMesh(geo,m,Math.max(1,n));q.frustumCulled=false;q.count=0;g.add(q);return q}
 const green=make(k.near,k.leaf,cap),bloom=make(k.near,k.bloom,Math.floor(cap/2)),far=make(k.far,k.plain,trees.length),tiny=make(k.tiny,k.plain,trees.length),stick=make(k.stick,k.bark,trees.length),stems=k.stems.map((s,i)=>make(s,k.bark,Math.min(260,trees.filter(t=>t[4]===i).length)))
 green.castShadow=bloom.castShadow=far.castShadow=stick.castShadow=true;stems.forEach(s=>s.castShadow=true)
 // a lumpy outline for the distant crowns
 for(const G of [k.far,k.tiny])if(!G.userData.done){const p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=lump(x,y,z);p.setXYZ(i,x*f,y*f,z*f)}G.computeVertexNormals();if(G===k.tiny){const n=G.attributes.normal;for(let i=0;i<n.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i).normalize().lerp(new T.Vector3().fromBufferAttribute(n,i),.35).normalize();n.setXYZ(i,v.x,v.y,v.z)}}G.userData.done=true}
 let key=''
 g.userData.lod=(x,y,bird,again,view=null)=>{
  // Keep all local shadow casters and a margin for turning and the water reflection.
  const limited=!bird&&view,heading=limited?Math.round(view.yaw*6):0
  const fx=sin(heading/6),fy=cos(heading/6),wide=limited?Math.ceil(view.half*8)/8:0,edge=cos(wide+.27)
  const trim=!!view?.low,range=trim?350:mobile?325:520
  far.castShadow=stick.castShadow=!limited||mobile

  const c=[floor(x/14),floor(y/14),bird,heading,wide,trim].join();if(c===key&&!again)return;key=c
  const n=stems.map(()=>0);let a=0,b=0,f=0,s=0,w=0
  let lay=null // a tree brought down by a rocket carries its own matrix, see felled.mjs
  const set=(m,i,px,h,pz,sx,sy,sz,r)=>{tmp.position.set(px,h,pz);tmp.rotation.set(0,r,0);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();if(lay)tmp.matrix.premultiply(lay);m.setMatrixAt(i,tmp.matrix)}
  for(const tree of trees){
   if(tree.out)continue
   const [tu,tv,q,r,t]=tree,d=hypot(x-tu,y-tv);if(bird===false&&d>(mobile&&tree[5]?300:585))continue
   if(limited&&d>72&&(d>range||fx*(tu-x)+fy*(tv-y)<edge*d-25))continue
   lay=tree.lay||null;const u=lay?0:tu,v=lay?0:tv
   const cr=CROWN[t],near=bird!==true&&d<NEAR*(trim?.74:1),mid=bird!==true&&d<MID*(trim?.72:1),co=cos(r),si=sin(r)
   if(near&&n[t]<stems[t].instanceMatrix.count)set(stems[t],n[t]++,u,0,-v,q,q,q,r);else if(d<(mobile?150:260))set(stick,s++,u,0,-v,q,q,q,r)
   const m=t>2&&t!==5?bloom:green,room=m===green?a+cr.length<green.instanceMatrix.count:b+cr.length<bloom.instanceMatrix.count
   if((near||mid)&&room){
    // half the puffs, a little larger, in the middle distance
    for(let i=0;i<cr.length;i+=near&&(!tree[5]||d<38)?1:2){const [cx,h,cz,R,e]=cr[i],w=R*(near&&(!tree[5]||d<38)?1.12:1.42),j=m===green?a++:b++;set(m,j,u+(cx*co+cz*si)*q,h*q,-v+(cz*co-cx*si)*q,w*q,w*e*q,w*q,r+i*2.1);m.setColorAt(j,shade(col,t,i,tu+tv))}
   }else{const o=t===5?[5.4,3.0,6.1]:t===6?[3.2,2.5,5.2]:t>2?[3.6,2.6,6.4]:[3.9,3.2,6.6];const low=d>(mobile?110:trim?128:190),m=low?tiny:far,j=low?w++:f++;set(m,j,u,o[2]*q,-v,o[0]*q,o[1]*q,o[0]*q,r);m.setColorAt(j,shade(col,t,-1,tu+tv))}
  }
  green.count=a;bloom.count=b;far.count=f;tiny.count=w;stick.count=s;stems.forEach((m,i)=>m.count=n[i])
  for(const m of [green,bloom,far,tiny,stick,...stems]){m.visible=!!m.count;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 return g
}
