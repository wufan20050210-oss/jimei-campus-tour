// What happens when somebody misbehaves on campus: bombs with a fuse, vehicles taken from their drivers, and the campus guards who come after him.
import * as T from 'three'
import {GUARD,LOOK} from './body.mjs'
import {pursuit} from './pursuit.mjs'
import {guns} from './guns.mjs'
const {PI,sin,cos,abs,max,min,hypot,exp,atan2,sqrt,random}=Math,wrap=a=>atan2(sin(a),cos(a)),clamp=(v,a,b)=>max(a,min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)}
export function street(E){ // E: S, scene, people, coach, racks, rk, wheel, block, ground, blast, msg, hud, tone, noise, thud, air, sub, line, mobile, bust(kind)
 const {S,people,coach,racks,rk,wheel,block,ground,msg,tone,noise,mobile}=E,root=new T.Group();E.scene.add(root)
 // ---- bombs -------------------------------------------------------------------------------------------------
 const FUSE=3,G=15,R=.105,live=[]
 const shell=new T.SphereGeometry(R,20,14),iron=new T.MeshStandardMaterial({color:0x23282b,roughness:.35,metalness:.55}),band=new T.TorusGeometry(R*1.005,.013,8,28),red=new T.MeshStandardMaterial({color:0xc23b26,roughness:.5}),capG=new T.CylinderGeometry(.026,.032,.045,12),bulbG=new T.SphereGeometry(.02,10,8)
 const digits={},digit=n=>digits[n]??=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.beginPath();g.arc(64,64,56,0,7);g.fillStyle='rgba(20,24,26,.82)';g.fill();g.lineWidth=7;g.strokeStyle='#ff5a3a';g.stroke();g.fillStyle='#fff';g.font='800 78px "PingFang SC",sans-serif';g.textAlign='center';g.fillText(n,64,92);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 function bomb(){const g=new T.Group(),a=new T.Mesh(shell,iron),b=new T.Mesh(band,red),c=new T.Mesh(capG,red),d=new T.Mesh(bulbG,new T.MeshBasicMaterial({color:0xff4a2a}));c.position.y=R+.018;d.position.y=R+.05;b.rotation.x=PI/2;a.castShadow=true;g.add(a,b,c,d);const s=new T.Sprite(new T.SpriteMaterial({map:digit(3),transparent:true,depthTest:false}));s.scale.setScalar(.3);s.renderOrder=9;root.add(s);root.add(g);return {g,d,s}}
 // the arc is shown while the button is held
 const DOTS=26,dots=new T.InstancedMesh(new T.SphereGeometry(.035,8,6),new T.MeshBasicMaterial({color:0xfff3d2,transparent:true,opacity:.85,depthWrite:false}),DOTS),aimRing=new T.Mesh(new T.RingGeometry(.34,.44,36).rotateX(-PI/2),new T.MeshBasicMaterial({color:0xff6a3c,transparent:true,opacity:.9,depthWrite:false,side:T.DoubleSide})),tmp=new T.Object3D();dots.frustumCulled=false;dots.visible=aimRing.visible=false;root.add(dots,aimRing)
 const hand=()=>{const y=S.yaw,s=sin(y),c=cos(y),up=(S.view===1?E.eye()-.1:S.gh+E.high()*.86+(S.air?.h||0));return [S.x+s*.38+c*.24,S.y+c*.38-s*.24,up]}
 const cast=()=>{const k=clamp((S.wind.t-.12)/.95,0,1),v=8.5+10.5*k,e=clamp(.52-S.pitch*.9,-.35,1.2),y=S.yaw,bx=S.drive?S.drive.vx:S.bike?S.v*sin(S.head):S.vx,by=S.drive?S.drive.vy:S.bike?S.v*cos(S.head):S.vy;return [sin(y)*cos(e)*v+bx*.8,cos(y)*cos(e)*v+by*.8,sin(e)*v]}
 /** one step of a flying ball; true when it touched something */
 function fly(b,dt,trial){
  b.vz-=G*dt;let touch=false;const h=max(0,b.z-R),g0=b.g_??0
  for(const [k,v] of [['x','vx'],['y','vy']]){const nx=k==='x'?b.x+b.vx*dt:b.x,ny=k==='y'?b.y+b.vy*dt:b.y;if(dry(nx,ny,R,h)&&!dry(b.x,b.y,R,h)){b[v]*=-.42;touch=true;if(!trial)knockSound(b)}else{b.x=nx;b.y=ny}}
  b.z+=b.vz*dt;const g=b.g_=ground(b.x,b.y,min(b.z,g0+1.2))+R;if(b.z<g){b.z=g;touch=true;if(!trial&&b.vz<-1.2)knockSound(b);b.vz=b.vz<-1.6?-b.vz*.36:0;const f=b.vz?.72:exp(-2.6*dt);b.vx*=f;b.vy*=f}
  return touch}
 const dry=(x,y,r,h)=>(block.dry||block)(x,y,r,false,h)
 const knockSound=b=>{const k=clamp(1-hypot(b.x-S.x,b.y-S.y)/30,0,1)*min(1,hypot(b.vx,b.vy,b.vz)/8);if(k>.05){tone(520,210,.06,.09*k,'triangle');tone(1900,900,.03,.03*k,'square')}}
 function preview(){const o=hand(),v=cast(),b={x:o[0],y:o[1],z:o[2],vx:v[0],vy:v[1],vz:v[2],g_:S.fl||0};let n=0,end=null;for(let i=0;i<150&&!end;i++){if(fly(b,1/60,true))end=[b.x,b.y,b.g_-R];if(i%4===2&&n<DOTS){tmp.position.set(b.x,b.z,-b.y);tmp.scale.setScalar(1-.55*n/DOTS);tmp.updateMatrix();dots.setMatrixAt(n++,tmp.matrix)}}dots.count=n;dots.instanceMatrix.needsUpdate=true;dots.visible=true;aimRing.visible=!!end;if(end){aimRing.position.set(end[0],end[2]+.03,-end[1]);aimRing.rotation.y+=.02}}
 const can=()=>!S.home&&!S.popup&&!S.loading&&!S.fall&&!S.swim&&!S.scan&&!S.auto&&!S.fly&&S.view!==2&&!S.jack&&!S.down
 function wind(){if(S.room)return msg('楼里不能扔炸弹');if(!can()||S.wind||live.length>=6)return;if(S.armed)E.disarm();S.wind={t:0}}
 function toss(){const w=S.wind;if(!w)return;dots.visible=aimRing.visible=false;if(!can()){S.wind=null;return}const o=hand(),v=cast(),b={...bomb(),x:o[0],y:o[1],z:o[2],vx:v[0],vy:v[1],vz:v[2],t:0,beep:0,g_:S.fl||0,turn:[random()*6,random()*6]};S.wind=null;S.toss={t:0};if(dry(b.x,b.y,R,max(0,b.z-R))){b.x=S.x;b.y=S.y}live.push(b);noise(.12,.07,1800,500);if(!S.told6){S.told6=true;msg('炸弹扔出去了 · 三秒后爆炸，离远一点')}}
 function drop(b){root.remove(b.g,b.s);b.d.material.dispose();b.s.material.dispose()}
 function bombs(dt){
  if(S.wind){S.wind.t+=dt;if(!can()){S.wind=null;dots.visible=aimRing.visible=false}else if(S.wind.t>.16)preview()}
  if(S.toss&&(S.toss.t+=dt)>.42)S.toss=null
  for(let i=live.length;i--;){const b=live[i];b.t+=dt
   if(b.on){const c=b.on,s=sin(c.h),k=cos(c.h);b.x=c.x+b.u*k+b.v*s;b.y=c.y-b.u*s+b.v*k;b.z=ground(c.x,c.y)+c.z+b.w;if(c.off_&&!c.live)b.on=null}
   else{fly(b,dt);const c=coach.hit(b.x,b.y,b.z);if(c&&b.t>.12&&c!==S.drive){[b.u,b.v]=coach.loc(c,b.x,b.y);b.w=b.z-ground(c.x,c.y);b.on=c;tone(900,500,.08,.08,'square')}
    for(const n of people.list)if(n.outer.visible&&n.state==='walk'&&hypot(n.x-b.x,n.y-b.y)<.3&&b.z<1.6&&hypot(b.vx,b.vy)>3){b.vx*=-.3;b.vy*=-.3;people.hurt(n,-b.vx,-b.vy,'body',.4);break}}
   const left=FUSE-b.t,d=hypot(b.x-S.x,b.y-S.y);b.g.position.set(b.x,b.z,-b.y);if(!b.on){b.g.rotation.x+=hypot(b.vx,b.vy)*dt*4;b.g.rotation.z+=b.vx*dt*3}
   const pulse=(b.beep-=dt)<0;if(pulse){b.beep=left>1.5?.5:left>.7?.24:.1;const k=clamp(1-d/45,.08,1);tone(left>1?1250:1700,left>1?1240:1690,.05,.09*k,'square');b.lit=.08}
   b.lit=(b.lit||0)-dt;b.d.scale.setScalar(b.lit>0?2.1:1);b.d.material.color.setHex(b.lit>0?0xffd0a0:0x8a1c10);const n=max(1,Math.ceil(left));if(n!==b.n){b.n=n;b.s.material.map=digit(n)}b.s.position.set(b.x,b.z+.42+.04*sin(b.t*9),-b.y);b.s.scale.setScalar(clamp(.2+d*.012,.24,.7)*(1+.18*max(0,b.lit/.08)))
   if(!b.warned&&left<1.7){b.warned=true;people.scare(b.x,b.y,11,true)}
   if(left<=0){live.splice(i,1);drop(b);E.blast(b.x,b.z+.1,-b.y,b.on?null:E.wallBy(b.x,b.z+.35,-b.y),1.18);heat(1.1)}
  }}
 // ---- taking a vehicle --------------------------------------------------------------------------------------
 /** what is within reach here: a cyclist, or a vehicle */
 function prey(){if(!can()||S.bus||S.bike||S.room||S.fl>=3||S.air)return null;const n=people.rider(S.x,S.y,3.6),b=coach.jackable(S.x,S.y,3.4);if(n&&(!b||n.d<2.6))return {n};return b?{b}:null}
 function jack(){const q=prey();if(!q)return msg('身边没有能抢的车 · 靠近小白公交或骑车的人');if(S.armed)E.disarm();S.punch=null;S.wind=null;S.jack={...q,t:0,phase:'run',slow:0};tone(300,620,.1,.06,'triangle');if(q.b&&q.b.v>2&&!q.b.free)E.screech(.7)}
 function seizing(dt){ // runs there, pulls the other one off, gets in
  const j=S.jack;j.t+=dt;if(S.fall||S.swim){S.jack=null;return}
  if(j.phase==='run'){
   let to,aim;if(j.b){if(!j.b.free)j.b.grab=.5;const b=j.b,[u,v]=coach.loc(b,S.x,S.y),d=coach.door(b,(x,y)=>!block(x,y,.3,false,S.fl||0),j.side??=u<0?-1:1);if(!d||j.t>3.4){S.jack=null;return msg('没够着')}to=[d.x,d.y];
    // round the front or the back of it, never through it
    const k=d.u<0?-1:1,W=b.W/2+.4,L=b.L/2+.42,way=u*k>W-.12?null:abs(v)>L-.12?[k*(W+.08),v]:[u,(v>-.3?1:-1)*(L+.06)];if(way&&abs(v-d.v)+abs(u-d.u)>.35){const s=sin(b.h),c=cos(b.h);to=[b.x+way[0]*c+way[1]*s,b.y-way[0]*s+way[1]*c];j.round=true}else j.round=false
    const s=coach.seat(j.b,1);aim=atan2(s[0]-S.x,s[1]-S.y)}
   else{const n=j.n;n.grab=.6;if(n.state!=='walk'||!n.bike?.visible||j.t>2.4){S.jack=null;return}const a=atan2(S.x-n.x,S.y-n.y);to=[n.x+sin(a)*.72,n.y+cos(a)*.72];aim=a+PI}
   const dx=to[0]-S.x,dy=to[1]-S.y,d=hypot(dx,dy),v=min(6.2,j.round?6.2:d*7);if(d>.16){E.advance(dx/d*min(d,v*dt),dy/d*min(d,v*dt),.28);S.v=v;S.vx=dx/d*v;S.vy=dy/d*v}else S.v=S.vx=S.vy=0
   E.turn(d>.5?atan2(dx,dy):aim,dt);j.aim=aim;const still=j.b?abs(j.b.v)<.5:(j.n.v_||0)<.5;if(!j.round&&d<(j.t>1.4?.7:.3)&&still){j.phase='pull';j.t=0;S.v=S.vx=S.vy=0}
   return}
  S.v=S.vx=S.vy=0;E.turn(j.aim,dt)
  if(j.phase==='pull'){S.pull=ease(j.t/.16)*(1-ease((j.t-.34)/.2))
   if(!j.done&&j.t>.26){j.done=true;E.thud(.7);noise(.1,.1,1500,300)
    if(j.b){const b=j.b,had=coach.evict(b),out=coach.empty(b);if(had){const n=people.hire({role:'owner',car:b,look:had.look,tone:had.tone,x:had.x,y:had.y,h:b.h});if(n){n.z=.22;const s=atan2(S.x-had.x,S.y-had.y);people.knock(n,sin(s+.5),cos(s+.5),.55,'mine',.3)}S.hold=.05;people.scare(S.x,S.y,14);heat(b.patrol?2:1.1)}
     out.forEach((o,i)=>{const c=cos(b.h),s=sin(b.h),x=o.x+o.side*c*.75,y=o.y-o.side*s*.75;if(!block(x,y,.32,false,0)){const n=people.hire({role:'away',look:o.look,tone:o.tone,x,y,h:b.h+o.side*PI/2});if(n)people.say(n,people.line('jump'),2)}})}
    else{const n=j.n,c=people.unseat(n,0,0,true);j.cart=c;people.knock(n,sin(j.aim),cos(j.aim),.7,'mine',.2);S.hold=.05;people.scare(S.x,S.y,12);heat(.8)}}
   if(j.t>.5){S.pull=0;S.jack=null;if(j.b)E.getIn(j.b);else if(j.cart)E.mount(j.cart)}}
 }
 // ---- at the wheel ------------------------------------------------------------------------------------------
 const feel={grip:1,tree(x,y,h){if(!E.ram(x,y,h))return false;return true},smoke(x,y,k){rk.haze(x,ground(x,y),-y,k)},scrape(x,y){rk.sparks(x,.55,-y,3);noise(.05,.05,3800,1500)},
  bang(v,x,y,what){const k=clamp(v/14,0,1);if(S.clang>0)return;S.clang=.16;E.thud(.35+k);noise(.16+.2*k,.12+.35*k,2600+2000*k,260);if(k>.3){tone(1900,700,.12,.06*k,'square');tone(2700,1200,.2,.03*k,'triangle',.03)}rk.sparks(x,.5,-y,4+14*k|0,S.drive?-S.drive.vx*.3:0,S.drive?S.drive.vy*.3:0);if(k>.25)for(let i=0;i<4*k+1;i++)rk.haze(x,.2,-y,.8,0xb9b2a6);S.shake=max(S.shake,.3+.7*k);if(k>.35)S.hold=.03
   if(what==='court'&&E.now()-(S.warned||-9)>2.5){S.warned=E.now();msg('操场里不能开车')}else if(what==='edge')E.border();if(v>7&&what!=='tree'&&S.drive&&random()<.6)people.scare(x,y,12)}}
 function steering(dt){
  const b=S.drive,K=S.keys,go=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-S.joy[1],-1,1),turn=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+S.joy[0],-1,1)*(b.v<-.3?1:1),hand=!!(K.Space||S.brake),was=b.h
  const w=E.weather();feel.grip=1-.38*w.wet-.62*w.snow;wheel.step(b,b.burn>0?dt:dt,{go:b.dead?0:go,turn,hand,top:E.pace()*(K.ShiftLeft||K.ShiftRight?1.25:1)},feel)
  S.head=b.h;[S.x,S.y]=coach.seat(b,1);S.v=abs(b.v);S.vx=S.vy=S.lean=0;S.steer=b.wheel||0;S.stride=0;E.follow(wrap(b.h-was),dt);E.face(b.h);coach.box(b)
  if(b.slip>3&&abs(b.v)>3)E.squeal(min(1,b.slip/7));else E.squeal(0)
  // people, bicycles, barriers
  const v=hypot(b.vx,b.vy);for(const n of people.list){if(!n.outer.visible||n.state==='fly'||n.state==='gone'||n.state==='down')continue;if(abs(n.x-b.x)>4||abs(n.y-b.y)>4)continue;const [u,q]=coach.loc(b,n.x,n.y),W=b.W/2+.27,L=b.L/2+.27;if(abs(u)>W||abs(q)>L)continue;const s=sin(b.h),c=cos(b.h)
   if(v>2.3){const side=clamp(u/W,-1,1);people.knock(n,b.vx/v+c*side*.55,b.vy/v-s*side*.55,.6+v*.095,'car',v*.09);E.thud(.6+v*.04);noise(.08,.16,900,200);S.shake=max(S.shake,.4);b.vx*=.94;b.vy*=.94;heat(.55);people.scare(n.x,n.y,16)}
   else{const m=W-abs(u)<L-abs(q)?[(u<0?-W:W)-u,0]:[0,(q<0?-L:L)-q],x=n.x+m[0]*c+m[1]*s,y=n.y-m[0]*s+m[1]*c;if(!block(x,y,.28)){n.x=x;n.y=y;if(n.kind!=='extra'){n.shift+=m[0]}}n.touch=.3}}
  if(v>1.2)racks.shove((x,y,r)=>{if(abs(x-b.x)>4||abs(y-b.y)>4)return null;const [u,q]=coach.loc(b,x,y),W=b.W/2+r,L=b.L/2+r;if(abs(u)>=W||abs(q)>=L)return null;const o=racks.list.find(o=>o.mode!=='ride'&&hypot(o.x-x,o.y-y)<.8);if(o&&!(abs(o.vx)>1)){racks.fling(o,b.vx*.75,b.vy*.75,u<0?1:-1);tone(1900,600,.1,.05,'square');b.vx*=.95;b.vy*=.95}const s=sin(b.h),c=cos(b.h),m=W-abs(u)<L-abs(q)?[(u<0?-W:W)-u,0]:[0,(q<0?-L:L)-q];return [x+m[0]*c+m[1]*s,y-m[0]*s+m[1]*c]})
  E.gates(b);if(b.burn>0&&!S.hot){S.hot=true;msg('车着火了 · 快跳车！')}if(!b.burn)S.hot=false
  S.crumb=(S.crumb||0)-dt
 }
 // ---- the guards --------------------------------------------------------------------------------------------
 const law=pursuit(E.level),crumbs=[],patrol=coach.list.find(b=>b.patrol)
 function heat(v){if(!law.on||S.down||law.phase==='win')return;law.hot=7;const was=law.stars;law.heat=min(5.5,law.heat+v);law.lost=0;law.stars=law.boss||law.phase==='arrival'?5:clamp(Math.floor(law.heat-.35),0,mobile?4:5);if(law.stars>was){law.begin();law.ding=1.2;for(const d of [0,.14])tone(620,940,.13,.07,'triangle',d);if(!was)msg('保安盯上你了 · 甩开他们，或者躲一会儿');E.hud()}}
 function retire(){
  if(patrol&&S.drive!==patrol&&!patrol.free){patrol.live=false;patrol.siren=false;patrol.g.visible=false;patrol.dyn.on=false;patrol.off_=true}
  E.siren(0)
 }
 function calm(){
  arms.reset()
  for(const n of people.list)if(n.role==='law')people.dismiss(n)
  law.reset();crumbs.length=0;retire()
 }
 const arms=guns({...E,law})
 people.onRage=()=>{msg('队长进入第二阶段 · 当心三连射');tone(148,76,.5,.12,'triangle');E.hud()}
 people.onDefeat=n=>{
  if(!law.on||S.down||law.phase==='win')return
  if(n.kind==='guard'){
   if(law.phase==='idle'||law.phase==='wave')heat(law.stars?.7:2.4)
   return
  }
  if(!law.defeat(n))return
  if(law.phase==='win'){
   arms.reset();retire();law.heat=law.stars=law.grab=law.held=law.boom=law.hot=0
   msg('挑战成功 · 保安队长已被击败');chime();E.hud();return
  }
  if(law.phase==='arrival'){
   arms.reset();retire();law.stars=5
   msg('追兵已清空 · 队长即将抵达');tone(145,76,.65,.1,'triangle');E.hud();return
  }
  heat(.7);law.wait=max(law.wait,.85)
 }
 const uniform={...GUARD,captain:true,size:1.42,pants:0x182232}
 function enlist(q,boss=false){
  if(!q||(!boss&&!law.reserve))return null
  const [x,y]=q
  const n=people.hire({role:'law',look:boss?uniform:GUARD,boss,hp:boss?law.rules.hp:3,x,y,h:atan2(S.x-x,S.y-y),say:boss?'轮到我了！':law.crew.length?null:'站住！'})
  if(!n)return null
  n.d=hypot(S.x-x,S.y-y);law.crew.push(n)
  if(boss){
   law.boss=n;law.phase='boss';law.hot=0;law.lost=0;law.stars=5
   msg('保安队长到场 · 当心连射');tone(98,154,.42,.13,'triangle');E.hud()
  }
  return n
 }
 /** a spot some way off, on ground he has walked over or on the road, out of the picture if possible */
 function spot(boss=false){
  const r=boss?.54:.39
  // Try unobstructed approaches first. Avoid spawning a squad inside one another.
  const valid=(x,y)=>!block(x,y,r,false,0)&&!people.list.some(n=>n.hp>0&&hypot(n.x-x,n.y-y)<1.6)
  const phi=S.yaw+(boss?0:PI+random()*.65)
  // Keep the entrance in the field of view if there is a clear path.
  const angles=boss?[.19,-.19,0,.33,-.33,.49,-.49,.64,-.64,1,-1,1.35,-1.35,1.82,-1.82,2.31,-2.31,2.78,-2.78,PI]:null
  for(const pass of (boss?[0,1]:[1]))for(const d of (boss?[12,14,10,8,6,5]:[20,25,16,12,8,5])){
   for(let i=boss&&pass?7:0;i<(boss?(pass?angles.length:7):16);i++){
    const a=phi+(boss?angles[i]:2.4*i),dx=sin(a),dy=cos(a),x=S.x+d*dx,y=S.y+d*dy
    if(!valid(x,y))continue
    let open=true
    for(let j=S.drive?Math.max(2,S.drive.W/2+.6):1;j<d;j+=.6)if(block(S.x+dx*j,S.y+dy*j,.28,false,0)){open=false;break}
    if(open)return [x,y]
   }
  }
  for(let j=crumbs.length;j--;){
   const [x,y]=crumbs[j],d=hypot(x-S.x,y-S.y)
   if(d>=5&&d<=26&&valid(x,y))return [x,y]
  }
  return null
 }
 function police(dt){
  if(law.phase==='win'){if((law.delay-=dt)<=0)calm();return}
  if(S.view===2||S.room||S.fl>=3||S.down){E.siren(0);return}
  if(law.phase==='arrival'){
   if(!S.fly&&!S.swim&&!S.bus&&(law.delay-=dt)<=0&&!enlist(spot(true),true)){
    law.delay=.55
    if(!law.seen){law.seen=1;msg('移到开阔处，等待队长到场')}
   }
   return
  }
  const last=crumbs.at(-1);if(!last||hypot(last[0]-S.x,last[1]-S.y)>1.6){if(last&&hypot(last[0]-S.x,last[1]-S.y)>9)crumbs.length=0;if(!S.fly&&!S.swim)crumbs.push([S.x,S.y,!!S.drive||!!S.bike]);if(crumbs.length>90)crumbs.shift()}
  law.ding=max(0,(law.ding||0)-dt);const st=law.stars;if(!st){law.heat=max(0,law.heat-dt*.03);E.siren(0);if(patrol&&patrol.live&&patrol.d>70)calm();return}
  let near=1e9
  for(let i=law.crew.length;i--;){
   const n=law.crew[i]
   if(n.role!=='law'||n.state==='gone'||n.outAt||!n.boss&&n.d>75){
    law.crew.splice(i,1)
    if(n.role==='law'&&!n.outAt)people.dismiss(n)
    continue
   }
   near=min(near,n.d)
   // A wall or a closed gate can split two paths. Do not strand a required
   // responder forever. Re-enter out of sight, preserving their health.
   if(n.state==='chase'&&!n.aim&&!n.ice&&!n.snap&&n.d>3&&n.d<30&&!S.fly&&!S.swim){
    if(n.d<(n.best??Infinity)-1){n.best=n.d;n.stalled=0}
    else if((n.stalled+=dt)>7){
     const dx=S.x-n.x,dy=S.y-n.y
     if(E.ray(n.x,n.y,n.fz+1,dx/n.d,dy/n.d,0,n.d-.5)){
      const p=spot(false)
      if(p){[n.x,n.y]=p;n.fz=ground(n.x,n.y);n.h=atan2(S.x-n.x,S.y-n.y);n.see=false;n.lookT=0}
     }
     n.stalled=0;n.best=Infinity
    }
   }else n.stalled=0
  }
  if(patrol?.live)near=min(near,patrol.d)
  if(near<(S.drive?38:27))law.lost=0;else law.lost+=dt
  if(law.lost>8+st*1.6){msg('甩掉保安了');chime();calm();return E.hud()}
  const want=min(mobile?2:3,st+1)
  law.wait-=dt
  if(law.reserve&&law.crew.length<want&&law.wait<=0&&law.lost<5&&!S.fly&&!S.swim&&!S.bus){
   law.wait=enlist(spot())?1.55:.55
  }
  // on wheels
  if(law.phase==='wave'&&patrol&&(st>=2||S.drive)&&!patrol.free&&S.drive!==patrol){if(!patrol.live&&law.lost<4&&(law.pw=(law.pw??2)-dt)<0){law.pw=1;const q=lane();if(q)Object.assign(patrol,{live:true,off_:false,siren:true,x:q[0],y:q[1],h:q[2],vx:0,vy:0,v:0,z:0,hp:100,stuck:0,back:0,told:false}),patrol.dyn.on=true,patrol.driver.g.visible=true}
   if(patrol.live)chase(patrol,dt)}
  E.siren(patrol?.live&&patrol.siren?clamp(1-patrol.d/75,0,1):0)
  if(law.held>0)law.held-=dt;else law.grab=max(0,law.grab-dt*.8)
  if(S.drive&&patrol?.live&&patrol.d<5.2&&abs(S.drive.v)<1.2){law.grab+=dt*.42;law.held=.2;if(law.grab>1)E.bust('law')}
 }
 const chime=()=>{tone(660,880,.12,.06,'triangle');tone(990,1320,.2,.05,'triangle',.11)}
 /** a place on the road for the patrol car, with its heading */
 function lane(){for(let i=0;i<60;i++){const s=random()*coach.length,[x,y]=coach.at(s),d=hypot(x-S.x,y-S.y);if(d<42||d>78)continue;if(abs(wrap(atan2(x-S.x,y-S.y)-S.yaw))<.9&&i<40)continue;const [u,v]=coach.at(s+3),h=atan2(u-x,v-y);if(!wheel.fits(patrol,x,y,h)&&!coach.list.some(o=>o!==patrol&&!o.off_&&hypot(o.x-x,o.y-y)<9))return [x,y,h]}return null}
 let near_=null,nearT=0
 const onLine=(x,y)=>{let b=0,bd=1e9;for(let s=0;s<coach.length;s+=4){const [u,v]=coach.at(s),d=hypot(u-x,v-y);if(d<bd){bd=d;b=s}}return [b,bd]}
 function chase(b,dt){ // drives along the road towards him, or in his tracks
  const d=hypot(S.x-b.x,S.y-b.y);b.d=d;b.stuck=b.stuck||0;if((b.think=(b.think||0)-dt)<0){b.think=.5;b.me=onLine(b.x,b.y);b.him=onLine(S.x,S.y)}
  let tx=S.x,ty=S.y,go=1,stop=false;const [ms,md]=b.me,[hs,hd]=b.him,fwd=coach.gap(ms,hs),way=fwd<coach.length/2?1:-1,left=min(fwd,coach.length-fwd)
  if(d>13||!S.drive&&d>9){const back=crumbs.findIndex(c=>hypot(c[0]-b.x,c[1]-b.y)<5);if(S.drive&&back>=0){const c=crumbs[min(crumbs.length-1,back+4)];tx=c[0];ty=c[1]}else if(left>7){const a=coach.at(ms+way*(md>4?3:7)),q=coach.at(ms+way*(md>4?4:8)),l=hypot(q[0]-a[0],q[1]-a[1])||1;tx=a[0]+(q[1]-a[1])/l*(way<0?1.6:0);ty=a[1]-(q[0]-a[0])/l*(way<0?1.6:0)}else if(hd>7)stop=true}
  else if(!S.drive)stop=true
  const a=wrap(atan2(tx-b.x,ty-b.y)-b.h);if(b.back>0){b.back-=dt;go=-1}else if(stop)go=0;else if(abs(a)>1.9){go=-.8}else go=clamp(1.15-abs(a)*.9,.25,1)
  wheel.step(b,dt,{go:stop&&abs(b.v)>.5?-sign(b.v):go,turn:clamp((go<0?-a:a)*2.2,-1,1),hand:false,top:min(9.5+law.stars*1.6,S.drive?99:12)},{...feel,tree:()=>false,bang(){},scrape(){}})
  if(abs(b.v)<.7&&!stop){b.stuck+=dt;if(b.stuck>1.1&&b.back<=0){b.back=1.1;b.stuck=0;b.tries=(b.tries||0)+1;if(b.tries>4&&d>30){calm_();return}}}else b.stuck=0
  if(stop&&abs(b.v)<.6&&!b.told&&d<34){b.told=true;const o=coach.door(b,(x,y)=>!block(x,y,.3,false,0));if(o&&law.crew.length<(mobile?2:3)&&enlist([o.x,o.y]))b.driver.g.visible=false}
 }
 const sign=v=>v>0?1:v<0?-1:0,calm_=()=>{patrol.live=false;patrol.off_=true;patrol.siren=false;patrol.dyn.on=false;patrol.g.visible=false;patrol.tries=0;law.pw=4}
 const api={law,challenge(){if(!can()||S.air||S.bike||S.drive||S.bus||S.room||S.fl>=3||!law.on||law.phase!=='idle')return false;heat(3.5);return true},live,crumbs,wind,toss,prey,jack,steering,seizing,heat,calm,patrol,feel,
  seize(n,dt){if(S.fall||S.down||S.air?.h>.3)return;law.held=.15;law.grab+=dt*law.rules.speed/1.7;if(!S.gripped||E.now()-S.gripped>3){S.gripped=E.now();msg('被抓住了 · 跑开或者还手')}S.vx*=.9;S.vy*=.9;if(law.grab>1)E.bust('law')},
  clear(){for(const b of live)drop(b);live.length=0;S.wind=S.toss=S.jack=null;S.pull=0;dots.visible=aimRing.visible=false;crumbs.length=0;calm();for(const b of coach.list)if(b.free&&!b.patrol){b.d=999;coach.home(b,{x:S.x,y:S.y})}if(patrol){patrol.free=false;patrol.rider=false;patrol.off_=true;patrol.dyn.on=false}},
  update(dt){S.clang=max(0,(S.clang||0)-dt);bombs(dt);police(dt);arms.update(dt)},place:dt=>arms.place(dt),arms}
 return api
}
