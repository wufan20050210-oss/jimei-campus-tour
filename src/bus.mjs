// The little white bus: open electric shuttles on a loop through both halves of the campus. They halt at a few fixed places (the school has no platforms),
// wait for whoever stands in the way, and can be flagged down anywhere.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,tube,ball,skin,note} from './props.mjs'
import {person,seated,sitAt,reach,live,DRIVER,GUARD,TEACHERS,LOOK} from './body.mjs'
import {car,CAR,COLORS,burnt,lacquer,matt} from './cars.mjs'
const {PI,sin,cos,abs,max,min,hypot,sqrt,exp,atan2,sign}=Math
const WHITE=0xf4f4f0,GREY=0xc9cfcd,DARK=0x343b3e,SEAT=0x8b9392,RUBBER=0x2a2e30
export const LONG=5.1,WIDE=1.56,SEATS=[[-.38,1.0],[.38,1.0]]   // where the frog sits: beside the driver, on the right, which is -x; or at the wheel
const FLOOR=.36,SIT=.4,AXLE=1.5,TYRE=.29,ROWS=[1.0,.22,-.52,-1.26,-2.0]
const box=(x,y,z,w,h,d,c)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return paint(g,c)}
const wrap=a=>atan2(sin(a),cos(a)),clamp=(v,a,b)=>max(a,min(b,v))
/** outline in the y-z plane, extruded across the vehicle */
function slab(pts,w,c,x=0){const s=new T.Shape(pts.map(([z,y])=>new T.Vector2(-z,y))),g=new T.ExtrudeGeometry(s,{depth:w,bevelEnabled:false,curveSegments:6});g.translate(0,0,-w/2);g.rotateY(PI/2);g.translate(x,0,0);return paint(g,c)}
/** a disc or ring on the nose, looking forwards */
function disc(x,y,z,r,c,d=.02,n=16,tilt=.08){const g=new T.CylinderGeometry(r,r,d,n);g.rotateX(PI/2-tilt);g.translate(x,y,z);return paint(g,c)}
// Built after the visitor's photograph, looking along +Z like everything that moves; the visitor's right is -X.
// Upright white nose, raked windscreen with a wiper, five dark benches on white boxes, thin flat roof on posts, a rail along the left side.
function body(){
 const l=[],h=WIDE/2,top=2.06
 l.push(box(0,FLOOR-.05,-.05,WIDE-.06,.08,2.2,DARK),box(0,FLOOR-.05,-.05,WIDE-.62,.08,LONG-.4,DARK),box(0,FLOOR-.15,0,WIDE-.5,.12,LONG-1.3,DARK))
 // nose: nearly upright, round shoulders, leans back into the dashboard
 l.push(slab([[2.5,.3],[2.56,.44],[2.54,.7],[2.44,.95],[2.32,1.06],[2.0,1.06],[1.82,.95],[1.86,.3]],WIDE-.16,WHITE))
 for(const s of [-1,1])l.push(slab([[2.42,.32],[2.48,.46],[2.46,.7],[2.37,.93],[2.26,1.05],[2.02,1.05],[1.84,.74],[1.9,.32]],.09,WHITE,s*(h-.045)))
 const nz=y=>y<.7?2.565-.02*(y-.44)/.26:2.545-.1*(y-.7)/.25        // the skin of the nose at height y
 l.push(box(0,.635,2.545,.5,.2,.03,RUBBER));for(let i=0;i<5;i++)l.push(box(0,.555+i*.04,2.562,.47,.012,.012,DARK));l.push(disc(0,.66,2.57,.045,GREY,.02,14))
 l.push(box(0,.475,2.565,.34,.1,.014,GREY),box(0,.475,2.574,.3,.066,.004,WHITE))
 for(const s of [-1,1]){for(const o of [.4,.545]){l.push(disc(s*o,.63,2.55,.062,DARK,.024),disc(s*o,.63,2.556,.046,0xfdf6dc,.026))}l.push(box(s*.52,.43,2.55,.2,.05,.02,GREY),disc(s*.6,.43,2.553,.036,0xd99a45,.024,12))}
 // the small round marks above the grille, the one on the left of the vehicle carries a B
 for(const [x,r] of [[-.36,.04],[-.12,.062],[.12,.04],[.42,.066]]){const y=.86;l.push(disc(x,y,nz(y)-.004,r,GREY,.02,18,.38))}
 {const y=.86,b=[box(.026,0,0,.014,.076,.008,DARK)];for(const o of [.032,0,-.032])b.push(box(0,o,0,.05,.013,.008,DARK));b.push(box(-.022,.016,0,.013,.022,.008,DARK),box(-.028,-.016,0,.013,.024,.008,DARK));for(const g of b){g.rotateX(-.38);g.translate(.42,y,nz(y)+.012);l.push(g)}}
 // windscreen frame and wiper; the glass itself is a separate see-through plane
 const A=[1.09,2.27],Z=[top,1.72];for(const s of [-1,1])l.push(tube([s*(h-.05),A[0]-.05,A[1]+.02],[s*(h-.1),Z[0],Z[1]],.034,WHITE,8))
 l.push(tube([-(h-.06),A[0]-.03,A[1]+.01],[h-.06,A[0]-.03,A[1]+.01],.026,WHITE,8),tube([-(h-.1),Z[0]-.03,Z[1]+.015],[h-.1,Z[0]-.03,Z[1]+.015],.026,WHITE,8))
 l.push(tube([.12,1.08,2.31],[.12,1.42,2.13],.013,RUBBER,6),tube([.13,1.24,2.225],[-.12,1.76,1.95],.011,RUBBER,6))
 for(const s of [-1,1])l.push(tube([s*(h-.05),1.32,2.13],[s*(h+.12),1.36,2.16],.012,RUBBER,6),slab([[2.2,1.22],[2.215,1.4],[2.19,1.48],[2.13,1.48],[2.12,1.22]],.13,RUBBER,s*(h+.17)))
 // dashboard and wheel
 l.push(slab([[2.24,1.04],[2.0,1.07],[1.84,.98],[1.86,.5],[2.0,.36]],WIDE-.2,DARK))
 {const g=new T.TorusGeometry(.17,.016,8,22);g.rotateX(.53);g.translate(.38,1.06,1.62);l.push(paint(g,RUBBER),tube([.38,1.06,1.62],[.38,.92,1.86],.02,DARK,6),box(.38,1.06,1.62,.3,.02,.03,RUBBER))}
 // benches on white boxes with foot wells between them
 for(const [i,z] of ROWS.entries()){
  l.push(box(0,FLOOR+.15,z-.02,WIDE-.12,.32,.44,WHITE),box(0,FLOOR+SIT-.055,z,WIDE-.1,.1,.46,SEAT))
  l.push(slab([[z-.17,FLOOR+SIT-.02],[z-.27,FLOOR+SIT+.44],[z-.24,FLOOR+SIT+.49],[z-.17,FLOOR+SIT+.48],[z-.08,FLOOR+SIT]],WIDE-.12,SEAT))
  if(i)for(const s of [-1,1])l.push(box(s*(h-.03),FLOOR+.2,z-.02,.045,.44,.36,WHITE))
 }
 // sills, wheel arches front and rear, tail
 for(const s of [-1,1]){
  l.push(box(s*(h-.03),FLOOR+.0,-.05,.06,.13,2.35,WHITE))
  for(const z of [AXLE,-AXLE])for(let i=0;i<9;i++){const a=PI*(i+.5)/9,r=TYRE+.1,g=new T.BoxGeometry(.3,.04,.165);g.rotateX(PI/2-a);g.translate(s*(h-.13),TYRE+r*sin(a),z+r*cos(a));l.push(paint(g,WHITE))}
  l.push(box(s*(h-.03),.52,-AXLE-.62,.06,.36,.46,WHITE))
 }
 l.push(slab([[-2.36,.34],[-2.42,.5],[-2.4,.86],[-2.3,.88],[-2.26,.34]],WIDE,WHITE),box(0,.62,-2.42,.4,.12,.02,GREY))
 for(const s of [-1,1])l.push(box(s*.62,.74,-2.415,.16,.09,.03,0xb0483a),box(s*.62,.64,-2.42,.16,.06,.03,0xd99a45))
 // posts and the thin flat roof, longer than the benches
 for(const s of [-1,1])for(const z of [.62,-.88,-1.66,-2.34])l.push(tube([s*(h-.04),z<-2?.8:.42,z],[s*(h-.07),top,z],.027,WHITE,8))
 l.push(slab([[1.78,top-.02],[1.82,top+.04],[1.72,top+.09],[.9,top+.115],[-1.8,top+.115],[-2.5,top+.08],[-2.56,top+.03],[-2.5,top-.01]],WIDE+.02,WHITE),box(0,top-.03,-.35,WIDE-.16,.03,3.9,GREY),box(.62,top-.07,-1.78,.16,.09,.12,RUBBER))
 // rail along the left side, people get on from the right
 {const x=h-.02,y=FLOOR+SIT+.27;l.push(tube([x,.46,.98],[x,y-.05,.98],.017,WHITE,8),tube([x,y-.05,.98],[x,y,.9],.017,WHITE,8),tube([x,y,.9],[x,y+.06,-2.34],.017,WHITE,8));for(const z of [-.1,-1.26,-2.0])l.push(tube([x,.66,z],[x,y+.03,z],.013,WHITE,6));l.push(box(h+.004,FLOOR+SIT+.12,.62,.012,.2,.05,0xb0483a))}
 for(const z of [-.26,-1.0,-1.74])l.push(tube([-(h-.06),FLOOR+SIT+.04,z+.2],[-(h-.06),FLOOR+SIT+.3,z],.014,GREY,6))      // grips at the open side
 return mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g))
}
function wheels(){const l=[];{const g=new T.TorusGeometry(TYRE-.075,.075,10,26);g.rotateY(PI/2);l.push(paint(g,RUBBER))}{const g=new T.CylinderGeometry(TYRE-.105,TYRE-.105,.1,20);g.rotateZ(PI/2);l.push(paint(g,WHITE))}
 for(let i=0;i<8;i++){const a=i*PI/4;const g=new T.BoxGeometry(.108,.045,.034);g.rotateX(-a);g.translate(0,.125*sin(a),.125*cos(a));l.push(paint(g,DARK))}
 {const g=new T.CylinderGeometry(.05,.05,.125,12);g.rotateZ(PI/2);l.push(paint(g,DARK))}return mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g))}
export function buses({scene,data,ground,mobile,count=mobile?4:7,cars=0}){
 const P=data.line,N=P.length/2,root=new T.Group();scene.add(root)
 const at=s=>{s=((s%N)+N)%N;const i=s|0,k=s-i,j=(i+1)%N;return [P[i*2]+(P[j*2]-P[i*2])*k,P[i*2+1]+(P[j*2+1]-P[i*2+1])*k]}
 const gap=(a,b)=>((b-a)%N+N)%N   // metres from a forward to b
 // how sharply the line turns; decides the speed in the bends
 const bend=new Float32Array(N);for(let i=0;i<N;i++){const [a,b]=at(i-2.5),[c,d]=at(i),[e,f]=at(i+2.5);bend[i]=abs(wrap(atan2(e-c,f-d)-atan2(c-a,d-b)))/2.5}
 const stops=data.stops.map(([name,s,x,y,h])=>({name,s,x,y,h}))
 const G=body(),W=wheels(),screenG=new T.PlaneGeometry(WIDE-.24,1.1),glass=new T.MeshStandardMaterial({color:0xbfdde2,transparent:true,opacity:.24,roughness:.1,side:T.DoubleSide,depthWrite:false})
 const list=[],smoke=new T.Color()
 const sit=(q,x,y,z,thigh,knee)=>{seated(q,thigh,knee);return sitAt(q,x,y+.05,z)}
 const bubble=(g,y,z)=>{const say=new T.Sprite(new T.SpriteMaterial({map:note('滴滴！').map,transparent:true,depthTest:false}));say.renderOrder=8;say.visible=false;say.position.set(.3,y,z);g.add(say);return say}
 /** leans to the wheel at x,y,z with rim radius r */
 const atWheel=(q,x,y,z,r,lean)=>{q.spine.rotation.x=lean;q.head.rotation.x=-lean*.8;for(const i of [0,1])reach(q,i,x+(i?1:-1)*(r-.01),y+.03,z-.055,[.8,-1,-.1]);return q}
 const blank={v:0,x:0,y:0,h:0,acc:0,roll:0,steer:0,sayT:0,wait:0,held:0,horn:0,hail:0,jolt:0,shut:0,z:0,vz:0,tip:0,next:null,free:false,vx:0,vy:0,hp:100,burn:0,dead:0,grab:0,away:0,side:0}
 // Beyond the gate the tyres, signs, passengers and cabin used to cost
 // a dozen submissions per small vehicle. Share a single silhouette per paint.
 const distant=new Map()
 function trafficMesh(b){
  const car=b.car,k=car?COLORS[(list.length-count)%COLORS.length]:WHITE
  if(!distant.has(k)){
   const l=[],w=car?.76:.78
   if(car){
    l.push(box(0,.57,0,1.49,.51,3.75,k),box(0,.87,0,1.46,.14,3.65,k),
      box(0,1.145,-.24,1.33,.47,1.65,0x3e4d54),box(0,1.417,-.25,1.38,.08,1.69,k))
   }else{
    l.push(box(0,.36,0,1.55,.35,5,WHITE),box(0,2.16,-.11,1.63,.12,4.4,WHITE),
     box(0,.73,2.16,1.5,.56,.65,WHITE),box(0,.78,-2.2,1.51,.81,.41,WHITE))
    for(const z of ROWS)l.push(box(0,.87,z-.1,1.43,.62,.21,SEAT))
    for(const x of [-.714,.714])for(const z of [-2.1,.1,1.78])l.push(box(x,1.37,z,.065,1.57,.06,WHITE))
   }
   for(const s of [-1,1])for(const f of [-1,1]){
    l.push(paint(new T.CylinderGeometry(b.tyre,b.tyre,.206,10).rotateZ(PI/2).translate((w-.08)*s,b.tyre,b.ax*f),RUBBER))
    l.push(box(s*.49,.71,(car?1.88:2.49)*f,.3,.14,.045,f>0?0xffefd9:0xac2121))
   }
   l.push(box(car?.36:.38,car?1.11:1.31,car?0:1,.31,.42,.27,0x475464),box(.37,car?1.35:1.64,car?0:1,.19,.22,.21,0x624636))
   distant.set(k,mergeGeometries(l))
  }
  const mesh=new T.Mesh(distant.get(k),skin);mesh.visible=false;mesh.name='traffic';b.g.add(mesh);return mesh
 }
 const enlist=b=>{if(!b.patrol)b.simple=trafficMesh(b);b.id=list.length;b.dyn={p:[[0,-9e3],[0,-9e3],[0,-9e3],[0,-9e3]],on:true,what:'bus'};list.push(b);return b}
 for(let k=0;k<count;k++){
  const g=new T.Group(),hull=new T.Group(),m=new T.Mesh(G,skin);m.castShadow=m.receiveShadow=true;hull.add(m);g.rotation.order='YXZ'
  const w=new T.Mesh(screenG,glass);w.position.set(0,1.555,2.0);w.rotation.x=-.517;w.renderOrder=2;hull.add(w)
  const d=atWheel(sit(person(k,false,DRIVER),.38,FLOOR+SIT,1.13),.38,1.06,1.60,.17,.30);hull.add(d.g)
  const folk=[];for(const [x,z] of [[[.4,-.46]],[[-.36,-1.2],[.42,.28]],[],[[.4,-1.94]],[[-.4,-.46],[.36,-1.2]],[[.4,.28]]][k%6]){const i=k*2+(z<-1?1:0)+1,who=i%5===4?TEACHERS[(i>>1)%4]:LOOK[i%LOOK.length],q=sit(person(i,false,who),x,FLOOR+SIT,z);q.arms.forEach(a=>a.rotation.x=-.62);q.fore.forEach(f=>f.rotation.x=-.5);q.look=who;hull.add(q.g);folk.push(q)}
  const tyres=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([s,z])=>{const t=new T.Mesh(W,skin);t.rotation.order='YXZ';t.position.set(s*(WIDE/2-.12),TYRE,z*AXLE);t.castShadow=true;g.add(t);t.userData.front=z>0;return t})
  g.add(hull);g.visible=false;root.add(g)
  const b=enlist({...blank,L:LONG,W:WIDE,ax:AXLE,tyre:TYRE,lamp:[.47,.63,2.56],seats:SEATS,floor:0,s:(k+.35)*N/count,g,hull,tyres,say:bubble(g,2.75,1.5),driver:d,folk,look:DRIVER,skins:[[m,skin]],name:'小白公交'})
  b.next=stops.reduce((a,q)=>gap(b.s,q.s)<gap(b.s,a.s)?q:a);lay(b)
 }
 // the patrol car of the guards; the only vehicle that can be taken is the little white bus itself
 for(let k=0;k<cars+1;k++){const patrol=k===cars,c=car(COLORS[k%COLORS.length],patrol),{g,hull,tyres}=c;g.rotation.order='YXZ';const look=patrol?null:TEACHERS[(k+1)%TEACHERS.length]
  const d=atWheel(sit(person(k*5+4,false,patrol?{...GUARD,size:.82}:look),CAR.seat[0],patrol?.67:CAR.floor+SIT,CAR.seat[1]+(patrol?.12:.08)),...CAR.wheelAt,.16,.2);hull.add(d.g);g.visible=false;root.add(g)
  let s=(k+.8)*N/(cars+1);const b=enlist({...blank,car:true,patrol,L:CAR.L,W:CAR.W,ax:CAR.axle,tyre:CAR.tyre,lamp:[.43,.645,1.95],seats:[CAR.mate,CAR.seat],floor:CAR.drop,s,g,hull,tyres,lights:c.lights,say:bubble(g,2.2,.4),driver:d,folk:[],look:look||DRIVER,skins:c.paint.map(m=>[m,m.material]),name:patrol?'巡逻车':'小汽车'})
  if(patrol){b.off_=true;b.dyn.on=false}else{for(let i=0;i<200&&list.some(o=>o!==b&&!o.off_&&min(gap(o.s,b.s),gap(b.s,o.s))<13);i++)b.s=(b.s+5)%N;lay(b)}
 }
 function lay(b){const AXLE=b.ax,f=at(b.s+AXLE),r=at(b.s-AXLE);b.x=(f[0]+r[0])/2;b.y=(f[1]+r[1])/2;b.h=atan2(f[0]-r[0],f[1]-r[1]);const a=at(b.s+AXLE+.7),c=at(b.s+AXLE-.3);b.steer=clamp(wrap(atan2(a[0]-c[0],a[1]-c[1])-b.h),-.6,.6);box_(b)}
 function box_(b){const s=sin(b.h),c2=cos(b.h),q=(u,v)=>[b.x+u*c2+v*s,b.y-u*s+v*c2],w=b.W/2-.02,l=b.L/2-.05;b.dyn.p=[q(-w,-l),q(w,-l),q(w,l),q(-w,l)]}
 const loc=(b,x,y)=>{const dx=x-b.x,dy=y-b.y,s=sin(b.h),c=cos(b.h);return [dx*c-dy*s,dx*s+dy*c]}   // to the right, ahead
 const after=q=>stops[(stops.indexOf(q)+1)%stops.length]
 const talk=(b,s,t=1.8)=>{const n=note(s);b.say.material.map=n.map;b.say.scale.set(.5*n.k,.5,1);b.sayT=t}
 /** no longer on the line: rolls out, burns, waits for somebody or goes home when nobody looks */
 function roam(b,dt,p){
  if(b!==p.driving&&!b.live){const f=exp(-(b.z>.02?.2:3.2)*dt);b.vx*=f;b.vy*=f;if(hypot(b.vx,b.vy)>.05){if(!p.slide?.(b,b.vx*dt,b.vy*dt)){b.vx*=-.25;b.vy*=-.25}}b.v=b.vx*sin(b.h)+b.vy*cos(b.h);b.roll+=b.v*dt/b.tyre;b.side=0;b.steer*=exp(-2*dt)}
  b.acc*=exp(-5*dt);box_(b);b.sayT-=dt;if(b.live)return
  if(b.hp<=0&&!b.dead){b.burn+=dt;if(b.d<140)p.flame?.(b,min(1,b.burn/2.6));if(b.burn>3.1){b.dead=.01;b.burn=0;b.vz=6.2;b.tip=(b.id%2?1:-1)*.7;api.char(b);for(const t of b.tyres)t.visible=b.id%2?!t.userData.front:true;p.burst?.(b)}}
  else if(b.dead){b.dead+=dt;if(b.dead<16&&b.d<140)p.flame?.(b,.35*(1-b.dead/16),true)}
  b.away=b!==p.driving?b.away+dt:0;if(b!==p.driving&&b.d>95&&b.away>8||b.away>90&&b.d>60)home(b,p)
 }
 function draw(b,dt,p){
  b.vz-=(b.free?13:11)*dt;b.z+=b.vz*dt;if(b.z<0){b.z=0;if(b.vz<-3)p.land?.(b,-b.vz);b.vz=b.vz<-1.4?-b.vz*.3:0}b.tip=(b.tip||0)*exp(-3.2*dt)
  b.g.visible=p.far||b.d<(mobile?130:230);if(!b.g.visible)return
  if(b.simple){
   const lite=(!p.full&&!b.free&&!b.dead&&!b.rider&&b.hp>0&&!b.burn&&b.d>(b.simple.visible?48:57))
   if(lite!==b.simple.visible||lite&&b.tyres[0].visible){
    b.simple.visible=lite;b.hull.visible=!lite
    if(!b.dead)for(const t of b.tyres)t.visible=!lite
   }
  }
  if(b.d<26){b.lt=(b.lt||0)+dt;for(const q of b.folk)if(q.g.visible)live(q,b.lt,{talk:sin(b.lt*.31+q.tone*2)>.5?1:0});live(b.driver,b.lt)}
  b.g.position.set(b.x,ground(b.x,b.y)+b.z,-b.y);b.g.rotation.set(0,PI-b.h,b.tip*min(1,b.z*2+.2));const jig=abs(b.v)>.3?.004*sin(b.roll*2.3):0
  b.hull.rotation.set(clamp(b.acc*-.011,-.045,.045),0,clamp(b.free?b.side*.0085:-wrap(b.steer)*b.v*.018,-.06,.06));b.hull.position.y=jig
  for(const t of b.tyres){t.rotation.y=t.userData.front?-b.steer:0;t.rotation.x=b.roll}
  if(b.lights){const on=b.siren?(performance.now()/160|0)%4:-1;b.lights[0].material.color.set(on===0||on===1?0xff5a4a:0x7a1d18);b.lights[1].material.color.set(on>1?0x5a9bff:0x163a78)}
  b.say.visible=b.sayT>0&&!p.far;b.say.material.opacity=min(1,b.sayT*5)
 }
 const bus=b=>!b.car&&!b.free
 /** back on the road, somewhere out of sight, as good as new */
 function home(b,p){let best=null;for(let i=0;i<60;i++){const s=(b.s+i*N/60+37)%N,[x,y]=at(s);if(hypot(x-p.x,y-p.y)<110)continue;const room=min(...list.map(o=>o===b||o.free||o.off_?99:min(gap(o.s,s),gap(s,o.s))));if(room>12){best=s;break}}
  if(best==null)return false;Object.assign(b,{free:false,v:0,vx:0,vy:0,hp:100,burn:0,dead:0,tip:0,z:0,vz:0,wait:0,held:0,grab:0,away:0,steer:0,side:0,rider:false,off:false,s:best});b.driver.g.visible=true;for(const q of b.folk)q.g.visible=true;for(const [m,s] of b.skins)m.material=s;for(const t of b.tyres)t.visible=true;b.next=stops.reduce((a,q)=>gap(b.s,q.s)<gap(b.s,a.s)?q:a);lay(b);return true}
 const api={list,stops,line:P,at,length:N,loc,after,home,box:box_,lay,N,gap,
  /** any vehicle whose driver could be pulled out from here, or that stands there empty */
  jackable(x,y,r=3.4){let best=null,bd=r;for(const b of list){if(b.rider||b.patrol||b.dead||b.burn||b.off_||!b.g.visible||abs(b.v)>9.5)continue;const [u,v]=loc(b,x,y),d=hypot(max(0,abs(u)-b.W/2),max(0,abs(v)-b.L/2));if(d<bd){bd=d;best=b}}return best},
  /** where to stand to reach the wheel; the side he is on first (side: −1 left, 1 right) */
  door(b,free,side=-1){const s=sin(b.h),c=cos(b.h),[sx,sz]=b.seats[1],w=b.W/2+.46;for(const [k,v] of [[1,.25],[1,-.3],[1.27,.2],[-1,.25],[-1,-.3],[-1.27,.2]]){const u=side*k*w;const x=b.x+u*c+(sz+v)*s,y=b.y-u*s+(sz+v)*c;if(free(x,y))return {x,y,left:u<0,u,v:sz+v}}return null},
  /** the driver has to go; tells where he comes out */
  evict(b){const had=b.driver.g.visible;b.driver.g.visible=false;b.free=true;b.wait=b.hail=b.held=0;b.called=null;b.away=0;b.vx=b.v*sin(b.h);b.vy=b.v*cos(b.h);const [sx,sz]=b.seats[1],s=sin(b.h),c=cos(b.h);return had?{x:b.x-sx*c+sz*s,y:b.y+sx*s+sz*c,h:b.h,look:b.look,tone:b.driver.tone}:null},
  /** passengers jump off by themselves */
  empty(b){const s=sin(b.h),c=cos(b.h),out=[];for(const q of b.folk)if(q.g.visible){q.g.visible=false;const x=-q.g.position.x,z=q.g.position.z;out.push({x:b.x+x*c+z*s,y:b.y-x*s+z*c,side:x<0?-1:1,h:b.h,look:q.look,tone:q.tone})}return out},
  char(b){for(const [m] of b.skins)m.material=burnt},
  /** a bus standing or creeping right beside x,y */
  beside(x,y,r=1.35){let best=null,bd=r;for(const b of list){if(!bus(b)||b.v>1.2||b.jolt>0)continue;const [u,v]=loc(b,x,y),d=hypot(max(0,abs(u)-WIDE/2),max(0,abs(v)-LONG/2));if(d<bd){bd=d;best=b}}return best},
  stopAt(x,y,r=6.5){let best=null,bd=r;for(const q of stops){const d=hypot(q.x-x,q.y-y);if(d<bd){bd=d;best=q}}return best},
  /** wave at one that is coming along */
  hailing(x,y){let best=null,bd=26;for(const b of list){if(!bus(b))continue;const [u,v]=loc(b,x,y),d=hypot(u,v);if(v>-1.5&&abs(u)<7&&d<bd){bd=d;best=b}}return best},
  hail(b){b.hail=14;talk(b,'来啦！',1.4)},
  /** the next bus to this stop; one that is far off is brought up to the last bend out of sight */
  call(q,p){const free=list.filter(b=>bus(b)&&!b.rider);let b=free.reduce((a,o)=>gap(o.s,q.s)<gap(a.s,q.s)?o:a);const d=gap(b.s,q.s);if(d>75){let far=70;while(far<130&&hypot(at(q.s-far)[0]-p.x,at(q.s-far)[1]-p.y)<52)far+=4;if(d>far){b.s=(q.s-far+N)%N;b.v=5;for(const o of list)if(o!==b&&!o.free&&!o.off_&&gap(b.s,o.s)<7)o.s=(b.s+9)%N}}b.next=q;b.wait=0;b.called=q;lay(b);return min(d,130)},
  board(b){b.rider=true;b.wait=1.1;b.hail=0;b.called=null;b.off=false;b.fresh=true},
  seat(b,i=0){const [x,z]=b.seats[i],s=sin(b.h),c=cos(b.h);return [b.x-x*c+z*s,b.y+x*s+z*c,FLOOR+SIT]},
  /** a place beside the bus where somebody can step down */
  exit(b,free){const s=sin(b.h),c=cos(b.h);for(const k of [1,-1])for(const z of [.9,.2,-.6,-1.4,-2.1])for(const o of [WIDE/2+.62,WIDE/2+1.1]){const w=o-WIDE/2+b.W/2,x=b.x+k*w*c+z*s,y=b.y-k*w*s+z*c;if(free(x,y))return [x,y]}return null},
  leave(b){b.rider=false;b.wait=2.2;b.off=false},
  push(x,y,r,all){for(const b of list){if(b.rider&&!all||b.off_||abs(b.x-x)>5||abs(b.y-y)>5)continue;const [u,v]=loc(b,x,y),w=b.W/2+r,l=b.L/2+r;if(abs(u)<w&&abs(v)<l){const s=sin(b.h),c=cos(b.h);if(w-abs(u)<l-abs(v)+.4){const m=(u<0?-w:w)-u;x+=m*c;y-=m*s}else{const m=(v<0?-l:l)-v;x+=m*s;y+=m*c}}}return [x,y]},
  /** does a point in the air touch one? */
  hit(x,y,z){for(const b of list){if(!b.g.visible||b.off_||z>(b.car?1.5:2.4))continue;const [u,v]=loc(b,x,y);if(abs(u)<b.W/2+.08&&abs(v)<b.L/2+.08)return b}return null},
  /** thrown about by a burst; close by, driver and passengers jump out and the bus can be wrecked. bail(b): they are thrown clear */
  blast(x,y,R,bail,power=1){let n=0;for(const b of list){if(b.off_&&!b.g.visible)continue;const d=hypot(b.x-x,b.y-y);if(d<R+1.6){const k=1.2-d/(R+1.6),[u]=loc(b,x,y);n++;b.vz=(b.free||b.car?4.6:3.4)*(k+.05)*power;b.tip=-sign(u||1)*.5*k
    if(!b.free&&!b.patrol&&!b.rider&&k>.35)bail?.(b);if(b.free){const m=(b.car?6:3.5)*k*power,l=max(.6,d);b.vx+=(b.x-x)/l*m;b.vy+=(b.y-y)/l*m;b.hp-=150*k*power}else{b.jolt=4.2;b.v=0;talk(b,['我的车！！','刚洗的车…','师傅我报警啦！'][b.id%3],3)}}}return n},
  horn(b){talk(b,'滴滴！',1)},
  update(dt,p){ // p: x,y,live,far,riding,cruise,people,racks,gate,open(gate),sound(kind,bus),move(bike,x,y),block
   for(const b of list){
    b.d=hypot(b.x-p.x,b.y-p.y);const near=b.d<120,mine=b===p.riding
    if(b.off_&&!b.live){b.g.visible=false;continue}
    if(b.free||b.live){roam(b,dt,p);draw(b,dt,p);continue}
    const LONG=b.L,WIDE=b.W
    // ---- how fast may it go here
    const cruise=mine?p.cruise:b.car?6.8:5.4,grip=1.5*max(1,cruise/5.4)**1.5,brake=mine?max(1.5,cruise*.3):1.5;let goal=cruise,hard=false
    for(let k=1,m=min(46,6+b.v*b.v/brake);k<m;k+=1){const c=bend[(b.s+k|0)%N];if(c>.01){const v=max(2.1,sqrt(grip/c));goal=min(goal,sqrt(v*v+2*brake*max(0,k-2.5)))}}
    const stop=v=>{goal=min(goal,v>.02?sqrt(2*brake*max(0,v)):0)}
    b.sayT-=dt;b.horn-=dt;b.hail-=dt
    if(b.jolt>0){b.jolt-=dt;goal=0;b.v=0}
    if(b.grab>0){b.grab-=dt;goal=0;hard=true}
    // ---- its own stop
    if(b.wait>0){b.wait-=dt;if(b.wait>7&&b.d>32)b.wait=2;goal=0;b.v=min(b.v,.4);if(b.wait<=0&&!b.off){b.served=b.next;if(gap(b.s,b.next.s)<3||gap(b.next.s,b.s)<3)b.next=after(b.next);b.fresh=false}}
    else if(!b.car){
     const d=gap(b.s,b.next.s);if(d<N/2){stop(d);if(d<.35&&b.v<.8){b.v=0;b.wait=b.called===b.next?16:mine?3.2:near?6:3;b.called=null;b.at=b.next;if(near)p.sound('stop',b)}}else b.next=after(b.next)
     if(b.off||b.hail>0){goal=0;if(b.hail>0&&b.v<.05){b.wait=7;b.hail=0;b.fresh=true}}
    }
    // ---- others in the way: the bus ahead, people, the frog, parked bicycles, closed barriers
    for(const o of list)if(o!==b&&!o.free&&!o.off_){const d=gap(b.s,o.s);if(d<40)stop(d-(LONG+o.L)/2-1.8)}
    let who=null
    if(near&&!p.far){
     const look=4.6+b.v*b.v/2.4+LONG/2,lane=(x,y,w)=>{const [u,v]=loc(b,x,y);if(v<1.2||v>look+1)return 1e9;const q=at(b.s+min(v,look)),e=v>LONG/2?hypot(q[0]-x,q[1]-y):abs(u);return e<w?v-LONG/2:1e9}
     let bd=1e9;for(const o of list)if((o.free||o.live)&&o!==b&&hypot(o.x-b.x,o.y-b.y)<look+6)for(const q of [...o.dyn.p,[o.x,o.y]]){const d=lane(q[0],q[1],1.05);if(d<bd){bd=d;who='car'}}
     for(const n of p.people){if(!n.outer.visible||n.state==='fly')continue;const d=lane(n.x,n.y,1.16);if(d<bd){bd=d;who=n}}
     if(!mine&&!p.riding&&!p.auto){const d=lane(p.x,p.y,1.2);if(d<bd){bd=d;who='you'}}
     if(p.auto){const d=lane(p.x,p.y,1.0);if(d<bd&&!(b.held>2.5)){bd=d;who='you'}}
     if(b.v<2.5)for(const q of p.racks){if(q.mode==='ride')continue;const d=lane(q.x,q.y,1.0);if(d<bd){bd=d;who=q}}
     if(bd<1e8){stop(bd-1.1);hard=bd<1.1+b.v*b.v/6}
     for(const g of p.gates){if(g.s2===undefined){let e=1e9;for(let i=0;i<N;i++){const q=at(i),d=hypot(q[0]-g.x,q[1]-g.y);if(d<e){e=d;g.s2=i}}g.pass=[];for(let i=0;i<N;i++){const a=g.loc(...at(i)),c=g.loc(...at(i+1));if(abs(a[0])<g.half&&abs(a[1])<2&&a[1]*c[1]<=0)g.pass.push(i)}}
      for(const i of g.pass){const d=gap(b.s,i);if(d<20){if(hypot(g.x-p.x,g.y-p.y)<44){if(d<14)p.open(g,b);if(g.lanes[0].open<.86)stop(d-LONG/2-.9)}}else if(N-d<LONG/2+1&&hypot(g.x-p.x,g.y-p.y)<44)p.open(g,b)}}
    }
    if(who&&b.v<.6&&b.wait<=0&&b.jolt<=0){b.held+=dt;if(b.held>.5&&b.horn<=0){b.horn=3.4;if(who==='car'||who.rack===undefined||who==='you'){talk(b,b.held>5?'同学，让一让～':'滴滴！',1.6);p.sound('horn',b)}}
     if(who.rack!==undefined&&b.held>1.6){talk(b,'帮你挪到路边',2);p.aside(who,b);b.held=0}}else if(!who)b.held=0
    // ---- roll
    const was=b.v;b.v=b.v<goal?min(goal,b.v+dt*(mine?max(1.4,cruise*.34):1.4)):max(goal,b.v-dt*(hard?7:max(brake*1.6,b.v>cruise?4:0)));b.s=(b.s+b.v*dt)%N;b.roll+=b.v*dt/b.tyre
    b.acc+=((b.v-was)/max(dt,.001)-b.acc)*(1-exp(-7*dt));lay(b)
    draw(b,dt,p)
   }
  }}
 for(const b of list)api.box(b)
 return api
}
