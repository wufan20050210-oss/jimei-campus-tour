// Walking into buildings. Each house is drawn at its real place and size when somebody comes through the door; the shell of that one building
// is cut out of the campus, so the windows look out on the real surroundings.
import {clone as copyAll} from 'three/addons/utils/SkeletonUtils.js'
import * as T from 'three'
import {collision,inside} from './motion.mjs'
import {cutout} from './surface.mjs'
import {B as BONE,live} from './body.mjs'
import {handsAt,NEAR,meshes,Layout,dress} from './layout.mjs'
import {now as moment} from './clock.mjs'
import {KIND} from './rooms.mjs'
import {SPECIAL} from './halls.mjs'
import TOPS from './tops.json'
const {PI,sin,cos,abs,max,min,round,hypot}=Math
const nick=n=>/驿站/.test(n)?'快递驿站':n.replace(/^集美大学(?=.{3})/,'').replace(/^诚毅学院(?=.{3})/,'').replace(/二楼$/,'')
const v3=new T.Vector3(),q3=new T.Quaternion(),e3=new T.Euler()
export function interiors({scene,data,roof}){
 const E=data.entries.map((e,i)=>({...e,i})),root=new T.Group(),cache=[];scene.add(root)
 const at=(e,u,v)=>[e.x-e.ny*u-e.nx*v,e.y+e.nx*u-e.ny*v],loc=(e,x,y)=>{const a=x-e.x,b=y-e.y;return [-a*e.ny+b*e.nx,-a*e.nx-b*e.ny]}
 const boxes=data.buildings.map(p=>{const x=p.map(q=>q[0]),y=p.map(q=>q[1]);return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]})
 /** doors under a raised storey: the way leads upstairs, the rooms lie over the open ground floor */
 const over=e=>{if(!e.over)return null;const [x0,y0,x1,y1]=e.over,x=min(max(e.x,x0+2),x1-2),z=e.z+2.1,K=KIND.teaching,l=min(x-x0,K.maxW/2),r=min(x1-x,K.maxW-l),f={...e,key:e,x,y:y0,nx:0,ny:-1,z},h0=max(-l+.22,min(-4.5,r-.22-9)),u=h0+6.3
  return {f,a:-l,b:r,D:y1-y0,door:{e:{...f,x:x+u,y:y1,ny:1},real:e,side:'back',at:u,w:2}}}
 const own=(e)=>{const l=new Set;for(const v of [1.2,2.4,4,7]){const [x,y]=at(e,0,v);data.buildings.forEach((p,i)=>x>boxes[i][0]&&x<boxes[i][2]&&y>boxes[i][1]&&y<boxes[i][3]&&inside(x,y,p)&&l.add(p))}return [...l]}
 /** largest rectangle behind the door that stays within the outline of the house */
 function plan(e,fix){
  const K=KIND[e.kind]||KIND.teaching,P=own(e),is=(u,v)=>{const [x,y]=at(e,u,v);return P.some(p=>inside(x,y,p))},st=.5;let best=null,L=99,Rr=99
  for(let v=1;v<=K.maxD+.01&&P.length;v+=st){if(!is(0,v)){if(v<2.6)continue;break}let l=0,r=0;while(l<K.maxW&&is(-l-st,v))l+=st;while(r<K.maxW&&is(r+st,v))r+=st;if(v>1.4||l+r>6){L=min(L,l);Rr=min(Rr,r)}const w=min(K.maxW,L+Rr);if(v>=K.minD-1&&(!best||w*v>best.w*best.v))best={w,v,l:L,r:Rr}}
  let D=best?best.v+.4:K.minD+2,l=best?best.l+.3:9,r=best?best.r+.3:9;const least={gym:20,theatre:18,library:18,canteen:16}[e.kind]||13
  if(l+r<least){const k=(least-l-r)/2;l+=k;r+=k}l=max(l,3.4);r=max(r,3.4);if(l+r>K.maxW){const h=K.maxW/2;if(l>h&&r>h)l=r=h;else if(l>h)l=K.maxW-r;else r=K.maxW-l}
  let a=-l,b=r;D=max(D,K.minD);if(fix)({a,b,D}=fix);const [cx,cy]=at(e,(a+b)/2,D/2),top=(TOPS[(e.key||e).x+','+(e.key||e).y]||roof(cx,cy))-e.z,S=SPECIAL[e.name],H=K.tall?min(K.H,max(6.2,top-.8)):K.H,n=K.tall?1:min(K.max,max(1,round((top-.3)/H)))
  const R={a,b,D,H,n,top,make:S?.make||K.make,kind:e.kind,name:nick(e.name),full:e.name,seed:e.i*131+17,level:e.level,parcel:/驿站/.test(e.name),lab:/工程|感恩|陆大|吕振万/.test(e.name),K};S?.fix(R);if(fix)R.n=min(R.n,5)
  // The outside elevations give us the available height. The typical storeys and their layout are an approximation.
  if(!fix&&e.kind==='office'&&(e.name==='尚大楼'||e.name==='景祺楼')){
   R.tower=true;R.deck=e.name==='尚大楼';R.n=R.deck?23:20
   R.H=((R.deck?96.75:75.30)-e.z)/R.n
  }
  return R}
 const homes=new Map()
 function home(e){ // several doors, one house
  if(homes.has(e.i))return homes.get(e.i)
  for(const h of new Set(homes.values())){const d=!h.R.up&&join(h,e);if(d){h.doors.push(d);h.stale=true;homes.set(e.i,h);return h}}
  const S=SPECIAL[e.name],lead=S?.lead?E.find(q=>q.name===e.name):null;if(lead&&lead!==e)return home(lead),homes.get(e.i)||home2(e)
  return home2(e)}
 function home2(e){const o=over(e),f=o?.f||e,R=plan(f,o);R.up=!!o;const h={e:f,R,doors:[o?.door||{e:f,real:e,side:'front',at:0,w:min(max(1.6,e.w),R.b-R.a-2)}]};homes.set(e.i,h)
  if(!R.up)for(const q of E)if(q!==e&&!homes.has(q.i)&&q.name===e.name){const d=join(h,q);if(d){h.doors.push(d);homes.set(q.i,h)}}
  return h}
 function join(h,q){if(q.name!==h.e.name||abs(q.z-h.e.z)>.7&&!SPECIAL[q.name]?.sunk)return null;const [u,v]=loc(h.e,q.x,q.y),R=h.R,n=q.nx*h.e.nx+q.ny*h.e.ny,w=min(max(1.6,q.w),4),[su,sv]=[-q.nx*h.e.ny+q.ny*h.e.nx,-q.nx*h.e.nx-q.ny*h.e.ny]
  if(n>.9&&abs(v)<2.2&&u-w/2>R.a+.5&&u+w/2<R.b-.5)return {e:q,real:q,side:'front',at:u,w}
  if(n<-.9&&abs(v-R.D)<3&&u-w/2>R.a+.5&&u+w/2<R.b-.5){R.D=v;return {e:q,real:q,side:'back',at:u,w}}
  if(abs(n)<.3){const s=su>0?'right':'left',e=su>0?R.b:R.a;if(abs(u-e)<3&&v-w/2>.6&&v+w/2<R.D-.6){R[s==='right'?'b':'a']=u;return {e:q,real:q,side:s,at:v,w}}}void sv;return null}
 function build(h){
  const {R,e}=h;R.doors=h.doors;dress(R.full,R.kind);const P=R.make(R),g=new T.Group(),floors=[],folk=[],z0=e.z,low=[],decks=[],steps=[]
  const world=q=>q.map(([u,v])=>at(e,u,v)),dir=d=>[-e.nx*d,-e.ny*d]
  const add=(l,k)=>{const m=l.mesh?copyAll(l.mesh):l.mesh=meshes(l)      /* people have bones of their own: a plain copy would stand where the first one stands */,z=k*R.H;m.position.y=z;g.add(m);floors.push([m,k]);h.gone=[...h.gone||[],...l.gone]
   for(const s of l.low)low.push({p:world(s.q),lo:z0+z+s.lo,hi:z0+z+s.hi,f:s.f});for(const [u,v,,,sit,zz=0] of l.folk)folk.push([...at(e,u,v),z0+z+zz,sit]);for(const s of l.decks)decks.push({p:world(s.q),z:z0+z+s.z,open:true})
   for(const s of l.steps)steps.push({p:world(s.q),o:at(e,...s.o),d:s.du?((p,q)=>[(q[0]-p[0])*s.du,(q[1]-p[1])*s.du])(at(e,0,0),at(e,1,0)):dir(s.d),run:s.run,n:s.n,z0:z0+z+s.z0,z1:z0+z+s.z1,open:true})}
  if(P.levels){for(const [l,k] of P.levels)add(l,k)}else add(P.ground,0);const n=P.levels?P.n:P.upper?R.n:1;if(P.upper)for(let k=1;k<n;k++)add(k===n-1&&P.deck?P.deck:P.upper,k);if(P.marks&&P.upper)for(let k=1;k<n-(P.deck?1:0);k++){const l=new Layout;for(const [t,q] of P.marks)l.say(t(k),...q);add(l,k)}if(P.stairs)for(let k=0;k+1<n;k++)add(P.stairs[k?1:0],k);if(P.cap&&n>1)add(P.cap,n-1)
  for(const d of h.doors){const w=d.w/2+.7;decks.push({p:[[-w,-1.6],[w,-1.6],[w,.3],[-w,.3]].map(([u,v])=>at(d.e,u,v)),z:d.e.z,open:true})}
  g.position.set(e.x,z0,-e.y);g.rotation.y=Math.atan2(e.nx,-e.ny);g.visible=false;root.add(g)
  const B=1e5,block=collision({site:[[-B,-B],[B,-B],[B,B],[-B,B]],walls:[],thin:[],lows:low,trees:[],water:[],bridges:[],stairs:steps,decks})
  h.who=[];h.hands=[];h.tick=-1;g.updateMatrixWorld(true);g.traverse(o=>{if(o.userData.hand)h.hands.push(o);if(o.isSkinnedMesh){const q=o.skeleton.bones,L=o.userData.who||{};h.who.push({o,at:o.getWorldPosition(new T.Vector3()),d:0,k:(L.tone||0)*2.17+h.who.length*1.31,L,tone:(L.tone||0)+h.who.length,head:q[BONE.head],spine:q[BONE.spine],eyes:q[BONE.eyes],lips:q[BONE.lips],say:q[BONE.say],glee:q[BONE.glee],h0:q[BONE.head].quaternion.clone(),s0:q[BONE.spine].quaternion.clone(),lk:0})}});h.all=!!P.all;h.see=P.see;h.first=P.base?-1:0;h.stale=false;h.g=g;h.n=n;h.floors=floors;h.block=block;h.low=low;h.folk=folk;h.base=z0+(P.base||0);h.well=P.well;h.at=(x,y,z)=>max(h.base,block.levels.at(x,y,z));return h}
 const api={root,homes,entries:E,
  /** door within reach of somebody outside at height h: {e,u,v} */
  near(x,y,h,r=2.4){let b=null;for(const e of E){if(abs(e.x-x)>8||abs(e.y-y)>8||abs(e.z-h)>.75)continue;const [u,v]=loc(e,x,y);if(abs(u)<max(.9,e.w/2)&&v<.9&&v>-r&&(!b||abs(v)<abs(b.v)))b={e,u,v}}return b},
  enter(e){const h=home(e);if(!h.g||h.stale){if(h.g)api.drop(h);build(h);cache.push(h);if(cache.length>3)api.drop(cache.shift())}
   h.g.visible=true;const {R}=h,q=h.e,[cx,cy]=at(q,(R.a+R.b)/2,(R.D+.95)/2);cutout.at.set(cx,-cy,-q.ny,-q.nx);cutout.size.set((R.b-R.a)/2+1.2,(R.D+1.65)/2,-9,1);h.way=h.doors.find(d=>d.real===e);return h},
  drop(h){root.remove(h.g);h.g.traverse(o=>{if(o.isInstancedMesh)o.dispose();else if(o.isMesh&&o.geometry.attributes.kind)o.geometry.dispose()});h.g=null;const i=cache.indexOf(h);if(i>=0)cache.splice(i,1)},
  hide(h){h.g&&(h.g.visible=false);cutout.size.w=0},
  /** the door somebody has just walked out of */
  out(h,x,y,z){for(const d of h.doors){if(abs(z-d.e.z)>.8)continue;const [u,v]=loc(d.e,x,y);if(v<.06&&abs(u)<d.w/2+.5)return {d,u}}return null},
  storey:(h,z)=>max(h.first||0,round((z-h.e.z-.35)/h.R.H)),
  /** the few people next to the visitor are drawn finely, all others simply; x,y,z = where the visitor's feet are */
  tend(h,x,y,z,few=4){for(const w of h.who)w.d=Math.hypot(w.at.x-x,w.at.z+y,(w.at.y-z)*2);h.who.sort((p,q)=>p.d-q.d);h.who.forEach((w,i)=>{const g=NEAR.get(w.o.geometry)?.[i<few&&w.d<7.5?0:1];if(g&&g!==w.o.geometry)w.o.geometry=g})},
  /** the people in the room are alive: they breathe, look about, blink, talk; whoever is close gets a glance and a smile */
  stir(h,x,y,z,t,dt){if(h.hands.length){const q=moment();if(q.s!==h.tick){h.tick=q.s;for(const o of h.hands)handsAt(o,q)}}for(const w of h.who){if(w.d>13||!w.L.head)continue;const k=w.k,L=w.L,stand=!L.sit;let look=.20*sin(t*.31+k)+.10*sin(t*.83+k*2),nod=.04*sin(t*.57+k*1.7),glee=false;const talk=L.teacher&&stand?sin(t*.42+k)>-.35:sin(t*.27+k*5)>.62
   if(w.d<3.4&&abs(w.at.y-z)<1.2){const p=w.o.worldToLocal(v3.set(x,z+1.2,-y)),a=Math.atan2(p.x,p.z);if(abs(a)<1.75){look=max(-.85,min(.85,a));nod=0;glee=w.d<2.1}}
   w.lk+=(look-w.lk)*(1-Math.exp(-4*dt));w.head.quaternion.copy(w.h0).multiply(q3.setFromEuler(e3.set(nod+(talk?.035*sin(t*5.3+k):0),w.lk,.03*sin(t*.4+k))));w.spine.quaternion.copy(w.s0).multiply(q3.setFromEuler(e3.set(.012*sin(t*1.5+k),(stand?.05:.02)*sin(t*.37+k)+w.lk*.12,(stand?.018:.006)*sin(t*.53+k))));live(w,t+k,{talk:talk&&!glee?1:0,glee})}},
  show(h,z){const k=(z-h.e.z)/h.R.H;for(const [m,i] of h.floors)m.visible=h.see?h.see(i,k):h.all||i>k-1.7&&i<k+1.4},
  spot:(e,u,v)=>at(e,u,v),loc,name:h=>h.R.full}
 return api
}
