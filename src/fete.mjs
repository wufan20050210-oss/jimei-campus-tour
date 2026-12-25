// Everything that sparkles: fireworks, sky lanterns, foot trails, coins, checkpoints of light, targets, rings of ice and sound.
// One buffer of points on the graphics card does all the particles; it is written once per spark and never touched again.
// Places are given the campus way: x east, y north, z up.
import * as T from 'three'
const {sin,cos,PI,min,max,hypot,atan2,random,floor}=Math,rnd=(a,b)=>a+random()*(b-a)
export const HUES=[0xff4d5a,0xff9a3c,0xffd95a,0x6fe08a,0x5cc8ff,0x9a86ff,0xff7ac8]
export function fete({scene,mobile,sound={}}){
 const root=new T.Group();root.name='fete';scene.add(root)
 // ---- points
 const N=mobile?4200:12000,g=new T.BufferGeometry(),at=(k,n)=>{const a=new T.BufferAttribute(new Float32Array(N*n),n);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);return a}
 const P=at('position',3),Vv=at('vel',3),Tt=at('time',4),Cc=at('tint',4),Ff=at('form',2);Tt.array.fill(-99)
 const uni={now:{value:0},px:{value:600},day:{value:1}}
 const pts=new T.Points(g,new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`attribute vec3 vel;attribute vec4 time;attribute vec4 tint;attribute vec2 form;uniform float now,px;varying vec4 vC;varying vec2 vF;varying float vS;
void main(){float a=now-time.x,k=a/time.y;vC=vec4(0.);vF=form;vS=0.;gl_PointSize=0.;gl_Position=vec4(2.,2.,2.,1.);if(a<0.||k>=1.)return;float d=time.z,e=d>.001?(1.-exp(-d*a))/d:a;
vec3 p=position+vel*e;p.y-=d>.001?time.w*(a-e)/d:.5*time.w*a*a;if(form.x>1.5)p.xz+=vec2(sin(a*2.3+time.x*7.),cos(a*1.9+time.x*5.))*.22*min(1.,a);
vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float s=tint.w*px/max(.4,-m.z);gl_PointSize=clamp(s,1.3,150.);float f=form.y>.5?smoothstep(1.,.65,k)*min(1.,k*12.):pow(1.-k,1.35);
if(form.y>1.5)f*=.55+.45*sin(now*31.+time.x*911.+position.x*3.);vC=vec4(tint.rgb,f*min(1.,s/1.3));vS=a;}`,
  fragmentShader:`uniform float day;varying vec4 vC;varying vec2 vF;varying float vS;void main(){if(vC.a<.004)discard;vec2 q=gl_PointCoord*2.-1.;float r=length(q),a;
if(vF.x<.5)a=exp(-r*r*3.2)*step(r,1.);else if(vF.x<1.5){float t=atan(q.y,q.x)+vS*1.4;a=smoothstep(.95,.7,r*(1.25+.55*cos(t*5.)));}else{float t=vS*3.;vec2 w=vec2(q.x*cos(t)-q.y*sin(t),q.x*sin(t)+q.y*cos(t));w.x*=1.+1.1*abs(sin(vS*4.));a=smoothstep(1.,.86,length(w*vec2(1.5,1.05)));}
if(a*vC.a<.01)discard;float solid=vF.y>.5&&vF.y<1.5?1.:.62*day;float k=a*vC.a;gl_FragColor=vec4(vC.rgb*k*(solid>.9?1.:1.9+.5*(1.-day)),k*solid);
#include <colorspace_fragment>
}`}));pts.frustumCulled=false;pts.renderOrder=8;root.add(pts)
 let wi=0,now=0,lo=1e9,hi=-1;const col=new T.Color()
 /** shape 0 soft light, 1 star, 2 flake; body 0 light, 1 solid, 2 glittering light */
 function emit(x,y,z,vx,vy,vz,o){const i=wi++%N;P.setXYZ(i,x,z,-y);Vv.setXYZ(i,vx,vz,-vy);Tt.setXYZW(i,now+(o.wait||0),o.life||1,o.drag??1,o.g??0);col.setHex(o.c??0xffffff);Cc.setXYZW(i,col.r,col.g,col.b,o.size??.2);Ff.setXY(i,o.shape||0,o.body||0);lo=min(lo,i);hi=max(hi,i)}
 const flush=()=>{if(hi<0)return;for(const a of [P,Vv,Tt,Cc,Ff]){a.clearUpdateRanges();a.addUpdateRange(lo*a.itemSize,(hi-lo+1)*a.itemSize);a.needsUpdate=true}lo=1e9;hi=-1}
 // ---- fireworks
 const KIND=['peony','ring','willow','double','heart','crackle','palm']
 function shell(x,y,z,o={}){
  const k=o.kind||KIND[floor(random()*KIND.length)],h=o.h??rnd(48,82),up=1.05+h*.009,c=o.c??HUES[floor(random()*HUES.length)],c2=o.c2??HUES[floor(random()*HUES.length)],w=o.wait||0,q=mobile?.5:1,dx=rnd(-5,5),dy=rnd(-5,5),R=(o.size||1)*(mobile?.95:1),yaw=o.yaw??0
  for(let i=0;i<34*q;i++){const t=i/(34*q),e=1-(1-t)*(1-t);emit(x+dx*e,y+dy*e,z+h*e,rnd(-.5,.5),rnd(-.5,.5),rnd(-1.5,.2),{wait:w+up*t,life:.5+.3*random(),c:i%3?0xffc36a:0xfff1cf,size:.34,g:2,drag:1.2})}
  const X=x+dx,Y=y+dy,Z=z+h,W=w+up,tail=k==='willow'||k==='palm'?5:3
  const star=(vx,vy,vz,c,o)=>{for(let j=0;j<tail*(mobile?.67:1);j++)emit(X,Y,Z,vx,vy,vz,{...o,c,wait:W+j*.045,size:(o.size||.95)*(1-j*.2)*Math.max(1,R*1.15),body:o.body||0})}
  const ball=(n,v,c,o={})=>{for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,a=i*2.39996,s=Math.sqrt(1-u*u),m=v*rnd(.93,1.05);star(m*s*cos(a),m*s*sin(a),m*u,c,{life:1.7+random()*.5,drag:1.25,g:3.4,...o})}}
  if(k==='peony')ball(130*q,30*R,c);else if(k==='double'){ball(96*q,32*R,c);ball(46*q,16*R,c2,{size:.8})}
  else if(k==='crackle'){ball(84*q,28*R,c,{life:1.3});for(let i=0;i<170*q;i++){const u=rnd(-1,1),a=rnd(0,6.28),s=Math.sqrt(1-u*u);emit(X+17*R*s*cos(a),Y+17*R*s*sin(a),Z+17*R*u-1.5,rnd(-3,3),rnd(-3,3),rnd(-3,3),{wait:W+.75+random()*.9,life:.22,c:0xfff3c8,size:.85,body:2})}}
  else if(k==='willow')ball(74*q,24*R,0xffc25c,{life:3.1,drag:.9,g:4.6,size:.8,body:2})
  else if(k==='palm')for(let i=0;i<13;i++){const a=i/13*6.283,e=rnd(.35,.8);for(let j=0;j<5;j++)star(26*R*cos(a)*cos(e)*(1-j*.045),26*R*sin(a)*cos(e)*(1-j*.045),26*R*sin(e)*(1-j*.03),c,{life:2.3,drag:1,g:5,size:1})}
  else if(k==='ring'){const n=62*q,t=rnd(-.6,.6),p=rnd(0,6.28);for(let i=0;i<n;i++){const a=i/n*6.283,u=cos(a),v=sin(a);star(30*R*(u*cos(p)-v*sin(t)*sin(p)),30*R*(u*sin(p)+v*sin(t)*cos(p)),30*R*v*cos(t),c,{life:1.9,drag:1.25,g:3})}ball(40*q,12*R,c2,{size:.7})}
  else if(k==='heart'){const n=88*q;for(let i=0;i<n;i++){const a=i/n*6.283,u=16*sin(a)**3/16,v=(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16;star(27*R*u*cos(yaw),-27*R*u*sin(yaw),27*R*v,0xff5f8a,{life:2.1,drag:1.25,g:2.4})}}
  sound.shell?.(X,Y,Z,w,up,k)
 }
 /** a display: list of [seconds, sideways, kind] or so many at random */
 const queue=[]
 function show(x,y,z,yaw,n=8,gap=.55,lo=48,hi=82,size=1){const c=cos(yaw),s=sin(yaw);for(let i=0;i<n;i++){const u=rnd(-46,46);queue.push([now+i*gap+rnd(0,.25),x+c*u+s*rnd(-8,8),y-s*u+c*rnd(-8,8),z,{yaw,size,h:rnd(lo,hi),kind:i===n-1?'heart':undefined}])}}
 function confetti(x,y,z,yaw,n=90){for(let i=0;i<n*(mobile?.5:1);i++){const a=yaw+rnd(-.5,.5),v=rnd(3,8.5);emit(x,y,z,v*sin(a),v*cos(a),rnd(3,8),{life:rnd(2,3.4),drag:1.7,g:5,c:HUES[i%7],size:rnd(.07,.13),shape:2,body:1})}}
 // ---- lanterns that go up into the sky
 const LN=mobile?26:64,skin=new T.LatheGeometry([[.17,0],[.215,.16],[.262,.36],[.285,.54],[.27,.68],[.2,.79],[.09,.845],[0,.855]].map(p=>new T.Vector2(...p)),18);{const n=skin.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++){const h=skin.attributes.position.getY(i)/.855,k=1.55-1.0*h;c[i*3]=1*k;c[i*3+1]=(.62-.16*h)*k;c[i*3+2]=(.27-.12*h)*k}skin.setAttribute('color',new T.BufferAttribute(c,3))}
 const lamps=new T.InstancedMesh(skin,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true}),LN),fly=[],D=new T.Object3D();lamps.count=0;lamps.frustumCulled=false;root.add(lamps)
 function lantern(x,y,z,o={}){if(fly.length>=LN)fly.shift();fly.push({x,y,z,t:-(o.wait||0),v:rnd(.85,1.25),a:rnd(0,6.28),k:o.k||1})}
 // ---- light standing on the ground: where to run or drive to
 const beam=new T.CylinderGeometry(1,1,1,40,1,true).translate(0,.5,0),mk=()=>{const m=new T.ShaderMaterial({uniforms:{t:uni.now,c:{value:new T.Color(0xffc83c)},o:{value:1}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float t,o;uniform vec3 c;varying vec2 vU;void main(){float h=vU.y,a=pow(1.-h,1.7)*.52+.30*smoothstep(.035,.0,abs(h-fract(t*.55)))*(1.-h)+.5*smoothstep(.05,.0,h);a*=o;gl_FragColor=vec4(c*a*1.25,a*.55);\n#include <colorspace_fragment>\n}'}),q=new T.Mesh(beam,m);q.visible=false;q.renderOrder=6;root.add(q);return q}
 const beams=[mk(),mk()]
 const V2=(x,y)=>new T.Vector2(x,y),chev=new T.Shape([V2(-.62,-.34),V2(0,.16),V2(.62,-.34),V2(.62,.02),V2(0,.54),V2(-.62,.02)]),arrow=new T.Mesh(new T.ExtrudeGeometry(chev,{depth:.12,bevelEnabled:false}).translate(0,0,-.06).rotateX(-PI/2),[new T.MeshBasicMaterial({color:0xffc93f}),new T.MeshBasicMaterial({color:0xd98a12})]);arrow.rotation.order='YXZ';arrow.visible=false;root.add(arrow)
 // rings in the air
 const hoopG=new T.TorusGeometry(1,.052,14,56),hoops=[0,1].map(i=>{const q=new T.Mesh(hoopG,new T.MeshStandardMaterial({color:i?0xfff0c4:0xffcf4d,emissive:i?0xd9a94a:0xffa51e,emissiveIntensity:i?.35:1.05,roughness:.3,transparent:!!i,opacity:i?.55:1}));q.visible=false;root.add(q);return q})
 /** p, next: {x,y,z,r,air,h}; wide: metres */
 function point(p,next){
  for(const [i,q] of [p,next].entries()){const b=beams[i],h=hoops[i];b.visible=!!q&&!q.air;h.visible=!!q&&q.air;if(!q)continue
   if(q.air){h.position.set(q.x,q.z,-q.y);h.scale.setScalar(q.r);h.rotation.set(0,PI-q.h,0)}else{b.position.set(q.x,q.z+.02,-q.y);b.scale.set(q.r,q.tall||3.2,q.r);b.material.uniforms.o.value=i?.4:1;b.material.uniforms.c.value.setHex(q.end?0x7ef0b8:i?0xffe6a8:0xffc83c)}}
  arrow.visible=!!p&&!!next&&!p.air;if(arrow.visible){arrow.userData.y=p.z+(p.lift||2.5);arrow.position.set(p.x,arrow.userData.y,-p.y);arrow.rotation.set(.95,-atan2(next.x-p.x,next.y-p.y),0);arrow.scale.setScalar(p.r>3?1.7:.95)}
 }
 // ---- coins
 const CN=mobile?60:110,coinG=new T.LatheGeometry([[0,-.022],[.185,-.022],[.2,-.034],[.245,-.034],[.255,-.02],[.255,.02],[.245,.034],[.2,.034],[.185,.022],[0,.022]].map(p=>V2(...p)),30).rotateX(PI/2),gold=()=>new T.MeshStandardMaterial({color:0xffc637,roughness:.24,metalness:.55,emissive:0xb06a00,emissiveIntensity:.42}),coins=new T.InstancedMesh(coinG,gold(),CN);coins.count=0;coins.frustumCulled=false;coins.castShadow=!mobile;root.add(coins)
 // golden paper planes
 const pg=new T.BufferGeometry();{const n=[0,0,.42],v=[[0,0,.42],[-.30,.05,-.30],[-.045,.045,-.30],[0,0,.42],[-.045,.045,-.30],[0,-.11,-.30],[0,0,.42],[0,-.11,-.30],[.045,.045,-.30],[0,0,.42],[.045,.045,-.30],[.30,.05,-.30]].flat();pg.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));pg.computeVertexNormals()}
 const planes=new T.InstancedMesh(pg,Object.assign(gold(),{side:T.DoubleSide,emissiveIntensity:.7,flatShading:true}),16);planes.count=0;planes.frustumCulled=false;planes.castShadow=!mobile;root.add(planes)
 /** lists of {x,y,z,off}; those near the eye are drawn */
 const lie=(mesh,list,x,y,far,turn,roll=0)=>{let n=0;for(let i=0;i<list.length&&n<mesh.instanceMatrix.count;i++){const c=list[i];if(c.off||hypot(c.x-x,c.y-y)>far)continue;D.position.set(c.x,c.z+.05*sin(now*2.4+i),-c.y);D.rotation.set(roll*sin(now*1.1+i),now*turn+i*.5,roll*cos(now*.9+i));D.scale.setScalar(c.k||1);D.updateMatrix();mesh.setMatrixAt(n++,D.matrix)}mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true}
 // ---- targets
 const face=document.createElement('canvas');face.width=face.height=256;{const c=face.getContext('2d');for(const [r,f] of [[126,'#f7f3e6'],[104,'#d9382c'],[78,'#f7f3e6'],[52,'#d9382c'],[26,'#ffd24a']]){c.fillStyle=f;c.beginPath();c.arc(128,128,r,0,7);c.fill()}}
 const ft=new T.CanvasTexture(face);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=4
 const boards=Array.from({length:7},()=>{const o=new T.Group(),h=new T.Group(),d=new T.Mesh(new T.CylinderGeometry(.85,.85,.07,40).rotateX(PI/2),[new T.MeshStandardMaterial({color:0x8a5a34,roughness:.8}),new T.MeshStandardMaterial({map:ft,roughness:.6}),new T.MeshStandardMaterial({color:0xa9794c,roughness:.8})]),p=new T.Mesh(new T.CylinderGeometry(.05,.05,1.25,10).translate(0,.62,0),new T.MeshStandardMaterial({color:0x3e4a50,roughness:.5,metalness:.4})),b=new T.Mesh(new T.BoxGeometry(.9,.07,.42).translate(0,.035,0),p.material);d.position.set(0,1.9,.02);d.castShadow=p.castShadow=true;h.add(d,p);h.position.y=.07;o.add(h,b);o.visible=false;root.add(o);return {o,h,on:false,up:0}})
 // ---- rings that run over the ground: ice, laughter, a snap of the fingers
 const wave=Array.from({length:8},()=>{const m=new T.Mesh(new T.RingGeometry(.72,1,72).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}));m.visible=false;m.renderOrder=6;root.add(m);return {m,t:9,T:1,R:1}});let ri=0
 function ring(x,y,z,R,c,T_=.8,wait=0){const w=wave[ri++%wave.length];w.t=-wait;w.T=T_;w.R=R;w.m.material.color.setHex(c);w.m.position.set(x,z+.05+.004*(ri%7),-y);w.m.visible=false}
 // ---- blocks of ice round people
 const IN=14,ig=new T.CylinderGeometry(.40,.52,1.86,9,4).translate(0,.93,0);{const p=ig.attributes.position,k={};for(let i=0;i<p.count;i++){const a=[p.getX(i),p.getY(i),p.getZ(i)],s=k[a.map(v=>v.toFixed(2)).join()]??=[rnd(.88,1.12),rnd(-.09,.09)];const top=a[1]>1.8;p.setXYZ(i,a[0]*s[0],a[1]+(a[1]<.05?0:s[1]+(top?.12-.4*hypot(a[0],a[2]):0)),a[2]*s[0])}}
 const ig2=ig.toNonIndexed();ig2.computeVertexNormals();const ice=new T.InstancedMesh(ig2,new T.MeshStandardMaterial({color:0xbfe8ff,emissive:0x2f7fae,emissiveIntensity:.28,roughness:.08,metalness:.1,transparent:true,opacity:.46,depthWrite:false}),IN);ice.count=0;ice.frustumCulled=false;ice.renderOrder=5;root.add(ice)
 const api={emit,shell,show,confetti,lantern,point,ring,boards,root,get flying(){return fly.length},
  coins:(l,x,y,far=70)=>lie(coins,l,x,y,far,2.6),planes:(l,x,y,far=90)=>lie(planes,l,x,y,far,.7,.18),
  /** list of {x,y,z,k} */
  frozen(l){ice.count=min(IN,l.length);ice.visible=ice.count>0;for(let i=0;i<ice.count;i++){const q=l[i];D.position.set(q.x,q.z,-q.y);D.rotation.set(0,q.a||0,0);D.scale.set(1,1,1).multiplyScalar(q.k||1);D.updateMatrix();ice.setMatrixAt(i,D.matrix)}ice.instanceMatrix.needsUpdate=true},
  hide(){point(null,null);for(const b of boards){b.on=false;b.o.visible=false;b.up=0}},
  update(dt,{t,px,day}){
   now=t;uni.now.value=t;uni.px.value=px;uni.day.value=day
   for(let i=queue.length;i--;)if(now>=queue[i][0]){const [,x,y,z,o]=queue.splice(i,1)[0];shell(x,y,z,o)}
   for(const w of wave){if(w.t>w.T){w.m.visible=false;continue}w.t+=dt;const k=w.t/w.T;w.m.visible=k>0&&k<1;if(w.m.visible){w.m.scale.setScalar(w.R*(1-(1-k)**2.2)+.05);w.m.material.opacity=.75*(1-k)**1.3}}
   let n=0;for(let i=fly.length;i--;){const l=fly[i];l.t+=dt;if(l.t<0)continue;l.z+=l.v*min(1,.25+l.t*.18)*dt*1.5;l.x+=(.35+.25*sin(l.t*.3+l.a))*dt;l.y+=(.22+.2*cos(l.t*.23+l.a))*dt;if(l.t>95)fly.splice(i,1)}
   for(const l of fly){if(l.t<0)continue;const s=l.k*min(1,.35+l.t*1.4)*(l.t>85?max(.01,(95-l.t)/10):1);D.position.set(l.x,l.z,-l.y);D.rotation.set(.07*sin(l.t*.9+l.a),l.a+l.t*.15,.07*cos(l.t*.8+l.a));D.scale.setScalar(s*(1+.012*sin(now*9+l.a)));D.updateMatrix();lamps.setMatrixAt(n++,D.matrix)}lamps.count=n;lamps.visible=n>0;if(n)lamps.instanceMatrix.needsUpdate=true
   for(const b of boards){b.up+=((b.on?1:0)-b.up)*(1-Math.exp(-dt*(b.on?9:14)));b.o.visible=b.up>.02;b.h.rotation.x=-(1-b.up)*PI/2*.98}
   if(arrow.visible)arrow.position.y=arrow.userData.y+.14*sin(now*3.2)
   if(hoops[0].visible)hoops[0].material.emissiveIntensity=.9+.35*sin(now*5)
   flush()
  },
  clear(){queue.length=fly.length=0;Tt.array.fill(-99);lo=0;hi=N-1;for(const w of wave)w.t=9;ice.count=0;api.hide()}}
 return api
}
