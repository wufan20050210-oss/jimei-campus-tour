// Season, weather and hour. Season: leaves, ground cover, petals and falling leaves. Weather: clouds, haze, rain and snow, wet ground, colour of the
// daylight. Hour: sky, main light, exposure and every lamp. Autumn colours and snow are for the picture, not for the climate of Xiamen.
import * as T from 'three'
import {air,LAMP,chart,covers} from './air.mjs'
import {heavens} from './sky.mjs'
const lerp=T.MathUtils.lerp,{min,max,sin,cos,PI,abs,exp,hypot}=Math,C=h=>new T.Color(h),V=(x,y,z)=>new T.Vector3(x,y,z).normalize()
export const SEASON=[['spring','春'],['summer','夏'],['autumn','秋'],['winter','冬']],WEATHER=[['clear','晴空'],['dusk','黄昏'],['rain','微雨'],['snow','下雪']]
// ---- light and air of the eight hours: sun direction (x east, y up, z south), colours, haze, sky from the horizon up, clouds
const L=(o)=>({sun:V(...o.sun),sunC:C(o.sunC),sunI:o.sunI,shade:o.shade??1,soft:o.soft??1,up:C(o.up),down:C(o.down),amb:o.amb,fog:C(o.fog),haze:o.haze,s0:C(o.s0),s1:C(o.s1),s2:C(o.s2),glow:C(o.glow??0xffecc0),glowK:o.glowK??1,cloud:o.cloud,cl:C(o.cl??0xffffff),cd:C(o.cd??0xccd9e6),stars:o.stars??0,moon:o.moon??0,low:C(o.low),high:C(o.high),snow:0})
const DAY={
 clear:L({sun:[-.60,.62,.51],sunC:0xfff3df,sunI:2.55,up:0xe9f1fc,down:0xc0bfb9,amb:1.53,fog:0xe6eae8,haze:.0018,s0:0xeae9df,s1:0x9ec6e4,s2:0x558fcf,glow:0xffe0a4,glowK:1.5,cloud:.5,cl:0xfffdf6,cd:0xd0d6dd,low:0x9aaeb2,high:0x4c80a8}),
 dusk:L({sun:[-.97,.17,.2],sunC:0xffb787,sunI:1.91,shade:.85,up:0xc6c6db,down:0x938998,amb:1.39,fog:0xcba49a,haze:.0025,s0:0xffc183,s1:0xdb9990,s2:0x4b5680,glow:0xffce8e,glowK:2.25,cloud:.94,cl:0xd19b93,cd:0x484765,low:0xd99a80,high:0x8f78a8}),
 rain:L({sun:[-.4,.85,.32],sunC:0xdde5ea,sunI:.42,shade:.45,soft:4,up:0xd5deeb,down:0x909599,amb:1.51,fog:0xb7c2c7,haze:.0062,s0:0xc2ccd0,s1:0xaeb9c0,s2:0x8c99a4,glowK:0,cloud:1.6,cl:0xc6cfd4,cd:0x8c98a2,low:0x9aa8ae,high:0x8794a0}),
 snow:L({sun:[-.55,.72,.42],sunC:0xe6effc,sunI:.95,shade:.42,soft:5,up:0xeaf1fb,down:0xc4ccd6,amb:1.82,fog:0xdee6ee,haze:.0050,s0:0xe4eaf0,s1:0xd2dbe4,s2:0xb2c0ce,glowK:.12,cloud:1.5,cl:0xe8eef4,cd:0xbcc8d4,low:0xc4d0dc,high:0xa8b8ca})}
const NIGHT={
 clear:L({sun:[.5,.74,-.45],sunC:0xa9c0ef,sunI:.46,shade:.6,soft:3,up:0x43588f,down:0x2c3043,amb:.98,fog:0x17344c,haze:.00165,s0:0x254d6b,s1:0x103354,s2:0x06172f,glow:0x9fb6e8,glowK:.3,cloud:.35,cl:0x315578,cd:0x122b42,stars:1,moon:1,low:0x2a3158,high:0x101c40}),
 rain:L({sun:[.3,.88,-.3],sunC:0x8fa3c4,sunI:.22,shade:.3,soft:4,up:0x4e5d7c,down:0x353a47,amb:1.24,fog:0x1c2432,haze:.0060,s0:0x232c3c,s1:0x1a2230,s2:0x121926,glowK:0,cloud:1.6,cl:0x2c3546,cd:0x181f2c,low:0x222c3c,high:0x1a2230}),
 snow:L({sun:[.4,.8,-.4],sunC:0xa9bce0,sunI:.36,shade:.35,soft:5,up:0x64799f,down:0x3f4a62,amb:1.22,fog:0x2c3852,haze:.0050,s0:0x34425e,s1:0x283450,s2:0x1c2740,glowK:0,cloud:1.5,cl:0x44536e,cd:0x28334a,low:0x34425e,high:0x26324c})}
NIGHT.dusk=NIGHT.clear
// ---- leaves: seven kinds of trees, four shades each; far crowns take one shade. 3 and 4 blossom, 5 banyan, 6 bauhinia
const S=(l,far,grass,hedge)=>({pal:l.flat().map(C),far:far.map(C),grass:C(grass),hedge:C(hedge)})
const LEAF={
 spring:S([[0x9dc46a,0xb2d47c,0x8ab55c,0xa8cc72],[0xaccd70,0xc2de88,0x9cbf64,0xb6d47c],[0x8fbf6e,0xa3cf80,0x80b062,0x98c678],[0xf0b9d2,0xf8dbe6,0xe79fc2,0xc4d69a],[0xfaf0f2,0xf4d3e0,0xf8e6ec,0xcadca8],[0x7da657,0x8fb765,0x6d964b,0x86ae5e],[0xa6c874,0xe07fb4,0xee9cc6,0xd668a6]],[0x9cc06c,0xafcf7c,0x8dba6c,0xefc4d8,0xf5e6ea,0x7ca458,0xd08cae],0xf4fff0,0xfafff0),
 summer:S([[0x84a640,0x97b64b,0x739438,0x86a44c],[0x97ab42,0xa9ba50,0x859a3a,0x9aa848],[0x6f9845,0x81a852,0x5f873b,0x759c4b],[0xe8622e,0x7a9440,0xf07a34,0xd94a28],[0x84a04a,0x96b056,0x748e40,0x8aa650],[0x64843c,0x769447,0x567534,0x6b8a40],[0x7f9c42,0x92ae4e,0x6e8a39,0x87a34a]],[0x718d38,0x82953c,0x628439,0xb06a34,0x74903e,0x597534,0x708a3a],0xeafbe0,0xf0ffe8),
 autumn:S([[0xd89a36,0xe6b248,0xc4822c,0xb9a23e],[0xe4b442,0xf0c860,0xd09a34,0xc8ac46],[0xc97a30,0xdc9440,0xb46428,0xa8923c],[0xcc6a34,0xdc8644,0xb8542c,0xc49a42],[0xe0a24a,0xecbc64,0xcc8a3a,0xb49c4a],[0x8f9244,0xa8a24c,0x7c843c,0xb8a04a],[0xd08a3c,0xe0a452,0xba722e,0xa8963e]],[0xd49c3c,0xe0b248,0xc08034,0xcb7038,0xdba650,0x989646,0xcc9040],0xfff0c8,0xf6f0d0),
 winter:S([[0x5f7862,0x6d8670,0x536b58,0x66806a],[0x707f5e,0x7e8d6c,0x627152,0x778666],[0x55736a,0x638278,0x4a665e,0x5c7a70],[0x74816c,0x828f7a,0x667360,0x7a8872],[0x7a8670,0x88947e,0x6b7763,0x818d78],[0x4c6a50,0x5a785e,0x425d46,0x537158],[0x6b7f66,0x798d74,0x5d7059,0x72866d]],[0x62795f,0x737f60,0x597268,0x74806c,0x7c8872,0x4f6c50,0x6c8066],0xf2e2b4,0xdfe6dc)}
// ---- what falls: rain and snow in a box that travels with the lens, petals and leaves only near trees; none of it below a roof
const BOX='vec3(30.,17.,30.)',HEAD=`uniform float t;uniform float k;uniform sampler2D uMap;uniform vec4 uBox;uniform sampler2D uCover;uniform vec4 uRound;uniform float uLamps;uniform vec3 tone;
vec4 seen(vec2 p){return texture2D(uMap,clamp((p-uBox.xy)*uBox.zw,0.,1.));}
bool under(vec3 p){vec2 u=vec2(p.x-uRound.x,uRound.y-p.z)*uRound.z;return uRound.z>0.&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.&&p.y<texture2D(uCover,u).r-10.;}
vec3 box(vec3 p,vec3 b){return cameraPosition-b*.5+mod(p-cameraPosition+b*.5,b);}
float h1(float n){return fract(sin(n*12.9898)*43758.5453);}
`
const END='\n#include <colorspace_fragment>\n}'
function falling(mobile){
 const uni=()=>({t:{value:0},k:{value:0},tone:{value:C(0xffffff)},uMap:air.uMap,uBox:air.uBox,uCover:air.uCover,uRound:air.uRound,uLamps:air.uLamps,px:{value:600}}),g=new T.Group(),mk=(o,vs,fs,blend)=>{const u=uni(),m=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:HEAD+vs,fragmentShader:fs+END,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor});   // the alpha it takes away tells the darkroom not to add up successive pictures here
  const q=o(m);q.frustumCulled=false;q.renderOrder=4;q.visible=false;g.add(q);return {u,q}}
 const geo=(n,per)=>{const s=[],e=[];for(let i=0;i<n;i++){const a=[Math.random()*30,Math.random()*17,Math.random()*30],r=Math.random();for(let j=0;j<per;j++){s.push(...a);e.push(r,j)}}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(s,3));b.setAttribute('e',new T.Float32BufferAttribute(e,2));return b}
 const NR=mobile?900:2600,NS=mobile?900:2600,NL=mobile?60:150
 const rain=mk(m=>new T.LineSegments(geo(NR,2),m),`attribute vec2 e;varying float a;void main(){vec3 v=vec3(1.1,-(8.5+3.*e.x),.5),b=${BOX};vec3 p=box(position+v*t,b);float d=distance(p,cameraPosition);a=under(p)||e.x>k?0.:1.;p+=v*e.y*(.034+.018*e.x);vec4 M=seen(p.xz);a*=smoothstep(.5,2.,d)*(1.-smoothstep(9.,15.,d))*mix(.30,.10+1.1*M.r*(1.-smoothstep(5.,8.,p.y)),uLamps)*(1.-.75*e.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,'uniform vec3 tone;varying float a;void main(){if(a<.01)discard;gl_FragColor=vec4(tone,a);')
 const snow=mk(m=>new T.Points(geo(NS,1),m),`attribute vec2 e;varying float a;varying float warm;uniform float px;void main(){float s=e.x,v=.55+1.15*h1(s*91.),w=t*(.5+s)+s*40.;vec3 b=${BOX},p=box(position+vec3(.35*t+.45*sin(w),-v*t,.2*t+.4*cos(w*.83)),b);float d=distance(p,cameraPosition);vec4 M=seen(p.xz);warm=M.r*uLamps*(1.-smoothstep(5.,8.,p.y));a=under(p)||h1(s*7.)>k?0.:smoothstep(.35,1.4,d)*(1.-smoothstep(10.,15.,d))*mix(.92,.42+.9*warm,uLamps);vec4 q=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=clamp(px*(.022+.05*h1(s*33.)*h1(s*53.))/-q.z,1.3,26.);}`,`uniform vec3 tone;varying float a;varying float warm;void main(){float d=length(gl_PointCoord-.5)*2.;float q=a*(1.-smoothstep(.45,1.,d));if(q<.01)discard;gl_FragColor=vec4(mix(tone,vec3(1.,.86,.62),clamp(warm*1.3,0.,.8)),q);`)
 const quad=(()=>{const b=geo(NL,4),ix=[];for(let i=0;i<NL;i++){const o=i*4;ix.push(o,o+1,o+2,o,o+2,o+3)}b.setIndex(ix);return b})()
 const leaf=mk(m=>new T.Mesh(quad,m),`attribute vec2 e;varying vec2 q;varying float a;varying float r;uniform float kind;void main(){float s=e.x,v=(kind>.5?.75:.45)*(.7+.6*h1(s*17.)),w=t*(1.1+s)+s*50.;vec3 b=vec3(26.,8.,26.);vec3 p=position;p.y*=8./17.;p.xz*=26./30.;p=box(p+vec3(.55*t+.7*sin(w*.7),-v*t,.25*t+.6*cos(w*.6)),b);p.y=mod(p.y,8.);p.y+=0.;
 r=h1(s*77.);q=vec2(e.y<.5||e.y>2.5?-1.:1.,e.y<1.5?-1.:1.);float z=(kind>.5?.075:.042)*(.7+.6*r),c1=cos(w*1.7),s1=sin(w*1.7),c2=cos(w*1.1+s*9.),s2=sin(w*1.1+s*9.);vec3 o=vec3(q.x*z,q.y*z*.62,0.);o=vec3(o.x*c1-o.y*s1,o.x*s1+o.y*c1,0.);o=vec3(o.x,o.y*c2,o.y*s2);o=vec3(o.x*c2+o.z*s2,o.y,-o.x*s2+o.z*c2);
 float d=distance(p,cameraPosition);a=(under(p)&&p.y<3.)||seen(p.xz).b<.12+.4*h1(s*5.)||s>k?0.:smoothstep(.5,1.2,d)*(1.-smoothstep(9.,13.,d));gl_Position=projectionMatrix*viewMatrix*vec4(p+o,1.);}`,`uniform vec3 tone;uniform float kind;varying vec2 q;varying float a;varying float r;void main(){float d=kind>.5?abs(q.y)/(1.-.85*q.x*q.x+.02):length(q*vec2(1.,1.15-.3*q.x));if(a<.05||d>.95)discard;vec3 c=kind>.5?mix(vec3(.80,.42,.10),vec3(.93,.68,.20),r):mix(vec3(.96,.70,.80),vec3(1.,.92,.95),r);gl_FragColor=vec4(c*tone,a);`)
 leaf.u.kind={value:0}
 return {g,rain,snow,leaf}
}
/** a soft halo round every lamp: small on a clear night, wide in rain and snow */
function halos(lamps){
 const P=[],K=[];for(const [x,y,z,k] of lamps){P.push(x,z,-y);K.push(k)}
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('k',new T.Float32BufferAttribute(K,1))
 const u={on:{value:0},px:{value:600},wide:{value:0},haze:{value:.002}},m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,vertexShader:`attribute float k;uniform float px;uniform float on;uniform float wide;uniform float haze;varying float a;varying float w;varying float o;varying float cr;void main(){vec4 v=viewMatrix*vec4(position,1.);float d=-v.z;o=step(2.5,k);v.xyz*=1.-min(.5,.45/max(length(v.xyz),.5));gl_Position=projectionMatrix*v;w=wide;float r=(k>2.5?2.1:k<.5?1.5:k<1.5?.85:.55)*(.8+1.3*wide);float gs=px*r/max(d,.3);gl_PointSize=clamp(gs,6.,340.);cr=min(42.,gl_PointSize*gl_PointSize/6.5);a=on*mix(1.,clamp(gs*gs/36.,.34,1.),step(gs,6.))*exp(-haze*haze*d*d*mix(1.,.3,o))*(1.-smoothstep(mix(700.,1500.,o),mix(1100.,2200.,o),d));}`,
 fragmentShader:`varying float a;varying float w;varying float o;varying float cr;void main(){if(a<.005)discard;float d=length(gl_PointCoord-.5)*2.,c=exp(-d*d*cr)*(1.-smoothstep(.8,1.,d)),h=pow(max(0.,1.-d),2.6)*(.20+.16*w);gl_FragColor=vec4((mix(vec3(1.,.90,.70),vec3(1.,.56,.18),o)*c*2.6+mix(${LAMP},vec3(1.,.42,.08),o)*h)*a,1.);`+END})
 const p=new T.Points(b,m);p.frustumCulled=false;p.renderOrder=5;p.visible=false;return {p,u}
}
/** bands of light along the eaves, never thinner than a pixel and a half */
function outline(eaves){
 const A=[],B=[],E=[],I=[];let n=0;for(const [a,b,c,d,e,f] of eaves||[]){for(const [u,v] of [[0,-1],[0,1],[1,-1],[1,1]]){A.push(a,c+.06,-b);B.push(d,f+.06,-e);E.push(u,v)}I.push(n,n+2,n+1,n+1,n+2,n+3);n+=4}
 const g=new T.BufferGeometry(),F=(k,v,m)=>g.setAttribute(k,new T.Float32BufferAttribute(v,m));F('position',A,3);F('to',B,3);F('e',E,2);g.setIndex(I);const u={on:{value:0},haze:{value:.002},px:{value:600},asp:{value:1.6}}
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:u,vertexShader:`attribute vec3 to;attribute vec2 e;uniform float haze;uniform float on;uniform float px;uniform float asp;varying float a;varying float s;
void main(){vec4 v=viewMatrix*vec4(position,1.),w=viewMatrix*vec4(to,1.);float near=.12;if(v.z>-near&&w.z>-near){gl_Position=vec4(2.,2.,2.,1.);return;}if(v.z>-near)v=mix(w,v,(-near-w.z)/(v.z-w.z));if(w.z>-near)w=mix(v,w,(-near-v.z)/(w.z-v.z));
 vec4 q=e.x<.5?v:w;q.xyz*=.9965;vec4 p=projectionMatrix*q,p0=projectionMatrix*v,p1=projectionMatrix*w;vec2 d=(p1.xy/p1.w-p0.xy/p0.w)*vec2(asp,1.);d=length(d)>1e-5?normalize(d):vec2(1.,0.);float r0=.26/max(-q.z,.3)*projectionMatrix[1][1],r=max(r0,4.2/px);p.xy+=vec2(-d.y/asp,d.x)*e.y*r*p.w;gl_Position=p;s=e.y;
 float l=length(q.xyz);a=on*exp(-haze*haze*l*l*.4)*mix(1.,.55,smoothstep(80.,600.,l))*mix(1.,sqrt(r0/r),.8);}`,fragmentShader:'varying float a;varying float s;void main(){float d=abs(s),c=1.-smoothstep(.10,.55,d),h=pow(max(0.,1.-d),2.);if(a*(c+h)<.01)discard;gl_FragColor=vec4((vec3(1.,.64,.24)*c*1.75+vec3(1.,.46,.10)*h*.22)*a,1.);'+END})
 const l=new T.Mesh(g,m);l.frustumCulled=false;l.renderOrder=4;l.visible=false;return {l,u}
}
export function climate({scene,group,gl,data,mobile,ambient,light,fog,signs=[]}){
 const S={season:'summer',weather:'clear',night:false},now={},plate=[...signs]
 chart(data,plate);const lid=covers(gl,mobile),sky=heavens(gl,mobile),fall=falling(mobile),halo=halos([...data.lamps,...(data.glows||[]).map(([x,y])=>[x,y,8.2,3])]),line=outline(data.eaves);group.add(sky.dome,fall.g,halo.p,line.l)
 const near=new T.PointLight(0xffe2ba,0,9,1.2);group.add(near)   // a little light of its own round the frog, so that nobody walks in the dark
 const goal=()=>(S.night?NIGHT:DAY)[S.weather];const copy=(a,b)=>{for(const k in b)a[k]=b[k]?.clone?b[k].clone():b[k]};copy(now,goal())
 const pal={now:LEAF[S.season].pal.map(c=>c.clone()),far:LEAF[S.season].far.map(c=>c.clone())}
 let painted=0,time=0,basics=null,sound=null,moving=1
 const amount={wet:0,snow:0,lamps:0,leafy:0,rain:0,flakes:0,leaf:0,wide:0}
 const go=(v,to,rate,dt)=>v<to?min(to,v+dt*rate):max(to,v-dt*rate)
 function dim(){ // plain pictures (nets, name boards) know nothing of light
  basics??=(()=>{const l=new Set;group.traverse(o=>{const m=o.material;if(m?.isMeshBasicMaterial&&m.map&&m.blending===T.NormalBlending)l.add(m)});return [...l].map(m=>[m,m.color.clone()])})()
  const k=min(1,(now.amb*.62+now.sunI*.17)*(.3+.7*now.up.g));for(const [m,c] of basics)m.color.copy(c).multiplyScalar(max(.2,min(1,k)))
 }
 const api={S,now,amount,lid,sky,falling:fall.g,parts:{halo:halo.p,line:line.l},
  paint(full){sky.paint(now,full)},
  reset(){copy(now,goal());moving=1},
  /** everything that changes by itself */
  rush(){api.skip=3},
  tick(dt,{x,y,z,camera,room,px,meshes}){
   const still=api.skip>0&&api.skip--;
   time+=dt;const k=still?1:1-exp(-dt*(S.night||now.stars>.02?1.9:2.3)),g=goal();let far=0
   for(const q in g){const v=g[q],w=now[q];if(v?.isColor){far=max(far,abs(v.r-w.r)+abs(v.g-w.g)+abs(v.b-w.b));w.lerp(v,k)}else if(v?.isVector3){far=max(far,w.distanceTo(v));w.lerp(v,k).normalize()}else{far=max(far,abs(v-w)/(abs(v)+.05)*.3);now[q]=w+(v-w)*k}}
   if(far>.004)moving=max(moving,1);if(moving){painted+=dt;if(far<=.004){copy(now,g);api.paint(true);moving=0;dim()}else if(painted>.09){painted=0;api.paint(false);dim()}}
   const a=amount,rain=S.weather==='rain'?1:0,snow=S.weather==='snow'?1:0,one=still?1e3:1
   a.wet=go(a.wet,rain?1:snow?.32:0,one*(rain?.4:.22),dt);a.snow=go(a.snow,snow,one*(snow?1/8:1/3),dt);a.lamps=go(a.lamps,S.night?1:0,one*.5,dt);a.rain=go(a.rain,rain,one*.7,dt);a.flakes=go(a.flakes,snow,one*.5,dt)
   a.leafy=go(a.leafy,S.season==='autumn'?1:0,one*.6,dt);a.leaf=go(a.leaf,(S.season==='autumn'?1:S.season==='spring'?.5:0)*(1-rain*.6),one*.6,dt);a.wide=go(a.wide,rain||snow?1:0,one*.5,dt)
   const e=t=>t*t*(3-2*t);air.uTime.value=time;air.uSunny.value=min(1,max(0,(now.sunI-.5)/1.8));air.uDay.value=min(1,max(.12,now.up.g*now.amb*.66));air.uWet.value=a.wet;air.uSnow.value=a.snow;air.uLamps.value=e(a.lamps);air.uLeafy.value=a.leafy;air.uLow.value.copy(now.low);air.uHigh.value.copy(now.high)
   const P=LEAF[S.season],q=still?1:1-exp(-dt*3);pal.now.forEach((c,i)=>{c.lerp(P.pal[i],q);air.uPal.value[i].copy(c)});pal.far.forEach((c,i)=>{c.lerp(P.far[i],q);air.uFar.value[i].copy(c)});air.uGrass.value.lerp(P.grass,q);air.uHedge.value.lerp(P.hedge,q)
   const out=!room;fall.g.visible=halo.p.visible=line.l.visible=out;near.intensity=0
   if(!out)return
   lid.update(camera.position.x,-camera.position.z,meshes)
   const tone=now.up.clone().lerp(C(0xffffff),.45*(1-a.lamps)).multiplyScalar(min(1,.35+now.amb*.45))
   for(const [o,v] of [[fall.rain,a.rain],[fall.snow,a.flakes],[fall.leaf,a.leaf]]){o.q.visible=v>.01;o.u.k.value=v;o.u.t.value=time;o.u.tone.value.copy(tone);o.u.px.value=px}
   fall.leaf.u.kind.value=S.season==='autumn'?1:S.season==='spring'?0:fall.leaf.u.kind.value
   const on=e(a.lamps);halo.p.visible=line.l.visible=on>.01;halo.u.on.value=on;halo.u.px.value=px;halo.u.wide.value=a.wide;halo.u.haze.value=now.haze;line.u.on.value=on*.95;line.u.haze.value=now.haze;line.u.px.value=px;line.u.asp.value=camera.aspect
   if(on>.01){let q=0;for(const l of data.lamps){const d=hypot(l[0]-x,l[1]-y);if(d<14)q+=(l[3]?.5:1)*(1-d/14)}const dx=camera.position.x-x,dz=camera.position.z+y,d=max(.6,hypot(dx,dz));near.position.set(x+dx/d*1.7,z+2.5,-y+dz/d*1.7);near.intensity=on*(2.6+3.2*min(1,q))}
  },
  /** main lights and haze; indoors they are left alone */
  light(x,y,bird,keep=0){
   const L=230;light.position.set(x+now.sun.x*L,now.sun.y*L,-y+now.sun.z*L);light.intensity=now.sunI;light.color.copy(now.sunC);light.shadow.intensity=now.shade*(keep?.86:1-bird);light.shadow.radius=now.soft
   ambient.color.copy(now.up);ambient.groundColor.copy(now.down);ambient.intensity=now.amb;fog.color.copy(now.fog);fog.density=lerp(now.haze,min(.00074,now.haze*.3),bird)},
  /** returns what else had to change, as a short sentence, or '' */
  set(kind,v){
   let say=''
   if(kind==='season'){S.season=v;if(S.weather==='snow'&&v!=='winter'){S.weather='clear';say='雪停了，天气回到晴空'}}
   if(kind==='weather'){S.weather=v;if(v==='snow'&&S.season!=='winter'){S.season='winter';say='下雪了，季节切到冬天'}if(v==='dusk'&&S.night){S.night=false;say='黄昏在傍晚，已切到白天'}}
   if(kind==='night'){S.night=v;if(v&&S.weather==='dusk'){S.weather='clear';say='入夜了，天气回到晴空'}}
   moving=1;return say}}
 api.paint(true)
 return api
}
