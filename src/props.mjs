// Bicycle and passers-by, built from a few merged meshes so each costs little to draw.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {lamplit} from './surface.mjs'
const {PI,sin,cos}=Math
export const skin=lamplit(new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0}))
const V=(x,y,z)=>new T.Vector3(x,y,z)
export function paint(g,c){
 g=g.index?g.toNonIndexed():g
 for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
 const q=new T.Color(c),n=g.attributes.position.count,a=new Float32Array(n*3)
 for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3)
 g.setAttribute('color',new T.BufferAttribute(a,3));return g
}
export function tube(a,b,r,c,n=8,r2=r){
 a=V(...a);b=V(...b);const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),n)
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return paint(g,c)
}
export function ball(x,y,z,w,h,d,c,n=14){const g=new T.SphereGeometry(1,n,Math.ceil(n*.7));g.scale(w,h,d);g.translate(x,y,z);return paint(g,c)}
export function mesh(list){const m=new T.Mesh(mergeGeometries(list),skin);m.castShadow=true;return m}

const DARK=0x2c3335,STEEL=0xc9cfcd,TAN=0x9a6a3e,GOLD=0xe8b653
export const WHEEL=.25,CRANK=[0,.285,.02],ARM=.092
function wheel(){
 const l=[]
 for(const [r,t,c] of [[WHEEL-.022,.022,DARK],[WHEEL-.05,.009,STEEL]]){const g=new T.TorusGeometry(r,t,8,40);g.rotateY(PI/2);l.push(paint(g,c))}
 for(let i=0;i<14;i++){const a=i*PI/7;l.push(tube([(i%2?-1:1)*.022,.02*cos(a),.02*sin(a)],[0,(WHEEL-.05)*cos(a),(WHEEL-.05)*sin(a)],.0022,STEEL,4))}
 l.push(tube([-.045,0,0],[.045,0,0],.017,STEEL,10));return mesh(l)
}
function fender(z,y,from,to,c){
 const l=[],n=9;for(let i=0;i<n;i++){const p=k=>{const a=from+(to-from)*k/n;return [0,y+(WHEEL+.026)*sin(a),z+(WHEEL+.026)*cos(a)]};l.push(tube(p(i),p(i+1),.016,c,6))}
 return l
}
export function makeBike(TEAL=0x1c7485){
 const g=new T.Group(),bb=CRANK,seat=[0,.575,-.135],ht=[0,.79,.365],hb=[0,.655,.392],rh=[0,WHEEL,-.4]
 const l=[tube(bb,seat,.02,TEAL),tube(bb,hb,.023,TEAL),tube([0,.5,-.1],ht,.019,TEAL),tube(hb,ht,.027,TEAL,10)]
 for(const s of [-1,1]){
  l.push(tube([s*.03,bb[1],bb[2]],[s*.052,rh[1],rh[2]],.011,TEAL,6),tube([s*.02,.53,-.115],[s*.052,rh[1],rh[2]],.009,TEAL,6))
  l.push(tube([s*.055,.535,-.2],[s*.055,.535,-.6],.008,STEEL,6),tube([s*.055,.535,-.52],[s*.05,WHEEL,-.4],.006,STEEL,6))
 }
 for(let i=0;i<5;i++)l.push(tube([-.055,.535,-.24-i*.085],[.055,.535,-.24-i*.085],.007,STEEL,6))
 l.push(...fender(-.4,WHEEL,PI*.28,PI*1.03,TEAL))
 l.push(ball(0,.603,-.165,.085,.03,.085,TAN),ball(0,.603,-.07,.036,.024,.1,TAN))
 l.push(ball(0,.515,-.625,.022,.018,.012,0xc4513f,8))
 l.push(tube([.055,.29,.02],[.055,.26,-.36],.026,TEAL,8,.018))
 g.add(mesh(l))
 const steer=new T.Group();steer.position.set(...ht);g.add(steer)
 const p=(x,y,z)=>[x,y-ht[1],z-ht[2]],f=[]
 f.push(tube(p(0,.79,.365),p(0,.915,.342),.015,STEEL),tube(p(-.17,.94,.375),p(.17,.94,.375),.012,STEEL),tube(p(0,.915,.342),p(0,.94,.375),.015,STEEL))
 for(const s of [-1,1]){
  f.push(tube(p(s*.17,.94,.375),p(s*.285,.95,.335),.012,STEEL),tube(p(s*.28,.95,.337),p(s*.4,.95,.318),.019,TAN,10))
  f.push(tube(p(s*.045,.655,.394),p(s*.045,WHEEL,.5),.012,TEAL),tube(p(s*.045,.655,.394),p(0,.66,.392),.014,TEAL))
 }
 f.push(...fender(.5,WHEEL,-PI*.03,PI*.68,TEAL).map(q=>q.translate(0,-ht[1],-ht[2])))
 const b0=[.13,.7,.5],b1=[.16,.9,.47],n=5
 for(const [w,y,z0,z1] of [[.12,.7,.49,.66],[.145,.8,.47,.7],[.17,.9,.455,.735]])for(const [a,b] of [[[-w,y,z0],[w,y,z0]],[[w,y,z0],[w,y,z1]],[[w,y,z1],[-w,y,z1]],[[-w,y,z1],[-w,y,z0]]])f.push(tube(p(...a),p(...b),.006,GOLD,5))
 for(let i=0;i<=n;i++){const u=i/n*2-1;f.push(tube(p(u*.12,.7,.66),p(u*.17,.9,.735),.004,GOLD,4),tube(p(u*.12,.7,.49),p(u*.17,.9,.455),.004,GOLD,4));for(const s of [-1,1])f.push(tube(p(s*.12,.7,.575+u*.085),p(s*.17,.9,.595+u*.14),.004,GOLD,4))}
 f.push(tube(p(0,.7,.392),p(0,.7,.5),.008,STEEL),ball(...p(0,.63,.47),.032,.032,.028,0xfff3cf),ball(...p(.13,.965,.37),.022,.018,.022,GOLD,10))
 steer.add(mesh(f))
 const fw=wheel(),rw=wheel();fw.position.set(...p(0,WHEEL,.5));steer.add(fw);rw.position.set(...rh);g.add(rw)
 const crank=new T.Group();crank.position.set(...bb);g.add(crank)
 const c=[];{const q=new T.TorusGeometry(.055,.007,6,24);q.rotateY(PI/2);q.translate(.055,0,0);c.push(paint(q,STEEL))}
 c.push(tube([-.08,0,0],[.08,0,0],.012,STEEL),tube([.08,0,0],[.08,ARM,0],.01,STEEL),tube([-.08,0,0],[-.08,-ARM,0],.01,STEEL));crank.add(mesh(c))
 const pedals=[1,-1].map(s=>{const m=mesh([(()=>{const q=new T.BoxGeometry(.1,.022,.075);return paint(q,DARK)})()]);g.add(m);m.userData.s=s;return m})
 const stand=mesh([tube([0,0,0],[.13,-.26,-.03],.009,STEEL,6)]);stand.position.set(.05,.265,-.3);g.add(stand)
 // where pedal s is for crank angle a, bicycle frame coordinates
 g.userData={at:(s,a)=>[s*.13,bb[1]+s*ARM*cos(a),bb[2]+s*ARM*sin(a)],set(a,roll,st,parked){crank.rotation.x=a;fw.rotation.x=rw.rotation.x=roll;steer.rotation.y=st;stand.visible=parked;for(const m of pedals){const q=g.userData.at(m.userData.s,a);m.position.set(...q)}}}
 return g
}

function canvas(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const FONT='"PingFang SC","Microsoft YaHei",sans-serif',notes={}
export function note(s){
 return notes[s]??=(()=>{const w=s.length*46+72;const map=canvas(w,118,g=>{g.fillStyle='#fffdf6';g.strokeStyle='#23454a';g.lineWidth=5;g.beginPath();g.roundRect(4,4,w-8,82,38);g.fill();g.stroke();g.beginPath();g.moveTo(w/2-15,84);g.lineTo(w/2,112);g.lineTo(w/2+15,84);g.fill();g.stroke();g.fillRect(w/2-13,76,26,10);g.fillStyle='#23454a';g.font='600 44px '+FONT;g.textAlign='center';g.fillText(s,w/2,61)});return {map,k:w/118}})()
}
export const starry=()=>canvas(64,64,g=>{g.translate(32,33);g.beginPath();for(let i=0;i<10;i++){const r=i%2?12:28,a=i*PI/5-PI/2;g.lineTo(r*cos(a),r*sin(a))}g.closePath();g.fillStyle='#ffd257';g.strokeStyle='#a86b1c';g.lineWidth=4;g.fill();g.stroke()})

const pick=(a,i)=>a[i%a.length],lerp=(a,b,k)=>a+(b-a)*k,damp=(a,b,l,dt)=>lerp(a,b,1-Math.exp(-l*dt)),wrap=a=>Math.atan2(sin(a),cos(a)),clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// ---- dust, leaves shaken out of a tree
const puff=()=>canvas(64,64,g=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(255,250,238,.95)');q.addColorStop(.5,'rgba(240,230,210,.55)');q.addColorStop(1,'rgba(240,230,210,0)');g.fillStyle=q;g.fillRect(0,0,64,64)})
const leafy=()=>canvas(48,48,g=>{g.translate(24,24);g.rotate(.7);g.fillStyle='#8fa86a';g.beginPath();g.moveTo(0,-20);g.quadraticCurveTo(15,0,0,20);g.quadraticCurveTo(-15,0,0,-20);g.fill();g.strokeStyle='#5f7a45';g.lineWidth=2;g.beginPath();g.moveTo(0,-17);g.lineTo(0,19);g.stroke()})
export function particles(scene,N=46){
 const maps={dust:puff(),leaf:leafy()},pool=Array.from({length:N},()=>{const q=new T.Sprite(new T.SpriteMaterial({map:maps.dust,transparent:true,depthWrite:false}));q.visible=false;scene.add(q);return {q,t:9,life:1}});let i=0
 const put=o=>{const p=pool[i++%N];Object.assign(p,o,{t:0});p.q.material.map=maps[o.kind];p.q.visible=true}
 return {
  dust(x,y,h,n=8,k=1){for(let j=0;j<n;j++){const a=j/n*6.28+Math.random(),v=(.6+Math.random()*1.1)*k;put({kind:'dust',x,y,z:h+.1+Math.random()*.15,vx:v*cos(a),vy:v*sin(a),vz:.35+Math.random()*.6,life:.55+Math.random()*.45,s0:.18,s1:.75*k,g:0,sway:0})}},
  leaves(x,y,h,n=16){for(let j=0;j<n;j++){const a=Math.random()*6.28,d=Math.random()*2.3;put({kind:'leaf',x:x+d*cos(a),y:y+d*sin(a),z:h+Math.random()*1.4,vx:0,vy:0,vz:-.7-Math.random()*.7,life:2.6+Math.random()*1.6,s0:.13,s1:.13,g:0,sway:.6+Math.random()*.7})}},
  update(dt){for(const p of pool){if(!p.q.visible)continue;p.t+=dt;const k=p.t/p.life;if(k>=1){p.q.visible=false;continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=1-1.9*dt;p.vy*=1-1.9*dt;if(p.kind==='dust')p.vz*=1-1.6*dt
   p.q.position.set(p.x+p.sway*sin(p.t*2.4+p.life*9)*.4,Math.max(.03,p.z),-p.y);p.q.scale.setScalar(lerp(p.s0,p.s1,Math.sqrt(k)));p.q.material.opacity=p.kind==='dust'?.8*(1-k):Math.min(1,(1-k)*4);p.q.material.rotation=p.kind==='leaf'?p.life*7+sin(p.t*3+p.life)*1.3:0}}
 }
}
/** three stars that circle a dizzy head */
export function halo(parent){const m=new T.SpriteMaterial({map:starry(),transparent:true}),l=[0,1,2].map(()=>{const q=new T.Sprite(m);q.scale.setScalar(.15);q.visible=false;parent.add(q);return q});return (on,t,x=0,y=0,z=0)=>l.forEach((q,j)=>{q.visible=on;const a=t*4.4+j*2.09;q.position.set(x+.27*cos(a),y+.05*sin(a*2),z+.27*sin(a))})}
export function speech(parent){const q=new T.Sprite(new T.SpriteMaterial({map:note('哎哟！').map,transparent:true,depthTest:false}));q.renderOrder=8;q.visible=false;parent.add(q);let left=0;return {say(s,t=2){const n=note(s);q.material.map=n.map;q.scale.set(.42*n.k,.42,1);left=t},update(dt,x,y,z,on=true){left-=dt;q.visible=on&&left>0;q.position.set(x,y,z);q.material.opacity=Math.min(1,left*5)}}}
