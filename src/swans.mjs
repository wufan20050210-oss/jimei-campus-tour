// Mute swans on the campus lakes. They wander, dabble, stretch, come over for a look, and hurry off when startled.
import * as T from 'three'
import {paint,tube,ball,mesh} from './props.mjs'
import {inside,hit} from './motion.mjs'
const {PI,sin,cos,max,min,hypot,atan2,exp}=Math
const LEVEL=-.5,clamp=(v,a,b)=>max(a,min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,damp=(a,b,l,dt)=>lerp(a,b,1-exp(-l*dt)),wrap=a=>atan2(sin(a),cos(a))
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function hull(c,under){ // egg-shaped, tail swept up
 const g=new T.SphereGeometry(1,26,18),p=g.attributes.position
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const back=max(0,-z-.15),w=1-.5*back**1.4-.22*max(0,z)**2;p.setXYZ(i,x*.205*w,(y<0?y*.12:y*.175*w)+.23*back**1.7+.055,z*.47)}
 g.computeVertexNormals();return paint(g,c)
}
function neckTube(c){
 const curve=new T.CatmullRomCurve3([[0,-.05,-.05],[0,.06,.075],[0,.2,.115],[0,.35,.06],[0,.48,.012],[0,.565,.045],[0,.59,.1]].map(q=>new T.Vector3(...q))),n=30,m=12,g=new T.TubeGeometry(curve,n,1,m),p=g.attributes.position,v=new T.Vector3(),o=new T.Vector3()
 for(let i=0;i<=n;i++){curve.getPointAt(i/n,o);const k=i/n,r=lerp(.083,.034,Math.sqrt(k))+.006*k;for(let j=0;j<=m;j++){const a=i*(m+1)+j;v.fromBufferAttribute(p,a).sub(o).multiplyScalar(r).add(o);p.setXYZ(a,v.x,v.y,v.z)}}
 g.computeVertexNormals();return paint(g,c)
}
function feather(s,c,d){ // folded wing: overlapping rows
 const l=[]
 for(const [z,y,w,h,q] of [[-.1,.03,.062,.105,.3],[-.2,.055,.052,.085,.26],[-.3,.085,.036,.058,.2]]){const g=new T.SphereGeometry(1,18,12);g.scale(w,h,q);g.rotateX(.17);g.rotateZ(-s*.22);g.translate(s*.055,y,z);l.push(paint(g,z<-.25?d:c))}
 return l
}
function make(young){
 const W=young?0xb9b2a8:0xfbfaf5,D=young?0xa39c92:0xe9e8e1,g=new T.Group(),body=mesh([hull(W),ball(0,.2,-.02,.12,.055,.26,W,14)]);g.add(body)
 const wings=[-1,1].map(s=>{const j=new T.Group();j.position.set(s*.1,.17,.13);j.rotation.order='ZYX';j.add(mesh(feather(s,W,D)));g.add(j);return j})
 const neck=new T.Group();neck.position.set(0,.09,.31);neck.rotation.order='YXZ'
 const bill=young?0x6d6a68:0xe8843a
 neck.add(mesh([neckTube(W),ball(0,.6,.115,.04,.043,.063,W,14),tube([0,.594,.158],[0,.572,.262],.026,bill,10,.012),ball(0,.571,.262,.0125,.008,.012,bill,8),ball(0,.612,.17,.017,.017,.02,0x26272a,8),...[-1,1].flatMap(s=>[ball(s*.024,.6,.157,.014,.009,.022,0x26272a,8),ball(s*.036,.612,.133,.007,.009,.008,0x1b1c1e,8)])]))
 g.add(neck);return {g,neck_:neck,wings}
}
export function swans({scene,water,bridges,mobile}){
 let seed=41;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647}
 const root=new T.Group(),list=[];scene.add(root)
 const free=(p,x,y,m)=>{if(!inside(x,y,p)||bridges.some(b=>hit(x,y,b,m)))return false
  for(let i=0,j=p.length-1;i<p.length;j=i++){const [u,v]=p[i],a=p[j][0]-u,b=p[j][1]-v,k=clamp(((x-u)*a+(y-v)*b)/(a*a+b*b||1),0,1);if((x-u-a*k)**2+(y-v-b*k)**2<m*m)return false}return true}
 // swimmable points per lake, used as places to go
 const ponds=water.map(p=>{const X=p.map(q=>q[0]),Y=p.map(q=>q[1]),pts=[];for(let x=min(...X);x<max(...X);x+=2.6)for(let y=min(...Y);y<max(...Y);y+=2.6)if(free(p,x,y,2.1))pts.push([x,y]);return {p,pts}})
 const pond=(x,y)=>ponds.filter(q=>q.pts.length>25).sort((a,b)=>Math.min(...a.pts.map(q=>hypot(q[0]-x,q[1]-y)))-Math.min(...b.pts.map(q=>hypot(q[0]-x,q[1]-y))))[0]
 const near=(l,x,y)=>l.pts.reduce((a,b)=>hypot(b[0]-x,b[1]-y)<hypot(a[0]-x,a[1]-y)?b:a)
 function add(x,y,o={}){
  const l=pond(x,y);if(!l)return null
  const at=near(l,x,y),b={l,x:at[0],y:at[1],h:rnd(0,6.28),v:0,mood:'swim',t:rnd(0,4),to:null,neck:0,neckY:0,wing:0,phase:rnd(0,6),ring:0,k:o.k||rnd(.94,1.08),lead:o.lead||null,slot:o.slot||0,home:at,range:o.range||34,...make(!!o.young)}
  b.g.scale.setScalar(1.12*b.k);b.g.visible=false;root.add(b.g);list.push(b);return b
 }
 const a=add(-28,-688);add(-26,-691,{lead:a,slot:1,k:.95})                         // by the zig-zag pier
 const b=add(-52,-795);add(-49,-798,{lead:b,slot:1,k:.95});add(-40,-842,{range:46}) // in front of the tower
 const c=add(34,-850);for(let i=0;i<3;i++)add(34,-852-i,{lead:c,slot:2+i,young:true,k:.5}) // a family on the quiet side
 add(24,-1030,{range:40});const d=add(30,400,{range:60});add(30,404,{lead:d,slot:1,k:.95}) // canal beside the gallery
 // rings and wakes: additive, so brightness doubles as opacity
 const flat=q=>q.rotateX(-PI/2),mat=map=>new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})
 const ring=canvas(128,128,g=>{g.fillStyle='#000';g.fillRect(0,0,128,128);g.lineWidth=3;for(const [r,o] of [[58,.55],[46,.3]]){g.strokeStyle='rgba(255,255,255,'+o+')';g.beginPath();g.arc(64,64,r,0,7);g.stroke()}})
 const vee=canvas(128,256,g=>{g.fillStyle='#000';g.fillRect(0,0,128,256);for(const s of [-1,1])for(let j=0;j<3;j++){const q=g.createLinearGradient(0,20,0,250);q.addColorStop(0,'rgba(255,255,255,'+(.75-.2*j)+')');q.addColorStop(1,'rgba(255,255,255,0)');g.strokeStyle=q;g.lineWidth=3-j*.7;g.beginPath();g.moveTo(64+s*3,18+j*22);g.quadraticCurveTo(64+s*(20-j*4),110,64+s*(58-j*13),250);g.stroke()}})
 const N=list.length*6,rings=new T.InstancedMesh(flat(new T.PlaneGeometry(1,1)),mat(ring),N),wakes=new T.InstancedMesh(flat(new T.PlaneGeometry(1,2)).translate(0,0,1),mat(vee),list.length),tmp=new T.Object3D(),col=new T.Color(),pool=Array.from({length:N},()=>({t:9,x:0,y:0,s:1}));let ri=0
 for(const m of [rings,wakes]){m.frustumCulled=false;m.renderOrder=2;root.add(m)}
 const drop=(x,y,s=1)=>Object.assign(pool[ri++%N],{t:0,x,y,s})
 const mood=(b,m,t)=>{b.mood=m;b.t=t}
 return {list,
  startle(x,y,r=12){for(const b of list)if(hypot(b.x-x,b.y-y)<r&&b.mood!=='flee'){mood(b,'flee',rnd(2.2,3.4));const w=b.l.pts.filter(q=>hypot(q[0]-b.x,q[1]-b.y)<26);b.to=(w.length?w:b.l.pts).reduce((p,q)=>hypot(q[0]-x,q[1]-y)>hypot(p[0]-x,p[1]-y)?q:p)}},
  update(dt,t,p){
   let shown=0
   for(const b of list){
    const d=hypot(b.x-p.x,b.y-p.y);b.g.visible=!p.far&&d<(mobile?110:190);if(!b.g.visible){wakes.setMatrixAt(shown,tmp.matrix.makeScale(0,0,0));shown++;continue}
    b.t-=dt;let speed=.42,wing=0,bend=.02*sin(t*1.1+b.phase),look=0,mouth=0
    if(b.t<=0){ // what next
     const q=rnd();if(b.mood!=='swim')mood(b,'swim',rnd(5,11));else if(b.lead)mood(b,q<.22?'dabble':'swim',rnd(3,6));else if(q<.3)mood(b,'dabble',rnd(2.4,4));else if(q<.44)mood(b,'stretch',1.9);else if(q<.6)mood(b,'rest',rnd(3,6));else{mood(b,'swim',rnd(6,13));b.to=null}
    }
    const curious=!b.lead&&d<17&&b.mood!=='flee'
    if(b.mood==='flee'){speed=2.1;wing=.85;bend=.55}
    else if(b.mood==='dabble'){speed=.06;const k=clamp(min(b.t*2.2,2.6),0,1);bend=lerp(0,2.02+.09*sin(t*6),k)}
    else if(b.mood==='stretch'){speed=.05;wing=1;bend=-.16;if(rnd()<dt*7)drop(b.x+rnd(-.4,.4),b.y+rnd(-.4,.4),.8)}
    else if(b.mood==='rest'){speed=.03;bend=.1;look=.7*sin(t*.55+b.phase)}
    if(b.lead){const q=b.lead,s=q.slot===undefined?1:1,back=b.slot===1?1.1:.75+.42*(b.slot-2),sd=b.slot===1?1.05:.28*(b.slot%2?1:-1);b.to=[q.x-sin(q.h)*back+cos(q.h)*sd*s,q.y-cos(q.h)*back-sin(q.h)*sd*s];const e=hypot(b.to[0]-b.x,b.to[1]-b.y);if(b.mood==='swim')speed=clamp(e*.75,.04,1.1);else if(e>4)mood(b,'swim',6)}
    else if(curious){const s=near(b.l,p.x,p.y);b.to=s;if(hypot(s[0]-b.x,s[1]-b.y)<1.6&&b.mood==='swim')speed=.03;look=clamp(wrap(atan2(p.x-b.x,p.y-b.y)-b.h),-1.25,1.25)}
    else if(!b.to||hypot(b.to[0]-b.x,b.to[1]-b.y)<1.6){const w=b.l.pts.filter(q=>hypot(q[0]-b.home[0],q[1]-b.home[1])<b.range);b.to=w[rnd(0,w.length)|0]||b.home}
    // steer: towards the goal, around banks, away from each other
    let want=atan2(b.to[0]-b.x,b.to[1]-b.y);for(const o of list)if(o!==b&&o.lead!==b&&b.lead!==o){const e=hypot(o.x-b.x,o.y-b.y);if(e<1.5&&e>.01){want=atan2(b.x-o.x,b.y-o.y);speed=max(speed,.3)}}
    const m=b.lead&&b.k<.8?.8:1.35;let go=null;for(const a of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.7,-2.7,PI])if(free(b.l.p,b.x+1.7*sin(want+a),b.y+1.7*cos(want+a),m)){go=want+a;break}
    if(go!==null)b.h+=clamp(wrap(go-b.h),-1,1)*min(1,dt*(b.mood==='flee'?3.2:1.25));else speed=0
    b.v=damp(b.v,speed*(1-.45*min(1,Math.abs(wrap((go??b.h)-b.h)))),b.mood==='flee'?3.5:1.5,dt)
    const nx=b.x+sin(b.h)*b.v*dt,ny=b.y+cos(b.h)*b.v*dt;if(free(b.l.p,nx,ny,.7)){b.x=nx;b.y=ny}else{b.v=0;if(go!==null)b.h+=wrap(go-b.h)*min(1,dt*2)}
    b.neck=damp(b.neck,bend,b.mood==='dabble'?3.4:4,dt);b.neckY=damp(b.neckY,look*(b.neck<.9?1:0),2.6,dt);b.wing=damp(b.wing,wing,9,dt)
    const bob=.012*sin(t*1.7+b.phase);b.g.position.set(b.x,LEVEL+bob-.015,-b.y);b.g.rotation.set(.02*sin(t*1.3+b.phase)-.05*b.wing,PI-b.h,.02*sin(t*1.05+b.phase*2))
    b.neck>1.4&&rnd()<dt*2.2&&drop(b.x+sin(b.h)*.75*b.k,b.y+cos(b.h)*.75*b.k,.7)
    b.neck_.rotation.set(b.neck,-b.neckY,0);b.wings.forEach((w,i)=>{const s=i?1:-1;w.rotation.set(.2*b.wing,-s*1.32*b.wing,s*(.5+.42*sin(t*(b.mood==='flee'?21:15)+b.phase))*b.wing);w.scale.set(1+.25*b.wing,1,1+.95*b.wing)})
    b.ring-=dt*(1+b.v*2);if(b.ring<=0){b.ring=rnd(1.7,3);drop(b.x,b.y,b.k*(b.mood==='flee'?1.5:1))}
    tmp.position.set(b.x-sin(b.h)*.12,LEVEL+.012,-(b.y-cos(b.h)*.12));tmp.rotation.set(0,PI-b.h+PI,0);tmp.scale.set(clamp(.55+b.v*.75,.6,1.7)*b.k,1,clamp(.4+b.v*1.25,.5,2.1)*b.k);tmp.updateMatrix();wakes.setMatrixAt(shown,tmp.matrix);wakes.setColorAt(shown++,col.setScalar(clamp(b.v*.62,0,.42)))
   }
   wakes.instanceMatrix.needsUpdate=true;if(wakes.instanceColor)wakes.instanceColor.needsUpdate=true
   pool.forEach((q,i)=>{q.t+=dt;const k=min(1,q.t/2.7);tmp.position.set(q.x,LEVEL+.008,-q.y);tmp.rotation.set(0,0,0);tmp.scale.setScalar(k<1&&!p.far?q.s*(.7+2.1*k):0);tmp.updateMatrix();rings.setMatrixAt(i,tmp.matrix);rings.setColorAt(i,col.setScalar(.24*(1-k)))})
   rings.instanceMatrix.needsUpdate=true;rings.instanceColor.needsUpdate=true
  }}
}
