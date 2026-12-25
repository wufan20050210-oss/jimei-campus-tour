// The guards' last resort. When somebody goes on blowing things up they shout first, then draw, and shoot at whoever keeps running or keeps his launcher up.
// Whoever stops and stands still is only arrested. Bright tracers, stars and stagger - nothing else.
import * as T from 'three'
const {PI,sin,cos,abs,max,min,hypot,atan2,random}=Math
export function guns(E){ // E: S, scene, people, coach, rk, law, mobile, msg, tone, noise, sub, ray(x,y,z,u,v,w,far), trunk(x,y,u,v,far), high(), struck(n,u,v,damage)
 const {S,people,law,mobile,msg,tone,noise,rk}=E,root=new T.Group(),o_=new T.Vector3();E.scene.add(root)
 // ---- what one sees
 const steel=new T.MeshStandardMaterial({color:0x2b3036,roughness:.38,metalness:.6}),grip=new T.MeshStandardMaterial({color:0x15181b,roughness:.8}),glow=new T.MeshBasicMaterial({color:0xffe9a8,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}),hot=new T.MeshBasicMaterial({color:0xffc65a,transparent:true,opacity:.9,blending:T.AdditiveBlending,depthWrite:false})
 const box=(w,h,d,m,x,y,z,g,rx=0)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);q.position.set(x,y,z);q.rotation.x=rx;q.castShadow=true;g.add(q);return q}
 const pistols=Array.from({length:mobile?3:6},()=>{const g=new T.Group();g.slide=box(.042,.05,.21,steel,0,.052,.075,g);box(.036,.028,.17,grip,0,.018,.075,g);box(.036,.115,.052,grip,0,-.035,-.004,g,.22);box(.012,.012,.012,hot,0,.083,.165,g);const f=new T.Group();for(let i=0;i<3;i++){const q=new T.Mesh(new T.ConeGeometry(.075-.012*i,.30-.05*i,7,1,true).rotateX(PI/2).translate(0,0,.15-.02*i),i?hot:glow);q.rotation.z=i;f.add(q)}f.position.set(0,.052,.18);f.visible=false;g.add(f);g.flame=f;g.rotation.order='YXZ';g.visible=false;root.add(g);return g})
 const trail=new T.CylinderGeometry(.013,.004,1,6).rotateX(PI/2).translate(0,0,-.5),shots=[],pool=Array.from({length:12},()=>{const q=new T.Mesh(trail,glow);q.visible=false;q.frustumCulled=false;root.add(q);return q})
 let mode=0,wait=0,held=0                                     // 0 fists, 1 warned, 2 shooting
 const clear=n=>{const x=S.x-n.x,y=S.y-n.y,z=S.gh+E.high()*.55+(S.air?.h||0)-(n.fz+n.build.SHO*n.size),d=hypot(x,y,z)||1;return !E.ray(n.x,n.y,n.fz+n.build.SHO*n.size,x/d,y/d,z/d,d-.5)&&!E.trunk(n.x,n.y,x/d,y/d,d)}
 function fire(n,moving){
  const g=n.pistol;if(!g)return;o_.set(0,.05,.2).applyQuaternion(g.quaternion).add(g.position);const ox=o_.x,oy=-o_.z,oz=o_.y,tz=S.gh+E.high()*.55+(S.air?.h||0),dx=S.x-ox,dy=S.y-oy,d=hypot(dx,dy)||1,e=.03+.0135*min(9,moving)+(S.air?.03:0),a=atan2(dx,dy)+(random()-random())*e*1.5,p=atan2(tz-oz,d)+(random()-random())*e*.5,u=sin(a)*cos(p),v=cos(a)*cos(p),w=sin(p),far=48
  const h=E.ray(ox,oy,oz,u,v,w,far),t=E.trunk(ox,oy,u,v,far);const end=min(h?h.d:far,t||far);shots.push({x:ox,y:oy,z:oz,u,v,w,s:0,end,wall:end<far,n,mesh:pool.find(q=>!shots.some(o=>o.mesh===q))})
  n.kick=1;g.flame.visible=true;g.flame.t=.055;g.flame.rotation.z=random()*6;const k=max(.12,1-n.d/55);noise(.05,.5*k,5200,900);noise(.16,.28*k,1500,160);E.sub(150,46,.1,.55*k);people.scare(n.x,n.y,15,true)}
 function fly(dt){for(let i=shots.length;i--;){const b=shots[i],s1=min(b.end,b.s+82*dt);let hit=false
   const px=S.x-b.x,py=S.y-b.y,c=hypot(b.u,b.v),k=min(s1,max(b.s,(px*b.u+py*b.v)/(c*c||1))),z=b.z+b.w*k,D=S.drive
   if(D){const [u,q]=E.coach.loc(D,b.x+b.u*k,b.y+b.v*k);if(abs(u)<D.W/2&&abs(q)<D.L/2){hit=true;rk.sparks(b.x+b.u*k,z,-(b.y+b.v*k),5);tone(2100,800,.09,.06,'square');if(!S.down){D.hp=max(0,(D.hp??100)-2.5);if(random()<.45)E.struck(b.n,b.u/c,b.v/c,7)}}}
   else if(!S.down&&!S.fall&&!S.bus&&!S.room&&hypot(b.x+b.u*k-S.x,b.y+b.v*k-S.y)<.33&&z>S.gh+(S.air?.h||0)-.05&&z<S.gh+(S.air?.h||0)+E.high()){hit=true;E.struck(b.n,b.u/c,b.v/c,law.stars>4?17:14)}
   b.s=s1;if(b.mesh){const m=b.mesh,e=hit?k:b.s,l=min(e,2.6);m.visible=l>.1;m.position.set(b.x+b.u*e,b.z+b.w*e,-(b.y+b.v*e));m.rotation.set(-Math.asin(b.w),PI-atan2(b.u,b.v),0,'YXZ');m.scale.set(1,1,max(.01,l))}
   if(hit||b.s>=b.end){if(!hit&&b.wall){rk.sparks(b.x+b.u*b.end,b.z+b.w*b.end,-(b.y+b.v*b.end),4);rk.haze(b.x+b.u*(b.end-.1),b.z+b.w*b.end,-(b.y+b.v*(b.end-.1)),.25,0xcfc8ba);if(random()<.5)tone(3200,1300,.12,.03,'triangle')}if(b.mesh)b.mesh.visible=false;shots.splice(i,1)}}}
 const lower=n=>{if(n.aim){n.aim=false;people.blend(n)}}
 const api={get mode(){return mode},shots,
  reset(){mode=0;held=0;for(const n of people.list){n.aim=false;n.pistol=null}for(const g of pistols)g.visible=false;for(const b of shots)if(b.mesh)b.mesh.visible=false;shots.length=0},
  update(dt){
   law.boom=max(0,(law.boom||0)-dt/13);law.hot=max(0,(law.hot||0)-dt*(!S.armed&&!S.wind&&!S.drive&&hypot(S.vx||0,S.vy||0)<.4?2.6:1));const st=law.stars
   if(!st||S.room||S.view===2){if(mode)api.reset();return}
   fly(dt);if(S.down){for(const n of law.crew)lower(n);return}
   if(!mode&&(st>=(mobile?3:4)||st>=2&&law.boom>1.4||st>=3&&S.armed)){const n=law.crew.filter(n=>n.state==='chase'&&n.d<34&&clear(n)).sort((a,b)=>a.d-b.d)[0];if(n){mode=1;wait=3.4;people.say(n,'放下武器！再闹就开枪了！',3.2);msg('保安掏枪警告 · 停手站住就不会开枪，要跑就找掩体');for(const [i,f] of [[0,2900],[.16,2900],[.32,3100]])tone(f,f*1.04,.13,.07,'square',i)}}
   if(!mode)return;if(mode===1&&(wait-=dt)<0){mode=2;const n=law.crew.find(n=>n.aim);if(n)people.say(n,'开枪了！',1.2)}
   const moving=S.drive?abs(S.drive.v)+2:hypot(S.vx||0,S.vy||0)+(S.bike?abs(S.v):0),bad=S.armed||S.wind||S.drive||law.hot>0||moving>2.4;held=bad?0:held+dt
   let up=0;for(const n of law.crew){
    const fit=n.state==='chase'&&!(n.ice>0)&&!(n.snap>0)&&!S.fly&&!S.swim&&!S.bus&&!S.fall;if((n.lookT=(n.lookT||0)-dt)<0){n.lookT=.22+random()*.1;n.see=fit&&clear(n)}
    const want=fit&&n.see&&n.d<(n.aim?20:mode===1?16:8.5+n.id%4*1.6)&&up<(mobile?2:4)&&(mode===1||held<1.1)&&!(n.d<1.2&&!S.armed);if(want)up++
    if(want&&!n.aim){n.aim=true;people.blend(n);n.fire=.55+random()*1.1+.25*up}else if(!want)lower(n)
    n.kick=max(0,(n.kick||0)-dt*6);if(want&&mode===2&&(n.fire-=dt)<0&&n.mixT>=1){n.fire=(1.15+random()*.95)*(1-.07*max(0,st-3));fire(n,moving)}}},
  /** after the people have been drawn: the pistols go where the hands are */
  place(dt){let i=0;for(const n of law.crew){n.pistol=null;if(!n.aim||!n.outer.visible||n.state!=='chase'||i>=pistols.length)continue;const g=n.pistol=pistols[i++];n.outer.updateWorldMatrix(true,true);o_.copy(n.build.fore[0]);n.fore[0].localToWorld(o_);g.position.copy(o_);const d=hypot(S.x-n.x,S.y-n.y)||1,p=atan2(S.gh+E.high()*.55-(n.fz+n.build.SHO*n.size),d);g.rotation.set(-p-.35*(n.kick||0),PI-n.h,0);g.slide.position.z=.075-.035*(n.kick||0);g.visible=true;const f=g.flame;f.visible=(f.t=(f.t||0)-dt)>0}
   for(;i<pistols.length;i++)pistols[i].visible=false}}
 return api
}
