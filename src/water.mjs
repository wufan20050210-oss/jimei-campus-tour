// Fountains: drops travelling along the arcs that the model lists, the curtain that the wind pulls out of a tall jet, rings on the pool.
import * as T from 'three'
const HEAD='float h1(float n){return fract(sin(n*12.9898)*43758.5453);}\n'
export function spray(jets,ratio=1,mobile=false){
 if(!jets?.length)return null
 const S=[],E=[],Q=[],R=[],C=[],I=[],share=mobile?.5:1
 const add=(j,n,mist)=>{for(let i=0;i<n;i++){S.push(j[0],j[4],-j[1]);E.push(j[2],j[4],-j[3]);Q.push(j[5],(i+Math.random()*.6)/n,Math.random()*1000);R.push(mist)}}
 jets.forEach((j,k)=>{add(j,Math.round((26+j[5]*15)*share),0);if(j[5]>5)add(j,Math.round(j[5]*2.2*share),1)
  for(let i=0;i<2;i++){const n=C.length/5;for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])C.push(j[2],j[4]+.012,-j[3],a,b);I.push(n,n+2,n+1,n,n+3,n+2)}})
 const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(S,3));g.setAttribute('to',f(E,3));g.setAttribute('q',f(Q,3));g.setAttribute('mist',f(R,1))
 const U={t:{value:0},px:{value:600*ratio},wind:{value:new T.Vector2(.5,.2)}}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,uniforms:U,
  vertexShader:HEAD+`attribute vec3 to;attribute vec3 q;attribute float mist;uniform float t;uniform float px;uniform vec2 wind;varying float a;varying float soft;
void main(){float h=q.x*(.95+.05*sin(t*1.7+position.x*3.)),d=2.*sqrt(2.*q.x/9.8),c=t/d+q.y,k=fract(c),r=floor(c)+q.z;vec3 p=mix(position,to,k);p.y+=4.*h*k*(1.-k);
 float tall=smoothstep(5.,11.,q.x);p+=(vec3(h1(r),h1(r+3.1),h1(r+7.7))-.5)*(.05+.26*k+tall*2.2*k*k);p.xz+=wind*q.x*k*k*(.12+.3*tall*h1(r+5.3));p.y=max(p.y,position.y);
 vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float s=mist>.5?.7+2.*k:.085+.06*k;gl_PointSize=clamp(px*s/-v.z,1.2,mist>.5?220.:30.);soft=mist;a=(mist>.5?.13*sin(3.14*k):.86-.4*k)*smoothstep(260.,120.,-v.z);}`,
  fragmentShader:`varying float a;varying float soft;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.96,.985,1.,a*(1.-smoothstep(soft>.5?0.:.35,1.,d)));
#include <colorspace_fragment>
}`})
 const o=new T.Group(),drops=new T.Points(g,m);drops.frustumCulled=false;drops.renderOrder=3
 const w=new T.BufferGeometry(),D=new T.InterleavedBuffer(new Float32Array(C),5);w.setAttribute('position',new T.InterleavedBufferAttribute(D,3,0));w.setAttribute('c',new T.InterleavedBufferAttribute(D,2,3));w.setIndex(I)
 const rings=new T.Mesh(w,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:U,vertexShader:HEAD+`attribute vec2 c;uniform float t;varying vec2 u;varying float k;void main(){float id=floor(float(gl_VertexID)/4.),e=t*.9+id*.37;k=fract(e);float n=floor(e)+id;u=c;vec3 p=position;p.xz+=(vec2(h1(n),h1(n+4.))-.5)*.9+c*(.12+.75*k);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`varying vec2 u;varying float k;void main(){float d=length(u),a=smoothstep(.62,.8,d)*(1.-smoothstep(.84,1.,d));gl_FragColor=vec4(1.,1.,1.,a*.5*(1.-k));
#include <colorspace_fragment>
}`}));rings.frustumCulled=false;rings.renderOrder=2;o.add(rings,drops)
 // where the pools are, for the sound
 o.pools=[];for(const j of jets){const p=o.pools.find(p=>Math.hypot(p[0]-j[2],p[1]-j[3])<9);if(!p)o.pools.push([j[2],j[3],1,j[2],j[3]]);else{p[2]++;p[3]+=j[2];p[4]+=j[3]}}o.pools=o.pools.map(p=>[p[3]/p[2],p[4]/p[2]])
 o.material=m;o.tick=dt=>{const t=U.t.value+=dt;U.wind.value.set(.55+.35*Math.sin(t*.31),.25+.3*Math.sin(t*.23+1))}
 return o
}
