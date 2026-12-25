// Driving something that was taken: weight, grip, handbrake, tyre marks and lamps. A vehicle only ever moves to a place where the whole of it fits.
import * as T from 'three'
const {PI,sin,cos,abs,max,min,exp,tan,hypot,sign,atan2,ceil,random}=Math,clamp=(v,a,b)=>max(a,min(b,v)),damp=(a,b,l,dt)=>a+(b-a)*(1-exp(-l*dt))
export function driving({scene,ground,mobile,block,closed}){
 // ---- does it fit there: three or four big circles along the middle, a small one in every corner
 const rings=b=>b.rings??=(()=>{const r=b.W/2-.03,l=b.L/2-r,n=b.car?3:4,o=[];for(let i=0;i<n;i++)o.push([0,-l+2*l*i/(n-1),r]);for(const u of [-1,1])for(const v of [-1,1])o.push([u*(b.W/2-.15),v*(b.L/2-.15),.13]);return o})()
 const fits=(b,x,y,h,k=1)=>{const own=b.dyn.on;b.dyn.on=false;try{return clash(b,x,y,h,k)}finally{b.dyn.on=own}},clash=(b,x,y,h,k)=>{const s=sin(h),c=cos(h);for(const [u,v,r] of rings(b)){const px=x+u*c+v*s,py=y-u*s+v*c;if(block(px,py,r*k,false,null))return {px,py,r,u,v}}if(!closed(b.x,b.y))for(const v of [b.L/2,-b.L/2]){const px=x+v*s,py=y+v*c;if(closed(px,py))return {px,py,r:.3,u:0,v,court:true}}return null}
 // ---- tyre marks: one strip of short pieces, the oldest are drawn over
 const M=mobile?160:420,P=new Float32Array(M*12),A=new Float32Array(M*4),geo=new T.BufferGeometry(),ix=[];for(let i=0;i<M;i++)ix.push(i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3);geo.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('a',new T.BufferAttribute(A,1).setUsage(T.DynamicDrawUsage));geo.setIndex(ix)
 const marks=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,vertexShader:'attribute float a;varying float o;void main(){o=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float o;void main(){gl_FragColor=vec4(vec3(.035),o);}'}));marks.frustumCulled=false;marks.renderOrder=1;marks.visible=false;scene.add(marks);let mi=0
 function mark(b,i,x,y,k){const t=b.trail??=[];const q=t[i];t[i]=k>.02?[x,y,k]:null;if(!q||k<=.02)return;const dx=x-q[0],dy=y-q[1],l=hypot(dx,dy);if(l<.12){t[i]=q;return}if(l>1.6)return
  const w=.082,nx=dy/l*w,ny=-dx/l*w,z=ground(x,y)+.014,j=mi++%M;P.set([q[0]+nx,z,-q[1]-ny,q[0]-nx,z,-q[1]+ny,x+nx,z,-y-ny,x-nx,z,-y+ny],j*12);A.set([q[2],q[2],k,k],j*4);geo.attributes.position.needsUpdate=geo.attributes.a.needsUpdate=true;marks.visible=true}
 // ---- lamps at night: a pool of light on the road before the vehicle and a glow on the glass
 const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new T.CanvasTexture(c)}
 const beamT=tex(128,256,g=>{const im=g.createImageData(128,256);for(let y=0;y<256;y++)for(let x=0;x<128;x++){const v=(255-y)/255,u=(x-63.5)/63.5,w=.28+.62*v,e=abs(u)/w,k=max(0,1-e*e)**1.4*min(1,v*9)*(1-v)**1.5*1.25,i=(y*128+x)*4;im.data[i]=im.data[i+1]=im.data[i+2]=255*min(1,k);im.data[i+3]=255}g.putImageData(im,0,0)}),glowT=tex(64,64,g=>{const q=g.createRadialGradient(32,32,1,32,32,31);q.addColorStop(0,'#fff');q.addColorStop(.18,'#bbb');q.addColorStop(.5,'#2c2c2c');q.addColorStop(1,'#000');g.fillStyle=q;g.fillRect(0,0,64,64)})
 const beamM=new T.MeshBasicMaterial({map:beamT,color:0xffe3b0,transparent:true,blending:T.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,fog:false}),glowM=new T.SpriteMaterial({map:glowT,color:0xffedc8,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}),tailM=glowM.clone();tailM.color.set(0xff3a22);const beamG=new T.PlaneGeometry(4.6,13).rotateX(-PI/2).rotateY(PI).translate(0,.03,6.4)
 function lamps(b,k){if(!b.beam){if(k<.02)return;const l=b.beam={g:new T.Group()};const p=new T.Mesh(beamG,beamM);p.position.z=b.lamp[2];p.renderOrder=2;l.g.add(p);for(const s of [-1,1]){const q=new T.Sprite(glowM);q.position.set(s*b.lamp[0],b.lamp[1],b.lamp[2]+.05);q.scale.setScalar(.62);const r=new T.Sprite(tailM);r.position.set(s*(b.car?.52:.62),.70,-b.L/2-.04);r.scale.setScalar(.4);l.g.add(q,r)}b.g.add(l.g)}b.beam.g.visible=k>.02&&!b.dead}
 const api={fits,marks,
  night(list,k){beamM.opacity=.62*k;glowM.opacity=.95*k;tailM.opacity=.8*k;for(const b of list)if(b.g.visible)lamps(b,k)},
  /** a push without anybody at the wheel */
  slide(b,dx,dy){if(fits(b,b.x+dx,b.y+dy,b.h)&&!fits(b,b.x,b.y,b.h))return false;if(fits(b,b.x+dx,b.y+dy,b.h,.8))return false;b.x+=dx;b.y+=dy;return true},
  /** i: go −1…1, turn −1…1, hand, top speed; e: grip 0…1, tree(x,y,h) fells one, bang(force,x,y,what), dust */
  step(b,dt,i,e){
   const s0=sin(b.h),c0=cos(b.h);let f=b.vx*s0+b.vy*c0,l=b.vx*c0-b.vy*s0
   const top=b.car?i.top:min(i.top,13.5),acc=(b.car?7.2:3.7)*(1-.55*clamp(abs(f)/top,0,1)),was=f,air=b.z>.05
   if(!air){
    if(i.go>.05)f=f<-.2?min(0,f+15*dt):f<top*i.go?min(top*i.go,f+acc*i.go*dt):max(top*i.go,f-3*dt)
    else if(i.go<-.05)f=f>.3?max(0,f-14*e.grip**.5*dt):max(-5,f+4.6*i.go*dt)
    else f=sign(f)*max(0,abs(f)-(.9+.07*abs(f))*dt)
    if(i.hand)f=sign(f)*max(0,abs(f)-6.5*e.grip*dt)
   }
   b.wheel=damp(b.wheel||0,i.turn,i.turn?5.2:8,dt)
   const wb=b.ax*2,lock=(b.car?.60:.55)/(1+abs(f)*(b.car?.085:.11)),grip=(b.car?10.5:7)*e.grip*(i.hand?1.5:1);b.steer=b.wheel*lock
   let w=air?b.spin||0:f*tan(b.steer)/wb*(i.hand&&abs(f)>4?1.55:1);if(abs(w*f)>grip)w=sign(w)*grip/max(1,abs(f));b.spin=w
   const keep=exp(-(i.hand?1.5:8.5)*e.grip*dt),lost=abs(l)*(1-keep);l*=air?1:keep;if(!air)f+=sign(f||1)*lost*.35
   // the body turns, the speed keeps its direction until the tyres bite
   let vx=f*s0+l*c0,vy=f*c0-l*s0;const n=max(1,ceil(max(hypot(vx,vy)*dt/.22,abs(w)*dt/.05))),ds=dt/n;let hit=0
   for(let k=0;k<n;k++){
    const h=b.h+w*ds,x=b.x+vx*ds,y=b.y+vy*ds,stuck=!!fits(b,b.x,b.y,b.h),q=stuck?.82:1,o=fits(b,x,y,h,q);if(!o){b.x=x;b.y=y;b.h=h;continue}
    const v=hypot(vx,vy),what=o.court?'court':block.what(o.px,o.py,o.r+.05)
    if(what==='tree'&&v>7.5&&e.tree(o.px,o.py,atan2(vx,vy))){vx*=.66;vy*=.66;e.bang(v*.75,o.px,o.py,what);hit=max(hit,v*.5);if(!fits(b,x,y,h,q)){b.x=x;b.y=y;b.h=h}continue}
    // glance off: along one axis, or by turning the nose a little
    let best=null;for(const [ax,ay,ah,p] of [[x,b.y,h,0],[b.x,y,h,0],[x,b.y,b.h,0],[b.x,y,b.h,0],[b.x,b.y,h,1]])if(!fits(b,ax,ay,ah,q)){best=[ax,ay,ah,p];break}
    if(!best){const t=(o.u||.001)*sign(f||1)*(o.v*sign(f||1)>0?-1:1);for(const a of [.035,.07,-.035,-.07]){const ah=b.h+a*sign(t);for(const d of [1,.4]){const ax=b.x+sin(ah)*v*ds*d*sign(f||1),ay=b.y+cos(ah)*v*ds*d*sign(f||1);if(!fits(b,ax,ay,ah,q)){best=[ax,ay,ah,2];break}}if(best)break}}
    if(best){const lx=best[0]!==b.x?1:0,ly=best[1]!==b.y?1:0,stop=hypot(best[3]===2?0:lx?0:vx,best[3]===2?0:ly?0:vy);b.x=best[0];b.y=best[1];b.h=best[2];if(best[3]===2){vx*=.985;vy*=.985}else{if(!lx)vx*=-.12;if(!ly)vy*=-.12;vx*=.985;vy*=.985}hit=max(hit,stop);if(stop>1.2)e.bang(stop,o.px,o.py,what);else if(v>3.5&&random()<.25)e.scrape(o.px,o.py);continue}
    hit=max(hit,v);e.bang(v,o.px,o.py,what);vx*=-.24;vy*=-.24;w*=.2;if(v<.4){vx=vy=0}break
   }
   b.vx=vx;b.vy=vy;const s=sin(b.h),c=cos(b.h);f=vx*s+vy*c;l=vx*c-vy*s;b.v=f;b.slip=air?0:abs(l)+(i.hand&&abs(f)>2?2.2:0)+(i.go<-.05&&was>5?1.8:0)+(i.go>.9&&was<2.2&&was>.4&&b.car?1.4:0);b.acc+=((f-was)/max(dt,.001)*.8-b.acc)*(1-exp(-8*dt));b.side=damp(b.side,clamp(w*f,-11,11),8,dt);b.roll+=(i.hand?f*.15:f)*dt/b.tyre
   if(hit>9)b.hp-=(hit-9)*(b.car?5:3.4)
   const k=e.grip>.75?clamp((b.slip-1.1)/2.4,0,1)*.62:0;for(const [j,u] of [[0,-1],[1,1]])mark(b,j,b.x+u*(b.W/2-.12)*c-b.ax*s,b.y-u*(b.W/2-.12)*s-b.ax*c,air?0:k)
   if(b.slip>2&&!air&&(b.puff=(b.puff||0)-dt)<0){b.puff=.05;e.smoke(b.x-b.ax*s+(random()-.5)*1.2*c,b.y-b.ax*c-(random()-.5)*1.2*s,min(1,b.slip/6))}
   return hit
  }}
 return api
}
