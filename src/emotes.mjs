// The frog's classic poses. Arms and legs get an elbow and a knee here: the skin of a limb is bent on the fly around the joint,
// and a two-bone solver puts hands and feet where a pose wants them.
import * as T from 'three'
const {PI,sin,cos,abs,max,min,acos}=Math,V=(x,y,z)=>new T.Vector3(x,y,z),lerp=(a,b,k)=>a+(b-a)*k,clamp=(v,a,b)=>min(b,max(a,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)}
const ONE=new T.Quaternion(),X=V(1,0,0),Z=V(0,0,1)
/** A limb hanging from its pivot: meshes underneath are bent at joint e, the end piece below f keeps its own direction. */
function limb(node,e,h,soft,ankle){
 const parts=[];node.updateMatrixWorld(true);const inv=node.matrixWorld.clone().invert(),p=V(),n=V(),a=V(),q=new T.Quaternion()
 node.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.clone(),M=inv.clone().multiply(m.matrixWorld),N=new T.Matrix3().getNormalMatrix(M),c=g.attributes.position.count,P=new Float32Array(c*3),Q=new Float32Array(c*3),w=new Float32Array(c),u=new Float32Array(c)
  for(let i=0;i<c;i++){p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(M);n.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(N).normalize();p.toArray(P,i*3);n.toArray(Q,i*3);w[i]=ease((e.y+soft-p.y)/(2*soft));u[i]=ankle?ease((ankle.y+.05-p.y)/.07):0}
  g.setAttribute('position',new T.BufferAttribute(P.slice(),3));g.setAttribute('normal',new T.BufferAttribute(Q.slice(),3));m.geometry=g;m.frustumCulled=false;parts.push({m,g,P,Q,w,u})})
 for(const o of parts){let k=o.m;while(k!==node){k.position.set(0,0,0);k.quaternion.identity();k.scale.setScalar(1);k=k.parent}}
 const U=e.length(),L=h.clone().sub(e).length(),E0=e.clone().normalize(),F0=h.clone().sub(e).normalize(),O={node,parts,e,h,elbow:new T.Quaternion(),end:new T.Quaternion(),bent:0,
  /** rotations that bring the end of the limb to t (pivot space), elbow towards pole */
  solve(t,pole,out,K=1){t.multiplyScalar(1/K);const d=t.length(),D=clamp(d,abs(U-L)+.03,(U+L)*.996),dir=t.clone().normalize(),k=(U*U+D*D-L*L)/(2*U*D),s=Math.sqrt(max(0,1-k*k)),side=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize(),el=dir.clone().multiplyScalar(U*k).addScaledVector(side,U*s)
   out.s.setFromUnitVectors(E0,el.clone().normalize());const f=dir.multiplyScalar(D).sub(el).normalize().applyQuaternion(out.s.clone().invert());out.e.setFromUnitVectors(F0,f);return out},
  skin(){ // write the bent skin
   const amount=1-abs(O.elbow.w)+(ankle?1-abs(O.end.w):0);if(amount<1e-6&&!O.bent)return;O.bent=amount>1e-6
   const A=ankle?ankle.clone().sub(e).applyQuaternion(O.elbow).add(e):null
   for(const o of parts){const pos=o.g.attributes.position,nor=o.g.attributes.normal
    for(let i=0;i<o.w.length;i++){p.fromArray(o.P,i*3);n.fromArray(o.Q,i*3);const w=o.w[i],u=o.u[i]
     if(w>0){q.slerpQuaternions(ONE,O.elbow,w);a.copy(p).sub(e).applyQuaternion(q).add(e);n.applyQuaternion(q);if(u>0){p.sub(ankle).applyQuaternion(O.end).add(A);a.lerp(p,u);n.lerp(p.fromArray(o.Q,i*3).applyQuaternion(O.end),u)}p.copy(a)}
     pos.setXYZ(i,p.x,p.y,p.z);nor.setXYZ(i,n.x,n.y,n.z)}
    pos.needsUpdate=nor.needsUpdate=true}}}
 return O
}
const ROWS=[[.356,.04,.08,.004],[.37,.18,.158,0],[.42,.255,.219,-.01],[.53,.325,.287,-.018],[.67,.342,.308,-.024],[.82,.312,.272,-.016],[.952,.258,.218,0],[1.037,.18,.162,.006],[1.14,.154,.15,.004],[1.239,.142,.14,0],[1.31,.104,.106,0]]
const girth=y=>{y+=.38;let i=1;while(i<ROWS.length-1&&ROWS[i][0]<y)i++;const a=ROWS[i-1],b=ROWS[i],k=clamp((y-a[0])/(b[0]-a[0]),0,1);return [1,2,3].map(j=>lerp(a[j],b[j],k))}
const ball=(x,y,z,a,b,c,mat)=>{const q=new T.Mesh(ball.g??=new T.SphereGeometry(1,20,14),mat);q.position.set(x,y,z);q.scale.set(a,b,c);return q}
export const POSES=[
 {k:'laugh',n:'捧腹大笑',t:7.7,say:['哈哈哈哈哈','笑死我了','哈哈哈哈！']},
 {k:'smug',n:'鼓腮得意',t:5,say:['哼～']},
 {k:'think',n:'托腮思考',t:5.6,say:['让我想想……']},
 {k:'shh',n:'嘘',t:4.4,say:['嘘——']},
 {k:'squat',n:'蹲下捧脸',t:6.5,say:['好可爱呀']},
 {k:'fly',n:'中国人能飞',t:7,tag:'中国人能飞',tint:'#d3261f'}]
/** what only this one figure can do; `at` = when the banner comes up, `low` = how high it hangs */
export const OWN={
 frog:[{k:'cocky',n:'小妹妹你挺狂啊',t:5,tag:'小妹妹你挺狂啊',tint:'#ef5a66'},{k:'fist',n:'军体拳',t:6.2}],
 nezha:[{k:'fate',n:'我命由我不由天',t:6.2,tag:'我命由我不由天',tint:'#c8201c',at:1.85,low:.2},{k:'shuttle',n:'踢毽子',t:6.6}],
 aobing:[{k:'lotus',n:'掌中冰莲',t:6.6},{k:'bow',n:'抱拳行礼',t:4.6}],
 thanos:[{k:'snap',n:'打响指',t:7.2},{k:'gems',n:'点亮宝石',t:6.6}],
 niulai:[{k:'mama',n:'喊妈妈',t:8.2},{k:'trip',n:'平地绊倒',t:6.2}],
 nailong:[{k:'flame',n:'我才是奶龙',t:5.95},{k:'belly',n:'拍肚皮',t:5.8}]}
const SHORT={k:'snapq',n:'打响指',t:1.7}                                             // the same snap when the skill key is pressed
const STAND={L:null,R:null,l:[.14,0,0],r:[.14,0,0],body:[0,0,0],turn:[0,0,0],torso:[0,0,0],lid:0,frown:0,puff:0,mouth:0,shut:0}   // no hand given = the arm hangs
/** `look` = what dress() returned for a figure other than the frog, `K` = its measures */
export function emotes({frog,rig,rest,look=null,K,own=OWN.frog}){
 const all=[...own,...POSES]
 const plain=new T.MeshStandardMaterial({color:0xffffff}),skin=rig.MilkFrog?.material||plain,toes=rig.Hand?.material||plain,torso=rig.Torso,arms=look?.arms||{},legs=look?.legs||{},M=look?.map,r=M?.r||1
 if(!look)for(const s of [-1,1]){arms[s]=limb(rig['Arm'+s],V(.112*s,-.2,.0),V(.135*s,-.44,.055),.085);legs[s]=limb(rig['Leg'+s],V(.064*s,-.19,.0),V(.066*s,-.36,.0),.075,V(.066*s,-.36,0))}
 // face: lids, cheeks, open mouth, closed eyes
 const eyes=['Eye','Eye001','Pupil','Pupil001','Glint','Glint001'].map(k=>rig[k]).filter(Boolean),dark=new T.MeshStandardMaterial({color:0x5a2a1c,roughness:.7}),lidG=new T.SphereGeometry(1,18,10,0,2*PI,0,PI*.5),face=new T.Group(),lids=[-1,1].map(s=>{const q=new T.Mesh(lidG,skin);q.position.set(.084*s,.836,.117);q.scale.set(.0505,.0545,.0405);face.add(q);return q})
 const lines=[-1,1].map(s=>{const c=new T.CatmullRomCurve3([-1,-.5,0,.5,1].map(u=>V(.083*s+u*.034,.832-.011*(1-u*u),.1515-.011*u*u-.013*s*u))),q=new T.Mesh(new T.TubeGeometry(c,10,.0042,6),dark);face.add(q);return q})
 const balls=[-1,1].map(s=>{const q=ball(.083*s,.836,.113,.04,.043,.037,skin);face.add(q);return q})
 const blush=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(255,82,40,.95)');r.addColorStop(.6,'rgba(255,100,50,.5)');r.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})})()
 const cheeks=[-1,1].map(s=>{const g=new T.Group(),q=ball(0,0,0,.078,.074,.074,skin);g.add(q);const b=new T.Mesh(new T.SphereGeometry(1,14,10,PI/2-.8,1.6,PI/2-.8,1.6),blush);b.scale.set(.0795,.0755,.0755);b.rotation.y=s*.75;g.add(b);g.position.set(.088*s,.735,.07);face.add(g);return g})
 const mouth=ball(0,.742,.125,.056,.042,.036,dark),tongue=ball(0,.722,.139,.036,.016,.022,new T.MeshStandardMaterial({color:0xe4776b,roughness:.7}));face.add(mouth,tongue);if(!look)torso.add(face)
 const smile=[];torso.traverse(o=>{if(o.name.startsWith('Smile'))smile.push([o,o.position.y])})
 // props, made when they are first needed
 const made={},prop=(k,f)=>{if(!made[k]){made[k]=f();made[k].visible=false}return made[k]}
 const wings=()=>prop('wings',()=>{const g=new T.Group(),m=new T.MeshStandardMaterial({color:0xffffff,roughness:.75,side:T.DoubleSide}),m2=new T.MeshStandardMaterial({color:0xe8edf2,roughness:.8,side:T.DoubleSide})
  for(const s of [-1,1]){const w=new T.Group();for(const [row,n,l0,l1,a0,a1,mat] of [[0,9,.62,.3,1.12,-.62,m],[1,7,.4,.2,1.0,-.42,m2],[2,5,.24,.14,.86,-.2,m]])for(let i=0;i<n;i++){const k=i/(n-1),l=lerp(l0,l1,k),a=lerp(a0,a1,k),q=new T.Shape();q.moveTo(0,-.022);q.quadraticCurveTo(l*.55,-.062,l,-.012);q.quadraticCurveTo(l*1.03,.012,l*.93,.026);q.quadraticCurveTo(l*.5,.052,0,.024);const o=new T.Mesh(new T.ShapeGeometry(q,6),mat),b=.2*(1-k)
     o.rotation.z=a;o.position.set(.05+b*cos(.9)*(row<2?1:.7),b*sin(.9)*(row<2?1:.7),row*.007+i*.0012);o.castShadow=row===0;w.add(o)}
   const f=new T.Group();f.add(w);if(look)f.position.set(.05*s,rest.Arm1.y-.05,look.back-.012);else f.position.set(.07*s,.5,-.225);f.scale.x=s;f.userData.s=s;g.add(f)}
  torso.add(g);return g})
 const finger=()=>prop('finger',()=>{const q=new T.Mesh(new T.CapsuleGeometry(.0135,.085,4,10),toes);torso.add(q);return q})
 const box=(w,h,d,c,x,y,z,g,o={})=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c,roughness:.6,...o}));q.position.set(x,y,z);q.castShadow=true;g.add(q);return q}
 const radio=()=>prop('radio',()=>{const g=new T.Group();box(.2,.1,.026,0x4b5258,0,0,0,g);box(.185,.095,.012,0x20262b,0,.098,-.004,g);box(.17,.08,.004,0xbfe6f2,0,.098,.004,g,{emissive:0x5fa9c4,emissiveIntensity:.5});for(const s of [-1,1]){const q=new T.Mesh(new T.CylinderGeometry(.009,.007,.02,10),new T.MeshStandardMaterial({color:0x15191c}));q.rotation.x=PI/2;q.position.set(s*.062,.012,.022);g.add(q)}g.rotation.x=-.62;torso.add(g);return g})
 const tag=(()=>{const map={},q=new T.Sprite(new T.SpriteMaterial({transparent:true,depthTest:false}));q.renderOrder=7;q.visible=false;frog.parent.add(q);return (p,on,y)=>{q.visible=on;if(!on)return;if(!map[p.tag]){const c=document.createElement('canvas'),g=c.getContext('2d');c.height=96;c.width=p.tag.length*66+44;g.fillStyle=p.tint;g.beginPath();g.roundRect(0,0,c.width,96,p.k==='fly'?2:20);g.fill();g.fillStyle='#fff';g.font='600 62px "PingFang SC","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(p.tag,c.width/2,51);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;map[p.tag]={t,k:c.width/96}}
  q.material.map=map[p.tag].t;q.scale.set(.2*map[p.tag].k,.2,1);q.position.set(0,y*K.H/1.35,0)}})()
 const tmp={s:new T.Quaternion(),e:new T.Quaternion()},shoulder=s=>rest['Arm'+s],hip=s=>rest['Leg'+s]
 const A={}                                                                       // pose of this frame: hands, feet, body, face
 const clear=()=>Object.assign(A,{h:{},f:{},body:[0,0,0],turn:[0,0,0],raw:0,torso:[0,0,0],lid:0,shut:0,puff:0,mouth:0,frown:0,flap:0,jig:0})
 const hand=(s,x,y,z,px,py,pz,k=1)=>A.h[s]=[M?V(...M.hand(s,x,y,z)):V(x,y,z),V(px,py,pz),M?K.reach:k],foot=(s,x,y,z,px=s*.5,py=.3,pz=1)=>A.f[s]=[M?V(...M.foot(s,x,y,z)):V(x,y,z),V(px,py,pz)]
 /** key frames: [moment of arrival, how long the way takes, what changes]. L and R are the hands, l and r the feet: outwards, up, forward */
 const spot=(s,q)=>{if(!q)return [shoulder(s).clone().add(arms[s].h).add(v1.set(s*.02,.02,.03)),V(s*.3,.1,-1),M?K.reach:1];const [x,y,z,px=1,py=-.3,pz=-.3,k=1]=q;return [M?V(...M.hand(s,s*x,y,z)):V(s*x,y,z),V(s*px,py,pz),M?K.reach:k]}
 const keys=(t,list)=>{const P={...STAND},H={L:spot(1,null),R:spot(-1,null)};for(const [at,d,o] of list){const k=ease((t-at+d)/d);if(k<=0)break;for(const f in o){const a=P[f],b=o[f];if(f==='L'||f==='R'){const q=spot(f==='L'?1:-1,b),h=H[f];h[0].lerp(q[0],k);h[0].z+=.07*sin(PI*k)*(d>.2?1:0);h[1].lerp(q[1],k);h[2]=lerp(h[2],q[2],k)}else P[f]=typeof b==='number'?lerp(a,b,k):b.map((v,i)=>lerp(a[i]??v,v,k))}}
  A.body=[...P.body];A.turn=[...P.turn];A.torso=[...P.torso];A.h[1]=H.L;A.h[-1]=H.R;for(const f of ['lid','frown','puff','mouth','shut'])A[f]=P[f];for(const [s,f] of [[1,P.l],[-1,P.r]])foot(s,s*f[0]-P.body[0],.072+f[1]-P.body[1],f[2]-P.body[2],s*(f[3]??.4),f[4]??.3,f[5]??1)}
 const DO={
  laugh(t){const down=ease((t-2.6)/.45)*(1-ease((t-6.3)/.7)),j=sin(t*21),k=1-down;A.mouth=1;A.shut=1
   hand(1,.13,.31+.012*j,.375,1,-.1,.5,1.2);hand(-1,-.13,.33-.012*j,.38,-1,-.1,.5,1.2);A.torso=[.34*k*(1+.2*sin(t*3.1))+.035*j,.1*sin(t*2.4),.05*sin(t*5)*k]
   if(down>0){const r=.3*sin(t*4.4)*down;A.turn=[-1.5*down,0,r];A.raw=1;A.body=[0,(K.lie+.01)*down+.012*abs(j)*down+(t<4.4?.2:.05)*sin(PI*down),K.mid*down];for(const s of [-1,1])foot(s,s*.17,.2+.07*sin(t*13+s*1.6),.34+.05*cos(t*13+s*1.6),s*.4,.4,1)}
   else{A.body=[0,.02*abs(j),0]}},
  smug(t){A.puff=ease(t/.5)*(1+.05*sin(t*5));A.lid=.62;A.frown=1;A.torso=[-.13,.07*sin(t*1.7),.03*sin(t*2.1)];hand(1,.375,.27,.07,1,.25,-.35,1.12);hand(-1,-.375,.27,.07,-1,.25,-.35,1.12)},
  think(t){const q=clamp((t-2.4)/.3,0,1);A.shut=q*(t<5?1:0);A.torso=[.05,-.1,.07+.02*sin(t*1.4)];hand(-1,-.055+.012*sin(t*3),.668+.01*sin(t*3),.215,-.75,-1,.6,1.06);hand(1,.05,.345,.405,1,.05,.55,1.36)},
  shh(t){A.torso=[.13+.02*sin(t*2),.12*sin(t*1.1),0];hand(-1,-.018,.655,.222,-.9,-.7,.3);hand(1,.37,.15,.05,1,.1,-.4);A.finger=1},
  squat(t){const b=.235;A.body=[0,-b,-.03];A.torso=[.2,.05*sin(t*1.2),.09*sin(t*1.5)];for(const s of [-1,1]){foot(s,s*.205,.072+b,.12,s*.5,.4,1);hand(s,s*.115,.69,.165,s*.6,-1,.75)}A.puff=.22;A.frown=-.6},
  fly(t,o){const up=ease(t/1.1),h=o.free?0:(o.room??1.15)*up,go=o.lean?.()||0;A.raw=1;A.body=[.07*sin(t*1.3)*up,h+.06*sin(t*3.4)*up,0];A.turn=[(.16+.5*go)*up,0,(-.13*up+.05*sin(t*1.7))*(1-.6*go)];A.torso=[-.08,0,0];hand(1,.42,.94+.03*sin(t*6),.12,1,.1,.2);hand(-1,-.5,.3+.03*sin(t*3.4),.14,-1,.2,-.2);for(const s of [-1,1])foot(s,s*.17,.09+.02*sin(t*4+s),-.12,s*.3,.2,1);A.flap=.5*sin(t*9)*(.35+.65*up)},
  // not in the menu: flying the drone, eyes on the sky
  pilot(t){A.torso=[-.05+.012*sin(t*1.1),.03*sin(t*.7),0];hand(1,.108+.004*sin(t*5.1),.318,.352,1,-.45,-.15,1.12);hand(-1,-.108+.004*sin(t*4.3),.318,.352,-1,-.45,-.15,1.12)},
  // not in the menu: what happens after a fall. q runs from 0 to 1
  rise(q){const c=q<.5?ease(q*2):1-ease(q*2-1);A.body=[0,-.235*c,0];A.torso=[.42*c,.12*sin(q*7)*c,.06*sin(q*9)];for(const s of [-1,1]){foot(s,s*(.09+.12*c),.072+.235*c,.10*c,s*.5,.4,1);hand(s,s*lerp(.35,.2,c),lerp(.12,.2,c),lerp(.06,.40,c),s*1,.1,-.2,1.12)}A.lid=.5*(1-q)},
  dust(q){const t=q*PI*4,j=sin(t);A.torso=[.16+.05*j,.32*sin(q*PI*2),.04*j];hand(1,.27-.05*j,.2+.1*j,.33,1,.1,.1,1.12);hand(-1,-.27-.05*j,.2-.1*j,.33,-1,.1,.1,1.12);A.lid=.35},
  lift(q){const b=sin(PI*clamp(q*1.15,0,1)),g=ease(q*1.2);A.body=[0,-.09*b,-.05*b];A.torso=[.62*b,0,0];for(const s of [-1,1]){foot(s,s*.15,.072+.09*b,-.02);hand(s,s*.17,lerp(.12,.36,g),lerp(.44,.42,g),s*1,.2,-.2,1.22)}},
  // ---- each figure's own
  fist(t){const w=[.16,.33,.22,1,-.1,-.7,1.06],g=[.15,.60,.36,1,-1,-.2,1.06];keys(t,[[.32,.3,{L:w,R:w,body:[0,-.05,0],torso:[.04,0,0],l:[.21,0,.02],r:[.21,0,.02],frown:.8}],
    [.56,.12,{R:[.05,.60,.66,1,-.6,0,1.24],torso:[.08,.42,0],body:[0,-.06,.05]}],[1.02,.22,{R:w,torso:[.04,0,0],body:[0,-.05,0]}],[1.26,.12,{L:[.05,.60,.66,1,-.6,0,1.24],torso:[.08,-.42,0],body:[0,-.06,.05]}],[1.74,.24,{L:g,R:g,torso:[.02,0,0],body:[0,-.03,0]}],
    [2.1,.16,{r:[.08,.42,.50,.2,.5,1],torso:[-.16,.06,0],body:[.03,-.02,-.05]}],[2.6,.24,{r:[.23,0,.10],torso:[.24,0,0],body:[0,-.15,0],L:[-.08,.36,.42,1,-.6,0,1.1],R:[-.08,.31,.40,1,-.6,0,1.1]}],
    [3.3,.13,{L:[.10,1.10,.26,1,-.4,.4,1.2],R:w,torso:[-.10,-.24,.03],body:[0,.05,0],r:[.2,0,.02]}],[4.15,.35,{L:[.375,.27,.07,1,.25,-.35,1.12],R:[.375,.27,.07,1,.25,-.35,1.12],torso:[-.12,0,0],body:[0,0,0],l:[.17,0,0],r:[.17,0,0],puff:.55}]])
   if(t>4.4){A.mouth=1;A.shut=1;A.puff=0;A.body=[0,.018*abs(sin(t*20)),0];A.torso[0]+=.03*sin(t*20)}},
  fate(t){const p=[.17,.25,.18,1,-.2,-.5,1.02];keys(t,[[.4,.38,{L:p,R:p,torso:[.10,.14,.07],body:[.02,-.02,0],lid:.35}],[1.55,.4,{L:[.10,.46,.34,1,-.6,0,1.06],R:[.13,.40,.34,1,-.6,0,1.06],torso:[.34,-.06,0],body:[0,-.10,0],l:[.2,0,.02],r:[.2,0,.02],lid:.6}],[1.84,.15,{R:[.56,1.42,.12,1,.1,-.3,1.1],L:[.40,.18,-.12,1,.1,-.6,1.08],torso:[-.20,.18,.05],body:[0,.02,0],l:[.25,0,-.03],r:[.23,0,.06],lid:0,frown:1}],[3.6,.7,{torso:[-.06,.14,.03]}],[4.6,.16,{R:[.50,1.50,.05,1,.1,-.3,1.12],torso:[-.30,.12,.03],body:[0,.03,0]}]])
   if(t>1.84){const k=1-ease((t-1.84)/.6);A.torso[2]+=.05*sin(t*38)*k;A.h[-1][0].y+=.012*sin(t*9)}else A.torso[2]+=.03*sin(t*5)},
  shuttle(t){const h=[.36,.36,.10,1,.2,-.3,1.06];keys(t,[[.3,.28,{R:[.14,.52,.36,1,-.7,0,1.06],L:h}],[.55,.2,{R:h}],[4.4,.4,{R:[.17,.70,.40,1,-1,-.2,1.1],torso:[-.14,0,0]}],[5.0,.3,{torso:[.02,.1,0],L:[.375,.27,.07,1,.25,-.35,1.12]}]])
   const T0=[.62,1.32,2.02,2.72,3.42],W=[-1,-1,1,-1,-1];for(let i=0;i<5;i++){const d=(t-T0[i])/.27;if(abs(d)>=1)continue;const u=cos(d*PI/2)**1.4,s=W[i];foot(s,lerp(s*.14,s*.03,u),.072+.36*u,.30*u,s*1,.15,.35);A.body=[-s*.035*u,.012*u,-.02*u];A.torso=[-.04*u+A.torso[0],-s*.12*u,s*.09*u]}},
  lotus(t){keys(t,[[.7,.6,{L:[.44,.30,.50,.5,-1,-.3,1.1],R:[.10,.27,-.17,1,-.1,-.6,1.06],torso:[.03,-.10,0]}],[4.9,.6,{L:[.44,.42,.54,.5,-1,-.2,1.14],torso:[-.06,-.10,0]}],[5.4,.18,{L:[.52,.52,.56,.5,-1,-.2,1.16],torso:[.05,-.12,0]}]]);A.torso[1]+=.02*sin(t*1.3);A.h[1][0].y+=.012*sin(t*2.4)},
  bow(t){keys(t,[[.7,.55,{L:[.085,.60,.46,.9,-.8,.1,1.1],R:[.080,.56,.42,.9,-.8,.1,1.1]}],[1.35,.5,{torso:[.38,0,0],body:[0,0,-.03]}],[2.9,.6,{torso:[.04,0,0],body:[0,0,0]}]])},
  snap(t){keys(t,[[.95,.7,{L:[.45,.84,.24,.6,-1,-.2,1.06],torso:[.02,-.10,0],l:[.18,0,.02],r:[.18,0,-.02]}],[4.9,1.3,{L:[.46,.95,.23,.6,-1,-.2,1.08],torso:[-.05,-.08,0]}],[5.3,.07,{L:[.41,.83,.35,.6,-1,-.2,1.08],torso:[.07,-.18,0]}],[5.75,.35,{L:[.46,.96,.22,.6,-1,-.2,1.08],torso:[-.03,-.10,0]}]])},
  snapq(t){keys(t,[[.5,.4,{L:[.46,.95,.23,.6,-1,-.2,1.08],torso:[-.05,-.08,0]}],[.72,.07,{L:[.41,.83,.35,.6,-1,-.2,1.08],torso:[.07,-.18,0]}],[1.1,.3,{L:[.46,.96,.22,.6,-1,-.2,1.08],torso:[-.03,-.10,0]}]])},
  gems(t){keys(t,[[.8,.6,{L:[.41,.72,.36,.5,-1,-.1,1.1],torso:[.02,-.08,0],l:[.18,0,.02],r:[.18,0,-.02]}],[4.0,.5,{torso:[.12,-.10,0],body:[0,-.04,0]}],[4.2,.12,{L:[.50,1.20,.22,1,-.4,-.2,1.14],torso:[-.14,.06,0],body:[0,0,0]}]]);if(t>4.2)A.h[1][0].y+=.008*sin(t*34)*(1-ease((t-4.2)/1.4))},
  mama(t){const o=t>1.45&&t<4.6;keys(t,[[.85,.25,{torso:[-.06,0,0]}],[1.3,.2,{torso:[.02,0,0]}],[1.65,.3,{torso:[-.13,0,0]}],[4.85,.45,{torso:[0,0,0]}],[5.7,.6,{turn:[0,.55,0],torso:[0,.10,.10]}],[7.2,.7,{turn:[0,0,0],torso:[0,0,0]}]]);if(o)A.torso[2]+=.012*sin(t*31)},
  trip(t){const up=[.24,1.12,.22,1,.2,-.2,1.1],m=K.mid;if(t<.72){const w=sin(t*13);for(const s of [-1,1]){foot(s,s*.13,.072+.07*max(0,s*w),.10*s*cos(t*13));hand(s,s*.34,.14,.07-.12*s*cos(t*13),s,.1,-.3,1.05)}A.torso=[.05,0,0];return}
   const f=ease((t-.72)/.44),r=ease((t-3.3)/.8);if(r>=1){const q=clamp((t-4.1)/.7,0,1);if(q<1)DO.rise(q);else DO.dust(clamp((t-4.8)/1.4,0,1));return}
   A.raw=1;const k=f*f*(1-r),hop=sin(PI*clamp((t-.72)/.44,0,1))*.10,bump=t>1.16?.05*max(0,sin((t-1.16)*14))*Math.exp(-(t-1.16)*7):0;const th=1.44*k;A.turn=[th,0,.05*sin(t*20)*(t>1.16&&t<1.5?1:0)];A.body=[0,(look?.touch(th)||0)+.012*k+hop+bump-.2*r*r*(1-k),-m*k*.9];A.torso=[-.08*k,0,0];const o=t>2.35&&t<3.2?ease((t-2.35)/.2)*(1-ease((t-3.0)/.2)):0
   hand(1,lerp(.34,up[0]+.05,f),lerp(.2,up[1],f),up[2]-.34*o*0,1,.2,-.1,1.08);hand(-1,-lerp(.34,up[0]+.05,f),lerp(.2,up[1],f)-.10*o,up[2]-.32*o,-1,.2,-.3,1.08);for(const s of [-1,1])foot(s,s*.17,.072+(s>0?.06:0)*k+.2*r*r*(1-k),(s>0?-.10:-.02)*k,s*.3,.3,1);A.shut=t>1.05&&t<2.2?1:0},
  flame(t){const c=[.375,.27,.07,1,.25,-.35,1.12];keys(t,[[.4,.35,{L:c,R:[.05,.44,.44,1,-.5,.1,1.1],torso:[-.06,0,0],l:[.18,0,0],r:[.18,0,0]}],[3.1,.35,{L:[.40,.52,.20,1,0,-.3,1.14],R:[.40,.52,.20,1,0,-.3,1.14],torso:[-.24,0,0],body:[0,-.03,-.02]}],[3.3,.12,{torso:[.08,0,0],body:[0,-.05,.03]}],[4.75,.4,{L:c,R:c,torso:[-.08,0,0],body:[0,0,0]}]]);if(t<2.85){const j=abs(sin(t*7.5));A.body[1]+=.03*j;A.h[-1][0].z-=.05*j}else if(t<4.55)A.mouth=1},
  belly(t){const on=[.10,.29,.40,1,-.1,.3,1.12],off=[.24,.40,.56,1,-.1,.3,1.18];const n=(t-.62)/.24,u=k=>{const c=((n-k)%2+2)%2;return n>-.5&&n<11.6?1-abs(c-(c>1?2:0))*1.25:1},f=k=>{const w=clamp(u(k),0,1);return on.map((v,i)=>lerp(off[i],v,w))};keys(t,[[.4,.35,{torso:[-.10,0,0],l:[.18,0,0],r:[.18,0,0]}],[3.8,.4,{torso:[-.05,0,0],body:[0,0,0]}]]);const a=f(0),b=f(1);hand(1,a[0],a[1],a[2],a[3],a[4],a[5],a[6]);hand(-1,-b[0],b[1],b[2],-b[3],b[4],b[5],b[6]);if(n>0&&n<12.5){const w=n%1;A.jig=.045*sin(w*2*PI*1.5)*Math.exp(-w*2.6);A.torso[2]=.03*(Math.floor(n)%2?1:-1)}else if(t>3.6&&t<5.4){A.shut=1;A.mouth=1;A.body=[0,.015*abs(sin(t*18)),0]}},
  cocky(t){A.body=[0,-.06,0];A.torso=[0,-.16+.05*sin(t*2.2),.05*sin(t*2.2)];hand(1,.62,.66+.03*sin(t*4.4),.26,.3,-1,-.2);hand(-1,-.07,.36,.41,-1,.0,.45,1.3);for(const s of [-1,1])foot(s,s*.36,.132,s<0?.04:-.02,s*1,.2,.6)}}
 let cur=null,w=0,force=null,wink=2
 const q1=new T.Quaternion(),v1=V(),v2=V(),base={h:{},f:{}},bend={e:{},k:{},a:{}}
 /** a figure's arms and legs: loose bends of the walk first, then what the hands and feet have to hold, then the emote */
 function limbs(e){
  torso.updateMatrix();const inv=torso.matrix.clone().invert()
  for(const s of [-1,1]){
   const a=arms[s],g=A.h[s],b=base.h[s];a.elbow.setFromAxisAngle(X,-(bend.e[s]||0))
   if(b&&b[2]>.001){v1.copy(b[0]).sub(frog.position).applyMatrix4(inv).sub(shoulder(s));const k=K.reach;a.solve(v1,b[1],tmp,k);a.node.quaternion.slerp(tmp.s,b[2]);a.elbow.slerp(tmp.e,b[2]);a.node.scale.multiplyScalar(lerp(1,k,b[2]))}
   if(g){a.solve(g[0].clone().sub(shoulder(s)),g[1],tmp,g[2]);a.node.quaternion.slerp(tmp.s,e);a.elbow.slerp(tmp.e,e);a.node.scale.setScalar(lerp(a.node.scale.x,g[2],e))}else if(e>0)a.elbow.slerp(ONE,e);a.skin()
   const l=legs[s],f=A.f[s],h=base.f[s];l.elbow.setFromAxisAngle(X,bend.k[s]||0);l.end.setFromAxisAngle(X,bend.a[s]||0)
   if(h&&h[2]>.001){v1.copy(h[0]).sub(frog.position).sub(hip(s));l.solve(v1,h[1],tmp);l.node.quaternion.slerp(tmp.s,h[2]);l.elbow.slerp(tmp.e,h[2]);l.node.scale.y=lerp(l.node.scale.y,h[3]?max(1,tmp.far):1,h[2]);q1.copy(l.node.quaternion).invert();l.end.slerp(q1,h[2])}
   if(f){l.solve(f[0].clone().sub(hip(s)),f[1],tmp);l.node.quaternion.slerp(tmp.s,e);l.node.scale.y=lerp(l.node.scale.y,1,e);l.elbow.slerp(tmp.e,e);q1.copy(l.node.quaternion).invert();l.end.slerp(q1,e)}
   l.skin();b&&(b[2]=0);h&&(h[2]=0)}
 }
 /** robe, coat tails and sashes give way to the knees */
 function drapes(){
  const P=torso.userData.hem;if(P)P.value.set((api.seat||0)>.3&&!api.short?-K.J.back+.02:-9,.55-K.J.torso[1]);if(!rig.Skirt&&!rig.Coat)return;let up=0,dn=0;for(const s of [-1,1]){v2.set(0,-1,0).applyQuaternion(legs[s].node.quaternion);const a=Math.atan2(v2.z,-v2.y);up=max(up,a);dn=max(dn,-a)}
  const t=torso.rotation.x,q0=api.seat||0;if(rig.Skirt){const a=min(1.5,up*.98)+t*(up>.05?1:.3),h=rig.Skirt.userData.hem.value,w=a-t;rig.Skirt.rotation.x=-a;h.set(q0>.02||a>.5?K.thigh:9,-cos(w),-sin(w),lerp(1,.04,api.short||0))}if(rig.Coat){const q=api.seat||0,h=rig.Coat.userData.hem;rig.Coat.rotation.x=(min(1.2,max(dn*.9,(api.wind||0)*.5))-t*.4)*(1-q)-t*q
   if(h){const up=Math.cos(frog.rotation.x)*Math.cos(frog.rotation.z)>.6,y=frog.position.y+rig.Torso.position.y+rig.Coat.position.y*Math.cos(t);h.value=lerp(up&&!q?max(.12,y-.03):9,.13,ease(q*2.5));if(h.value>1.1)h.value=9}}}
 /** where the hand is, in the world */
 const tip=(s,out=V())=>{const a=arms[s];a.node.updateWorldMatrix(true,false);return a.node.localToWorld(out.copy(a.h).sub(a.e).applyQuaternion(a.elbow).add(a.e))}
 /** the same spot for hands and feet as in the poses, in the figure's own space */
 const at=(s,x,y,z)=>{const p=M?V(...M.hand(s,s*x,y,z)):V(s*x,y,z);torso.updateMatrix();return p.applyMatrix4(torso.matrix).multiply(frog.scale).applyEuler(frog.rotation).add(frog.position).toArray()},step=(s,x,y,z)=>{const p=M?M.foot(s,s*x,y+.072,z):[s*x,y+.072,z];return [p[0],p[1],p[2]]}
 const api={tip,at,step,list:all,girth,base,bend,look,voice:0,get now(){return cur?.p.k||null},get weight(){return w},arms,legs,
  start(k,o={}){const p=typeof k==='number'?all[k]:k==='snapq'?SHORT:all.find(q=>q.k===k);if(!p)return null;cur={p,t:0,o,out:false};return p},
  stop(){if(cur)cur.out=true},
  /** for one frame: a pose that is steered from outside, q = how far it has got */
  force(k,q,weight=1){force=[k,q,weight]},
  /** after the ordinary pose has been set: blends the emote over it */
  apply(dt){
   if(cur){cur.t+=dt;if(cur.t>cur.p.t&&cur.p.k!=='fly')cur.out=true;w=cur.out?max(0,w-dt/.28):min(1,w+dt/.24);if(cur.out&&!w)cur=null}
   const e=force?force[2]:ease(w),p=force?{k:force[0]}:cur?.p;clear();if(p)DO[p.k](force?force[1]:cur.t,force?{}:cur.o);if(api.voice>0&&p)A.mouth=max(A.mouth,api.voice>.3?api.voice:0);if(force){cur=null;w=0;force=null}
   if(!look)for(const s of [-1,1]){
    const a=arms[s],g=A.h[s];if(g){a.solve(g[0].clone().sub(shoulder(s)),g[1],tmp,g[2]);a.node.quaternion.slerp(tmp.s,e);a.elbow.slerpQuaternions(ONE,tmp.e,e)}else a.elbow.identity();if(e>0&&g)a.node.scale.setScalar(lerp(1,g[2],e));a.skin()
    const l=legs[s],f=A.f[s];if(f){l.solve(f[0].clone().sub(hip(s)),f[1],tmp);l.node.quaternion.slerp(tmp.s,e);l.node.scale.y=lerp(l.node.scale.y,1,e);l.elbow.slerpQuaternions(ONE,tmp.e,e);l.end.copy(l.node.quaternion).invert();l.end.slerp(ONE,1-e)}else{l.elbow.identity();l.end.identity()}l.skin()}
   else limbs(e)
   if(e>0){const m=A.raw?1:r;frog.position.x+=A.body[0]*e*m;frog.position.y+=A.body[1]*e*m;frog.position.z+=A.body[2]*e*m;frog.rotation.x+=A.turn[0]*e;frog.rotation.y+=A.turn[1]*e;frog.rotation.z+=A.turn[2]*e;torso.rotation.set(lerp(torso.rotation.x,A.torso[0],e),lerp(torso.rotation.y,A.torso[1],e),lerp(torso.rotation.z,A.torso[2],e))}
   {const j=A.jig*e;torso.scale.x=1+j;torso.scale.z=1+j*1.3}
   if((wink-=dt)<-.13)wink=1.8+Math.random()*4.2;const nap=wink<0?1:0
   if(look){const sh=A.shut*e>=.8||A.lid*e>.55&&sin((cur?.t||0)*.9)>.55||nap;for(const q of look.lids)q.visible=!!sh;const talk=A.mouth*e>.3||api.talk>0;api.talk=max(0,(api.talk||0)-dt);const k=talk&&(A.mouth*e>.3||sin(api.talk*19)>-.35);for(const q of look.mouths)q.visible=!!k;if(look.alive){const F=look.alive,glee=A.mouth*e>.3&&sh;F.eyes.visible=!glee;F.eyes.scale.y=sh?.14:1;if(F.glee)F.glee.visible=glee;F.lips.scale.y=k?1.12:talk?.5:1;if(F.say)F.say.visible=false;if(F.bag)F.bag.visible=!(api.seat>.02)&&!(p?.k==='fly'&&e>.05)&&v2.set(0,0,-1).applyQuaternion(frog.quaternion).y>-.72}drapes()}
   eyes.forEach(q=>q.visible=!(A.shut*e>=.8));face.visible=!look&&(e>0||nap>0);const shut=max(A.shut*e,0),lid=max(A.lid*e,shut,nap)
   if(face.visible){for(const q of lids){q.visible=lid>.03&&shut<.8;q.rotation.x=lerp(-1.5,.98,lid)}lines.forEach(q=>q.visible=shut>=.8);balls.forEach(q=>q.visible=shut>=.8);for(const q of cheeks){q.visible=A.puff*e>.02;q.scale.setScalar(max(.01,A.puff*e))}mouth.visible=tongue.visible=A.mouth*e>.3;mouth.scale.y=.042*A.mouth*e*(1+.18*sin((cur?.t||0)*21))}
   for(const [o,y] of smile){o.visible=!(A.mouth*e>.3);o.position.y=y+A.frown*e*(.004-3.6*o.position.x*o.position.x*1.7)}
   const on={wings:p?.k==='fly',finger:!look&&p?.k==='shh'&&e>.75,radio:p?.k==='pilot'&&e>.35}
   if(on.radio){const g=radio();torso.updateWorldMatrix(true,false);tip(1,v1);tip(-1,v2);torso.worldToLocal(v1.add(v2).multiplyScalar(.5));g.position.set(v1.x,v1.y+.012,v1.z+.022);g.scale.setScalar(clamp(K.H/1.35,.8,1.15))}
   if(on.wings){const g=wings();g.scale.setScalar(max(.01,e));for(const f of g.children)f.rotation.set(0,-f.userData.s*(.35+(A.flap||0)),0)}
   if(on.finger){const f=finger();f.position.set(-.006,.728,.222);f.rotation.set(-.1,0,-.05)}
   for(const k in made){const v=!!on[k]&&e>.02;made[k].visible=v}
   tag(p||{},!!p?.tag&&e>.5&&(cur?.t||0)>(p.at||0),p?.k==='fly'?frog.position.y+.62:p?.low||.5)
   return e>0}}
 return api
}
