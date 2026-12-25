// The other vehicles on campus: small open electric cars in a few colours and the patrol car of the campus guards. Looking along +Z, left is +X.
import * as T from 'three'
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js'
import {lamplit} from './surface.mjs'
const {PI,sin,cos,abs,max,min,sqrt,hypot}=Math,V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>{k=max(0,min(1,k));return k*k*(3-2*k)}
export const CAR={L:3.86,W:1.56,axle:1.2,tyre:.31,floor:.27,seat:[.37,-.02],mate:[-.37,-.02],drop:-.09,wheelAt:[.37,.99,.6]}
export const COLORS=[0xd9d4c6,0xc8553d,0x3f7f8c,0xe0a93e]
export const lacquer=lamplit(new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.12}),1.3,1),matt=lamplit(new T.MeshStandardMaterial({vertexColors:true,roughness:.78}),1.4),burnt=lamplit(new T.MeshStandardMaterial({color:0x2a2523,roughness:.95}),1.2)
const tint=(g,c)=>{g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);const n=g.attributes.position.count,a=new Float32Array(n*3),q=new T.Color(),p=g.attributes.position;for(let i=0;i<n;i++){if(typeof c==='function'){if(i%3===0)q.set(c((p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3))}else q.set(c);a.set([q.r,q.g,q.b],i*3)}g.setAttribute('color',new T.BufferAttribute(a,3));return g}
const rod=(a,b,r,c,n=8)=>{a=V(...a);b=V(...b);const d=b.clone().sub(a),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return tint(g,c)}
const brick=(x,y,z,w,h,d,c,r=.02,rx=0)=>{const e=min(r,w/2.01,h/2.01,d/2.01),s=new T.Shape(),a=w/2-e,b=h/2-e;s.absarc(a,b,e*.999,0,PI/2);s.absarc(-a,b,e*.999,PI/2,PI);s.absarc(-a,-b,e*.999,PI,PI*1.5);s.absarc(a,-b,e*.999,PI*1.5,PI*2);const f=e*.5,g=new T.ExtrudeGeometry(s,{depth:max(.001,d-2*f),bevelEnabled:true,bevelSize:0,bevelThickness:f,bevelSegments:1,curveSegments:3});g.translate(0,0,-d/2+f);if(rx)g.rotateX(rx);g.translate(x,y,z);return tint(g,c)}
const ring=(x,y,z,r,t,c,tilt=0,n=24)=>{const g=new T.TorusGeometry(r,t,8,n);g.rotateX(tilt);g.translate(x,y,z);return tint(g,c)},plate=(x,y,z,r,d,c,n=20)=>{const g=new T.CylinderGeometry(r,r,d,n);g.rotateX(PI/2);g.translate(x,y,z);return tint(g,c)}
const W=CAR.W/2,L=CAR.L/2,ARCH=.385,DARK=0x23282b,TAN=0xb98c5e,STEEL=0xc7ccca
// ---- the shell: cross sections along the car; the cabin is a real tub
const wide=z=>{const e=abs(z)/L;return W*(.93+.07*(1-e**4))-(z>1.2?.10*((z-1.2)/(L-1.2))**2:0)-(z<-1.35?.06*((-1.35-z)/(L-1.35))**2:0)}
const belt=z=>z>.72?lerp(.86,.76,ease((z-.72)/1.2)):z<-1.05?.88:lerp(.88,.86,(z+1.05)/1.77),deck=z=>z>.72?lerp(.95,.80,((z-.72)/(L-.72))**1.4):lerp(.93,.9,(-z-1.18)/.8)
const under=z=>{let y=.235+(z>1.6?.10*((z-1.6)/.33)**2:0)+(z<-1.62?.13*((-1.62-z)/.31)**1.5:0);for(const a of [-CAR.axle,CAR.axle]){const d=abs(z-a);if(d<ARCH)y=max(y,CAR.tyre+sqrt(ARCH*ARCH-d*d)-.02)}return y}
function section(z,open){const w=wide(z),b=belt(z),u=under(z),k=y=>max(y,u+.004*y),nose=z>1.75?1-.35*((z-1.75)/.18)**2:z<-1.75?1-.25*((-1.75-z)/.18)**2:1,ww=w*lerp(1,.985,0)*(.9+.1*nose)
 const o=[[0,u],[.6*ww,u],[.93*ww,u+.012],[ww*.985,k(.33)],[ww,k(.47)],[ww*1.0,k(.6)],[ww*.985,k(.72)],[ww*.962,b-.03],[ww*.93,b]]
 if(open)o.push([ww*.93-.055,b+.004],[ww*.93-.085,b-.03],[ww*.93-.10,CAR.floor+.04],[ww*.93-.13,CAR.floor],[.3,CAR.floor],[0,CAR.floor]);else{const d=deck(z);o.push([ww*.86,b+(d-b)*.42],[ww*.74,b+(d-b)*.74],[ww*.55,b+(d-b)*.92],[ww*.36,d],[ww*.18,d+.004],[0,d+.006])}
 return o}
function shell(paint){
 const zs=[],cut=[-1.18,.70];for(let i=0;i<=8;i++)zs.push(-L+.02*i*i/8);for(const a of [-CAR.axle,CAR.axle])for(let i=0;i<=18;i++)zs.push(a-ARCH*cos(i/18*PI)*1.0001);for(let z=-L;z<=L;z+=.12)zs.push(z);for(let i=0;i<=8;i++)zs.push(L-.02*i*i/8);zs.push(...cut)
 const Z=[...new Set(zs.map(z=>+z.toFixed(4)))].filter(z=>abs(z)<=L).sort((a,b)=>a-b),R=[];for(const z of Z){const inC=z>cut[0]&&z<cut[1];if(z===cut[0]){R.push([z,section(z,false)],[z,section(z,true)])}else if(z===cut[1]){R.push([z,section(z,true)],[z,section(z,false)])}else R.push([z,section(z,inC)])}
 const p=[],ix=[],n=R[0][1].length,m=2*n-1;for(const [z,o] of R){for(let i=n-1;i>0;i--)p.push(-o[i][0],o[i][1],z);for(const [x,y] of o)p.push(x,y,z)}
 // p runs from the middle of the top on the right, down, round the bottom and up the left
 for(let j=0;j<R.length-1;j++)for(let i=0;i<m-1;i++){const a=j*m+i,b=a+1,c=a+m,d=c+1;ix.push(a,b,c,b,d,c)}
 for(const [j,f] of [[0,true],[R.length-1,false]]){const c=p.length/3,o=R[j];p.push(0,.55,o[0]);for(let i=0;i<m-1;i++){const a=j*m+i,b=a+1;f?ix.push(c,b,a):ix.push(c,a,b)}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g=toCreasedNormals(g,.62)
 return tint(g,(x,y,z)=>{const a=abs(x),w=wide(z);if(z>cut[0]&&z<cut[1]&&a<w*.93-.06&&y<belt(z)-.015)return y<CAR.floor+.02?0x3a3f41:0x50483f;for(const q of [-CAR.axle,CAR.axle])if(hypot(z-q,y-CAR.tyre)<ARCH+.006&&a<w*.97)return 0x17191b;return y<.33||y<under(z)+.03&&a<w*.9?0x2b3033:paint})
}
function tyre(){const l=[],P=[[.095,-.098],[.2,-.1],[.27,-.094],[.302,-.07],[.31,-.03],[.31,.03],[.302,.07],[.27,.094],[.2,.1],[.095,.098]].map(p=>new T.Vector2(...p)),g=new T.LatheGeometry(P,30);g.rotateZ(-PI/2);l.push(tint(g,0x1d2022))
 for(const s of [-1,1]){const q=new T.LatheGeometry([[.0,.084],[.05,.086],[.06,.07],[.165,.074],[.185,.088],[.198,.1],[.206,.1]].map(p=>new T.Vector2(...p)),30);q.rotateZ(-s*PI/2);l.push(tint(q,(x,y,z)=>hypot(y,z)>.17?STEEL:0x3b4043));for(let i=0;i<5;i++){const a=i*PI*.4,b=new T.BoxGeometry(.018,.125,.05);b.translate(s*.088,.105,0);b.rotateX(a);l.push(tint(b,STEEL))}const h=new T.CylinderGeometry(.042,.042,.02,14);h.rotateZ(PI/2);h.translate(s*.09,0,0);l.push(tint(h,DARK))}
 return mergeGeometries(l.map(g=>g.index?g.toNonIndexed():g))}
function seat(x,z,c=TAN){return [brick(x,.50,z+.02,.46,.13,.47,c,.05),brick(x,.41,z+.02,.36,.1,.4,DARK,.02),brick(x,.80,z-.235,.45,.52,.11,c,.05,-.16),brick(x,1.10,z-.30,.25,.14,.075,c,.035,-.16),brick(x,.80,z-.17,.24,.4,.02,0xa27748,.01,-.16)]}
function fittings(paint,patrol){
 const l=[],m=[],T_=patrol?0x2f363b:TAN
 // cabin
 for(const [x,z] of [CAR.seat,CAR.mate])m.push(...seat(x,z,T_));m.push(brick(0,.50,-.82,1.16,.13,.42,T_,.05),brick(0,.38,-.82,1.12,.16,.4,DARK,.02),brick(0,.82,-1.05,1.18,.5,.1,T_,.05,-.14))
 m.push(brick(0,.80,.62,1.34,.22,.2,DARK,.05),brick(0,.62,.6,1.3,.2,.14,0x32383b,.04),brick(0,.885,.565,.34,.17,.018,0x0f1a20,.012,-.2),brick(0,.44,.2,.16,.14,.7,0x32383b,.04),rod([0,.5,.14],[0,.61,.12],.012,STEEL),brick(0,.62,.12,.04,.05,.04,DARK,.015))
 {const [x,y,z]=CAR.wheelAt;m.push(ring(x,y,z,.165,.015,0x17191b,-.62),rod([x,y,z],[x,y-.14,z+.16],.018,DARK),brick(x,y,z,.28,.03,.02,0x202426,.01,-.62),brick(x,y,z,.03,.14,.02,0x202426,.01,-.62))}
 for(const x of [.31,.43])m.push(brick(x,.40,.60,.06,.1,.02,STEEL,.008,-.5))
 // front: bumper, grille, round lamps with a ring, plate; rear: lamps, plate
 l.push(brick(0,.40,1.885,1.18,.13,.1,0x2b3033,.04),brick(0,.565,1.925,.5,.1,.03,DARK,.03),brick(0,.395,1.942,.36,.1,.012,0x2f6f54,.01))
 for(const s of [-1,1]){const x=s*.43,z=1.905;l.push(plate(x,.645,z,.098,.09,STEEL),plate(x,.645,z+.012,.084,.09,0x1c2225),plate(x,.645,z+.02,.066,.09,0xfdf8e6),brick(s*.43,.50,1.925,.13,.026,.03,0xe2a045,.01))
  l.push(brick(s*.50,.69,-1.925,.17,.1,.05,0xa8332a,.03),brick(s*.50,.69,-1.942,.09,.045,.03,0xe9b15a,.015),brick(s*.02+0,.36,-1.86,.9,.1,.09,0x2b3033,.04))
  // doors: gaps, handles; sills, mirrors
  const w=z=>s*(wide(z)+.0015);for(const z of [.6,-.46])l.push(rod([w(z)*.985,.34,z],[w(z),.58,z],.004,0x1c1f21,4),rod([w(z),.58,z],[w(z)*.965,.835,z-.01],.004,0x1c1f21,4));l.push(rod([w(.6)*.985,.34,.6],[w(-.46)*.985,.34,-.46],.004,0x1c1f21,4),brick(s*(W-.012),.70,-.33,.02,.026,.13,STEEL,.008),brick(s*(W-.03),.275,-.0,.05,.05,1.5,0x2b3033,.02))
  l.push(rod([s*.66,.93,.72],[s*.80,1.0,.71],.013,DARK),brick(s*.80,1.02,.70,.13,.1,.06,paint,.03),brick(s*.80,1.02,.667,.11,.08,.006,0xb9c8cc,.01))
  for(const a of [-CAR.axle,CAR.axle])for(let i=0;i<14;i++){const t=PI*(i+.5)/14,r=ARCH+.008,g=new T.BoxGeometry(.035,.022,.092);g.rotateX(PI/2-t);g.translate(s*(wide(a)-.004),CAR.tyre+r*sin(t),a+r*cos(t));if(CAR.tyre+r*sin(t)>.3)l.push(tint(g,0x2b3033))}}
 l.push(brick(0,.60,-1.925,.36,.1,.012,0x2f6f54,.01),brick(0,.80,-1.90,.5,.012,.012,0x1c1f21,.005))
 // screen frame, roll hoop
 const A=[.655,.93,.80],B=[.60,1.43,.50];for(const s of [-1,1]){l.push(rod([s*A[0],A[1]-.02,A[2]],[s*B[0],B[1],B[2]],.021,DARK,10));l.push(rod([s*.63,.86,-.52],[s*.60,1.34,-.62],.026,patrol?0xe8ecec:DARK,10),rod([s*.60,1.32,-.62],[s*.62,.87,-1.12],.018,patrol?0xe8ecec:DARK,8))}l.push(rod([-B[0],B[1],B[2]],[B[0],B[1],B[2]],.021,DARK,10),rod([-A[0],A[1]-.01,A[2]],[A[0],A[1]-.01,A[2]],.018,DARK,10),rod([-.60,1.34,-.62],[.60,1.34,-.62],.026,patrol?0xe8ecec:DARK,10));for(const s of [-1,1])l.push(tint(new T.SphereGeometry(.026,10,8).translate(s*.6,1.34,-.62),patrol?0xe8ecec:DARK),tint(new T.SphereGeometry(.021,10,8).translate(s*B[0],B[1],B[2]),DARK))
 l.push(brick(0,1.33,.52,.2,.055,.02,DARK,.02,.1),rod([.1,.945,.79],[.34,1.02,.755],.006,DARK,5),rod([.34,1.02,.755],[-.02,1.06,.73],.007,DARK,5))
 if(patrol)l.push(brick(0,1.385,-.62,1.02,.035,.12,DARK,.015),brick(0,1.43,-.62,.12,.07,.12,0xe8ecec,.02))
 return [l,m]
}
const pack=l=>{const g=mergeGeometries(l.map(q=>q.index?q.toNonIndexed():q));g.computeBoundingSphere();return g}
const made={}
/** the geometry of one colour (shared), or of the patrol car */
export function coachwork(c,patrol=false){const k=patrol?'patrol':c;if(made[k])return made[k];const [l,m]=fittings(patrol?0xf1f3f2:c,patrol);return made[k]={body:pack([shell(patrol?0xf1f3f2:c),...l]),trim:pack(m)}}
let wheelG=null,screenG=null
export const wheelOf=()=>wheelG??=tyre()
const glassM=new T.MeshStandardMaterial({color:0xbfdde2,transparent:true,opacity:.2,roughness:.08,side:T.DoubleSide,depthWrite:false})
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const FONT='"PingFang SC","Microsoft YaHei",sans-serif';let doorM,plateM,barM
export const flasher={red:new T.MeshBasicMaterial({color:0xff3b30}),blue:new T.MeshBasicMaterial({color:0x2f7bff})}
/** a car: { hull, tyres[], bar? }; hull rolls and dips, the tyres stay on the road */
export function car(c,patrol=false){
 const G=coachwork(c,patrol),g=new T.Group(),hull=new T.Group(),b=new T.Mesh(G.body,lacquer),t=new T.Mesh(G.trim,matt);for(const m of [b,t]){m.castShadow=m.receiveShadow=true;hull.add(m)}
 screenG??=(()=>{const s=new T.BufferGeometry(),a=[-.645,.925,.80],d=[.645,.925,.80],e=[.59,1.42,.503],f=[-.59,1.42,.503];s.setAttribute('position',new T.Float32BufferAttribute([...a,...d,...e,...a,...e,...f],3));s.computeVertexNormals();return s})();const w=new T.Mesh(screenG,glassM);w.renderOrder=2;hull.add(w)
 plateM??=new T.MeshStandardMaterial({roughness:.5,map:canvas(280,72,g=>{const q=g.createLinearGradient(0,0,0,72);q.addColorStop(0,'#e9f4ee');q.addColorStop(1,'#5fc08a');g.fillStyle=q;g.fillRect(0,0,280,72);g.strokeStyle='#17352a';g.lineWidth=3;g.strokeRect(5,5,270,62);g.fillStyle='#17281f';g.font='800 46px '+FONT;g.textAlign='center';g.fillText('集大·校园',140,53)})})
 for(const [y,z,r] of [[.395,1.951,0],[.60,-1.934,PI]]){const q=new T.Mesh(new T.PlaneGeometry(.34,.088),plateM);q.position.set(0,y,z);q.rotation.y=r;hull.add(q)}
 const tyres=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([s,z])=>{const q=new T.Mesh(wheelOf(),matt);q.rotation.order='YXZ';q.position.set(s*(W-.115),CAR.tyre,z*CAR.axle);q.castShadow=true;q.userData.front=z>0;g.add(q);return q})
 let lights=null
 if(patrol){doorM??=new T.MeshStandardMaterial({roughness:.4,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:canvas(1024,200,g=>{g.fillStyle='#1f4f86';g.fillRect(0,120,1024,46);g.fillStyle='#d7e24a';g.fillRect(0,172,1024,12);g.fillStyle='#1f4f86';g.font='800 104px '+FONT;g.textAlign='center';g.fillText('校园巡逻',512,100)})})
  for(const s of [-1,1]){const q=new T.Mesh(new T.PlaneGeometry(1.5,.293),doorM);q.position.set(s*(W+.004),.60,.02);q.rotation.y=s*PI/2;hull.add(q)}
  lights=['red','blue'].map((k,i)=>{const q=new T.Mesh(new T.BoxGeometry(.42,.07,.11),flasher[k].clone());q.position.set((i?-1:1)*.285,1.43,-.62);hull.add(q);return q})}
 g.add(hull);return {g,hull,tyres,lights,paint:[b,t]}
}
/** studio pictures */
export function bench(B,what,a,q){const {S,look}=B
 if(what==='car'){const l=[car(COLORS[+(q.get('c')||1)]),car(0,true)];l.forEach((c,i)=>{c.g.position.set(i?2.6:-2.6,0,0);c.g.rotation.y=a+(i?-.5:.6);S.add(c.g);const p=B.seated(B.person(i?12:4,false,i?{...B.GUARD,size:.82}:B.LOOK[4]));p.g.position.set(CAR.seat[0],(i?.72:.68)-p.build.HIP*p.size,CAR.seat[1]+.12);p.spine.rotation.x=.2;for(const j of [0,1])B.reach(p,j,CAR.wheelAt[0]+(j?.15:-.15),CAR.wheelAt[1]+.03,CAR.wheelAt[2]-.05);c.hull.add(p.g)});look(0,+(q.get('h')||2.6),12.6,0,.7,0)}
}
