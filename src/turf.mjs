// Blades of grass round the visitor: a square of cells travels with him, every cell always grows the same tuft, so that a lawn looks the same on the way back.
// Tufts stand only where lawn is the topmost ground and nothing else stands; towards the rim they shrink to nothing.
import * as T from 'three'
import {air} from './air.mjs'
const {floor,sin,cos,PI,hypot}=Math
const h=(i,j,k)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1274126177);n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
function tuft(){
 const P=[],E=[],I=[];let seed=5;const r=()=>(seed=seed*16807%2147483647)/2147483647
 for(let b=0;b<8;b++){const a=b*2.4+r(),d=.03+.11*r(),x=d*cos(a),z=d*sin(a),l=.6+.4*r(),f=a+(r()-.5)*1.6,lean=.25+.5*r(),w=.0075+.004*r(),o=P.length/3,cx=cos(f+PI/2)*w,cz=sin(f+PI/2)*w
  for(const [u,k] of [[0,1],[.55,.78],[1,0]]){const q=lean*u*u*.6;for(const s of k?[-1,1]:[0]){P.push(x+cos(f)*q*.1+cx*s*k,l*u,z+sin(f)*q*.1+cz*s*k);E.push(u,0)}}
  I.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4)}
 // the head of a small flower, folded away on most tufts
 const o=P.length/3;for(let i=0;i<6;i++){const a=i/6*2*PI;P.push(.016*cos(a),1.12,.016*sin(a));E.push(1,1)}P.push(0,1.15,0);E.push(1,2);for(let i=0;i<6;i++)I.push(o+i,o+(i+1)%6,o+6)
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('e',new T.Float32BufferAttribute(E,2));g.setIndex(I);return g
}
export function meadow({ground,free,tint,mobile}){
 const step=mobile?.34:.23,R=mobile?6:10.5,N=2*Math.ceil(R/step)+1,H=N>>1,g=tuft(),at=new T.InstancedBufferAttribute(new Float32Array(N*N*4),4),own=new Int32Array(N*N*2).fill(1<<30),q=[]
 at.setUsage(T.DynamicDrawUsage);g.setAttribute('at',at);g.instanceCount=0;const grid=new Float32Array(N*N*4)
 const u={who:{value:new T.Vector4()},rad:{value:R},base:{value:tint}},m=new T.MeshLambertMaterial({side:T.DoubleSide,color:0xffffff})
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{uTime:air.uTime,uGrass:air.uGrass,uSnow:air.uSnow,uWet:air.uWet,uLamps:air.uLamps,uMap:air.uMap,uBox:air.uBox})
  s.vertexShader=`attribute vec2 e;attribute vec4 at;uniform vec4 who;uniform float rad;uniform float uTime;uniform float uSnow;uniform vec3 base;uniform vec3 uGrass;varying vec3 vC;varying vec3 vPw;varying float vUp;\n`+s.vertexShader
   .replace('#include <beginnormal_vertex>','vec3 objectNormal=normalize(vec3(sin(at.w*40.)*.25,1.,cos(at.w*31.)*.25));')
   .replace('#include <begin_vertex>',`float sd=fract(at.w),flo=step(1.5,at.w),far=1.-smoothstep(rad*.62,rad*.96,distance(at.xz,who.xz)),hi=(.055+.065*sd)*far*(1.-.85*uSnow)*step(.5,at.w);
 float an=sd*40.,ca=cos(an),sa=sin(an);vec3 p=position;if(e.y>.5&&flo<.5)p=vec3(0.);p.xz*=mix(1.,1.5,sd)*step(.001,hi);p.xz=vec2(p.x*ca-p.z*sa,p.x*sa+p.z*ca);p.y*=hi;
 vec2 wd=vec2(sin(uTime*1.7+at.x*.55+at.z*.35),cos(uTime*1.3+at.z*.6))*.016+vec2(.012)*sin(uTime*4.3+at.x*2.1+sd*9.);p.xz+=wd*e.x*e.x*far;vec2 aw=at.xz+p.xz-who.xz;float cl=1.-smoothstep(.18,.62,length(aw));p.xz+=normalize(aw+1e-4)*cl*.12*e.x;p.y*=1.-.75*cl;
 vec3 transformed=p+at.xyz;vUp=e.x;vPw=transformed;vec3 gr=base*uGrass;vC=mix(gr*.80,gr*mix(vec3(1.42,1.32,.86),vec3(1.16,1.26,.98),fract(sd*7.)),e.x*.9+.1);if(e.y>.5)vC=e.y>1.5?vec3(.90,.62,.10):(fract(sd*13.)<.5?vec3(.92,.92,.88):vec3(.95,.80,.25));vC=mix(vC,vec3(.86,.90,.95),uSnow*.8*e.x);`)
  s.fragmentShader='varying vec3 vC;varying vec3 vPw;varying float vUp;uniform float uWet;uniform float uLamps;uniform sampler2D uMap;uniform vec4 uBox;\n'+s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=vC*(1.-.2*uWet);')
   .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;')
   .replace('#include <opaque_fragment>','if(uLamps>.01){vec2 lu=(vPw.xz-uBox.xy)*uBox.zw;outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.42)*(1.-exp(-1.5*texture2D(uMap,lu).r))*uLamps*1.7;}\n#include <opaque_fragment>')}
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.castShadow=false;mesh.visible=false
 let ci=1e9,cj=1e9
 const put=(i,j)=>{const s=((i%N+N)%N)*N+(j%N+N)%N,x=(i+.15+.7*h(i,j,1))*step,y=(j+.15+.7*h(i,j,2))*step,a=grid,o=s*4;own[s*2]=i;own[s*2+1]=j
  const thin=.5+.5*sin(x*.21+1.7*sin(y*.13))*cos(y*.17),z=h(i,j,3)<.62+.38*thin?ground(x,y):null
  if(z===null||z===undefined||!free(x,y)){a[o+3]=0;return}a[o]=x;a[o+1]=z-.004;a[o+2]=-y;a[o+3]=(h(i,j,6)<.03+.05*(1-thin)?2:1)+h(i,j,4)*.99}
 return {mesh,
  /** ground has been loaded, or something fell: ask again */
  forget(){ci=1e9;own.fill(1<<30)},
  update(x,y,z,on){
   mesh.visible=on&&air.uSnow.value<.96;if(!on)return
   u.who.value.set(x,z,-y,0);const i=floor(x/step),j=floor(y/step)
   if(i!==ci||j!==cj){ci=i;cj=j;q.length=0;for(let r=0;r<=H;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b+=Math.abs(a)===r?1:2*r||1){const s=(((i+a)%N+N)%N)*N+((j+b)%N+N)%N;if(own[s*2]!==i+a||own[s*2+1]!==j+b)q.push(i+a,j+b)}}
   if(!q.length)return
   // the nearest first, a few hundred a frame
   const n=Math.min(q.length,mobile?500:1400);for(let k=0;k<n;k+=2)put(q[k],q[k+1]);q.splice(0,n)
   // Keep cell ownership stable as the viewing window moves. Send actual blades only.
   const a=at.array,limit=R*R*1.02;let w=0
   for(let k=0;k<grid.length;k+=4){
    if(grid[k+3]<.5)continue
    const dx=grid[k]-x,dy=grid[k+2]+y
    if(dx*dx+dy*dy>limit)continue
    a[w++]=grid[k];a[w++]=grid[k+1];a[w++]=grid[k+2];a[w++]=grid[k+3]
   }
   g.instanceCount=w/4
   if(w){at.clearUpdateRanges();at.addUpdateRange(0,w);at.needsUpdate=true}}}
}
