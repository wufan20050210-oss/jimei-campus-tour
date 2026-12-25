// The lakes. Three layers: a bed of sand, pebbles and weed that shows through (its pattern, the dancing light on it and what the water swallows on the way
// up are drawn by the material of the campus, kind 34), fish above it, and the surface: small waves that ruffle in gusts and lie calm between them, clear
// when looked down into, a mirror when looked along. The mirror image is no trick of the screen: the campus is drawn a second time as seen from below.
import * as T from 'three'
import {air} from './air.mjs'
import {cladding,see,lens} from './surface.mjs'
export const LEVEL=-.51
const {min,max,hypot,floor,ceil,sin,cos,PI,random}=Math
const seg=(x,y,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],t=max(0,min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
const inside=(x,y,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}
/** how far it is to the shore, negative on land */
const reach=(x,y,p)=>{let m=1e9;for(let i=0;i<p.length;i++)m=min(m,seg(x,y,p[i],p[(i+1)%p.length]));return inside(x,y,p)?m:-m}
const hash=(a,b)=>{const q=sin(a*127.1+b*311.7)*43758.5453;return q-floor(q)}
const soft=t=>{t=max(0,min(1,t));return t*t*(3-2*t)}
function sheets(poly,step){ // one grid for the bed, one for the surface; both run on a little below the banks
 const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),x0=floor(min(...xs)/step)-1,y0=floor(min(...ys)/step)-1,nx=ceil(max(...xs)/step)+1-x0,ny=ceil(max(...ys)/step)+1-y0,d=new Float32Array((nx+1)*(ny+1)),id=new Int32Array(d.length).fill(-1)
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)d[j*(nx+1)+i]=reach((x0+i)*step,(y0+j)*step,poly)
 const P=[],B=[],D=[],I=[],at=(i,j)=>{const k=j*(nx+1)+i;if(id[k]<0){id[k]=D.length;const x=(x0+i)*step,y=(y0+j)*step,q=d[k];P.push(x,LEVEL,-y);B.push(x,-1.52-.86*soft(q/10)-(q>1?.16*hash(i+x0,j+y0):0),-y);D.push(q)}return id[k]}
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*(nx+1)+i;if(max(d[k],d[k+1],d[k+nx+1],d[k+nx+2])<-step*.3)continue;const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),e=at(i,j+1);I.push(a,b,c,a,c,e)}
 const make=p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(I);return g},top=make(P),bed=make(B);top.setAttribute('shore',new T.Float32BufferAttribute(D,1));bed.computeVertexNormals()
 const n=D.length;bed.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(1),3));bed.setAttribute('kind',new T.BufferAttribute(new Float32Array(n).fill(34),1));top.computeBoundingSphere();return {top,bed}
}
const VS=`attribute float shore;varying vec3 vW;varying float vD;void main(){vW=position;vD=shore;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`
const FS=`varying vec3 vW;varying float vD;uniform sampler2D mirror;uniform mat4 mVP;uniform vec2 mOn;uniform vec3 sun;uniform vec3 sunC;uniform vec3 fogC;uniform float fogD;uniform float uTime;uniform float uWet;uniform float uDay;uniform float uHdr;uniform vec3 uLow;uniform vec3 uHigh;uniform sampler2D uSky;uniform vec4 ring[8];
float h21(vec2 p){vec3 a=fract(mod(p,977.).xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
// slope of smooth noise
vec2 dn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),v=30.*f*f*(f*(f-2.)+1.);float a=h21(i),b=h21(i+vec2(1.,0.)),c=h21(i+vec2(0.,1.)),d=h21(i+vec2(1.,1.)),k=a-b-c+d;return v*(vec2(b-a,c-a)+k*u.yx);}
vec3 heaven(vec3 v){return texture2D(uSky,vec2(atan(v.z,v.x)*.15915494+.5,asin(clamp(v.y,-1.,1.))*.31830989+.5)).rgb;}
vec3 image(vec3 p){vec4 q=mVP*vec4(p,1.);vec2 u=clamp(q.xy/q.w,mOn.y,1.-mOn.y);return texture2D(mirror,u).rgb;}
void main(){vec3 V=vW-cameraPosition;float D=length(V);V/=D;vec2 p=vW.xz;float t=uTime,px=max(length(dFdx(p)),length(dFdy(p)));
 // the breeze comes in patches; the finer a wave, the more it follows them, and the sooner it is lost in the distance
 float gust=smoothstep(.30,.72,vn(p*.030+vec2(t*.05,-t*.035))*.65+vn(p*.085-vec2(t*.07,t*.02))*.35),lee=smoothstep(-.2,2.6,vD);gust=mix(gust,.55,uWet*.6);
 vec2 s=vec2(0.);float lost=0.,a,w;
 a=.030*(.55+.45*gust);w=1.-smoothstep(.35,1.1,px*.35);s+=w*a*dn(p*mat2(.33,.12,-.12,.33)+vec2(t*.21,t*.13));lost+=(1.-w)*a;
 a=.026*(.40+.60*gust);w=1.-smoothstep(.35,1.1,px*.95);s+=w*a*dn(p*mat2(.86,-.40,.40,.86)-vec2(t*.38,-t*.30)+17.);lost+=(1.-w)*a;
 a=.022*(.22+.78*gust);w=1.-smoothstep(.35,1.1,px*2.3);s+=w*a*dn(p*mat2(1.9,1.3,-1.3,1.9)+vec2(-t*.75,t*.62)+41.);lost+=(1.-w)*a;
 a=.017*(.06+.94*gust);w=1.-smoothstep(.35,1.1,px*5.6);if(w>.01)s+=w*a*dn(p*mat2(5.1,-2.4,2.4,5.1)+vec2(t*1.6,t*1.25)+73.);lost+=(1.-w)*a;
 s*=(.45+.55*lee)*1.35;
 for(int i=0;i<8;i++){vec4 r=ring[i];if(r.w<.01)continue;vec2 q=p-r.xy;float d=length(q),x=d-r.z*1.25;if(abs(x)<1.8)s+=q/max(d,.05)*sin(x*8.5)*exp(-abs(x)*2.2)*r.w*exp(-r.z*.75)/(1.+d*.35);}
 if(uWet>.5&&D<26.)for(int i=0;i<2;i++){vec2 c=p/.47+float(i)*vec2(.5,.31),id=floor(c)+float(i)*53.,o=(fract(c)-.5)*.47;float h=h21(id),k=fract(t*1.2+h*7.);o-=(vec2(h21(id+3.),h21(id+8.))-.5)*.2;float d=length(o),x=d-k*.2;s+=o/max(d,.01)*sin(clamp(x*70.,-3.14,3.14))*(1.-k)*.22*(1.-smoothstep(12.,26.,D));}
 vec3 N=normalize(vec3(-s.x,1.,-s.y));float c=max(dot(-V,N),0.),F=.028+.972*pow(1.-c,4.6)/(1.+lost*5.);
 // where the mirrored ray ends up some way off: near things shake little, far things more
 vec3 R=reflect(V,N);R.y=max(R.y,.012);R=normalize(R);vec3 back;
 if(mOn.x>.5){float L=7.+min(D*.55,34.),j=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5,e=min(lost*1.3,.055)+.002;vec3 q=vW+R*L;back=image(q+vec3(0.,(j*.5-.9)*e*L,0.))*.25+image(q+vec3(0.,(j*.5-.3)*e*L,0.))*.25+image(q+vec3(0.,(j*.5+.3)*e*L,0.))*.25+image(q+vec3(0.,(j*.5+.9)*e*L,0.))*.25;}
 else back=heaven(R);
 // clear, a little green; the deeper, the more of its own colour
 float deep=smoothstep(.0,9.,vD),h=(.07+.17*deep)*(1.+.8*pow(1.-c,2.));vec3 own=mix(uLow,uHigh,.45)*vec3(.20,.50,.33)+vec3(.004,.018,.016)*uDay;
 // from high up the bed sinks away into one clear blue-green, brighter over the shallows
 {float far_=smoothstep(16.,85.,D)*smoothstep(.10,.38,c);h=mix(h,.52+.40*deep,far_);own=mix(own,dot(mix(uLow,uHigh,.55),vec3(.33))*mix(vec3(.36,.46,.24),vec3(.23,.33,.155),deep)*(.94+.12*gust),far_);}
 vec3 col=back*F*vec3(.95,.985,1.)+own*h*(1.-F);
 float g=max(dot(R,sun),0.),open=smoothstep(.55,1.05,dot(back,vec3(.33))/max(dot(heaven(R),vec3(.33)),.02));col+=sunC*(pow(g,2600.)*6.+pow(g,240.)*.16)*open*(.3+.7*F);
 float A=clamp(F+(1.-F)*h,0.,1.),z=(1.-exp(-fogD*fogD*D*D))*.88;col=mix(col,fogC*A,z);if(uHdr<.5)col=min(col,1.);
 gl_FragColor=vec4(col,A);
 #include <colorspace_fragment>
}`
/** carp that go round in small companies near the banks; every movement is worked out on the graphics card */
function carp(polys,n){
 const g=new T.BufferGeometry(),P=[],I=[],ring=[[-.5,.0,.012],[-.44,.012,.045],[-.30,.044,.085],[-.10,.066,.108],[.10,.060,.10],[.28,.034,.062],[.38,.018,.040]],m=8
 for(const [z,w,h] of ring)for(let i=0;i<m;i++){const a=i/m*2*PI;P.push(w*cos(a),h*sin(a),z)}
 for(let r=0;r<ring.length-1;r++)for(let i=0;i<m;i++){const a=r*m+i,b=r*m+(i+1)%m;I.push(a,a+m,b,b,a+m,b+m)}
 let k=P.length/3;P.push(0,.012,.37,0,.115,.60,0,.02,.52,0,-.095,.58,0,-.012,.37);I.push(k,k+1,k+2,k,k+2,k+4,k+4,k+2,k+3);k+=5;P.push(0,.10,-.12,0,.165,.02,0,.085,.16);I.push(k,k+1,k+2)
 for(const s of [-1,1]){k=P.length/3;P.push(s*.055,-.045,-.22,s*.165,-.075,-.10,s*.06,-.05,-.10);I.push(k,k+1,k+2)}
 g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals()
 const A=[],B=[];let tries=0;while(A.length/4<n&&tries++<4000){const p=polys[floor(random()*polys.length)],i=floor(random()*p.length),q=p[i],o=p[(i+1)%p.length],t=random(),x=q[0]+(o[0]-q[0])*t+(random()-.5)*14,y=q[1]+(o[1]-q[1])*t+(random()-.5)*14,r=1.2+random()*2.4,d=reach(x,y,p);if(d<r+1.3||d>11)continue
  const N=3+floor(random()*4),dir=random()<.5?-1:1;for(let j=0;j<N&&A.length/4<n;j++){A.push(x+(random()-.5)*.8,-y+(random()-.5)*.8,r*(.72+.28*random()),random()*1.6+j*.5);B.push(dir*(.20+.16*random()),-.86-.42*random(),.62+.5*random(),random())}}
 const f=new T.InstancedBufferGeometry();f.index=g.index;f.setAttribute('position',g.attributes.position);f.setAttribute('normal',g.attributes.normal);f.setAttribute('a',new T.InstancedBufferAttribute(new Float32Array(A),4));f.setAttribute('b',new T.InstancedBufferAttribute(new Float32Array(B),4));f.instanceCount=A.length/4
 const o=new T.Mesh(f,new T.ShaderMaterial({side:T.DoubleSide,uniforms:{uTime:air.uTime,uDay:air.uDay,uLow:air.uLow,uHigh:air.uHigh},vertexShader:`attribute vec4 a;attribute vec4 b;uniform float uTime;varying vec3 vP;varying vec3 vN;varying float vK;varying vec3 vW;
void main(){float t=uTime*b.x+a.w*6.2832/2.6,r=a.z*(1.+.22*sin(t*2.3+a.w*5.)),s=sign(b.x);vec2 e=vec2(cos(t),sin(t)),h=vec2(-e.y,e.x)*s;vec3 p=position*b.z;float w=smoothstep(-.25,.6,position.z);p.x+=.085*w*sin(uTime*(5.+abs(b.x)*9.)+a.w*9.-position.z*6.)*b.z;
 vec2 side=vec2(-h.y,h.x);vec2 q=a.xy+e*r+side*p.x-h*p.z;vW=vec3(q.x,b.y+.06*sin(uTime*.4+a.w*7.)+p.y,q.y);vec3 n=normal;vN=vec3(side.x*n.x-h.x*n.z,n.y,side.y*n.x-h.y*n.z);vP=position;vK=b.w;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
  fragmentShader:`varying vec3 vP;varying vec3 vN;varying float vK;varying vec3 vW;uniform float uDay;uniform vec3 uLow;uniform vec3 uHigh;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 red=vec3(.80,.17,.03),w=vec3(.86,.82,.74),c=vK<.34?red:vK<.62?mix(w,red,smoothstep(.46,.54,n(vP.xz*vec2(7.,6.)+vK*90.))):vK<.80?vec3(.88,.50,.08):mix(w,vec3(.06,.06,.07),smoothstep(.5,.58,n(vP.xz*vec2(8.,7.)+vK*70.)));if(vK>.92)c=vec3(.13,.14,.11);c=mix(c*1.05,w*.8,smoothstep(.0,-.05,vP.y)*.6);c*=.42+.58*clamp(normalize(vN).y*.6+.5,0.,1.);
 vec3 V=normalize(vW-cameraPosition);float d=-.51-vW.y,g=d*(1.+1./sqrt(1.-(1.-V.y*V.y)*.565));vec3 k=exp(-vec3(.66,.215,.225)*g),own=mix(uLow,uHigh,.45)*vec3(.20,.48,.33);gl_FragColor=vec4(mix(own,c*(uDay*.95+.03),k),1.);
#include <colorspace_fragment>
}`}));o.frustumCulled=false;return o
}
export function waters({data,mobile,gl}){
 const g=new T.Group(),ctx=gl.getContext(),half=gl.extensions.has('EXT_color_buffer_float')||gl.extensions.has('EXT_color_buffer_half_float'),step=mobile?3:2
 const rt=half?new T.WebGLRenderTarget(8,8,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,samples:mobile?0:2}):null
 const v=x=>({value:x}),U={mirror:v(rt?.texture||null),mVP:v(new T.Matrix4()),mOn:v(new T.Vector2(0,.002)),sun:v(new T.Vector3(0,1,0)),sunC:v(new T.Color()),fogC:v(new T.Color()),fogD:v(0),ring:v(Array.from({length:8},()=>new T.Vector4(0,0,9,0)))}
 for(const k of ['uTime','uWet','uDay','uHdr','uLow','uHigh','uSky'])U[k]=air[k]
 const skin=new T.ShaderMaterial({uniforms:U,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:true,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor}),floor_=cladding()
 const parts=data.water.map(p=>{const {top,bed}=sheets(p,step),s=new T.Mesh(top,skin),b=new T.Mesh(bed,floor_);s.renderOrder=-1;s.name='water';b.name='lakebed';b.receiveShadow=true;b.renderOrder=-50;for(const m of [s,b]){m.matrixAutoUpdate=false;m.raycast=()=>{}}
  // the card itself says whether a single drop of this lake is in sight
  const q={o:ctx.createQuery?.(),busy:false,on:false,hit:false,turn:0},kind=ctx.ANY_SAMPLES_PASSED_CONSERVATIVE;s.onBeforeRender=()=>{q.turn=now;if(q.o&&!q.busy){ctx.beginQuery(kind,q.o);q.on=true}};s.onAfterRender=()=>{if(q.on){ctx.endQuery(kind);q.on=false;q.busy=true}}
  const y=p.map(q=>q[1]);g.add(s,b);return {s,b,q,y0:min(...y),y1:max(...y)}})
 const fish=carp(data.water,mobile?40:110);g.add(fish)
 const cam=new T.PerspectiveCamera(),eye=new T.Vector3(),dir=new T.Vector3(),up=new T.Vector3(),plane=new T.Plane(),c4=new T.Vector4(),q4=new T.Vector4(),bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);cam.matrixAutoUpdate=true
 let now=0,last=-99,held=0,ri=0
 const api={g,U,rt,parts,fish,every:mobile?3:2,scale:mobile?.4:.5,seen:false,
  /** a ring runs out from here */
  ring(x,z,k=.1){U.ring.value[ri++%8].set(x,z,0,k)},
  tick(dt,{y,bird,climate,fog,fps}){if(!mobile&&fps)api.every=fps>54?1:fps<50?2:api.every;for(const r of U.ring.value)if(r.w>0){r.z+=dt;if(r.z>6)r.w=0}
   for(const p of parts)p.s.visible=p.b.visible=bird||p.y0<y+535&&p.y1>y-535;U.sun.value.copy(climate.sun);U.sunC.value.copy(climate.sunC).multiplyScalar(climate.sunI*.5);U.fogC.value.copy(fog.color);U.fogD.value=fog.density},
  /** draws the mirror image if there is water in the picture; hide: what has no business in it */
  reflect(scene,camera,W,H,hide){
   now++;for(const {q} of parts){if(q.busy&&ctx.getQueryParameter(q.o,ctx.QUERY_RESULT_AVAILABLE)){q.hit=!!ctx.getQueryParameter(q.o,ctx.QUERY_RESULT);q.busy=false}if(q.turn<now-2)q.hit=false}
   const wet=parts.some(p=>p.s.visible&&(p.q.o?p.q.hit:true));held=wet?20:held-1;api.seen=held>0;if(api.off||!rt||held<=0||camera.position.y<LEVEL+.05){U.mOn.value.x=0;last=-99;return false}
   if(now-last<api.every&&U.mOn.value.x>.5)return false;last=now
   const w=max(8,W*api.scale|0),h=max(8,H*api.scale|0);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);U.mOn.value.y=.6/w
   // the camera, turned over at the surface
   eye.setFromMatrixPosition(camera.matrixWorld);dir.set(0,0,-1).transformDirection(camera.matrixWorld);up.set(0,1,0).transformDirection(camera.matrixWorld);eye.y=2*LEVEL-eye.y;dir.y=-dir.y;up.y=-up.y
   cam.position.copy(eye);cam.up.copy(up);cam.lookAt(eye.x+dir.x,eye.y+dir.y,eye.z+dir.z);cam.near=camera.near;cam.far=camera.far;cam.updateMatrixWorld();cam.projectionMatrix.copy(camera.projectionMatrix)
   U.mVP.value.copy(bias).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse)
   // nothing below the surface may get into the picture: the near plane is laid into the water
   plane.setComponents(0,1,0,-(LEVEL-.02)).applyMatrix4(cam.matrixWorldInverse);c4.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);const m=cam.projectionMatrix.elements;q4.set((Math.sign(c4.x)+m[8])/m[0],(Math.sign(c4.y)+m[9])/m[5],-1,(1+m[10])/m[14]);c4.multiplyScalar(2/c4.dot(q4));m[2]=c4.x;m[6]=c4.y;m[10]=c4.z+1;m[14]=c4.w;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
   const off=[g,...hide].filter(o=>o?.visible),a=see.at.value.w,b=see.wall.value.w,l=lens.value.x,e=air.uEcho.value,hd=air.uHdr.value,sh=gl.shadowMap.autoUpdate,was=gl.getRenderTarget(),auto=gl.autoClear
   for(const o of off)o.visible=false;see.at.value.w=see.wall.value.w=lens.value.x=0;air.uEcho.value=0;air.uHdr.value=1;gl.shadowMap.autoUpdate=false;gl.autoClear=true
   gl.setRenderTarget(rt);gl.render(scene,cam)
   gl.setRenderTarget(was);gl.shadowMap.autoUpdate=sh;gl.autoClear=auto;air.uEcho.value=e;air.uHdr.value=hd;see.at.value.w=a;see.wall.value.w=b;lens.value.x=l;for(const o of off)o.visible=true
   U.mOn.value.x=1;return true}}
 return api
}
