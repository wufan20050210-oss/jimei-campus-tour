// What season, weather and hour do to every surface: one set of uniforms for all materials, two maps of the campus seen from above.
//  uMap    1 pixel a metre: r light on the ground round the lamps, g the lamps themselves, b how close the next tree is
//  uCover  height of whatever covers a spot, round the frog: no snow, rain or wet ground below a roof
import * as T from 'three'
const {max,min,floor,round}=Math
export const air={uFine:{value:1},uSnow:{value:0},uWet:{value:0},uLamps:{value:0},uLeafy:{value:0},uDay:{value:1},uSunny:{value:1},uTime:{value:0},uGrass:{value:new T.Color(1,1,1)},uHedge:{value:new T.Color(1,1,1)},uLow:{value:new T.Color(.6,.68,.7)},uHigh:{value:new T.Color(.3,.5,.66)},
 uHdr:{value:0},uEcho:{value:0},uPast:{value:null},uPastVP:{value:new T.Matrix4()},uSky:{value:null},uMap:{value:null},uLit:{value:null},uBox:{value:new T.Vector4(0,0,0,0)},uCover:{value:null},uNook:{value:null},uRound:{value:new T.Vector4(0,0,0,0)},uTank:{value:[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]},uTankR:{value:[new T.Vector4(1,0,0,0),new T.Vector4(1,0,0,0)]},uPal:{value:Array.from({length:28},()=>new T.Color(1,1,1))},uFar:{value:Array.from({length:7},()=>new T.Color(1,1,1))}}
export const LAMP='vec3(1.,.74,.42)'
const MIRROR=`// the mirror image of what stood on the screen a moment ago: rgb, and how far it can be trusted
vec4 echo(vec3 p,vec3 R){if(uEcho<.5)return vec4(0.);float far=distance(p,cameraPosition),t=(.5+.35*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))))*max(1.,far*.02),b=0.;
 for(int i=0;i<30;i++){vec4 q=uPastVP*vec4(p+R*t,1.);if(q.w<.05)return vec4(0.);vec2 u=q.xy/q.w*.5+.5;if(u.x<0.||u.x>1.||u.y>1.||u.y<0.)return vec4(0.);float s=texture2D(uPast,u).a;
  if(q.w>s+.03+s*.002&&s<3000.){if(q.w-s<(t-b)*1.5+.4){float lo=b,hi=t;for(int j=0;j<5;j++){float m=.5*(lo+hi);q=uPastVP*vec4(p+R*m,1.);u=q.xy/q.w*.5+.5;if(q.w>texture2D(uPast,u).a*1.002+.03)hi=m;else lo=m;}q=uPastVP*vec4(p+R*hi,1.);u=q.xy/q.w*.5+.5;vec2 e=min(u,1.-u);return vec4(texture2D(uPast,u).rgb,smoothstep(0.,.06,e.x)*smoothstep(0.,.05,1.-u.y));}}
  b=t;t*=1.24;}
 return vec4(0.);}
`
const PAST='uniform float uHdr;uniform float uEcho;uniform sampler2D uPast;uniform mat4 uPastVP;'
export const ECHO=PAST+'\n'+MIRROR
export const AIR=`${PAST}uniform sampler2D uSky;uniform float uSnow;uniform float uWet;uniform float uLamps;uniform float uLeafy;uniform float uDay;uniform float uSunny;uniform float uTime;uniform vec3 uGrass;uniform vec3 uHedge;uniform vec3 uLow;uniform vec3 uHigh;uniform sampler2D uMap;uniform sampler2D uLit;uniform vec4 uBox;uniform sampler2D uCover;uniform sampler2D uNook;uniform vec4 uRound;uniform vec4 uTank[2];uniform vec4 uTankR[2];
vec4 seen(vec2 p){vec2 u=(p-uBox.xy)*uBox.zw;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?vec4(0.):texture2D(uMap,u);}
float lit(vec2 p){vec2 u=(p-uBox.xy)*uBox.zw;return u.x<0.||u.y<0.||u.x>1.||u.y>1.?0.:texture2D(uLit,u).r;}
vec3 heaven(vec3 v){return texture2D(uSky,vec2(atan(v.z,v.x)*.15915494+.5,asin(clamp(v.y,-1.,1.))*.31830989+.5)).rgb;}
${MIRROR}// 1 in the open, 0 under a roof
float sheltered(vec3 p){vec2 u=vec2(p.x-uRound.x,uRound.y-p.z)*uRound.z;if(uRound.z<=0.||u.x<.01||u.y<.01||u.x>.99||u.y>.99)return 0.;float e=.5*uRound.z,h=p.y+10.4,s=step(h,texture2D(uCover,u).r)*.34;s+=.165*(step(h,texture2D(uCover,u+vec2(e,.3*e)).r)+step(h,texture2D(uCover,u-vec2(e,.3*e)).r)+step(h,texture2D(uCover,u+vec2(-.3*e,e)).r)+step(h,texture2D(uCover,u-vec2(-.3*e,e)).r));return smoothstep(.55,.95,s);}
// less light in corners: on the ground beside whatever rises from it, at the foot of walls and below eaves
float nook(vec3 p,vec3 n){if(uRound.z<=0.)return 1.;float up=abs(n.y);vec2 q=p.xz,u;if(up<.5)q+=normalize(n.xz)*(dot(cameraPosition-p,n)<0.?-.75:.75);u=vec2(q.x-uRound.x,uRound.y-q.y)*uRound.z;vec2 m=abs(u-.5);float rim=1.-smoothstep(.40,.48,max(m.x,m.y));if(rim<=0.)return 1.;vec2 t=texture2D(uNook,u).rg;float h=t.g-10.;
 if(up>=.5)return abs(p.y-h)<.6?1.-.50*t.r*rim:1.;
 float d=p.y-h;return d>-.35?1.-.26*rim*exp(-max(d,0.)/.85):1.-.12*rim;}
`
export const lay=s=>{for(const k in air)if(k!=='uPal'&&k!=='uFar')s.uniforms[k]=air[k]}
/** lamps and trees drawn into one picture, once */
export function chart(data,extra=[]){
 const xs=data.site.map(p=>p[0]),ys=data.site.map(p=>p[1]),x0=floor(min(...xs))-40,x1=max(...xs)+40,y0=floor(min(...ys))-40,y1=max(...ys)+40,W=round(x1-x0),H=round(y1-y0),c=document.createElement('canvas');c.width=W;c.height=H
 const g=c.getContext('2d',{willReadFrequently:false});g.fillStyle='#000';g.fillRect(0,0,W,H);g.globalCompositeOperation='lighter'
 const dab=(r,col,stops)=>{const d=document.createElement('canvas'),n=d.width=d.height=r*2+2,q=d.getContext('2d'),f=q.createRadialGradient(n/2,n/2,0,n/2,n/2,r);for(const [k,v] of stops)f.addColorStop(k,`rgb(${col.map(m=>round(m*v*255)).join()})`);q.fillStyle=f;q.fillRect(0,0,n,n);return [d,n/2]}
 const put=([d,h],x,y)=>g.drawImage(d,x-x0-h,y1-y-h)
 const pool=[dab(16,[1,0,0],[[0,.80],[.16,.62],[.36,.30],[.62,.09],[.82,.02],[1,0]]),dab(9,[1,0,0],[[0,.72],[.25,.42],[.6,.1],[1,0]]),dab(5,[1,0,0],[[0,.30],[.35,.16],[.7,.04],[1,0]])],head=dab(2,[0,1,0],[[0,1],[.5,.55],[1,0]]),crown=dab(8,[0,0,1],[[0,.75],[.45,.6],[1,0]])
 for(const [x,y,,k] of [...data.lamps,...extra]){put(pool[k]||pool[0],x,y);put(head,x,y)}
 for(const t of data.trees)put(crown,t[0],t[1])
 // what the floodlit walls throw on the ground before them
 const way=(q,p,s)=>{q.beginPath();for(let i=0;i<p.length;i+=2)q.lineTo((p[i]-x0)*s,(y1-p[i+1])*s);q.closePath()}
 for(const [,p] of data.flood||[])for(const [w,v] of [[26,.035],[15,.06],[8,.10],[3,.14]]){way(g,p,1);g.lineJoin='round';g.lineWidth=w;g.strokeStyle=`rgb(${round(v*255)},0,0)`;g.stroke()}
 // and how high they are, half a pixel a metre, for the mirror of the lake
 const c2=document.createElement('canvas');c2.width=round(W/2);c2.height=round(H/2);const q=c2.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,W,H);for(const [h,p] of [...data.flood||[]].sort((a,b)=>a[0]-b[0])){way(q,p,.5);q.fillStyle=`rgb(${min(255,round(h/130*255))},0,0)`;q.fill()}
 const t2=new T.CanvasTexture(c2);t2.flipY=false;t2.colorSpace=T.NoColorSpace;t2.generateMipmaps=false;t2.minFilter=t2.magFilter=T.LinearFilter;air.uLit.value=t2
 const t=new T.CanvasTexture(c);t.flipY=false;t.colorSpace=T.NoColorSpace;t.generateMipmaps=false;t.minFilter=t.magFilter=T.LinearFilter;air.uMap.value=t;air.uBox.value.set(x0,-y1,1/W,1/H)
}
/** looks down on the ground round x,y and keeps the height of the highest thing at every spot */
export function covers(gl,mobile){
 const N=mobile?512:1024,R=mobile?70:110;if(!gl.extensions.has('EXT_color_buffer_float')&&!gl.extensions.has('EXT_color_buffer_half_float'))return {update(){},forget(){}}
 const rt=new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false}),cam=new T.OrthographicCamera(-R,R,R,-R,1,420),sc=new T.Scene(),mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:'attribute float kind;varying float h;void main(){h=kind>.2&&kind<.4?-9.:position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h+10.,0.,0.,1.);}'})
 mat.toneMapped=false;cam.up.set(0,0,-1);let at=null,n=0
 // second picture, softened: r how closed in the spot is, g its height
 const nk=new T.WebGLRenderTarget(N,N,{type:T.HalfFloatType,format:T.RGBAFormat,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false,depthBuffer:false}),qm=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{map:{value:rt.texture},px:{value:1/(2*R)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D map;uniform float px;void main(){float h=texture2D(map,u).r,s=0.;for(int i=0;i<12;i++){float a=float(i)*.5236+.2;vec2 d=vec2(cos(a),sin(a));for(int j=0;j<3;j++){float r=j==0?.45:j==1?1.1:2.2;s+=clamp((texture2D(map,u+d*r*px).r-h-.12)/r*.7,0.,1.)*(j==0?.30:j==1?.40:.30);}}s/=12.;gl_FragColor=vec4(min(1.,s*1.7),h,0.,1.);}'}),qs=new T.Scene(),qc=new T.OrthographicCamera(-1,1,1,-1,0,1),qq=new T.Mesh(new T.PlaneGeometry(2,2),qm);qq.frustumCulled=false;qs.add(qq)
 const old=new T.Color()
 return {rt,forget(){at=null},
  update(x,y,meshes){
   if(at&&Math.abs(x-at[0])<R*.3&&Math.abs(y-at[1])<R*.3&&n===meshes.length)return
   n=meshes.length;at=[x,y];sc.clear();for(const m of meshes)for(const q of m.userData.tiles||[m])sc.add(q.userData.lid??=new T.Mesh(q.geometry,mat))
   cam.position.set(x,260,-y);cam.lookAt(x,0,-y);cam.updateMatrixWorld();cam.updateProjectionMatrix()
   const was=gl.getRenderTarget(),auto=gl.autoClear,sh=gl.shadowMap.autoUpdate,a=gl.getClearAlpha();gl.getClearColor(old);gl.shadowMap.autoUpdate=false;gl.autoClear=true;gl.setClearColor(0x000000,1);gl.setRenderTarget(rt);gl.render(sc,cam);gl.setRenderTarget(nk);gl.render(qs,qc);gl.setRenderTarget(was);gl.setClearColor(old,a);gl.autoClear=auto;gl.shadowMap.autoUpdate=sh
   air.uCover.value=rt.texture;air.uNook.value=nk.texture;air.uRound.value.set(x-R,-y+R,1/(2*R),0)}}
}
