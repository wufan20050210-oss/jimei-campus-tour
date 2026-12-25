// Campus gates: a vehicle boom in the middle, flap turnstiles for people either side, railings up to the gate houses.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,tube,skin} from './props.mjs'
const {PI,sin,cos,abs,max,min,hypot}=Math
const box=(x,y,z,w,h,d,c)=>{const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return paint(g,c)}
const drum=(x,y,z,r,h,c)=>{const g=new T.CylinderGeometry(r,r,h,14);g.translate(x,y,z);return paint(g,c)}
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const LANE=1.16,CAB=.28,FIRST=4.62,PITCH=LANE+CAB,POST=4,HALFW=3.72,LONG=1.5 // two car lanes of 3.7 m, a boom for each, hinged on the outer side
const STEEL=0xd9dedb,DARK=0x2d3a40,RED=0xc4553d,WHITE=0xf7f4ec
const FONT='"PingFang SC","Microsoft YaHei",sans-serif'
const screen=(bg,mark,a,b)=>canvas(150,220,g=>{
 const q=g.createLinearGradient(0,0,0,220);q.addColorStop(0,bg[0]);q.addColorStop(1,bg[1]);g.fillStyle=q;g.fillRect(0,0,150,220)
 g.strokeStyle=g.fillStyle='#fff';g.lineWidth=7;g.lineCap=g.lineJoin='round'
 if(mark==='face'){for(const [x,y,u,v] of [[30,34,1,1],[120,34,-1,1],[30,124,1,-1],[120,124,-1,-1]]){g.beginPath();g.moveTo(x,y+18*v);g.lineTo(x,y);g.lineTo(x+18*u,y);g.stroke()}g.beginPath();g.arc(75,72,20,0,7);g.stroke();g.beginPath();g.arc(75,124,32,PI*1.12,PI*1.88);g.stroke()}
 if(mark==='ok'){g.beginPath();g.moveTo(40,82);g.lineTo(66,108);g.lineTo(112,52);g.stroke()}
 if(mark==='stop'){g.beginPath();g.arc(75,78,34,0,7);g.moveTo(52,78);g.lineTo(98,78);g.stroke()}
 g.font='600 25px '+FONT;g.textAlign='center';g.fillText(a,75,166);g.font='20px '+FONT;g.globalAlpha=.85;g.fillText(b,75,195)
})
export function gates({scene,defs,block,ground,path,mobile}){
 const root=new T.Group(),list=[];scene.add(root)
 const maps={idle:screen(['#1d6f8c','#123f56'],'face','刷脸 / 刷卡','请靠近'),ok:screen(['#3f9a63','#1f6a47'],'ok','请通行','欢迎回校')}
 const glass=new T.MeshStandardMaterial({color:0x9bcfdd,transparent:true,opacity:.6,roughness:.2,side:T.DoubleSide,depthWrite:false}),lamp=new T.MeshBasicMaterial({color:0xffffff}),idle=new T.MeshBasicMaterial({map:maps.idle}),good=new T.MeshBasicMaterial({map:maps.ok})
 const wingG=(()=>{const g=new T.BoxGeometry(LANE/2-.02,.66,.035);g.translate(LANE/4,.58,0);return g})(),lampG=new T.BoxGeometry(.018,.035,LONG*.72),faceG=new T.PlaneGeometry(.15,.21)
 const tmp=new T.Object3D(),C={idle:new T.Color(0x57b7d4),open:new T.Color(0x57d47f),no:new T.Color(0xe0573f)}
 for(const [name,x,y,deg,half,off,o={}] of defs){   // o: mid = both booms on one island, booms:0 = people only, cabs = places of the turnstile cabinets, rails, quiet = no guard
  const a=deg*PI/180,ca=cos(a),sa=sin(a),wx=(u,v)=>[x+u*ca-(v+off)*sa,y+u*sa+(v+off)*ca],loc=(px,py)=>[(px-x)*ca+(py-y)*sa,-(px-x)*sa+(py-y)*ca-off]
  const g=new T.Group(),h=ground(...wx(0,0));g.position.set(wx(0,0)[0],h,-wx(0,0)[1]);g.rotation.y=a;root.add(g)
  const poly=(u,v,w,d)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([p,q])=>wx(u+p,v+q)),wall=(u,v,w,d)=>block.add(poly(u,v,w,d),'gate')
  const l=[],lanes=[],cabs=[]
  // vehicle lane
  const arms=[]
  for(const s of o.booms===0?[]:[1,-1]){
   const X=o.mid?0:s*POST,first=!o.mid||s>0;if(first)l.push(box(X,.53,0,.46,1.06,.5,STEEL),box(X,1.08,0,.5,.06,.54,DARK),box(X,.62,-.26,.3,.42,.03,RED),box(X,.62,.26,.3,.42,.03,RED));if(first)wall(X,0,.48,.52)
   if(first)for(const e of [-1,1]){l.push(tube([X,0,-e*1.9],[X,1.12,-e*1.9],.04,STEEL,8),box(X,1.26,-e*1.9,.2,.3,.05,DARK));wall(X,e*1.9,.14,.14);cabs.push([X,1.26,e*1.9+e*.032,e,0])}
   for(const e of [-1,1])l.push(box(s*1.9,.012,e*1.1,3.3,.02,.16,WHITE))
   const turn=new T.Group(),arm=new T.Group(),reach=POST-.1,n=7,w=(reach-.18)/n;turn.position.set(X+(o.mid?s*.2:0),.95,0);turn.rotation.y=(s>0)!==!!o.mid?PI:0
   {const q=[drum(0,0,0,.09,.62,DARK).rotateX(PI/2)];for(let i=0;i<n;i++)q.push(box(.18+(i+.5)*w,0,0,w,.1,.05,i%2?WHITE:RED));q.push(box(-.28,0,0,.36,.14,.12,DARK));const m=new T.Mesh(mergeGeometries(q),skin);m.castShadow=true;arm.add(m)}
   turn.add(arm);g.add(turn);arms.push(arm)
   lanes.push({kind:'boom',u:s*HALFW/2+s*.02,w:HALFW,open:0,hold:0,cab:X,dyn:{p:poly(s*POST/2,0,POST-.1,.14),on:true,what:'gate'}})
  }
  const last=FIRST+2*PITCH
  for(const s of o.cabs?[1]:[-1,1]){const seat=o.cabs||[0,1,2].map(k=>s*(FIRST+k*PITCH))
   for(let k=0;k<seat.length;k++){
    const u=seat[k];l.push(box(u,.47,0,CAB,.94,LONG-CAB,STEEL),box(u,.955,0,CAB+.03,.035,LONG-CAB,DARK),box(u,.05,0,CAB+.04,.1,LONG+.02,DARK))
    for(const e of [-1,1]){l.push(drum(u,.47,e*(LONG-CAB)/2,CAB/2,.94,STEEL),drum(u,.955,e*(LONG-CAB)/2,CAB/2+.015,.035,DARK),tube([u,.95,-e*.52],[u,1.09,-e*.52],.026,DARK,8));const q=new T.BoxGeometry(.19,.27,.035);q.rotateX(e*.3);q.translate(u,1.2,-e*.53);l.push(paint(q,DARK));cabs.push([u,1.2,e*.553,e,.3])}
    wall(u,0,CAB+.02,LONG+.02)
    if(k<seat.length-1){const c=(u+seat[k+1])/2;lanes.push({kind:'lane',u:c,w:LANE,open:0,hold:0,dyn:{p:poly(c,0,LANE+.06,.14),on:true,what:'gate'}})}
   }
   // railing out to the wall of the gate house, short filler next to the boom
   for(const [p,q] of o.rails||[[4.24,FIRST-CAB/2],[last+CAB/2,half+.35]]){const w=q-p;if(w<.05)continue;const c=s*(p+q)/2;wall(c,0,w,.1);l.push(box(c,1.02,0,w,.05,.06,STEEL),box(c,.14,0,w,.05,.05,STEEL));for(let i=0,n=max(1,Math.round(w/.13));i<=n;i++)l.push(box(c-w/2+w*i/n,.58,0,.022,.9,.022,STEEL))}
  }
  const solid=new T.Mesh(mergeGeometries(l),skin);solid.castShadow=solid.receiveShadow=true;g.add(solid)
  const flaps=lanes.filter(q=>q.kind==='lane'),wings=new T.InstancedMesh(wingG,glass,flaps.length*2),lamps=new T.InstancedMesh(lampG,lamp,flaps.length*2),faces=new T.InstancedMesh(faceG,idle,cabs.length),yes=new T.Mesh(faceG,good)
  cabs.forEach(([u,z,v,e,tilt],i)=>{tmp.position.set(u,z+(tilt?.004:0),-v-e*.004);tmp.rotation.set(e>0?tilt:-tilt,e>0?PI:0,0,'XYZ');tmp.scale.setScalar(1);tmp.updateMatrix();faces.setMatrixAt(i,tmp.matrix)})
  yes.visible=false;for(const m of [wings,lamps,faces]){m.frustumCulled=false;g.add(m)}g.add(yes)
  const G={name,a,g,x,y,loc,wx,half,lanes,flaps,wings,lamps,cabs,yes,arms,dirty:true,quiet:!!o.quiet,post:wx(-(last+.95),-2.7),s:null}
  let bs=null;for(let s=0;s<path.length;s+=.25){const [u,v]=loc(...path.at(s));if(abs(u)<half&&(bs===null||abs(v)<bs)&&abs(v)<.4){bs=abs(v);G.s=s;G.cross=u}}
  list.push(G)
 }
 block.dyn.push(...list.flatMap(q=>q.lanes.map(l=>l.dyn)))
 function lay(G){
  G.flaps.forEach((f,i)=>{const a=f.open*1.5
   for(const s of [-1,1]){const j=i*2+(s>0?1:0);tmp.position.set(f.u+s*LANE/2,0,0);tmp.rotation.set(0,s<0?-a*f.way:PI+a*f.way,0);tmp.updateMatrix();G.wings.setMatrixAt(j,tmp.matrix);tmp.position.set(f.u+s*(LANE/2+.002),.8,0);tmp.rotation.set(0,0,0);tmp.updateMatrix();G.lamps.setMatrixAt(j,tmp.matrix);G.lamps.setColorAt(j,f.deny>0?C.no:f.hold>0?C.open:C.idle)}})
  if(G.flaps.length)G.wings.instanceMatrix.needsUpdate=G.lamps.instanceMatrix.needsUpdate=G.lamps.instanceColor.needsUpdate=true
  G.arms.forEach((a,i)=>a.rotation.z=G.lanes[i].open*1.42)
 }
 for(const G of list){for(const f of G.lanes)f.way=1;lay(G)}
 const api={list,stops:list.map(q=>q.s).filter(q=>q!=null),
  /** the lane somebody at x,y is standing in front of */
  near(x,y,bike,reach){
   for(const G of list){const [u,v]=G.loc(x,y);if(abs(u)>G.half||abs(v)>(reach||(bike?4.6:2.7)))continue
    const l=G.lanes.reduce((a,b)=>max(0,abs(u-b.u)-b.w/2)<max(0,abs(u-a.u)-a.w/2)?b:a);if(l.kind==='lane'&&abs(u-l.u)>PITCH/2+.3)continue
    return {gate:G,lane:l,u,v,outside:v>0,shut:l.open<.5&&l.hold<=0}}
   return null
  },
  open(h,secs=7){const {gate:G,lane:l}=h;l.hold=secs;l.deny=0;l.way=h.outside?1:-1;l.seen=false;G.dirty=true
   const c=G.cabs.reduce((a,b)=>hypot(b[0]-l.u-(l.kind==='lane'?.7:l.cab-l.u),(b[2]>0)===h.outside?0:9)<hypot(a[0]-l.u-(l.kind==='lane'?.7:l.cab-l.u),(a[2]>0)===h.outside?0:9)?b:a)
   G.yes.position.set(c[0],c[1]+(c[4]?.005:0),-c[2]-c[3]*.009);G.yes.rotation.set(c[3]>0?c[4]:-c[4],c[3]>0?PI:0,0);G.yes.visible=true;G.yesT=secs},
  /** past an open lane nobody has to aim: how far to step aside to go through the middle of it */
  guide(x,y,dt,speed){
   for(const G of list){const [u,v]=G.loc(x,y);if(abs(v)>3.4||abs(u)>G.half+1.2)continue;let b=null
    for(const l of G.lanes){if(l.hold<=0||l.open<.25)continue;const m=l.kind==='lane'?.02:max(.02,l.w/2-.95),to=max(l.u-m,min(l.u+m,u)),d=to-u;if(abs(d)<2.6&&(!b||abs(d)<abs(b)))b=d}
    if(!b||abs(b)<.01)return null;const s=max(-1,min(1,b/(dt*2.8*min(1.4,speed))))*dt*2.8*min(1.4,speed);return [x+s*cos(G.a),y+s*sin(G.a)]}
   return null},
  deny(h){h.lane.deny=1.4;h.gate.dirty=true},
  /** returns 'out' when the lane opens by itself for somebody leaving, 'auto' for the guided tour */
  update(dt,p){let ev=''
   for(const G of list){
    const d=hypot(p.x-G.x,p.y-G.y);G.g.visible=d<(mobile?150:260)&&!p.far;if(d>45&&!G.dirty)continue
    const [u,v]=G.loc(p.x,p.y)
    if(p.auto&&G.s!=null){const k=G.s-p.meters;if(k>-1&&k<max(7,p.speed*1.6)){for(const l of G.lanes){if(abs(G.cross-l.u)>l.w/2+(l.kind==='boom'?.45:-.05))continue;if(l.hold<=0){api.open({gate:G,lane:l,outside:v>0},4);ev='auto'}else l.hold=max(l.hold,1.5)}}}
    else if(p.live&&v<0&&v>-(p.bike?4.2:1.9)&&abs(u)<G.half){const h=api.near(p.x,p.y,p.bike);if(h&&h.lane.hold<=0&&h.lane.open<.05&&(p.out(G)||p.bike)){api.open(h,5);ev='out'}}
    let move=false
    for(const l of G.lanes){
     const inside=abs(u-l.u)<l.w/2+.2&&abs(v)<(p.bike?1.7:1.15);if(inside&&l.hold>0){l.seen=true;l.hold=max(l.hold,.6)}else if(l.seen&&l.hold>1)l.hold=1
     // it stays open until whoever opened it is through
     if(l.hold>0&&!l.seen&&(p.live||p.auto)&&abs(v)<3.6&&abs(u-l.u)<l.w/2+1.6&&(l.wait=(l.wait||0)+dt)<25)l.hold=max(l.hold,.6)
     if(l.hold>0){l.hold-=dt;if(l.hold<=0){move=true;l.wait=0}}
     if(l.deny>0){l.deny-=dt;if(l.deny<=0)move=true}
     const to=l.hold>0?1:0,was=l.open;l.open+=max(-dt*(l.kind==='boom'?1.3:2.6),min(dt*(l.kind==='boom'?1.7:3.4),to-l.open));if(l.open!==was)move=true
     l.dyn.on=l.open<(l.kind==='boom'?.55:.5)
    }
    if(G.yes.visible&&(G.yesT-=dt)<=0)G.yes.visible=false
    if(move||G.dirty){lay(G);G.dirty=false}
   }
   return ev
  }}
 return api
}
