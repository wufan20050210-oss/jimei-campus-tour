import {options as pursuitOptions,describe as describeRank,rankOf} from './pursuit.mjs'
import {horizon} from './skyline.mjs'
import React from 'react'
import {installHud,updateHud} from './avenue.mjs'
import {unpackFolk} from './folk.mjs'
import {grove as woodland} from './trees.mjs'
import {timber,PLANTS} from './felled.mjs'
import {climate,SEASON,WEATHER} from './season.mjs'
import {darkroom} from './glow.mjs'
import {tuner} from './tuner.mjs'
import {meadow} from './turf.mjs'
import {play} from './play.mjs'
import {snapshots} from './snap.mjs'
import {tile,nearest as inOrder,REACH,batchDistant} from './tiles.mjs'
import {guide} from './guide.mjs'
import {spray} from './water.mjs'
import {waters} from './lake.mjs'
import {tanks} from './pool.mjs'
import {createRoot} from 'react-dom/client'
import {Canvas,useFrame,useThree} from '@react-three/fiber'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js'
import {views,collision,walkPath,dist} from './motion.mjs'
import {makeBike,WHEEL,particles,halo,speech} from './props.mjs'
import {crowd} from './crowd.mjs'
import {driving} from './drive.mjs'
import {street} from './street.mjs'
import {swans} from './swans.mjs'
import {gates} from './gates.mjs'
import {shutters} from './shutters.mjs'
import {damage} from './damage.mjs'
import {interiors} from './inside.mjs'
import {emotes,OWN} from './emotes.mjs'
import {acts} from './acts.mjs'
import {LOOKS,FROG,measures,dress,survey} from './wardrobe.mjs'
import {bikes,PAINT} from './bikes.mjs'
import {fences} from './fences.mjs'
import {rocketry,launcher} from './rocket.mjs'
import {cast,prepare} from './rays.mjs'
import {flight} from './flight.mjs'
import {drone,quad} from './drone.mjs'
import {cockpit,recorder} from './cockpit.mjs'
import {buses} from './bus.mjs'
import {inside} from './motion.mjs'
import {now as moment,phase,two} from './clock.mjs'
import {cladding,sheer,pane,kindOf,see,lens,busy,holes,cutout} from './surface.mjs'
const data=window.JMU, $=x=>document.getElementById(x), mobile=matchMedia('(pointer:coarse)').matches
const yard=collision(data),block=Object.defineProperties((...a)=>(S.room?S.room.block:yard)(...a),{dyn:{get:()=>yard.dyn},levels:{get:()=>(S.room?S.room.block:yard).levels},what:{value:(...a)=>(S.room?S.room.block:yard).what(...a)}})
const path=walkPath(data.route),pi=Math.PI,clamp=T.MathUtils.clamp
const state={x:-96,y:-1242,yaw:0,pitch:.05,view:0,back:0,home:true,popup:'',ready:false,loading:false,keys:{},joy:[0,0],step:0,auto:0,look:'frog',meters:0,zoom:1,alt:1,orbit:-.36,autoYaw:true,stats:false,
 gear:{walk:1,fly:2,bike:2,bus:1,tour:1,drive:2},bus:null,drive:null,hp:100,vx:0,vy:0,v:0,stride:0,gh:0,bike:false,own:null,head:0,steer:0,lean:0,roll:0,crank:0,punch:null,scan:null,armed:false,cool:0,recoil:0,soot:0,combo:0,comboT:0,shake:0,lookT:-9,near:0}
// Every pace the visitor can pick, in metres per second.
const PACE={fly:[['飘着',3.6],['慢飞',6],['飞行',9.5],['快飞',14],['飞快',21]],walk:[['漫步',1.1],['步行',1.8],['快走',2.9],['慢跑',4.3],['快跑',6.4]],bike:[['慢骑',2.5],['轻骑',4.2],['骑行',6.2],['快骑',8.6],['冲刺',12]],bus:[['慢行',3.2],['正常',5.4],['快一点',9],['很快',14],['飞快',20]],drive:[['慢开',4],['正常',8],['快开',12],['飞车',17],['极速',24]],tour:[['慢速',2.2],['正常',4.2],['较快',8],['快速',14],['极速',21]]}
const mode=()=>S.fly?'fly':S.auto?'tour':S.drive?'drive':S.bus?'bus':S.bike?'bike':'walk',pace=()=>PACE[mode()][S.gear[mode()]]
const S=state,cache={},active={},url=k=>k+'.glb'+(k==='M2_Lake'?'?v='+data.sizes[k]:'')
// Camera rig. Each value is a critically damped spring, so a view change can be interrupted at any moment.
const C={ox:0,oy:0,low:0,side:0,third:1,bird:0,free:9,zoom:1,alt:1,yaw:0,pitch:.05,ride:0,coach:0,kick:0,gh:0,vel:{}}
const spring=(k,to,time,dt)=>{const w=2/time,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),c=C[k]-to,v=C.vel[k]||0,t=(v+w*c)*dt;C.vel[k]=(v-w*t)*e;C[k]=to+(c+t)*e}
const lerp=T.MathUtils.lerp,damp=T.MathUtils.damp,smooth=T.MathUtils.smoothstep
let solo,weather,lake,leader,drops,gate,rolls,wreck,felled,wheel,town,houses,ambient,lampLight,moves,racks,rails,rk,coach,tubes={},portrait='',detail=[],renderer,scene,camera,frog,K=FROG,bike,people,birds,fx,dizzy,voice,marker,fists,avatar=new T.Group(),rig={},rest={},light,target,timer=0,counter=0,fpst=0,fps=0,readyHome=false,toastT
const kite=drone({relief:data.relief})
let craft,remote,rec                                                             // the aircraft as one sees it, the screen of its remote, its recorder
const aloft=()=>S.view===2&&kite.S.phase!=='follow',trailed=()=>S.view===2&&kite.S.phase==='follow'   // the sticks are the drone's / the drone only looks on
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const group=new T.Group(),sky=new T.FogExp2(0xe1ebee,.00188),tmp=new T.Object3D()
function msg(s){$('toast').textContent=s;$('toast').hidden=false;document.body.style.setProperty('--tb',Math.round($('toast').getBoundingClientRect().bottom+12)+'px');clearTimeout(toastT);toastT=setTimeout(()=>$('toast').hidden=true,2700)}
function progress(s){$('progress').textContent=s}
const pic=f=>window.PIC?.[f]||'shots/'+f+'.jpg'
function bytes(k){
 const held=document.getElementById('g_'+k)   // the one-file edition carries its models inside the page
 const p=held?Promise.resolve().then(()=>{const d=Uint8Array.from(atob(held.textContent),v=>v.charCodeAt(0));held.remove();return d.buffer}):location.protocol==='file:'?new Promise((res,rej)=>{
  let script=document.createElement('script');script.src='offline/'+k+'.js'
  script.onload=()=>{let d=Uint8Array.from(atob(window['g'+k]),v=>v.charCodeAt(0));delete window['g'+k];script.remove();res(d.buffer)}
  script.onerror=()=>rej(new Error(k));document.head.append(script)
 }):fetch(url(k)).then(r=>{if(!r.ok)throw Error(k);return r.arrayBuffer()})
 return p.then(b=>{if(b.byteLength!==data.sizes[k])throw Error(k);return b})
}
function request(k){
 if(cache[k])return cache[k]
 cache[k]=bytes(k).then(b=>{if(S.loading)progress('正在解析模型 · '+Math.round(b.byteLength/1024)+' KB');return loader.parseAsync(b,'')}).then(g=>g.scene).catch(e=>{delete cache[k];throw e})
 return cache[k]
}
// Index only horizontal surfaces within the grade/boardwalk height band.
// This avoids a campus-wide raycast every frame and follows plaza and lawn offsets.
const grade=new Map()
const hash=(u,v)=>u*10000+v
function addFloor(p,idx,ks){
 for(let j=0;j+2<idx.length;j+=3){
  let a=idx[j]*3,b=idx[j+1]*3,c=idx[j+2]*3,z=p[a+1]
  if(z<-.065||z>.17||Math.abs(p[b+1]-z)>.007||Math.abs(p[c+1]-z)>.007)continue
  let x=p[a],y=-p[a+2],m=p[b],n=-p[b+2],s=p[c],t=-p[c+2]
  let u=m-x,v=n-y,l=s-x,r=t-y,det=u*r-l*v
  if(Math.abs(det)<.0005)continue
  let q=[x,y,u,v,l,r,det,z,ks?ks[idx[j]]:0]
  for(let i=Math.floor(Math.min(x,m,s)/20);i<=Math.floor(Math.max(x,m,s)/20);i++)
  for(let k=Math.floor(Math.min(y,n,t)/20);k<=Math.floor(Math.max(y,n,t)/20);k++){
   let key=hash(i,k);if(!grade.has(key))grade.set(key,[]);grade.get(key).push(q)
  }
 }
}
function groundAt(x,y,at){return S.room?S.room.at(x,y,at??S.fl??0):outdoors(x,y,at)}
function outdoors(x,y,at){
 let h=-.04
 for(let [a,b,u,v,l,r,det,z]of grade.get(hash(Math.floor(x/20),Math.floor(y/20)))||[]){
  if(z<=h)continue
  let m=((x-a)*r-(y-b)*l)/det,n=((y-b)*u-(x-a)*v)/det
  if(m>=-.000001&&n>=-.000001&&m+n<=1.000001)h=z
 }
 // stairs and terraces only carry somebody who has climbed them
 return at==null?h:Math.max(h,yard.levels.at(x,y,at))
}
/** height of the lawn, where lawn is the topmost ground */
function lawn(x,y){
 let h=-9,k=0
 for(const [a,b,u,v,l,r,det,z,kind] of grade.get(hash(Math.floor(x/20),Math.floor(y/20)))||[]){if(z<h)continue
  const m=((x-a)*r-(y-b)*l)/det,n=((y-b)*u-(x-a)*v)/det;if(m>=-.000001&&n>=-.000001&&m+n<=1.000001){if(z>h+1e-4||!(kind>11.2&&kind<11.4))k=kind;h=z}}
 return k>11.2&&k<11.4?h:null
}
const feet=()=>S.bike?null:S.fl||0

/** every pane gets a number of its own behind the point of its kind; panes of one room (three metres, one storey) share it, so that they light up together */
function windows(cp,ks,ind,nm){
 // corners of one pane are the same corner even where the file stores them twice
 const twin=new Map(),same=i=>{const k=Math.round(cp[i*3]*40)+','+Math.round(cp[i*3+1]*40)+','+Math.round(cp[i*3+2]*40)+','+Math.round(nm[i*3]*3)+','+Math.round(nm[i*3+1]*3)+','+Math.round(nm[i*3+2]*3),q=twin.get(k);if(q===undefined){twin.set(k,i);return i}return q}
 const up=new Int32Array(ks.length).fill(-1),find=i=>{while(up[i]!==i){up[i]=up[up[i]];i=up[i]}return i}
 for(let t=0;t<ind.length;t+=3){const a=ind[t];if(ks[a]%100!==7)continue;for(const v of [a,ind[t+1],ind[t+2]])if(up[v]<0){const q=same(v);if(up[q]<0)up[q]=q;up[v]=q}const r=find(a);up[find(ind[t+1])]=r;up[find(ind[t+2])]=r}
 const mid=new Map();for(let i=0;i<up.length;i++)if(up[i]>=0){const r=find(i);let m=mid.get(r);if(!m)mid.set(r,m=[0,0,0,0,0,1e9,-1e9,1e9,-1e9,0]);m[9]+=nm[i*3+1];m[5]=Math.min(m[5],cp[i*3]);m[6]=Math.max(m[6],cp[i*3]);m[7]=Math.min(m[7],cp[i*3+2]);m[8]=Math.max(m[8],cp[i*3+2]);m[0]+=cp[i*3];m[1]+=cp[i*3+1];m[2]+=cp[i*3+2];m[3]++}
 const h=(a,b,c)=>{const q=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return q-Math.floor(q)};for(const m of mid.values())m[4]=Math.abs(Math.abs(m[9]/m[3])-.28)<.22?7.48:Math.hypot(m[6]-m[5],m[8]-m[7])>7.5?7.45:   // a leaning, bent curtain wall is one surface with light on every floor
  7+.02+.36*h(Math.floor(m[0]/m[3]/3.1),Math.floor(m[1]/m[3]/3.3),Math.floor(m[2]/m[3]/3.1))
 for(let i=0;i<up.length;i++)if(up[i]>=0)ks[i]=mid.get(find(i))[4]+(ks[i]>=100?100:0)
}
// Keep signage and white markings intact. Separate the chalky default
// surfaces into warm stone, weathered brick and cool exterior plaster.
const finishes=Object.fromEntries(Object.entries({
 wall:0xe4c2a7,stone:0xafa89f,creamW:0xe4c6a7,cream:0xe0bc9e,plaster:0xe9dccb,
 brickP:0xcb9177,brickT:0xc67555,granW:0xbfb9af,granS:0xe0dcd3,
 trimW:0xf1ebde,trim:0xe8dfce,flat:0x9a9188,recess:0x7e898b
}).map(([k,v])=>[k,new T.Color(v)]))
function combine(root,clear=false){
 root.updateMatrixWorld(true)
 const fieldRanges=[],cp=[],nm=[],cs=[],ks=[],ind=[],walk=[],green=[],tr=new T.Vector3(),rot=new T.Matrix3()
 root.traverse(o=>{
  if(!o.isMesh||/spray/.test(o.material.name)||/clear/.test(o.material.name)!==clear)return
  const geo=o.geometry,ix=geo.index,p=geo.attributes.position,n=geo.attributes.normal,first=cp.length/3,line=/trim/.test(o.material.name)
  const original=o.material.color
  const swatch=/^(Bldg_|Way_|Hall|POI_|Link_|Dorm_|Teaching|CoveredTrack)/.test(o.name)?finishes[o.material.name.replace(/^MAT_/,'').split(/_f|~|\./)[0]]:null
  const {r,g,b}=swatch||original,dry=/^(Courts|Athletics|Racks)__pool/.exec(o.name),kind=dry?dry[1]==='Courts'?33:6:kindOf(o.material.name),piles=/^(Quay|Boardwalk|Lakeside|Pavilion)__(stone|concrete)/.test(o.name);if(kind>11.2&&kind<11.4)sward.copy(o.material.color)
  rot.getNormalMatrix(o.matrixWorld)
  for(let i=0;i<p.count;i++){
   tr.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);if(piles&&tr.y<-.55)tr.y=-2.6;cp.push(tr.x,tr.y,tr.z)   // walls and piles stand on the bed of the lake
   tr.fromBufferAttribute(n,i).applyMatrix3(rot).normalize();nm.push(tr.x,tr.y,tr.z)
   cs.push(r,g,b);ks.push(kind)
  }
  // Fields is the base slab. Keep the athletics finish, inlays and paint in
  // separate depth bands without changing the height used by feet or shadows.
  if(!clear && /^(Athletics|Courts)__/.test(o.name)){
   const paint=/__(trim|whtile)/.test(o.name)
   const inlay=/^Athletics__turf|__(courtred|courtcream|sandlite)/.test(o.name)
   fieldRanges.push([first,first+p.count,paint?3:inlay?2:1])
  }
  const from=ind.length;for(let i=0;i<(ix?ix.count:p.count);i++){const q=first+(ix?ix.getX(i):i);ind.push(q);if(!line)walk.push(q)}
  const foot=/^MAT_white(\.\d+)?$/.test(o.material.name);if(foot||PLANTS.test(o.material.name))green.push([first,first+p.count,from,ind.length,foot])
  geo.dispose();o.material.dispose()
 })
 const geo=new T.BufferGeometry()
 for(let [attr,val] of [['position',cp],['normal',nm],['color',cs]])geo.setAttribute(attr,new T.Float32BufferAttribute(val,3))
 if(!ind.length)return null
 if(!clear){addFloor(cp,walk,ks);windows(cp,ks,ind,nm);geo.setAttribute('kind',new T.Float32BufferAttribute(ks,1))
  const layers=new Uint8Array(ks.length)
  for(const [lo,hi,band] of fieldRanges)for(let i=lo;i<hi;i++){
   const y=cp[i*3+1]
   if(y>.022 && y<.083 && nm[i*3+1]>.94)
    layers[i]=band===3?3:y>.051?2:band
  }
  geo.setAttribute('fieldLayer',new T.BufferAttribute(layers,1))
 }
 geo.setIndex(ind);geo.computeBoundingSphere();geo.userData.green=green
 return new T.Mesh(geo,clear?pane():cladding())
}
const grove=i=>woodland(data.trees.filter(p=>p[1]>=data.bounds[i]&&p[1]<data.bounds[i+1]),mobile)
function loadZone(i){
 if(i<0||i>5)return Promise.resolve()
 if(active[i])return active[i]
 const k=data.zones[i]
 active[i]=request(k).then(root=>{
  const chunk=new T.Group(),mass=combine(root),panes=combine(root,true),plants=grove(i)
  mass.castShadow=mass.receiveShadow=true;tile(mass);chunk.add(mass,plants);if(panes){panes.renderOrder=2;chunk.add(panes)}
  chunk.userData.trees=plants;chunk.userData.ix=i;group.add(chunk);delete cache[k];felled?.arrived();turf?.forget();(window.requestIdleCallback||setTimeout)(()=>prepare(mass),{timeout:1500});return chunk
 }).catch(e=>{delete active[i];throw e})
 return active[i]
}
function region(y){return clamp(data.bounds.filter(n=>y>=n).length-1,0,5)}
function visible(){
 rails?.update(S.x,S.y,C.bird>.5)
 for(const c of group.children){
  if(!c.userData.trees)continue
  const i=c.userData.ix
  const bird=!!S.cine||S.view===2||C.bird>.02||S.fly?.z>24,up=C.bird>.3&&kite.pose.last,[ex,ey,ez]=up?up.eye:[S.x,S.y,0]
  const reach=mobile?302:S.fine?.low?318:480; c.visible=bird||(data.bounds[i]<S.y+reach&&data.bounds[i+1]>S.y-reach)
  if(c.visible)c.userData.trees.userData.lod(ex,ey,up?ez>150||2:false,false,
   bird||S.open||S.room||fine?.mode==="fine"?null:{yaw:C.yaw,half:Math.atan(camera.aspect*Math.tan(camera.fov*Math.PI/360)),low:mobile||S.fine?.low})
 }
}
let streaming=false
// far parts of the campus are unpacked while nobody is doing anything, so that the hitch falls into a pause
for(const k of ['keydown','pointerdown','wheel','touchmove'])addEventListener(k,()=>{S.idleAt=Math.max(S.idleAt||0,clockNow+1.6)},{capture:true,passive:true})
async function stream(){
 if(streaming||S.home)return
 streaming=true
 try{
  for(let n=0;n<6;n++){
   const i=region(S.y)
   const next=[i,i+1,i-1,i+2,i-2,i+3,i-3,i+4,i-4,i+5,i-5].find(j=>j>=0&&j<6&&!active[j]&&(S.view===2||S.fly?.z>24||data.bounds[j]<S.y+(mobile?338:465)&&data.bounds[j+1]>S.y-(mobile?338:465)))
   if(next==null||S.home){if(mobile||navigator.connection?.saveData||S.view!==2)break; // nothing urgent: fetch the rest one at a time, so the bird's-eye view is ready when asked for
    const rest=[0,1,2,3,4,5].find(j=>!active[j]);if(rest!=null&&!S.home&&clockNow>(S.idleAt||0)){S.idleAt=clockNow+2.5;await loadZone(rest)}
    break
   }
   if(S.view!==2&&!S.fly&&(S.open||Math.abs(S.v)>1||drag)&&Math.max(data.bounds[next]-S.y,S.y-data.bounds[next+1])>140)break
   await loadZone(next);visible();await new Promise(r=>setTimeout(r,450))
  }
 }catch(e){msg('分区载入失败，请重新选择地点')}
 finally{streaming=false}
}
function settle(z=0){ // jump cuts only happen behind the loading screen
 S.fall=null;Object.assign(C,{ox:0,oy:0,low:0,side:0,third:S.view===1?0:1,bird:0,zoom:S.zoom,alt:S.alt,yaw:S.yaw,pitch:S.pitch,ride:S.bike?1:0,coach:0,wheel:0,kick:0,free:9,vel:{}})
 if(S.fly)grounded()
 // Teleporting onto a raised shopfront must place the feet on its floor.
 // This only applies to low, solid platforms, not bridge undersides or normal steps.
 if(!S.room&&z===0&&yard.levels.side(S.x,S.y,z)){
  const deck=yard.levels.at(S.x,S.y,.7)
  if(deck>0&&!yard(S.x,S.y,.29,false,deck))z=deck
 }
 S.leap=false;S.bufferTo=0;S.fl=S.gh=C.gh=groundAt(S.x,S.y,z);S.swim=S.air=null;S.align=0;S.vx=S.vy=S.v=S.steer=S.lean=0;S.head=S.yaw;S.lookT=-9;avatar.rotation.y=pi-S.yaw
}
function aim(i){
 if(S.room)leave(null,true)
 const [,,x,y,u,v,a,b,p]=views[i]
 S.x=u;S.y=v;S.yaw=Math.atan2(a-u,b-v);S.pitch=p;if(S.view===2)landed();S.view=S.back=0;S.auto=0;S.zoom=1
 avatar.rotation.y=pi-S.yaw;S.card=i;S.scan=null;$('pass').hidden=true
 parkUp();settle()
}
/** the campus as it was: walls whole, nothing in the air, bicycles in their racks */
function restore(){game?.clear();town?.clear();people?.calm();wreck?.repair();rk?.clear();for(const b of racks?.list||[])if(b.mode!=='rack')racks.back(b);if(S.soot>0){S.soot=0;tint(0)}S.told3=S.told4=false}
async function go(i,auto=false,finish=false){
 if(S.loading||!readyHome)return
 const opening=S.home&&!auto&&!finish&&i===0;if(S.home)restore()
 if(i!==0||!opening)S.open=0
 game?.quit(true);cam_?.toggle(false)
 close();S.loading=true;$('loading').hidden=false;progress('正在载入 · '+views[i][0])
 try{
  await Promise.all([loadZone(region(views[i][5])),loadZone(region(views[i][3])),new Promise(r=>setTimeout(r,275))])
  aim(i);S.home=false;S.ready=true;group.visible=true;scene.fog=sky;scene.background=null
  $('home').hidden=true;$('hud').hidden=false;document.body.classList.remove('intro')
  if(auto){S.meters=0;S.dodge=S.dodgeTo=0;S.auto=1;S.autoYaw=true;[S.x,S.y]=path.at(0);S.pitch=-.027;settle()}
  visible();HUD();progress('正在准备首帧')
  avatar.visible=true;dark??=/noglow/.test(location.hash)?null:darkroom(renderer,mobile);both()
  requestAnimationFrame(()=>requestAnimationFrame(()=>{$('loading').hidden=true;S.loading=false;if(opening)S.open=1;setTimeout(detailPeople,1400);msg(finish?'已走完全程 · 从北门外回望校园':auto?'沿校道出发 · 闸机会自动刷脸放行':i===0?(mobile?'走到门楼下的闸机，刷脸或刷卡进校':'走到门楼下的闸机，按 E 刷脸或 Q 刷卡进校'):'已到达  '+views[i][0])}))
 }catch(e){console.error(e);S.loading=false;$('loading').hidden=true;msg('无法载入该区域，原位置已保留。请重试。')}
}
/** brings him to where a level starts: on foot, on a bicycle, in the air, with the launcher or at the wheel of the little white bus */
async function stage(o){
 if(S.loading||!readyHome)return false
 if(S.home)restore();cam_?.toggle(false);document.body.classList.remove('bare');close();S.loading=true;$('loading').hidden=false;progress('正在布置场地')
 try{
  await Promise.all([loadZone(region(o.y)),new Promise(r=>setTimeout(r,275))])
  if(S.room)leave(null,true);if(S.view===2)landed();leader.stop();S.view=S.back=0;S.auto=0;S.zoom=1;S.scan=null;S.open=0;S.armed=false;$('aim').hidden=$('pass').hidden=true;moves.stop();S.punch=S.down=S.reel=S.charge=null;S.hp=100;S.card=nearest(o.x,o.y)
  parkUp();S.x=o.x;S.y=o.y;S.yaw=o.h||0;S.pitch=.02;settle();S.home=false;S.ready=true;group.visible=true;scene.fog=sky;scene.background=null;$('home').hidden=true;$('hud').hidden=false;document.body.classList.remove('intro');avatar.visible=true
  for(const b of coach.list)if(!b.off_&&dist([b.x,b.y],[S.x,S.y])<16)coach.home(b,{x:S.x,y:S.y})
  if(o.mode==='ride'){const b=racks.loose(1,S.x,S.y,S.yaw,1);if(b){mount(b);S.head=S.yaw;S.from=null}S.gear.bike=4}
  else if(o.mode==='drive'){const b=coach.list.find(b=>!b.car&&!b.patrol&&!b.rider);coach.home(b,{x:S.x,y:S.y});coach.evict(b);coach.empty(b);Object.assign(b,{x:S.x,y:S.y,h:S.yaw,v:0,vx:0,vy:0,z:0,vz:0,hp:100,jolt:0});takeWheel(b);S.from=null;S.gear.drive=3;C.coach=C.wheel=1}
  else if(o.mode==='fly')S.gear.fly=4
  else if(o.mode==='aim')S.gear.walk=3
  else S.gear.walk=4
  visible();HUD();progress('正在准备首帧');if(dark===undefined)dark=/noglow/.test(location.hash)?null:darkroom(renderer,mobile);both()
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));$('loading').hidden=true;S.loading=false;if(o.mode==='fly')emote('fly');if(o.mode==='aim')arm();$('toast').hidden=true;return true
 }catch(e){console.error(e);S.loading=false;$('loading').hidden=true;msg('场地没有载入成功，请再试一次');return false}
}
function unstage(mode){ // the level is over: he keeps standing where he is
 if(mode==='drive'){const b=S.drive;if(b){getOut(true);if(S.drive){b.rider=false;S.drive=null;squeal(0)}S.v=0}for(const q of coach.list)if(q.free&&!q.car&&q!==S.drive&&!q.rider&&dist([q.x,q.y],[S.x,S.y])>30)coach.home(q,{x:S.x,y:S.y})}
 if(mode==='aim'&&S.armed)arm()
}
/** the runner to race against: a pale copy that repeats the best time */
function shadow(mode){
 const m=new T.MeshBasicMaterial({color:0x9fdcff,transparent:true,opacity:.34,depthWrite:false}),o=new T.Group(),f=sets.frog.frog.clone(true),L={};f.visible=true;f.position.set(0,0,0);f.rotation.set(0,0,0);f.scale.copy(sets.frog.frog.scale);f.traverse(q=>{L[q.name]=q;if(q.isMesh){q.material=m;q.castShadow=q.receiveShadow=false;q.visible=true}});o.add(f)
 for(const k in sets.frog.rest)if(L[k]){L[k].position.copy(sets.frog.rest[k]);L[k].rotation.set(0,0,0);L[k].scale.set(1,1,1)}
 if(mode==='ride'){const b=makeBike(PAINT[0]);b.traverse(q=>{if(q.isMesh){q.material=m;q.castShadow=false}});o.add(b);f.position.set(0,sets.frog.K.ride,sets.frog.K.back)}
 o.userData.step=t=>{const w=t*13;for(const k of [1,-1]){if(L['Leg'+k])L['Leg'+k].rotation.x=mode==='ride'?-.7+k*.5*Math.sin(w*.6):mode==='fly'?.2+.12*k*Math.sin(w*.4):k*.85*Math.sin(w);if(L['Arm'+k])L['Arm'+k].rotation.x=mode==='ride'?-1.15:mode==='fly'?0:-k*.7*Math.sin(w)}if(mode==='fly')f.rotation.x=.9}
 o.visible=false;scene.add(o);return o
}
async function peoplePass(name){
 const r=await fetch(name)
 if(!r.ok)throw Error(name)
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
async function loadPeople(){
 if(location.protocol!=='file:'&&!document.getElementById('g_Folk')&&typeof DecompressionStream!=='undefined'){
  try{
   await unpackFolk(await peoplePass('people-start.bin'))
   // Wait for the first frame before spending bandwidth on the near meshes.
   S.refinePeople=true;return
  }catch(err){console.warn('采用完整角色包',err)}
 }
 await unpackFolk(await bytes('Folk'))
}
function detailPeople(){
 if(!S.refinePeople||navigator.connection?.saveData)return
 S.refinePeople=false
 peoplePass('people-detail.bin').then(b=>unpackFolk(b,true)).catch(()=>{S.refinePeople=true})
}
async function startup(){
 try{
  const folk=loadPeople();folk.catch(()=>{});const hero=await request('Frog');await folk;frog=hero      // from here to the end of this block nothing waits: the picture loop starts as soon as it sees `frog`
  frog.traverse(o=>{rig[o.name]=o;if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.side=T.FrontSide}})
  for(const k of ['Leg1','Leg-1','Arm1','Arm-1','Torso'])rest[k]=rig[k].position.clone()
  frog.traverse(o=>{if(o.isMesh)o.material.transparent=true})
  avatar.rotation.order='YXZ';avatar.add(frog);scene.add(avatar);sets.frog={frog,rig,rest,K:FROG,front:survey(rig.Torso)};moves=sets.frog.moves=emotes({frog,rig,rest,K})
  detail=PAINT.map(c=>{const q=makeBike(c);q.rotation.order='YXZ';q.visible=false;scene.add(q);return q});bike=detail[0]
  // the two arms seen in first person
  fists=new T.Group();for(const k of [1,-1]){const a=rig['Arm'+k].clone(true);a.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.castShadow=false}});a.userData.k=k;fists.add(a)}
  fists.visible=false;scene.add(fists);sets.frog.fists=fists
  marker=new T.Mesh(new T.ConeGeometry(.6,1.5,4).rotateX(pi).translate(0,1.1,0),new T.MeshBasicMaterial({color:0xe8932e,transparent:true,depthTest:false}));marker.renderOrder=7;marker.visible=false;scene.add(marker)
  gate=gates({scene:group,defs:data.gates,block:yard,ground:outdoors,path,mobile})
  racks=bikes({scene:group,racks:data.racks,ground:outdoors,mobile,solid:(x,y,r)=>yard(x,y,r),onFall:b=>{const d=dist([b.x,b.y],[S.x,S.y]);if(d<40){tone(1500+Math.random()*900,500,.09,.05*(1-d/40),'square');tone(260,90,.12,.12*(1-d/40))}}})
  rails=fences({scene:group,list:data.fences,doors:data.doors,mobile});rk=rocketry({scene:group,ground:outdoors,mobile,flash:glare})
  rolls=shutters({scene:group,defs:data.grilles,block:yard,mobile,sound:{roll:up=>{for(let i=0;i<9;i++)noise(.09,.05,up?900+i*60:1500-i*70,420,i*.16);tone(up?70:110,up?110:64,1.4,.03,'sawtooth')},stop:up=>{noise(.16,.12,700,120);tone(150,60,.16,.12)}}})
  wreck=damage({scene:group,block:yard,ground:outdoors,mobile,route:(x,y)=>{let b=1e9;for(const q of data.route)b=Math.min(b,Math.hypot(q[0]-x,q[1]-y));return b},ray:(o,d,far)=>cast(fabric(),o,d,0,far)?.distance??null})
  felled=timber({scene:group,data,block:yard,mobile,keep:views.map(v=>[v[4],v[5]]),masses:y=>group.children.find(c=>c.userData.trees&&c.userData.ix===region(y))?.children[0],refresh:()=>{for(const c of group.children)if(c.visible)c.userData.trees?.userData.lod(S.x,S.y,C.bird>.3,true);S.mapOld=true},on:{
   crack(x,y){const k=clamp(1-dist([S.x,S.y],[x,y])/70,0,1);for(let i=0;i<4;i++)noise(.05,.3*k,2600-i*400,500,.05+i*.09+Math.random()*.05);tone(210,60,.7,.06*k,'sawtooth',.12);fx.leaves(x,y,5,mobile?5:10)},
   shed(x,y,z){fx.leaves(x,y,z,mobile?1:3)},
   land(x,y,o){const d=dist([S.x,S.y],[x,y]),k=clamp(1-d/60,0,1);sub(105,30,.5,1.2*k);air(.5,.8*k,1500,160);S.shake=Math.max(S.shake,.55*k);for(let i=0;i<4;i++)fx.dust(lerp(o.x,x,.3+i*.3),lerp(o.y,y,.3+i*.3),Math.max(0,o.base),4,1.1);fx.leaves(x,y,1.6,mobile?8:16);people.blast(x,y,o.R*.8);racks.blast(x,y,o.R*.7)},
   burst(x,y,o){fx.leaves(x,y,2.4,mobile?12:26);for(let i=0;i<4;i++)fx.dust(x+(Math.random()-.5)*3,y+(Math.random()-.5)*3,o.base+.3,4,1.2)}}})
  drops=spray(data.jets,1,mobile);drops&&group.add(drops)
  tubes.third=launcher();tubes.third.visible=false;avatar.add(tubes.third);tubes.first=launcher();tubes.first.scale.setScalar(.66);tubes.first.rotation.y=pi;tubes.hand=new T.Group();tubes.hand.add(tubes.first);tubes.hand.visible=false;scene.add(tubes.hand)
  coach=buses({scene:group,data:data.bus,ground:outdoors,mobile});yard.dyn.push(...coach.list.map(b=>b.dyn));wheel=driving({scene:group,ground:outdoors,mobile,block:yard,closed:noRide})
  houses=interiors({scene,data,roof:(x,y)=>{let b=[];for(const [u,v] of [[0,0],[5,3],[-5,-3],[3,-6],[-3,6],[9,-2],[-9,2]]){const h=cast(group.children.filter(c=>c.userData.trees).map(c=>c.children[0]),tmp3.set(x+u,260,-y-v),DOWN,0,400);if(h)b.push(h.point.y)}b.sort((p,q)=>q-p);return b.length?b[Math.min(2,b.length-1)]:9}})
  weather=climate({scene,group,gl:renderer,data,mobile,ambient,light,fog:sky,signs:data.gates.filter(g=>!(g[5]?.quiet)).map(g=>[g[1],g[2],3,0])})
  lake=waters({data,mobile,gl:renderer});lake.g.add(tanks(data.pools||[],lake.U));group.add(lake.g);{const r=rk.ripple;rk.ripple=(x,z,k=1)=>{lake.ring(x,z,.11*k);r(x,z,k*.55,yard.sealevel(x,-z))}}
  leader=guide({scene,block:yard,roads:data.roads,site:data.site,ground:outdoors,mobile})
  photo()
  people=crowd({scene:group,path,block:yard,ground:outdoors,mobile,racks,stops:gate.stops,posts:gate.list.filter(g=>!g.quiet).map(g=>{let p=g.post;for(const [u,v] of [[8.3,-2.7],[7.6,-3.4],[-8,-3],[6.5,-3.4]]){const q=g.wx(u,v);if(!yard(...q,.4)){p=q;break}}return [...p,-g.a]})})
  birds=swans({scene:group,water:data.water,bridges:data.bridges,mobile})
  const ray=(x,y,z,u,v,w,far)=>{const h=cast(solids(),tmp3.set(x,z,-y),new T.Vector3(u,w,-v),.004,far);return h?{d:h.distance}:null},trunk=(x,y,u,v,far)=>{let m=0;for(const t of data.trees){if(t.off)continue;const dx=t[0]-x,dy=t[1]-y,k=dx*u+dy*v;if(k<.8||k>far||Math.abs(dx*v-dy*u)>.24)continue;if(!m||k<m)m=k}return m}
  fx=particles(group);town=street({level:rankOf(kept('rank',1)),ray,trunk,high:()=>K.H,struck,sub,S,scene:group,people,coach,racks,rk,wheel,block:yard,ground:outdoors,path,mobile,msg,hud:HUD,tone,noise,thud,blast,wallBy,bust,advance,mount,getIn:takeWheel,border,screech,squeal,siren,ram:(x,y,h)=>felled.ram(x,y,h),disarm:()=>{S.armed=false;$('aim').hidden=true},pace:()=>pace()[1],now:()=>clockNow,weather:()=>weather?.amount||{wet:0,snow:0},eye:()=>camera.position.y,
   turn:(a,dt)=>{avatar.rotation.y+=wrap(pi-a-avatar.rotation.y)*(1-Math.exp(-16*dt))},face:a=>{avatar.rotation.y=pi-a},follow:turnWith,gates:b=>{for(const g of gate.list)if(Math.hypot(g.x-b.x,g.y-b.y)<15)busWay.open(g,b)}});
  game=play({S,scene,mobile,keep,kept,msg,panel,close,info,pic,shots,views,hud:HUD,tone,noise,air,sub,thud,path,block:yard,ground:outdoors,roof:kite.roof,stops:data.bus.stops,people,fx,town,avatar,looks:LOOKS,me,advance,facing,forecast,emote,acting:()=>!!moves.now,stage,unstage,shadow,loaded:y=>!!active[region(y)],night:()=>!!weather?.S.night,
   line:s=>{const a=coach.at(s%coach.length),b=coach.at((s+2)%coach.length);return [a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1])]},headroom,ram:(x,y,h)=>felled.ram(x,y,h),say:s=>voice.say(s,1.8),turn:a=>{avatar.rotation.y=pi-a},wink:()=>{const f=$('flash');f.style.background='#fff';f.animate([{opacity:.85},{opacity:0}],{duration:620,easing:'ease-out'})},
   lawful:on=>{if(!on)town.calm();town.law.on=on},hold:r=>{S.x=r.x0;S.y=r.y0;S.vx=S.vy=S.v=0;if(S.drive){Object.assign(S.drive,{vx:0,vy:0,v:0});[S.x,S.y]=coach.seat(S.drive,1)}}})
  cam_=snapshots({S,mobile,canvas:()=>renderer?.domElement,place:()=>S.room?S.room.R.full:views[S.near][0],name:me,sky:()=>$('skyText').textContent.replace(/ · /g,' '),panel,close,msg,tone,noise,hud:HUD,count:(k,v)=>game.count(k,v)})
  dizzy=halo(avatar);voice=speech(avatar)
  solo=acts({S,F:game.F,scene:group,mobile,avatar,people,msg,tone,noise,air,sub,thud,facing,moves:()=>moves,K:()=>K,say:(s,t)=>voice.say(s,t),puff:(x,y,z,n)=>fx.dust(x,y,z+.05,n,.9),audio:()=>({out:bus2(),ctx:audio}),dust:()=>game.snap(),wink:()=>game.wink(),
   stones:()=>{const g=sets.thanos;if(!g||S.look!=='thanos')return null;return g.gems??=(()=>{const o={};g.frog.traverse(m=>{const k=m.isMesh&&/^gem_(\w+?)(\.\d+)?$/.exec(m.material.name);if(k)o[k[1]]=m.material});return o})()}})
  craft=quad();craft.rotation.order='YXZ';scene.add(craft)
  {const o=new T.Vector3(),d=new T.Vector3(),q=new T.Vector3()
   kite.sense({ray:(x,y,z,u,v,w,far)=>{o.set(x,z,-y);d.set(u,w,-v);const h=cast(solids(),o,d,.004,far);if(!h)return null;const n=h.face.normal,s=n.dot(d)>0?-1:1;return {d:h.distance,n:[n.x*s,-n.z*s,n.y*s]}},trees:yard.trees,ready:y=>{const i=region(y);return group.children.some(t=>t.userData.trees&&t.userData.ix===i&&t.visible)},wet:(x,y)=>yard.wet(x,y,.1),say:msg,beep:v=>tone(v<2.2?2350:1980,v<2.2?2350:1980,.05,.035,'square')})
   rec=recorder({canvas:()=>renderer?.domElement,mobile,msg,done:r=>{const a=remote.album??=[];a.push({...r,film:true,pic:remote.cover});roll_();msg('录像存好了 · 点右侧缩略图查看')}})
   remote=cockpit({S,kite,mobile,rec,me,high:()=>K.H,canvas:()=>renderer?.domElement,place:(x,y)=>views[nearest(x,y)][0]+(dist([x,y],views[nearest(x,y)].slice(2,4))>90?'附近':''),sky:()=>{const a=weather?.amount||{};return {night:(a.lamps||0)>.5,rain:(a.wet||0)>.4&&weather.S.weather==='rain',snow:weather.S.weather==='snow',dusk:weather.S.weather==='dusk'}},project:p=>{q.set(p[0],p[2],-p[1]).project(camera);return [(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight,q.z<1]}})}
  readyHome=true;names();S.look==='frog'&&LOOKS.some(l=>l.k===kept('look'))&&wear(kept('look'),true);$('begin').disabled=false;$('beginText').textContent='开始漫游'
 }catch(e){console.error(e);msg('角色载入失败，请确认网页文件夹完整。')}
}
// ---- the figure one walks as
const keep=(k,v)=>{try{localStorage.setItem('jmu.'+k,JSON.stringify(v))}catch{}},kept=(k,v)=>{try{return JSON.parse(localStorage.getItem('jmu.'+k))??v}catch{return v}}
const sets={},me=()=>LOOKS.find(l=>l.k===S.look).n
function names(){for(const q of document.querySelectorAll('.mename'))q.textContent=me();for(const b of document.querySelectorAll('[data-wear]')){const on=b.dataset.wear===S.look;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}}
function outfit(k,g){
 let top=null;g.traverse(o=>{if(o.userData.J)top=o});const J=JSON.parse(top.userData.J),rig={},rest={},K=measures(k,J),frog=top;frog.traverse(o=>{rig[o.name]=o})
 for(const q of ['Leg1','Leg-1','Arm1','Arm-1','Torso'])rest[q]=rig[q].position.clone()
 const fists=new T.Group();for(const s of [1,-1]){const a=rig['Arm'+s].clone(true),off=[];a.traverse(o=>{if(!o.isMesh)return;if(/_prop$/.test(o.name)||/_prop$/.test(o.parent?.name))off.push(o);o.material=o.material.clone();o.castShadow=false});for(const o of off)o.visible=false;a.userData.k=s;fists.add(a)}fists.visible=false;scene.add(fists)
 const look=dress({frog,rig,rest,J,k,base:sets.frog,gl:renderer})
 for(const m of look.mats)m.envMapIntensity=.3
 return sets[k]={frog,rig,rest,K,fists,moves:emotes({frog,rig,rest,look,K,own:OWN[k]})}
}
async function wear(k,quiet){
 if(k===S.look||S.changing||!sets.frog)return
 if(!S.home&&(S.fly||S.fall||S.swim||S.scan||S.air))return msg('站稳了再换形象')
 S.changing=true;document.body.classList.add('dressing')
 try{
  if(!sets[k]){if(!quiet)msg('正在换装…');outfit(k,await request('Fig_'+k))}
  if(!S.home&&(S.fly||S.fall||S.swim||S.scan||S.air))return
  if(S.soot>0){S.soot=0;tint(0)}moves.stop();avatar.remove(frog);fists.visible=false;const s=sets[k];({frog,rig,rest,K,moves,fists}=s);avatar.add(frog);shown=-1;S.look=k;photo();names();keep('look',k)
  game?.paint();if(S.popup==='play')game.open('levels');if(!S.home){fx.dust(S.x,S.y,S.gh+.2,12,1.1);tone(440,880,.22,.07,'triangle');tone(880,1320,.3,.05,'sine',.12);msg('现在是 '+me())}
 }catch(e){console.error(e);msg('这个形象没有载入成功，请再试一次')}finally{S.changing=false;document.body.classList.remove('dressing')}
}
// ---- in and out of buildings
const tmp3=new T.Vector3(),DOWN=new T.Vector3(0,-1,0)
function veil(then){ // a quick fade hides the change
 if(S.veil)return;S.veil=true;reset();$('veil').classList.add('on');setTimeout(()=>{try{then()}finally{requestAnimationFrame(()=>requestAnimationFrame(()=>{$('veil').classList.remove('on');S.veil=false}))}},190)
}
const roofs=()=>{const l=[],y=C.bird>.3?-camera.position.z:S.y;for(const c of group.children)if(c.userData.trees&&data.bounds[c.userData.ix]<y+150&&data.bounds[c.userData.ix+1]>y-150)for(const m of c.children)if(m.isMesh&&!m.isInstancedMesh&&m.geometry.index)l.push(m);return l}
function indoors(on){
 if(on){ambient.intensity=2.05;ambient.color.setHex(0xfffaff);ambient.groundColor.setHex(0xfcf9f4);light.color.setHex(0xfff4e0);light.shadow.radius=1}lampLight.visible=on;for(const c of group.children)if(c.userData.trees){c.children[0].castShadow=!on}
}
/** how far from a door somebody can be set down: straight on, nothing in the way, no drop on the way there */
function clearOf(f,u,from,to,free,height){let v=from,z=height(...houses.spot(f,u,from),f.z);for(let w=from;Math.abs(w)<=Math.abs(to)+.01;w+=Math.sign(to)*.2){const p=houses.spot(f,u,w),h=height(...p,z);if(!free(p,h)){if(w===v)continue;break}if(Math.abs(h-z)>.36)break;v=w;z=h}return v}
/** the same a little to one side when something stands right behind the door; past a rail when only a rail is in the way */
function aside(f,u,free,height,lim){let best=[u,1];for(const d of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){if(!lim(u+d))continue;const v=clearOf(f,u+d,1,3.4,free,height);if(v>best[1]+.3)best=[u+d,v];if(best[1]>2.5)break}return best}
function past(f,u,v,free,height){if(v<-2.4)return v;const z=height(...houses.spot(f,u,v),f.z);for(let w=v;w>-4.6;w-=.2){const p=houses.spot(f,u,w);if(!free(p,z+1.5))return v;const h=height(...p,z);if(w<-3&&Math.abs(h-z)<.25&&free(p,h))return w}return v}
function enter(e){
 if(S.room||S.veil||S.air||S.bike||S.bus||S.drive||S.jack||S.down||S.fall||S.swim)return;if(S.armed)arm();moves.stop()
 tone(520,240,.12,.06);noise(.25,.05,900,300,.05)
 veil(()=>{if(S.home)return;game.quit(true);game.count('room');const h=houses.enter(e);S.room=h;const f=h.way.e,[u]=h.R.up?[0]:houses.loc(f,S.x,S.y);const uu=clamp(u,-f.w/2+.6,f.w/2-.6);[S.x,S.y]=houses.spot(f,...aside(f,uu,(p,z)=>!h.block(...p,.36,false,z)&&!h.block(p[0]-f.nx,p[1]-f.ny,.3,false,z),h.at,q=>Math.abs(q)<=Math.max(.6,f.w/2-.45)));S.fl=S.gh=C.gh=h.at(S.x,S.y,f.z);S.vx=S.vy=0;S.view=S.view===2?0:S.view;S.yaw=C.yaw=Math.atan2(-f.nx,-f.ny);avatar.rotation.y=pi-S.yaw;S.pitch=-.04;C.free=.4;C.ox=C.oy=0;S.from=null;indoors(true);houses.show(h,S.fl);HUD();msg(h.R.full+(h.n>1?(h.R.up?' · 2 – '+(h.n+1)+' 楼都能走，从楼梯上去':' · 共 '+h.n+' 层能走，从楼梯上去'):''))})
}
function leave(d,quiet){
 const h=S.room;if(!h)return;const go=()=>{S.room=null;houses.hide(h);indoors(false);if(d){const e=d.d.real;let v=-.7,p;const u=h.R.up?0:d.u,free=(p,z)=>!yard(...p,.38,false,z);for(;v>-4;v-=.25){p=houses.spot(e,u,v);if(free(p,e.z))break}[S.x,S.y]=houses.spot(e,u,past(e,u,clearOf(e,u,v,-3.7,free,outdoors),free,outdoors));S.fl=S.gh=C.gh=outdoors(...p,e.z);S.yaw=C.yaw=Math.atan2(e.nx,e.ny);avatar.rotation.y=pi-S.yaw;C.free=2;S.from=null;S.vx=S.vy=0}HUD()}
 if(quiet)return go();if(S.veil)return;tone(300,520,.12,.05);veil(go)
}
function doorway(){
 if(S.veil)return
 if(S.room){houses.show(S.room,S.gh);if(!(clockNow<S.tendAt)){S.tendAt=clockNow+.25;houses.tend(S.room,S.x,S.y,S.gh||0,mobile?2:4)}houses.stir(S.room,S.x,S.y,S.gh||0,clockNow,Math.min(.1,clockNow-(S.stirAt||clockNow)));S.stirAt=clockNow;const d=houses.out(S.room,S.x,S.y,S.fl);if(d)leave(d);return}
 if(S.bike||S.bus||S.drive||S.jack||S.down||S.wind||S.auto||S.fall||S.swim||S.scan||S.armed||S.fly||S.view===2)return
 if(!S.air&&bridgeNear(1.05)){
  const e=bridgeNear(1.05)
  if((S.vx*(e.x-e.px)+S.vy*(e.y-e.py))>.6)return crossBridge(e)
 }
 const q=houses.near(S.x,S.y,S.fl||0,1.15);if(!q)return
 const K=S.keys,a=Math.hypot(...S.joy)>.3||K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight;if(!a)return S.push=0
 const m=-(S.vx*q.e.nx+S.vy*q.e.ny);S.push=m>.35?(S.push||0)+1:0;if(S.push>5){S.push=0;enter(q.e)}
}
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
const approach=(v,to,d)=>v+clamp(to-v,-d,d)
function advance(dx,dy,r){ // slide along whatever is in the way; returns the share of the step that was possible
 const ox=S.x,oy=S.y,h=feet()
 if(!block(S.x+dx,S.y,r,false,h))S.x+=dx
 if(!block(S.x,S.y+dy,r,false,h))S.y+=dy
 let x=S.x,y=S.y;if(!S.room&&h<3){[x,y]=people.push(x,y,.3);if(!S.bike)[x,y]=racks.push(x,y,.3);[x,y]=coach.push(x,y,r-.02)}if(!block(x,y,r,false,h)){S.x=x;S.y=y}else{S.x=ox;S.y=oy}
 S.fl=groundAt(S.x,S.y,S.fl||0)
 return Math.hypot(S.x-ox,S.y-oy)/(Math.hypot(dx,dy)||1)
}
// ---- falling off
const FALLS=2.1,LINES={person:['对不起对不起！','没看见有人…'],tree:['这树什么时候种的…','撞树上了…'],wall:['墙比我硬…','刹车！刹车！'],step:['台阶！台阶！','忘了这里有台阶…'],bus:['追尾了…','公交车比我硬…'],gate:['闸机还没开呀！','忘了先刷卡…'],rack:['全倒了…','多米诺骨牌！'],blast:['咳、咳咳…','打太近了！'],thrown:['哎哟——','跳车好帅…才怪'],beaten:['好汉饶命…','我错了我错了']}
let falls=0
function crash(kind,q,hx,hy){
 const s=Math.sin(S.head),c=Math.cos(S.head),far=clamp(.85+q*.17,1.1,2.7),d=S.steer<-.12?-1:S.steer>.12?1:falls%2?-1:1
 // thrown over the bars after hitting somebody, past the trunk after a tree, sideways or back off a wall
 const spots=(kind==='person'||kind==='blast'||kind==='thrown'?[[far,0],[far*.7,.8*d],[.1,1.15*d],[.1,-1.15*d],[-1,0]]:kind==='tree'?[[far*.8,1.2*d],[far*.8,-1.2*d],[-.1,1.15*d],[-.1,-1.15*d],[-1.05,0]]:[[-.3,1.2*d],[-.3,-1.2*d],[-1.15,0]])
 const at=(a,b)=>[S.x+s*a+c*b,S.y+c*a-s*b],clear=([a,b])=>[.25,.5,.75,1].every(k=>!block(...at(a*k,b*k),.33,false,feet())),[a,b]=spots.find(clear)||[0,0]
 let tilt=b?Math.sign(b):d;if(block(...at(0,tilt*.8),.2)&&!block(...at(0,-tilt*.8),.2))tilt=-tilt
 const way=a>.5?'front':a<-.5?'back':'side',air=.5+Math.min(q,12)*.016
 const lie=air+.95+Math.min(q,12)*.035,to=at(a,b),own=S.bike,ride=own?[[0,-tilt*.62],[-.75,-tilt*.5],[0,tilt*.95],[-1.3,0]].map(([u,v])=>at(u,v)).find(p=>!block(...p,.26,false,feet())&&!block((p[0]+to[0])/2,(p[1]+to[1])/2,.24,false,feet()))||[S.x,S.y]:null
 const walk=ride?clamp(dist(ride,to)/1.7,.3,1.4):0
 S.fall={t:0,kind,q,to,x:S.x,y:S.y,tilt,way,air,lie,stood:lie+.95,clean:lie+1.65,there:lie+1.65+walk,end:lie+1.65+(ride?walk+.95:0),beside:ride,stay:!S.bike,spin:S.v/WHEEL,flip:way==='front'&&q>7.5?pi*1.5:way==='back'?-pi/2:pi/2,wet:false}
 S.v=0;S.punch=null;S.auto=0;S.shake=clamp(.45+q*.05,.5,.95);S.hold=.05
 thud(1.15);tone(1250,380,.07,.06,'square',.05);tone(980,240,.09,.05,'square',.19);tone(2350,2290,.3,.04,'sine',.1)
 if(kind==='tree')fx.leaves(hx,hy,S.gh+4.1,mobile?9:16)
 if(S.view!==1)fx.dust(S.x+s*.55,S.y+c*.55,S.gh,5,.8);birds.startle(S.x,S.y,18)
 const l=LINES[kind];voice.say(l[falls++%l.length],2.5);if(kind==='gate'){people.guard(S.x,S.y,'ram');msg(mobile?'先点刷脸或刷卡，等杆子抬起来再骑':'先按 E 刷脸或 Q 刷卡，等杆子抬起来再骑')}else if(kind==='person'&&!S.fell){S.fell=true;msg(mobile?'摔车了 · 点铃铛可以让路人避开':'摔车了 · 按 R 响铃，前面的人会让开')}
}
function tumble(dt){ // thrown, lies there, gets up alone, dusts himself off, walks back, picks the bicycle up
 const f=S.fall,K=S.keys;f.t+=dt*(f.up===1&&(Math.hypot(...S.joy)>.3||K.KeyW||K.KeyF||K.ArrowUp)?1.8:1);f.spin*=Math.exp(-dt*1.1)
 const k=clamp(f.t/f.air,0,1),o=1-(1-k)**1.7,up=f.t<f.lie?0:clamp((f.t-f.lie)/(f.stood-f.lie),0,1),q=up<1?0:clamp((f.t-f.clean)/Math.max(.01,f.there-f.clean),0,1)
 f.k=k;f.up=up;f.dust=up<1?0:clamp((f.t-f.stood)/(f.clean-f.stood),0,1);f.walk=f.beside?q:0;f.lift=f.beside&&q===1?clamp((f.t-f.there)/.95,0,1):0
 const from=[lerp(f.sx??=S.x,f.to[0],o),lerp(f.sy??=S.y,f.to[1],o)],e=smooth(f.walk,0,1);f.x=f.beside?lerp(from[0],f.beside[0],e):from[0];f.y=f.beside?lerp(from[1],f.beside[1],e):from[1]
 if(k===1&&!f.wet){f.wet=true;if(S.view!==1)fx.dust(f.x,f.y,S.gh,7);thud(.55)}
 if(f.kind==='person'&&f.t<.5&&!f.beside){const v=f.q*.3*Math.exp(-6*f.t)*dt;advance(Math.sin(S.head)*v,Math.cos(S.head)*v,.42)}
 S.roll+=f.spin*dt
 // the bicycle stays on the ground until he has it by the handlebar
 const aim=f.walk>0&&f.walk<1?Math.atan2(f.beside[0]-f.to[0],f.beside[1]-f.to[1]):f.lift>0?Math.atan2(S.x-f.x,S.y-f.y):null
 if(aim!=null&&dist(f.to,f.beside)>.25)avatar.rotation.y+=wrap(pi-aim-avatar.rotation.y)*(1-Math.exp(-dt*10))
 if(f.dust>0&&f.dust<1&&(f.puff=(f.puff||0)-dt)<=0){f.puff=.22;if(S.view!==1)fx.dust(f.x,f.y,S.gh+.35,2,.35);noise(.07,.05,2600,900)}
 if(f.walk>0&&f.walk<1){const n=Math.floor(f.walk*dist(f.to,f.beside)/.42);if(n!==f.feet){f.feet=n;tone(170,90,.05,.05)}}
 if(f.lift>.12&&!f.clink){f.clink=true;tone(1750,1500,.08,.05,'triangle');tone(2300,2250,.16,.03,'sine',.06)}if(f.lift>.9&&!f.set){f.set=true;tone(210,120,.07,.09);tone(1500,1430,.06,.03,'triangle',.02)}
 if(f.t>=f.end){if(f.stay){C.ox-=f.to[0]-S.x;C.oy-=f.to[1]-S.y;[S.x,S.y]=f.to}else if(f.beside){S.from=[f.x,f.y];S.hop=0;avatar.rotation.y=pi-S.head}S.fall=null;S.vx=S.vy=0;S.v=S.steer=S.lean=0;if(!f.beside)S.hop=.55;S.lookT=-9}
}
function border(){if(clockNow-(S.warned||-9)>3.5){S.warned=clockNow;msg('再往前就离开两个校区了，到这里掉头吧')}}
/** the view keeps its place behind the rider; only right after getting on it swings round once */
function turnWith(a,dt){
 S.yaw+=a;C.yaw+=a;if(drag)drag.angle+=a;if(!(S.align>0))return
 S.align-=dt;if(drag)S.align=0;else S.yaw+=wrap(S.head-S.yaw)*(1-Math.exp(-dt*6))
}
/** a place o metres to the right of the guided route */
function beside(m,o=0){const p=path.at(m);if(!o)return p;const [a,b]=path.at(Math.min(path.length,m+.7)),[c,d]=path.at(Math.max(0,m-.7)),l=Math.hypot(a-c,b-d)||1;return [p[0]+(b-d)/l*o,p[1]-(a-c)/l*o]}
/** on the guided tour: round a bus that comes the other way or stands on the route, instead of waiting for each other */
function swerve(dt){
 S.dodge??=0;const t=S.meters,far=7+S.v*1.15,clear=o=>{for(let u=.4;u<far;u+=.7){const m=t+u;if(m>path.length-3)break;const [x,y]=beside(m,o);if(o?block(x,y,.42):block.what(x,y,.5)==='bus')return false}return true}
 let to=0;if(t<path.length-9&&coach.list.some(b=>Math.hypot(b.x-S.x,b.y-S.y)<far+5)&&!clear(0)){to=S.dodgeTo&&clear(S.dodgeTo)?S.dodgeTo:[1.45,-1.45,1.9,-1.9,2.4,-2.4].find(clear)??S.dodgeTo??0;S.v=Math.min(S.v,Math.max(3.2,pace()[1]*.55))}
 else if(S.dodge&&coach.list.some(b=>Math.hypot(b.x-S.x,b.y-S.y)<b.L/2+6.2))to=S.dodgeTo||0      // still alongside, or the camera is
 S.dodgeTo=to;const d=clamp(to-S.dodge,-dt*(1.3+S.v*.3),dt*(1.3+S.v*.3));if(d){const [x,y]=beside(t,S.dodge+d);if(!block(x,y,.36)){S.dodge+=d;S.x=x;S.y=y}}
}
function move(dt,now){
 if(S.fall)return tumble(dt)
 if(S.swim)return swimming(dt)
 if(S.fly)return flying(dt)
 if(S.air?.over)return
 if(S.jack)return town.seizing(dt)
 if(S.down){S.v=S.vx=S.vy=0;return}
 if(S.drive)return town.steering(dt)
 if(S.bus)return riding(dt,now)
 const K=S.keys,f=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-S.joy[1],-1,1),side=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+S.joy[0],-1,1)
 const n=Math.hypot(f,side),ox=S.x,oy=S.y,sprint=K.ShiftLeft||K.ShiftRight
 if(n>.05&&S.auto){S.auto=0;S.v=Math.min(S.v,S.bike?12:6);HUD()}
 const top=S.landT>0&&!S.bike?Math.min(1.2,pace()[1]):pace()[1];S.landT=(S.landT||0)-dt
 if(S.auto){
  S.v=approach(S.v,top,dt*(3+top*.8))
  swerve(dt)
  let t=S.meters,remaining=S.v*dt
  while(remaining>0){
   const ds=Math.min(.16,remaining),nm=Math.min(path.length,t+ds),[x,y]=beside(nm,S.dodge)
   if(block.what(x,y,.38)==='bus'){S.v=0;break}   // let it pass
   if(!active[region(y)]){S.auto=0;msg('前方暂不可通行');break}
   if(block(x,y)){if(S.dodge){S.v=0;S.dodgeTo=0;break}S.auto=0;msg('前方暂不可通行');break}
   S.x=x;S.y=y;t=nm;remaining-=ds
   if(t===path.length){
    S.auto=0;S.v=0
    // The route ends on the campus side of the inscription. Fade to its public-facing viewpoint.
    setTimeout(()=>{if(!S.home&&!S.popup&&!S.loading&&!S.auto&&Math.hypot(S.x-x,S.y-y)<.2)go(8,false,true)},260)
    break
   }
  }
  S.meters=t;const reach=clamp(S.v*1.1,3.4,16),[a,b]=beside(t+reach,S.dodge),[c,d]=beside(t+Math.min(2.2,reach),S.dodge+clamp((S.dodgeTo||0)-S.dodge,-.6,.6))
  const want=t<path.length-.6?Math.atan2(c-S.x,d-S.y):S.head,was=S.head;S.head+=wrap(want-S.head)*(1-Math.exp(-dt*(5+S.v*.5)))
  S.lean=damp(S.lean,S.bike?clamp(wrap(S.head-was)/Math.max(dt,.001)*S.v/9.8*.7,-.4,.4):0,6,dt);S.steer=damp(S.steer,clamp(wrap(want-S.head)*2,-1,1),6,dt)
  if(S.autoYaw&&t<path.length-.08)S.yaw+=wrap(Math.atan2(a-S.x,b-S.y)-S.yaw)*(1-Math.exp(-dt*(2.4+S.v*.12)))
 }else if(S.bike){
  const was=S.head;try{
  // throttle and steering, with weight: it rolls on, brakes, and leans into turns
  const goal=f>.05?top*(sprint?1.3:1)*Math.min(1,f*1.05):f<-.05?(S.v>.4?0:-1.1):Math.abs(side)>.4&&S.v<1.2?1.2:0
  S.v=approach(S.v,goal,dt*(f>.05?(S.v>goal?2.2:2.6+top*.34):f<-.05?8.5:Math.abs(S.v)>1.3?1.15+S.v*.12:2.4))
  S.steer=damp(S.steer,side,side?5.5:8,dt)
  const q=Math.abs(S.v),limit=Math.min(q/(1.55+q*.36),9.5/Math.max(q,.5)),w=S.steer*limit*Math.sign(S.v||1);S.head+=w*dt
  S.lean=damp(S.lean,clamp(Math.atan(w*S.v/9.8)*.72,-.48,.48),8,dt)
  if(q>.01){
   const c=Math.cos(S.head),s=Math.sin(S.head),k=S.v*dt
   const hit=q>FALLS?people.front(S.x+s*.4,S.y+c*.4,S.v>0?S.head:S.head+pi,.95,1.2):null
   if(hit){people.knock(hit,s*S.v,c*S.v,.75+q*.06,'crash');return crash('person',q)}
   const parked=S.v>0?racks.ahead(S.x+s*.75,S.y+c*.75):racks.ahead(S.x-s*.7,S.y-c*.7)
   if(parked){racks.knock(parked,s*S.v,c*S.v,1.4+q*.25);if(q>FALLS&&S.v>0)return crash('rack',q);S.v*=-.2}
   // sports grounds are for people on foot
   if(S.v&&!noRide(S.x,S.y)&&noRide(S.x+s*(k+Math.sign(k)*1.05),S.y+c*(k+Math.sign(k)*1.05))){if(clockNow-(S.warned||-9)>2.5){S.warned=clockNow;msg(mobile?'操场里不能骑车 · 下车后步行进去':'操场里不能骑车 · 按 F 下车，步行进去');thud(.4)}S.v*=-.25;return}
   const sg=Math.sign(k),nx=S.x+s*(k+sg*.62),ny=S.y+c*(k+sg*.62),nose=block(nx,ny,.24)
   const got=nose?0:advance(s*k,c*k,.42)
   if(got<.35){
    let out=0;for(const a of [.35,-.35,.7,-.7,1.1,-1.1])if(!block(S.x+Math.sin(S.head+a)*.75*sg,S.y+Math.cos(S.head+a)*.75*sg,.4)){out=a;break}
    // head-on at speed: down you go. A shallow brush only glances off, water and the campus edge just stop the bike.
    const what=block.what(nx,ny,.3)||block.what(S.x+s*k,S.y+c*k,.45)
    if(q>FALLS&&S.v>0&&Math.abs(out)!==.35&&(what==='tree'||what==='wall'||what==='step'||what==='gate'||what==='bus'))return crash(what,q,nx,ny)
    if(S.v>1.4&&!out||S.v>FALLS&&what==='water'){const p=brink(S.head,q);if(p){ // the bicycle stays on the bank, the frog does not
     racks.leave(S.own,S.x,S.y,S.head);S.bike=false;S.lean=S.steer=0;thud(.5);return plunge(p,q)}}
    if(what==='edge')border()
    else if(what==='step'){if(clockNow-(S.warned||-9)>2.5){S.warned=clockNow;msg(mobile?'台阶骑不上去 · 先下车再走上去':'台阶骑不上去 · 按 F 下车走上去')}thud(.35);S.v*=-.2;return}
    else if(q>2.6){S.shake=Math.min(.8,q*.09);thud(.5)}
    S.head+=out*Math.min(1,dt*7);S.v=out?S.v*Math.exp(-dt*7):-S.v*.16
   }
  }
  }finally{turnWith(wrap(S.head-was),dt)}
 }else{
  if(S.charge&&game.charge(dt))return
  const v=Math.min(16.5,top*(sprint?1.55:1)*(game?.speed||1))*Math.min(1,n)/(n||1),s=Math.sin(S.yaw),c=Math.cos(S.yaw),l=S.air?.h>.035?(n>.05?4.4:1.1):n>.05?10.5:13
  S.vx=damp(S.vx,(f*s+side*c)*v,l,dt);S.vy=damp(S.vy,(f*c-side*s)*v,l,dt)
  if(S.round){if((S.round.t-=dt)<0||n<.05||S.air)S.round=null;else{S.vx=S.round.x*2.4;S.vy=S.round.y*2.4}}
  if(!S.room&&S.air?.h>.5&&ahead(S.vx,S.vy))S.vx=S.vy=0
  let got=1;{const m=Math.max(1,Math.ceil(Math.hypot(S.vx,S.vy)*dt/.26));for(let i=1;i<m&&got>.45;i++)got=advance(S.vx*dt/m,S.vy*dt/m,.38);if(Math.hypot(S.vx,S.vy)>.03&&got>.45)got=advance(S.vx*dt/m,S.vy*dt/m,.38)}
  // a post or a lamp straight ahead: step round it instead of standing in front of it
  if(got<.35&&n>.05&&!S.air&&!S.round){const l=Math.hypot(S.vx,S.vy);if(l>.4){const u=S.vx/l,w=S.vy/l,H=feet(),open=o=>{for(let k=0;k<1.05;k+=.2)if(block(S.x+w*o+u*k,S.y-u*o+w*k,.35,false,H))return false;return !block(S.x+w*o*.6-u*.12,S.y-u*o*.6-w*.12,.35,false,H)},o=[.35,-.35,.6,-.6,.85,-.85,1.1,-1.1,1.3,-1.3].find(open);if(o){const d=Math.hypot(o,.3);S.round={x:(w*o-u*.22)/d,y:(-u*o-w*.22)/d,t:Math.abs(o)/2.4+.05}}}}
  if(Math.hypot(S.vx,S.vy)>.03&&got<.45){
   const e=S.room?'':block.what(S.x+S.vx*.12,S.y+S.vy*.12,.38);if(e==='edge')border()
   const a=S.room||S.auto?null:heading();S.lip=a!=null&&e!=='edge'?(S.lip||0)+dt:0;if(S.lip>.14){const p=brink(a,top);if(p){S.lip=0;return plunge(p,top)}}
  }else S.lip=0
  S.v=Math.hypot(S.x-ox,S.y-oy)/Math.max(dt,.001)
  if(S.v<Math.hypot(S.vx,S.vy)*.5){S.vx*=.8;S.vy*=.8}
  S.lean=damp(S.lean,0,8,dt)
 }
 const dx=S.x-ox,dy=S.y-oy,sp=Math.hypot(dx,dy)/Math.max(dt,.001)
 if(S.bike||S.auto)avatar.rotation.y=pi-S.head
 else if(S.armed){avatar.rotation.y+=wrap(pi-S.yaw-avatar.rotation.y)*(1-Math.exp(-16*dt))}
 else if(sp>.12&&!S.punch){const y=Math.atan2(dx,-dy);avatar.rotation.y+=wrap(y-avatar.rotation.y)*(1-Math.exp(-12*dt))}
 if(S.bike){S.roll+=S.v*dt/WHEEL;if(S.v>.2&&(S.auto||f>.05))S.crank+=clamp(S.v*1.5,2.2,13)*dt;S.stride=damp(S.stride,0,12,dt)}
 else{
  const amp=sp<.12||game?.glide?0:clamp(.3+sp*.105,0,.95);S.stride=damp(S.stride,amp,10,dt)
  S.step+=Math.min(19,sp*pi/(.86*Math.sin(Math.max(.35,amp)))*.8)*dt
 }
}
// ---- cartoon punch
let audio
function tone(from,to,len,vol,type='sine',delay=0){
 if(S.mute)return
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume()
  const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+len)
 }catch{}
}
// the big bang: everything goes through one limiter so that it can be loud without breaking up
let grain,limiter
function bus2(){audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();if(!limiter){limiter=audio.createDynamicsCompressor();limiter.threshold.value=-11;limiter.knee.value=6;limiter.ratio.value=12;limiter.attack.value=.002;limiter.release.value=.22;limiter.connect(audio.destination);const n=audio.sampleRate*3|0;grain=audio.createBuffer(1,n,audio.sampleRate);const d=grain.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return limiter}
function air(len,vol,f0,f1,at=0){if(S.mute)return;try{const o=bus2(),t=audio.currentTime+at,s=audio.createBufferSource(),q=audio.createBiquadFilter(),g=audio.createGain();s.buffer=grain;q.type='lowpass';q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(q).connect(g).connect(o);s.start(t,Math.random()*(2.9-Math.min(2.8,len)),len+.02)}catch{}}
function sub(from,to,len,vol,at=0,type='sine'){if(S.mute)return;try{const o=bus2(),t=audio.currentTime+at,s=audio.createOscillator(),g=audio.createGain();s.type=type;s.frequency.setValueAtTime(from,t);s.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0004,t+len);s.connect(g).connect(o);s.start(t);s.stop(t+len+.02)}catch{}}
function boom(k,wet){
 air(.06,1.6*k,11000,2600);air(.45,1.5*k,3000,240);air(2.3,1.35*k,760,42,.02);sub(125,27,.95,1.7*k);sub(62,21,1.6,1.1*k,.05,'triangle')
 for(let i=0;i<3;i++){air(.5,.7*k,1500,110,.1+i*.105);sub(90,32,.35,.6*k,.1+i*.105)}
 air(1.7,.28*k,420,60,.5)   // comes back from the buildings
 if(wet){air(1.1,.7*k,6000,900,.08);air(1.4,.35*k,3800,1200,.7)}
}
const thud=(v=1)=>{tone(190,46,.19,.34*v);tone(620,120,.07,.09*v,'square')},noise=(len,vol,f0,f1,delay=0)=>{if(S.mute)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();const n=audio.sampleRate*len|0,b=audio.createBuffer(1,n,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**1.6;const s=audio.createBufferSource(),q=audio.createBiquadFilter(),g=audio.createGain(),t=audio.currentTime+delay;s.buffer=b;q.type='lowpass';q.frequency.setValueAtTime(f0,t);q.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.value=vol;s.connect(q).connect(g).connect(audio.destination);s.start(t)}catch{}},bell=()=>{for(const d of [0,.13]){tone(2350,2290,.34,.05,'sine',d);tone(3520,3480,.2,.025,'sine',d)}}
const tallness=()=>K.H
const facing=()=>S.view===1?S.yaw:pi-avatar.rotation.y
// up and down on the spot or in a run; the key can be held to keep bouncing
const heading=()=>{ // where the keys or the stick point, or null
 const K=S.keys,f=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-S.joy[1],-1,1),l=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+S.joy[0],-1,1)
 return Math.hypot(f,l)>.15?S.yaw+Math.atan2(l,f):null
}
/** a low hedge, rail or bar right ahead: find the free spot behind it and the height to clear */
function vault(){
 const a=heading();if(a==null||S.room||S.fl>3)return null
 for(const t of [0,.22,-.22,.42,-.42]){const o=over(a+t);if(o)return o}
 return null
}
function over(a){
 const s=Math.sin(a),c=Math.cos(a),h=S.fl||0;let first=0,top=0
 for(let k=.12;k<3.5;k+=.12){
  const x=S.x+s*k,y=S.y+c*k
  const g=outdoors(x,y,h+.45);if(first&&k-first>.1&&g<h+1.05&&!yard(x,y,.37,false,g))return {to:[x,y],z:g,top,k}
  if(!yard(x,y,.37,false,h))continue
  if(!first){if(k>1.15)return null;first=k}
  if(yard.wet(x,y,.34)&&!yard.dry(x,y,.34,false,h))return {to:[S.x+s*Math.max(k,1.3),S.y+c*Math.max(k,1.3)],wet:true,top,k}
  if(yard.dry(x,y,.3,false,h)){let e=.12;while(e<.72&&yard.dry(x,y,.3,false,h+e))e+=.12;if(e>=.72)return null;top=Math.max(top,e+.45)}
 }
 return null
}
// ---- flying: goes on until it is told to land
const solids=()=>{const l=[];for(const t of group.children)if(t.visible&&t.userData.trees)for(const m of t.children)if(m.isMesh&&!m.isInstancedMesh&&m.geometry.index)l.push(m);return l}
const wings=flight({S,cast,solids,ground:outdoors,yard,trees:yard.trees,site:(x,y)=>inside(x,y,data.site),edge:()=>border()})
function grounded(){S.fly=null;S.keys.Space=S.keys.KeyC=false;S.leap=false;if(moves?.now==='fly')moves.stop();$('wing').hidden=true}
function land(){if(!S.fly)return;S.fly.land=true;S.fly.goal=null;msg('收翅膀，准备落地')}
function flying(dt){
 const K=S.keys,F=S.fly,f=clamp((K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)-S.joy[1],-1,1),l=clamp((K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0)+S.joy[0],-1,1),axis=clamp((K.Space||F.up?1:0)-(K.KeyC||F.down?1:0),-1,1)
 const r=wings.step(dt,f,l,pace()[1]*(K.ShiftLeft||K.ShiftRight?1.5:1),axis)
 if((F.flap-=dt)<0){F.flap=axis>0?.3:.46;noise(.16,.05,760,240)}
 if(S.v>.4){const y=pi-Math.atan2(S.vx,S.vy);avatar.rotation.y+=wrap(y-avatar.rotation.y)*(1-Math.exp(-7*dt));S.face=null}
 S.stride=damp(S.stride,0,12,dt)
 if(r==='wet'){const to=[S.x,S.y];S.gh=F.z;grounded();return plunge(to,1.5,.05)}
 if(r==='land'){S.fl=S.gh=groundAt(S.x,S.y,F.z);grounded();S.air={h:0,v:0,sq:0,down:.13};S.vx=S.vy=0;tone(150,70,.1,.12);fx.dust(S.x,S.y,S.gh,6,.6);msg('落地了');HUD();return}
 if(r==='roof'){F.land=false;if(clockNow-(S.warned||-9)>2.5){S.warned=clockNow;msg('下面不能站人，飞到空地上方再落')}}
}
/** free height above the feet, up to ten metres */
function headroom(x,y,z){let m=11;for(const [a,b] of [[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]]){const h=cast(fabric(),tmp3.set(x+a,z+.5,-y-b),up3,.01,11);if(h)m=Math.min(m,h.distance+.5)}return m}
/** something solid in the way while high up in a jump */
function ahead(vx,vy){const l=Math.hypot(vx,vy);if(l<.2)return false;const d=dir3.set(vx/l,0,-vy/l);for(const h of [.1,.7,K.H-.1])if(cast(fabric(),tmp3.set(S.x,S.gh+S.air.h+h,-S.y),d,.01,.62+l*.03))return true;return false}
function requestJump(){
 if(S.view===2||S.loading||S.veil||S.down||S.scan||S.fly||S.fall||S.swim||S.jack)return
 if(S.bike||S.bus||S.drive)return msg('下车以后才能跳')
 if(S.auto){S.auto=0;HUD()}
 if(!S.air||S.air.down>0||S.air.v<0&&S.air.h<.28){S.leap=true;S.bufferTo=clockNow+.2}
}
function hopOn(dt){
 if(clockNow>S.bufferTo)S.leap=false
 if(S.fly)return
 const K=S.keys.KeyC||S.leap,ok=!S.home&&!S.fall&&!S.swim&&!S.bike&&!S.bus&&!S.drive&&!S.jack&&!S.down&&!S.scan&&!S.auto,a=S.air
 if(a?.over){ // on the way across
  a.t+=dt;const k=Math.min(1,a.t/a.T);S.x=lerp(a.x0,a.x1,k);S.y=lerp(a.y0,a.y1,k);a.z=lerp(a.z0,a.z1,k);a.h=4*a.top*k*(1-k);a.v=4*a.top*(1-2*k)/a.T;a.sq=clamp(-a.v*.022,-.09,.05)
  if(k===1){S.air={h:0,v:0,sq:0,down:.13};S.fl=S.gh=a.z1;tone(150,70,.1,.12);fx.dust(S.x,S.y,S.gh,5,.6)}
  return
 }
 if(!a){if(K&&ok){const o=vault()
  if(o){S.leap=false;if(moves.now)moves.stop();S.punch=null;tone(300,720,.18,.07,'triangle');avatar.rotation.y=pi-Math.atan2(o.to[0]-S.x,o.to[1]-S.y)
   if(o.wet&&yard.wet(...o.to,.25))return plunge(o.to,3,o.top)
   if(!o.wet){const d=dist([S.x,S.y],o.to);S.air={over:true,t:0,T:.36+.11*d,x0:S.x,y0:S.y,x1:o.to[0],y1:o.to[1],z0:S.fl||0,z1:o.z,z:S.fl||0,top:Math.max(.62,o.top+.2+Math.max(0,o.z-S.fl)*.5),h:0,v:3,sq:-.1};S.vx=S.vy=0;return}}
  game?.count('jump');S.leap=false;if(moves.now)moves.stop();S.air={h:0,v:4.75,sq:-.1,down:0};tone(300,620,.14,.06,'triangle')}return}
 if(a.down>0||!ok&&a.h<=0){a.down-=dt;a.sq=.2*Math.sin(pi*clamp(a.down/.13,0,1));if(a.down<=0){if(K&&ok){game?.count('jump');a.big=false;S.leap=false;a.v=4.75;a.down=0;a.h=.001;tone(300,620,.14,.06,'triangle')}else S.air=null}return}
 if(a.v>0){
  const margin=S.room?hInside():headroom(S.x,S.y,S.gh+a.h)-tallness()-.13
  if(margin<dt*a.v)a.v=Math.max(0,margin/dt)
 }
 function hInside(){const h=S.room;return h.R.H-.28-((S.gh-h.base)%h.R.H)-a.h-tallness()}
 a.h+=a.v*dt-6.25*dt*dt;a.v-=12.5*dt;a.sq=clamp(-a.v*.022,-.09,.05)
 if(a.h<=0){a.h=0;a.down=.13;tone(150,70,.1,.12);fx.dust(S.x,S.y,S.gh,5,.6)}
}
// ---- into the water, and out again
/** the feet hang this far below the surface; how high the water stands at a spot (lake or swimming pool) */
const DEEP=.98,sea=(x,y)=>yard.sealevel(x,y),K0=()=>.62*K.H   // K0: how far ahead a hand goes in
function plunge(to,q=1.5,top=0){
 if(S.swim)return;if(S.armed){S.armed=false;$('aim').hidden=true}
 moves.stop();S.punch=S.air=S.scan=null;const d=dist([S.x,S.y],to);S.v=S.vx=S.vy=0;S.stride=0
 avatar.traverse(o=>{if(o.isMesh&&!o.renderOrder)o.renderOrder=-2})   // legs first, then the water over them
 const top_=sea(...to);S.swim={k:'in',sea:top_,tank:!!yard.tank(...to),t:0,T:.38+.1*d,x0:S.x,y0:S.y,x1:to[0],y1:to[1],z0:S.gh,z1:top_-DEEP,up:Math.max(.3+q*.05,top+.1),z:S.gh,v:0,idle:0,a:Math.atan2(to[0]-S.x,to[1]-S.y)}
 avatar.rotation.y=pi-S.swim.a;tone(520,1150,.22,.06,'triangle');HUD()
}
/** a spot in the water straight ahead with nothing but water on the way */
function brink(a,q=0){
 const s=Math.sin(a),c=Math.cos(a);for(let f=clamp(1.3+q*.17,1.3,2.8);f>.5;f-=.15){const p=[S.x+s*f,S.y+c*f];if(!yard.wet(...p,.3))continue;let ok=true;for(let k=.2;k<=f;k+=.2)if(yard.dry(S.x+s*k,S.y+c*k,.28,false,S.fl||0)){ok=false;break}if(ok)return p}
 return null
}
const bank=(x,y)=>{const h=Math.max(0,outdoors(x,y,.6));return !yard(x,y,.4,false,h)&&h<1.1?h:null}
function ashore(){for(let r=.6;r<60;r+=.5)for(let i=0;i<32;i++){const p=[S.x+r*Math.sin(i*pi/16),S.y+r*Math.cos(i*pi/16)];if(bank(...p)!=null)return p}return null}
function swimming(dt){
 const w=S.swim;w.t+=dt;S.stride=damp(S.stride,0,12,dt)
 if(w.k!=='swim'){
  const k=clamp(w.t/w.T,0,1);S.x=lerp(w.x0,w.x1,k);S.y=lerp(w.y0,w.y1,k);w.z=lerp(w.z0,w.z1,w.k==='in'?k*k:1-(1-k)**2)+4*w.up*k*(1-k)
  if(w.k==='in'&&!w.hit&&k>.55&&w.z<w.sea-.15){w.hit=true;rk.splash(S.x,w.sea,-S.y,1);noise(.5,.4,5600,700);noise(1,.2,2400,420,.08);tone(210,60,.22,.24);birds.startle(S.x,S.y,12)}
  if(k<1)return
  if(w.k==='in'){Object.assign(w,{k:'swim',t:0,idle:0});voice.say((w.tank?['扑通！','水好清！','游两圈！']:['扑通！','水好凉！','咕噜咕噜…'])[falls++%3],2);if(w.tank&&!S.swam){S.swam=true;msg(mobile?'推摇杆游泳 · 推到底是自由泳，顶着池边往前推就上岸':'W A S D 游泳 · 按住 Shift 自由泳，顶着池边往前就上岸')}}
  else{S.swim=null;S.fl=S.gh=w.z1;S.drip=2.6;S.v=0;tone(150,70,.1,.12);noise(.25,.1,3200,900);voice.say(['全身都湿了…',me()+'不怕水！','甩一甩水'][falls++%3],2.2);HUD()}
  return
 }
 w.z=w.sea-DEEP+.05*Math.sin(clockNow*2.4)-.34*Math.exp(-w.t*3.4)*Math.cos(w.t*5)
 let a=heading();if(a==null){w.idle+=dt;if(w.idle>1.3&&!w.tank){w.exit??=ashore();if(w.exit)a=Math.atan2(w.exit[0]-S.x,w.exit[1]-S.y)}}else{w.idle=0;w.exit=null;w.stuck=0}
 const K=S.keys;w.fast=!!(K.ShiftLeft||K.ShiftRight||Math.hypot(S.joy[0],S.joy[1])>.92);const top=(w.fast?2.7:1.6)*(w.t<.5?0:1);w.v=damp(w.v,a==null?0:top,3.5,dt);if(a!=null){w.a+=wrap(a-w.a)*(1-Math.exp(-dt*7));avatar.rotation.y+=wrap(pi-w.a-avatar.rotation.y)*(1-Math.exp(-dt*9))}
 const free=(x,y)=>yard.wet(x,y,.3)&&!yard.dry(x,y,.3,false,0),X=S.x+Math.sin(w.a)*w.v*dt,Y=S.y+Math.cos(w.a)*w.v*dt;let moved=true
 if(free(X,Y)){S.x=X;S.y=Y}else if(free(X,S.y)&&Math.abs(X-S.x)>w.v*dt*.5)S.x=X;else if(free(S.x,Y)&&Math.abs(Y-S.y)>w.v*dt*.5)S.y=Y;else moved=false
 S.v=moved?w.v:0;w.arm=(w.arm||0)+dt*lerp(3+w.v*3.2,7.4,w.crawl||0);w.push=moved||a==null?0:(w.push||0)+dt
 if(w.crawl>.6&&moved){const n=Math.floor(w.arm/pi);if(n!==w.beat){w.beat=n;const q=n%2?1:-1,s=Math.sin(w.a),c=Math.cos(w.a),x=S.x+s*K0()+c*.24*q,y=S.y+c*K0()-s*.24*q;rk.flick(x,w.sea,-y,s*w.v,-c*w.v,mobile?4:8);rk.ripple(x,-y,.45);noise(.13,.045,3000,800)}if((w.kick=(w.kick||0)-dt)<0){w.kick=.11;rk.flick(S.x-Math.sin(w.a)*.75,w.sea,-(S.y-Math.cos(w.a)*.75),0,0,mobile?2:3)}}
 if((w.ring=(w.ring||0)-dt)<0){w.ring=.5-.12*w.v;rk.ripple(S.x,-S.y,.5+.25*w.v);if(w.v>.8)noise(.16,.035,2600,700)}
 if(!moved&&a!=null&&w.t>.6&&w.push>(w.tank?.38:0))for(const t of [0,.35,-.35,.8,-.8])for(let f=.4;f<3;f+=.15){const x=S.x+Math.sin(a+t)*f,y=S.y+Math.cos(a+t)*f,h=bank(x,y);if(h!=null)return climb([x,y],h)}
 if(w.exit&&!moved&&(w.stuck=(w.stuck||0)+dt)>.6)climb(w.exit,bank(...w.exit)??0)
}
function climb(p,h){const w=S.swim,d=dist([S.x,S.y],p);Object.assign(w,{k:'out',t:0,T:.5+.09*d,x0:S.x,y0:S.y,x1:p[0],y1:p[1],z0:w.z,z1:h,up:.55+.08*d,v:0,a:Math.atan2(p[0]-S.x,p[1]-S.y)});avatar.rotation.y=pi-w.a;rk.splash(S.x,w.sea,-S.y,.4);noise(.4,.2,4200,900);tone(260,620,.2,.07,'triangle')}
function emote(k){
 if(S.home||S.popup&&S.popup!=='emote'||S.loading||S.fall||S.swim||S.scan)return
 if(S.popup==='emote')close()
 if(S.fly)return land()
 if(S.jack||S.down)return
 if(S.bike||S.bus||S.drive)return msg(S.bus||S.drive?'下车以后再做动作':'先下车，再做动作')
 if(S.auto){S.auto=0}
 if(S.armed)S.armed=false
 if(S.view===2)look(S.back||0);if(S.view===1){look(0);S.peek=true}
 let room=0;while(room<1.15&&!block(S.x,S.y,.34,S.gh+1.7+room)&&!block(S.x,S.y,.34,S.gh+2.1+room))room+=.15
 const p=moves.start(k,{room:Math.max(.12,room-.1),free:!S.room,lean:()=>S.fly?.lean||0});if(!p)return
 solo.start(p.k)
 if(p.k==='fly'){if(S.room)msg('飞起来了 · 走动就会落下来');else{wings.start();$('wing').hidden=false;msg(mobile?'飞起来了 · 摇杆控制方向，按住上升、下降':'飞起来了 · WASD 飞行，空格上升，C 下降，H 落地')}}
 game.count('emote');S.punch=S.air=null;S.face=S.yaw+pi-.42;S.vx=S.vy=S.v=0;S.laughed=0
 if(p.say)voice.say(p.say[(S.said=(S.said||0)+1)%p.say.length],Math.min(2.6,p.t-1))
 if(p.k==='shh')noise(.7,.07,5200,3600);else if(p.k==='fly'){for(let i=0;i<9;i++)noise(.13,.045,900,260,i*.35);tone(420,900,.7,.05,'triangle')}else if(p.k==='smug')tone(210,170,.35,.07,'triangle');else if(p.k==='cocky'){tone(330,250,.16,.08,'sawtooth');tone(260,340,.22,.07,'sawtooth',.2)}else if(p.k==='squat'){tone(620,860,.16,.05);tone(860,1040,.2,.05,'sine',.16)}else if(p.k==='think')tone(260,230,.5,.05,'triangle')
 HUD()
}
function emoting(dt){
 const k=moves.now;if(!k){if(S.peek){S.peek=false;look(1)}return}
 if(S.fall||S.bike||S.bus||S.drive||S.jack||S.wind||S.toss||S.punch||S.armed||S.v>.25&&!S.fly)moves.stop()
 if(S.face!=null&&S.v<.2)avatar.rotation.y+=wrap(pi-S.face-avatar.rotation.y)*(1-Math.exp(-9*dt))
 if(k==='laugh'&&S.look!=='frog'&&(S.laughed-=dt)<=0){S.laughed=.19+Math.random()*.05;const f=300+Math.random()*120;tone(f*1.25,f*.8,.11,.07,'triangle');tone(f*2.4,f*1.7,.07,.02,'sine')}
}
const BLOWS={jab:[.34,.10],hook:[.42,.15],kick:[.52,.2],upper:[.62,.24],fly:[.66,.2]}
function punch(who){
 if(S.home||S.popup||S.loading||S.fall||S.swim||S.scan||S.bus||S.fly||S.drive||S.jack||S.down)return
 if(S.armed)return fire()
 if(S.punch){S.punch.next=who||true;return}
 S.combo=S.comboT>0?(S.combo+1)%4:0;S.comboT=.95;if(S.air?.over)return
 let dir=S.bike?S.head:S.view===1||S.auto?S.yaw:facing()
 const aimed=!S.room&&S.fl<3&&(who||people.front(S.x,S.y,dir,2.5,1.5)||people.front(S.x,S.y,S.yaw,2.5,1.2))
 if(aimed)dir=Math.atan2(aimed.x-S.x,aimed.y-S.y)
 const fp=S.view===1,run=Math.hypot(S.vx,S.vy)>4&&!S.bike&&!fp,kind=S.bike?'jab':run?'fly':fp?['jab','hook','jab','upper'][S.combo]:['jab','hook','kick','upper'][S.combo],[T,at]=BLOWS[kind]
 if(run)S.combo=3
 S.punch={t:0,kind,k:S.combo%2?-1:1,dir,T,at,who:aimed,run:Math.hypot(S.vx,S.vy),done:false};tone(420,170,.1,.05,'triangle');noise(.12,.04,2600,700,at*.6)
}
function strike(dt){
 S.comboT-=dt;if(S.reel&&(S.reel.t+=dt)>.4)S.reel=null
 const p=S.punch;if(!p)return
 p.t+=dt;if(S.fall||S.down||S.swim)return void(S.punch=null)
 if(!S.bike&&!S.auto){const s=Math.sin(p.dir),c=Math.cos(p.dir);if(p.kind==='fly'&&p.t<.34&&!p.landed)advance(s*(p.run+1.5)*dt,c*(p.run+1.5)*dt,.3);else if(p.who&&p.t<p.at&&dist([p.who.x,p.who.y],[S.x,S.y])>1.02)advance(s*4*dt,c*4*dt,.3)}
 if(!S.bike&&!S.auto)avatar.rotation.y+=wrap(pi-p.dir-avatar.rotation.y)*(1-Math.exp(-26*dt))
 if(!p.done&&p.t>p.at){
  p.done=true;const s=Math.sin(p.dir),c=Math.cos(p.dir),n=!S.room&&S.fl<3&&people.front(S.x,S.y,p.dir,S.bike?2.1:1.75,1.05)
  if(n){if(p.kind==='fly'){p.landed=true;S.landT=.85;S.vx*=.2;S.vy*=.2}
   const law=n.kind==='guard'||n.role==='law',big=p.kind==='upper'||p.kind==='fly',down=S.bike?people.knock(n,s,c,1.1):big?people.knock(n,s,c,p.kind==='fly'?1.8:1.3,'hit',p.kind==='upper'?1.6:.3):people.hurt(n,s,c,p.kind==='kick'?'body':p.kind,p.kind==='kick'?1.3:1)
   birds.startle(S.x,S.y,12);S.shake=down?.75:.42;S.hold=down?.085:.05;if(down)S.slow=.22;thud(down?1.25:p.kind==='jab'?.85:1.05);if(down)sub(120,42,.22,.5);noise(.06,.16,2200,500);people.scare(S.x,S.y,down?11:8);town.heat(law?.9:down?.5:.25)
   if(!S.told){S.told=true;msg('连按出拳：直拳、勾拳、正踢、上勾拳 · 跑起来出拳是飞踢')}}
 }
 if(p.next&&p.t>p.at+.13){const q=p.next;S.punch=null;S.comboT=Math.max(S.comboT,.2);punch(q===true?null:q)}else if(p.t>p.T)S.punch=null
}
const swing=(p,h=.07)=>p.t<p.at?smooth(p.t,0,p.at):1-smooth(p.t,p.at+h,p.T)
const reachOut=()=>{const p=S.punch;return !p||p.kind==='kick'||p.kind==='fly'&&S.view!==1?0:swing(p)}
// ---- bicycle: there is no bike in the pocket, it has to be fetched from a rack
const noRide=(x,y)=>data.noride.some(p=>inside(x,y,p))
function riding(dt,now){ // carried along by the bus
 const b=S.bus,was=S.head;S.head=b.h;[S.x,S.y]=coach.seat(b);S.v=b.v;S.vx=S.vy=S.lean=S.steer=0;S.stride=damp(S.stride,0,12,dt)
 turnWith(wrap(S.head-was),dt);avatar.rotation.y=pi-S.head
 if(b.off&&b.v<.06)stepOff()
}
function stepOff(){
 const b=S.bus,spot=coach.exit(b,(x,y)=>!block(x,y,.38,false,0));if(!spot){b.off=false;return msg('这里下不了车 · 往前开一点再下')}
 S.from=[S.x,S.y];[S.x,S.y]=spot;S.bus=null;S.fl=groundAt(S.x,S.y,0);S.hop=0;S.v=S.vx=S.vy=0;coach.leave(b);tone(520,300,.12,.05,'triangle');msg('已下车');HUD()
}
function getOn(b){S.from=[S.x,S.y];S.bus=b;S.hop=0;S.v=S.vx=S.vy=0;S.punch=null;S.align=1;S.auto=0;coach.board(b);chime();const next=dist([b.x,b.y],[b.next.x,b.next.y])<8?coach.after(b.next):b.next;msg('上车啦 · 下一站 '+next.name+(mobile?' · 点下车随时停':' · −/+ 调车速，T 随时下车'));HUD()}
const chime=(v=1)=>{tone(880,875,.42,.07*v);tone(698,694,.6,.07*v,'sine',.24)},honk=(v=1)=>{for(const d of [0,.2]){tone(430,425,.13,.05*v,'square',d);tone(545,540,.13,.045*v,'square',d)}}
const busWay={ // what the buses need to know about everybody else
 open(g,b){const [u]=g.loc(b.x,b.y),l=g.lanes[u<0?1:0];if(l.hold<1.2)gate.open({gate:g,lane:l,outside:g.loc(b.x,b.y)[1]>0},4)},
 aside(q,b){const s=Math.sin(b.h),c=Math.cos(b.h),v=(q.x-b.x)*s+(q.y-b.y)*c;for(const u of [1.9,-1.9,2.5,-2.5]){const x=b.x+u*c+v*s,y=b.y-u*s+v*c;if(!block(x,y,.5)&&!racks.list.some(o=>o!==q&&dist([o.x,o.y],[x,y])<.8)){q.x=x;q.y=y;q.h=b.h;return}}racks.back(q)},
 sound(k,b){const v=clamp(1-b.d/45,0,1);if(k==='horn')return honk(v);if(b===S.bus){chime();msg('到站 · '+b.next.name+'　下一站 '+coach.after(b.next).name)}else if(b.d<30)chime(v*.6)}}
const loops={}
function loop(k,vol,make){ // sounds that go on: made on first use, faded by distance
 if(!audio||audio.state!=='running')return null;let l=loops[k];if(!l){if(vol<.002)return null;l=loops[k]=make();l.g=audio.createGain();l.g.gain.value=0;l.out.connect(l.g).connect(audio.destination)}
 l.g.gain.setTargetAtTime(S.mute||S.home?0:vol,audio.currentTime,.15);return l
}
function splash(){
 if(!drops)return;const d=Math.min(...drops.pools.map(p=>Math.hypot(p[0]-S.x,p[1]-S.y)))
 loop('water',.16*clamp(1-(d-6)/42,0,1)**2.2,()=>{const n=audio.sampleRate*2,b=audio.createBuffer(1,n,audio.sampleRate),a=b.getChannelData(0),q=audio.createBufferSource(),f=audio.createBiquadFilter();let l=0;for(let i=0;i<n;i++){l=l*.72+(Math.random()*2-1)*.28;a[i]=l*(i<2000?i/2000:i>n-2000?(n-i)/2000:1)*1.6}q.buffer=b;q.loop=true;f.type='bandpass';f.frequency.value=2100;f.Q.value=.35;q.connect(f);q.start();return {out:f}})
}
const squeal=k=>void loop('squeal',.05*k,()=>{const n=audio.sampleRate,b=audio.createBuffer(1,n,n),a=b.getChannelData(0),q=audio.createBufferSource(),f=audio.createBiquadFilter();for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(.7+.3*Math.sin(i*.31));q.buffer=b;q.loop=true;f.type='bandpass';f.frequency.value=1500;f.Q.value=5;q.connect(f);q.start();return {out:f}})
const siren=k=>{const l=loop('siren',.035*k,()=>{const o=audio.createOscillator(),f=audio.createBiquadFilter();o.type='sawtooth';f.type='lowpass';f.frequency.value=1500;o.connect(f);o.start();return {o,out:f}});if(l)l.o.frequency.setTargetAtTime((audio.currentTime%1)<.5?620:470,audio.currentTime,.03)}
function hum(){
 if(S.drive){const b=S.drive,g=Math.abs(b.v),k=S.keys.KeyW||S.keys.ArrowUp||S.joy[1]<-.2?1:0,e=loop('engine',b.dead?0:.028+.03*k,()=>{const o=audio.createOscillator(),q=audio.createOscillator(),f=audio.createBiquadFilter();o.type='sawtooth';q.type='square';f.type='lowpass';f.frequency.value=420;o.connect(f);q.connect(f);o.start();q.start();return {o,q,f,out:f}});if(e){const t=audio.currentTime,w=46+(g%6.5)*9+g*2.4+k*8;e.o.frequency.setTargetAtTime(w,t,.06);e.q.frequency.setTargetAtTime(w*.502,t,.06);e.f.frequency.setTargetAtTime(360+g*26+k*240,t,.08)}}else loop('engine',0)
 const b=coach.list.filter(q=>q!==S.drive&&!(q.off_&&!q.live)).reduce((a,q)=>q.d<a.d?q:a),l=loop('bus',b.v>.1?(b===S.bus?.03:.05*clamp(1-b.d/28,0,1)**2):0,()=>{const o=audio.createOscillator(),q=audio.createOscillator(),f=audio.createBiquadFilter();o.type='triangle';q.type='sawtooth';f.type='lowpass';f.frequency.value=520;o.connect(f);q.connect(f);o.start();q.start();return {o,q,out:f}})
 if(l){const t=audio.currentTime;l.o.frequency.setTargetAtTime(110+b.v*26,t,.08);l.q.frequency.setTargetAtTime(55+b.v*13,t,.08)}
}
function takeWheel(b){ // hop in at the wheel
 S.from=[S.x,S.y];S.drive=b;S.hop=0;S.auto=0;S.punch=null;S.align=1;S.v=0;b.free=true;b.rider=true;b.off=false;b.away=0;b.wheel=0;S.head=b.h;[S.x,S.y]=coach.seat(b,1);tone(120,240,.35,.09,'sawtooth');noise(.3,.06,900,300,.05)
 msg(mobile?'上车了 · 摇杆开车，右侧按钮手刹和下车':'W 油门 · S 刹车倒车 · A D 转向 · 空格手刹漂移 · R 喇叭 · F 下车');HUD()
}
function getOut(thrown){ // step down, or roll off while it is still moving
 const b=S.drive;if(!b)return;const v=Math.hypot(b.vx,b.vy),spot=coach.exit(b,(x,y)=>!block(x,y,.36,false,0));if(!spot&&!thrown)return msg('车门被挡住了 · 往前开一点再下')
 S.from=[S.x,S.y];if(spot)[S.x,S.y]=spot;S.drive=null;b.rider=false;b.away=0;S.fl=groundAt(S.x,S.y,0);S.hop=0;S.v=S.vx=S.vy=0;S.brake=false;squeal(0)
 if(v>5&&!thrown){S.head=Math.atan2(b.vx,b.vy);S.from=null;crash('thrown',Math.min(11,v))}else if(!thrown){tone(520,300,.12,.05,'triangle');msg('已下车 · 车留在这里')}
 HUD()
}
function mount(b){ // on a bicycle somebody was just pulled off
 racks.take(b);S.own=b;for(const q of detail)q.visible=false;bike=detail[b.c];S.from=[S.x,S.y];S.x=b.x;S.y=b.y;S.head=b.h;S.pop=1;S.bike=true;S.hop=0;S.v=S.vx=S.vy=S.steer=0;S.align=1;bell();msg(mobile?'单车到手 · 摇杆前推加速':'单车到手 · W 加速 · A D 转向 · F 下车');HUD()
}
/** somebody hits back */
function hit(n,s,c){
 if(S.fall||S.down||S.drive)return;S.hp-=n.role==='law'?Math.round(town.law.rules.damage*(n.boss?(n.rage?21:17):11)):9;S.hurtAt=clockNow;S.hold=.04;S.shake=Math.max(S.shake,.6);thud(.8);people.flash(S.x-s*.2,S.y-c*.2,S.gh+K.H*.7,.7);S.reel={t:0,a:Math.atan2(s,c)};advance(s*.3,c*.3,.3)
 $('hurt').animate([{opacity:.85},{opacity:0}],{duration:420,easing:'ease-out'});if(S.hp<=0)bust('beaten')
}
/** hit by a guard's bullet: stars and a stagger, and in the end he lies down */
function struck(n,s,c,dmg){
 if(S.down)return;S.hp-=dmg;S.hurtAt=clockNow;S.hold=.05;S.shake=Math.max(S.shake,.75);thud(1);sub(110,40,.14,.5);people.flash(S.x-s*.2,S.y-c*.2,S.gh+K.H*.62+(S.air?.h||0),.75)
 $('hurt').animate([{opacity:.9},{opacity:0}],{duration:520,easing:'ease-out'});if(!S.drive&&!S.bike){moves.stop();S.reel={t:0,a:Math.atan2(s,c)};advance(s*.25,c*.25,.3)}
 if(S.hp<=0){S.reel={t:0,a:Math.atan2(s,c)};S.slow=1.3;bust('shot')}
}
function bust(kind){
 if(S.down)return;moves.stop();S.punch=S.jack=S.wind=null;S.down={t:0,kind};S.keys={}
 if(S.drive)getOut(true);if(kind!=='law'){S.head=S.reel?S.reel.a:S.head;avatar.rotation.y=pi-S.head;if(!S.bike)crash('beaten',3)}
 $('bustT').textContent={law:'被保安带走了',shot:'你被击倒了'}[kind]||'被打趴下了';$('bustS').textContent={law:'保卫处喝茶教育，放回最近的校门',shot:'校医院躺了一会儿，放回最近的校门'}[kind]||'校医院包扎好，放回最近的校门';document.body.classList.toggle('out',kind==='shot');$('bust').hidden=false;for(const [i,f] of [[0,392],[.22,330],[.44,262]])tone(f,f*.97,.42,.09,'triangle',i)
}
function busting(dt){
 const d=S.down;if(!d||(d.t+=dt)<2.5||d.gone)return;d.gone=true
 veil(()=>{const g=gate.list.filter(g=>!g.quiet).reduce((a,q)=>dist([q.x,q.y],[S.x,S.y])<dist([a.x,a.y],[S.x,S.y])?q:a);let p=null;for(let r=5;r<16&&!p;r++)for(const u of [0,2,-2,4,-4,7,-7]){const q=g.wx(u,-r);if(!yard(...q,.45)&&!data.water.some(w=>inside(...q,w))){p=q;break}}
  document.body.classList.remove('out');town.clear();parkUp();if(p){[S.x,S.y]=p;S.yaw=Math.atan2(p[0]-g.x,p[1]-g.y)}S.hp=100;S.down=null;S.reel=null;S.fall=null;$('bust').hidden=true;settle();loadZone(region(S.y));HUD();msg('放出来了 · '+g.name)})
}
/** the nearest wall round a burst, if it can be broken */
function wallBy(x,h,z){let best=null;for(let i=0;i<12;i++){const a=i*pi/6,d=dir3.clone().set(Math.sin(a),0,-Math.cos(a)),q=cast(fabric(),tmp3.set(x,h,z),d,.02,3);if(q&&(!best||q.distance<best.q.distance)&&breakable(q))best={q,d}}
 if(!best)return null;const {q,d}=best,n=q.face.normal.clone();if(n.dot(d)>0)n.multiplyScalar(-1);return {to:q.point.clone(),n}}
const screech=k=>{noise(.5,.16*k,3400,1500);tone(980,620,.42,.05*k,'sawtooth')}
function parkUp(){ // after a jump across campus the bike goes back to where it belongs
 if(S.drive){S.drive.rider=false;S.drive=null;squeal(0)}S.jack=S.wind=S.toss=null;S.pull=0
 if(S.bus){coach.leave(S.bus);S.bus=null}
 for(const b of racks.list)if(b.mode!=='rack')racks.back(b)
 S.bike=false;S.own=null;C.ride=0;for(const q of detail)q.visible=false
}
function takeBus(){ // call it, wave at it, get on, get off
 if(S.fall||S.swim||S.scan||S.auto||S.jack||S.down)return
 if(S.drive)return getOut()
 if(S.bus){if(S.bus.off){S.bus.off=false;msg('继续坐车')}else{S.bus.off=true;if(S.bus.v>.06)msg('师傅，前面下车～')}return HUD()}
 if(S.bike)return msg('先下单车再坐公交')
 if(S.armed)return msg('先收起火箭筒再坐车')
 const near=coach.beside(S.x,S.y);if(near)return getOn(near)
 const bus=coach.hailing(S.x,S.y),q=coach.stopAt(S.x,S.y)
 if(bus){coach.hail(bus);S.wave=1.4;tone(700,980,.16,.05,'triangle');msg('招手成功 · 车停稳后'+(mobile?'点上车':'按 T 上车'))}
 else if(q){const b=coach.call(q,S);S.wave=1.4;tone(700,980,.16,.05,'triangle');msg('已叫车 · 小白公交还有 '+Math.round(b)+' 米到 '+q.name)}
 else{const w=coach.stops.reduce((a,o)=>dist([o.x,o.y],[S.x,S.y])<dist([a.x,a.y],[S.x,S.y])?o:a);return msg('小白最近停在 '+w.name+' 路边 · '+Math.round(dist([w.x,w.y],[S.x,S.y]))+' 米，看到车也可以招手')}
 HUD()
}
function toggleBike(){
 if(S.fall||S.swim||S.scan||S.jack||S.down)return
 if(S.drive)return getOut()
 if(S.bus)return takeBus()
 if(S.bike){
  const s=Math.sin(S.head),c=Math.cos(S.head);let spot=null
  for(const [a,b] of [[-.8,0],[.8,0],[0,-1.25],[0,1.3]]){const x=S.x+c*a+s*b,y=S.y-s*a+c*b;if(!block(x,y,.38)){spot=[x,y];break}}
  if(!spot)return msg('这里太窄，换个地方下车')
  racks.leave(S.own,S.x,S.y,S.head);S.hop=0;S.from=[S.x,S.y];[S.x,S.y]=spot;S.bike=false;S.vx=S.vy=S.v=0;S.lean=0;msg('已下车 · 单车就停在这里')
 }else{
  if(S.armed)return msg('先收起火箭筒再骑车')
  if(S.room)return msg('楼里不能骑车 · 出门再骑')
  const b=racks.nearest(S.x,S.y)
  if(!b){const w=racks.where(S.x,S.y);return msg(w?'身边没有单车 · 最近的一辆在 '+Math.round(w.d)+' 米外（'+w.name+'），地图上有蓝点':'附近没有单车')}
  // wheel it out backwards until there is room to swing a leg over
  let spot=null;for(const k of [0,-.6,-1.1,-1.6,.8]){const x=b.x+Math.sin(b.h)*k,y=b.y+Math.cos(b.h)*k;if(!block(x,y,.42)&&(!racks.list.some(o=>o!==b&&o.mode!=='ride'&&dist([o.x,o.y],[x,y])<.9)||k===-1.6)){spot=[x,y];break}}
  if(!spot)return msg('这辆车被挡住了，换一辆')
  racks.take(b);S.own=b;for(const q of detail)q.visible=false;bike=detail[b.c];S.from=[S.x,S.y];[S.x,S.y]=spot
  // face the open side rather than the kerb
  let h=b.h,best=-1;for(const t of [b.h,b.h+pi,b.h+pi/2,b.h-pi/2]){let n=0;while(n<9&&!block(S.x+Math.sin(t)*(n+1),S.y+Math.cos(t)*(n+1),.45)&&!racks.ahead(S.x+Math.sin(t)*(n+1),S.y+Math.cos(t)*(n+1),.55))n++;const v=n+(Math.cos(t-S.yaw)>.3?2:0);if(v>best){best=v;h=t}}
  S.head=h;S.pop=1;S.bike=true;S.hop=0;S.v=0;S.vx=S.vy=0;S.steer=0;S.align=1;bell();msg(mobile?'摇杆前推加速 · 左右转向':'W 加速 · A D 转向 · S 刹车 · F 下车')
 }
 HUD()
}
// ---- turnstiles
function photo(){ // one picture of the frog for the camera screen and the campus card
 moves.apply(0)
 const w=300,h=340,rt=new T.WebGLRenderTarget(w,h),sc=new T.Scene(),cam=new T.PerspectiveCamera(26,w/h,.1,10),old=avatar.parent,ry=avatar.rotation.y,p=avatar.position.clone()
 sc.background=new T.Color(0xb9dbe6);const sun=new T.DirectionalLight(0xfff4e0,2);sun.position.set(1.5,2.5,3);sc.add(new T.HemisphereLight(0xffffff,0xdac5ab,1.9),sun,avatar);avatar.position.set(0,0,0);avatar.rotation.set(0,.12,0);avatar.visible=true;fade(1)
 cam.position.set(0,K.seen[0],K.seen[2]);cam.lookAt(0,K.seen[1],0);renderer.setRenderTarget(rt);renderer.render(sc,cam);const d=new Uint8Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,d);renderer.setRenderTarget(null)
 old.add(avatar);avatar.position.copy(p);avatar.rotation.y=ry;const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4,j=((h-1-y)*w+x)*4;for(let k=0;k<3;k++){const v=d[j+k]/255;im.data[i+k]=255*(v<.0031308?v*12.92:1.055*v**(1/2.4)-.055)}im.data[i+3]=255}
 g.putImageData(im,0,0);portrait=c.toDataURL('image/jpeg',.9);for(const q of document.querySelectorAll('.me'))q.src=portrait;rt.dispose()
}
const outward=g=>{const h=S.bike?S.head:Math.hypot(S.vx,S.vy)>.3?Math.atan2(S.vx,S.vy):S.yaw;return Math.cos(h+g.a)>.25}
function pass(kind){
 if(S.home||S.popup||S.loading||S.fall||S.swim||S.scan||S.auto||S.bus||S.drive||S.jack||S.down)return
 const h=gate.near(S.x,S.y,S.bike);if(!h)return msg('走到校门闸机跟前再'+(kind==='face'?'刷脸':'刷卡'))
 if(!h.shut)return msg('闸机已经打开，直接走')
 S.scan={t:0,kind,h,ok:!(kind==='face'&&S.soot>0),said:false};S.v=S.vx=S.vy=0
 const p=$('pass');p.className='by'+kind;p.hidden=false;$('passText').textContent=kind==='face'?'人脸识别中':'请将校园卡贴近读卡区';$('passSub').textContent=h.gate.name;tone(880,900,.06,.05)
}
function scanning(dt){
 const s=S.scan;if(!s)return;s.t+=dt
 if(!s.said&&s.t>(s.kind==='face'?1.05:.72)){s.said=true;$('pass').classList.add(s.ok?'ok':'no')
  if(s.ok){gate.open(s.h);$('passText').textContent=s.kind==='face'?'识别成功':'刷卡成功';$('passSub').textContent=s.h.outside?'欢迎回校，'+me()+'同学':'一路平安';tone(1320,1330,.12,.09);tone(1760,1770,.2,.09,'sine',.13);people.guard(S.x,S.y,'pass')}
  else{gate.deny(s.h);$('passText').textContent='识别失败';$('passSub').textContent='脸太黑认不出来，试试刷卡';tone(300,280,.16,.1,'square');tone(300,280,.2,.1,'square',.22)}}
 if(s.t>(s.ok?1.75:2.6)){S.scan=null;$('pass').hidden=true}
}
// ---- rocket launcher
function arm(){
 if(S.fall||S.swim||S.scan)return
 if(S.room&&!S.armed)return msg('楼里不能用火箭筒')
 if(S.jack||S.down)return
 if(S.bike||S.bus||S.drive)return msg(S.bus||S.drive?'车上不能用火箭筒 · 先下车':'骑车时腾不出手 · 先下车')
 if(S.fly)return msg('飞行时腾不出手 · 落地后再扛火箭筒')
 S.armed=!S.armed;if(S.armed){S.auto=0;S.punch=null;if(S.view===2)look(S.back||0);msg(mobile?'火箭筒已扛上 · 拖动瞄准，点画面或发射键开炮':'火箭筒已扛上 · 按住拖动瞄准，单击或 J 开炮')}else msg('火箭筒已收起')
 tone(240,520,.09,.08,'triangle');$('aim').hidden=!S.armed;HUD()
}
const seen3=new T.Vector3(),dir3=new T.Vector3(),raycast=new T.Raycaster()
const fabric=()=>group.children.filter(t=>t.visible&&t.userData.trees).map(t=>t.children[0])
/** nearest thing along a ray: buildings and ground through the sorted meshes, buses the ordinary way */
function probe(o,d,near,far){const a=cast(fabric(),o,d,near,far);raycast.near=near;raycast.far=a?a.distance:far;raycast.set(o,d);return raycast.intersectObjects(coach.list.filter(b=>b.g.visible).map(b=>b.hull.children[0]),false)[0]||a}
/** the picture goes white for a moment around the burst */
function glare(x,y,z){
 const v=new T.Vector3(x,y,z),d=v.distanceTo(camera.position);v.project(camera);if(v.z>1||S.view===2)return
 const f=$('flash'),px=50+v.x*50,py=50-v.y*50,r=clamp(900/Math.max(d,4),14,95),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
 f.style.background=`radial-gradient(circle at ${px}% ${py}%,#fffdf4 0,#fff0c4e0 ${r*.45}%,#ffb95866 ${r}%,#ff9a3a00 ${r*1.7}%)`
 f.animate([{opacity:clamp(1.12-d/90,.12,.95)*(calm?.3:1)},{opacity:0}],{duration:300,easing:'ease-out'})
}
function fire(){
 if(S.cool>0||S.view===2)return
 S.cool=.42;S.recoil=1;S.lookT=clockNow
 camera.getWorldDirection(dir3);const start=camera.position,from=seen3.set(...muzzle()),skip=from.distanceTo(start)*(S.view===1?0:.9)
 let hit=probe(start,dir3,skip,170),to=hit?hit.point.clone():start.clone().addScaledVector(dir3,150)
 // somebody under the crosshair counts even when the wall behind them is what the ray finds
 let bd=hit?.distance??150;for(const n of people.list){if(!n.outer.visible||n.outAt)continue;const v=new T.Vector3(n.x,n.outer.position.y+(n.boss?n.tall*.48:.85),-n.y),k=raycast.ray.distanceToPoint(v),d=v.distanceTo(start);if(k<(n.boss?1:.75)&&d>skip&&d<bd){bd=d;to=v}}
 for(const n of game.aims()){const v=new T.Vector3(n.x,n.z,-n.y),k=raycast.ray.distanceToPoint(v),d=v.distanceTo(start);if(k<1.05&&d>skip&&d<bd+2){bd=d;to=v}}
 const d=to.clone().sub(from),len=d.length();hit=probe(from,d.normalize(),0,len+.5);if(hit)to=hit.point.clone()
 const wall=hit&&breakable(hit)?{to,n:hit.face.normal.clone().multiplyScalar(hit.face.normal.dot(d)>0?-1:1)}:null
 if(window.jmu)jmu.aimed={hit:hit&&{d:+hit.distance.toFixed(1),p:hit.point.toArray().map(v=>+v.toFixed(1)),n:hit.face.normal.toArray().map(v=>+v.toFixed(2)),kind:hit.object.geometry.attributes.kind?.getX(hit.face.a)},wall:!!wall}
 rk.launch(from.clone(),to,(x,y,z)=>people.list.some(n=>n.outer.visible&&n.state!=='fly'&&!n.outAt&&Math.hypot(n.x-x,n.y+z)<(n.boss?.67:.55)&&y>=n.outer.position.y-.08&&y-n.outer.position.y<(n.boss?n.tall:1.8))||game.aims().some(n=>Math.hypot(n.x-x,n.y+z,n.z-y)<.9)||coach.hit(x,-z,y)||y<5.2&&block.what(x,-z,.06,y)==='tree',(x,y,z)=>blast(x,y,z,wall&&Math.hypot(wall.to.x-x,wall.to.y-y,wall.to.z-z)<.5?wall:null))
 S.shake=Math.max(S.shake,.55)
 air(.05,.9,7000,3000);air(.42,.55,3400,260);sub(170,52,.26,.5);people.guard(S.x,S.y,'armed')
}
function muzzle(){const s=Math.sin(S.yaw),c=Math.cos(S.yaw),f=S.view===1?.75:.7,r=S.view===1?.2:.3,h=S.view===1?camera.position.y-.16:S.gh+.98+(S.air?.h||0);return [S.x+s*f+c*r,h+Math.sin(aimPitch())*.6,-(S.y+c*f-s*r)]}
const aimPitch=()=>clamp(C.pitch,-.75,1.1)
const SOFT=new Set([5,8,9,10,11,12,14])
function breakable(hit){const k=hit.object.geometry.attributes.kind;if(!k&&!hit.object.material.transparent)return false;const v=k?k.getX(hit.face.a)%100:0,up=Math.abs(hit.face.normal.y)>.6;return !(SOFT.has(Math.round(v))&&up)&&Math.round(v)!==14&&!(up&&hit.point.y<1.2)}
function blast(x,y,z,wall,k=1){
 const BLAST=7.2*(.55+.45*k)
 if(window.jmu)jmu.burst=[x,y,z,!!wall].map(v=>+(+v).toFixed(1))
 const px=x,py=-z,wet=block.what(px,py,.05)==='water'&&y<.4,d=dist([S.x,S.y],[px,py])
 rk.explode(x,y,z,wet,{n:wall?.n,k});game.blast(px,py,y);const n=people.blast(px,py,BLAST,k);racks.blast(px,py,BLAST);coach.blast(px,py,BLAST,b=>{const o=coach.evict(b),out=coach.empty(b);if(!o)return;for(const f of [o,...out.map(f=>({...f,x:f.x+f.side*Math.cos(b.h)*.8,y:f.y-f.side*Math.sin(b.h)*.8}))]){if(block(f.x,f.y,.3,false,0))continue;const q=people.hire({role:'away',look:f.look,tone:f.tone,x:f.x,y:f.y,h:b.h});if(q)people.knock(q,f.x-px,f.y-py,1.2,'mine',1.5)}},k);town.law.boom=Math.min(4,(town.law.boom||0)+1);town.heat(n?.5+.15*n:.3);birds.startle(px,py,55)
 for(const t of data.trees)if(!t.off&&Math.hypot(t[0]-px,t[1]-py)<BLAST+1.5)fx.leaves(t[0],t[1],S.gh+4.3,mobile?6:11)
 const logs=felled.blast(px,py,y,[S.x,S.y]);if(logs&&!S.told5){S.told5=true;msg('树被炸倒了 · 倒下的树会一直留在那里')}
 const near=clamp(1-d/60,0,1);S.shake=Math.max(S.shake,.25+near*1.15);if(d<30)S.hold=.05
 boom(.4+.6*near,wet)
 if(wall&&wreck){const r=wreck.hit(wall.to,wall.n);if(r){for(let i=0;i<9;i++){air(.2,.34*(.3+near*.7),620-i*30,90,.4+i*.12+Math.random()*.06);sub(120-i*7,50,.09,.2*near,.42+i*.13)}for(let i=0;i<3;i++)fx.dust(wall.to.x+wall.n.x*.8,-(wall.to.z+wall.n.z*.8),Math.max(S.gh,wall.to.y-1.2*i),6,1.2);if(!S.told3){S.told3=true;msg('墙被炸开了 · 同一处再炸会更大，回首页重新进来就复原')}else if(r==='bigger'&&!S.told4){S.told4=true;msg('洞更大了')}}}
 if(n>1&&!S.told2){S.told2=true;msg('一炮放倒 '+n+' 个 · 他们拍拍灰就起来了')}
 if(S.drive&&S.drive.dead){getOut(true)}
 if(d<4.2*k&&!S.fall&&!S.swim&&!S.drive&&!S.bus){S.jack=S.wind=null;S.pull=0;S.head=Math.atan2(S.x-px||.01,S.y-py||.01);if(!S.bike)avatar.rotation.y=pi-S.head;S.soot=9;tint(1);crash('blast',4+7*(1-d/(4.2*k)))}
}
const tint=on=>frog.traverse(o=>{if(!o.isMesh)return;const m=o.material;m.userData.c??=m.color.clone();m.color.copy(m.userData.c);if(on)m.color.multiplyScalar(1-.55*on)})
function pose(t,dt){
 const stride=S.home?0:S.stride,ride=S.home?0:C.ride,sit=S.home?0:C.coach,out=S.home?0:reachOut(),side=S.punch?.k||1,run=clamp((S.v-3)/4,0,1)*(1-ride)*(1-sit)*(S.home?0:1)
 S.hop=Math.min(1,(S.hop??1)+dt*2.6);const hop=Math.sin(S.hop*pi)*.3
 const ik=K.ik,seat=K.ride*ride+K.sit*sit,back=K.back*ride,lean=(ik?.3:.2)*ride+(ik?.13:.2)*run
 for(let k of [-1,1]){
  const leg=rig['Leg'+k],arm=rig['Arm'+k];if(!leg||!arm)continue
  let lx=k*stride*Math.sin(S.step),ls=1
  if(ride>.001&&bike&&!ik){
   const [,py,pz]=bike.userData.at(k,S.crank),dy=py+.012-(rest['Leg'+k].y+seat),dz=pz-back
   lx=lerp(lx,-(Math.atan2(dz,-dy)-.145),ride);ls=lerp(1,Math.hypot(dy,dz)/.43,ride)
  }
  if(sit>.001&&!ik){lx=lerp(lx,-1.32+k*.05*Math.sin(t*2.1),sit);ls=lerp(ls,.86,sit)}
  leg.rotation.x=lx;leg.scale.y=ls
  const grip=-1.1-lean*.5+S.steer*k*.14
  let ax=lerp(-k*(.75+.3*run)*stride*Math.sin(S.step)-.25*run,grip,ride),az=k*(.04+.04*Math.sin(t*1.7))*(1-ride)
  if(sit>.001){ax=lerp(ax,-.62,sit);az=lerp(az,-k*.1,sit)}if(S.wave>0&&k<0){const w=Math.min(1,S.wave*4);ax=lerp(ax,-2.8,w);az=lerp(az,k*(.25+.3*Math.sin(t*13)),w)}
  arm.rotation.x=k===side?lerp(ax,-1.62-lean,out):lerp(ax,ax-.5*(1-ride),out);arm.rotation.z=k===side?lerp(az,-k*.2,out):az
  arm.scale.setScalar(1).setY(k===side&&!ik?1+.42*out:1)
 }
 if(rig.Torso){rig.Torso.scale.y=1+.012*Math.sin(t*2.3);rig.Torso.rotation.set(lean,-side*.42*out*(1-.5*ride),.055*stride*Math.cos(S.step))}
 frog.position.set(0,seat+hop+(ik?-K.hip*(1-Math.cos(Math.min(.9,stride)*Math.abs(Math.sin(S.step))))*.8:.06*stride*Math.abs(Math.sin(S.step)))*(1-ride),back+.1*out*(1-ride)+(K.rear||0)*sit+(S.drive?(ik?K.ahead:.12)*C.wheel:0));frog.rotation.set(0,0,0)
 if(ik&&S.drive)rig.Torso.rotation.x+=K.stoop*C.wheel
 if(ik)joints(t,stride*(1-ride)*(1-sit),run,ride,sit,out,side)
 if(!S.home)brawl(t,dt,ik)
 const f=S.home?null:S.fall,air=S.home?null:S.air
 if(air){const k=clamp(air.h/.5,0,1),q=air.sq;frog.position.y+=air.h;for(const s of [-1,1]){rig['Leg'+s].rotation.x=lerp(rig['Leg'+s].rotation.x,air.v>0?.25+.1*s:-.35,k*.9);rig['Arm'+s].rotation.x=lerp(rig['Arm'+s].rotation.x,-1.2-air.v*.22,k);rig['Arm'+s].rotation.z=lerp(rig['Arm'+s].rotation.z,s*(.95+.25*Math.sin(t*22)),k)}const u=ik?.45:1;frog.scale.set(1+q*.5*u,1-q*u,1+q*.5*u);if(ik)for(const s of [-1,1]){moves.bend.k[s]=(s>0?1.1:.5)*k;moves.bend.e[s]=.5*k}}else frog.scale.setScalar(1)
 if(f){const n=f.beside?dist(f.to,f.beside)/.42:0;if(f.up>0&&f.up<1)moves.force('rise',f.up);else if(f.dust>0&&f.dust<1)moves.force('dust',f.dust,Math.min(1,f.dust*6,(1-f.dust)*6));else if(f.lift>0)moves.force('lift',f.lift,Math.min(1,f.lift*7,(1-f.lift)*7+.2))
  if(f.up===1){const s=f.walk>0&&f.walk<1?Math.sin(f.walk*n*pi):0;frog.position.set(0,.03*Math.abs(s),0);for(const q of [-1,1]){rig['Leg'+q].rotation.x=q*.55*s;rig['Leg'+q].scale.y=1;rig['Arm'+q].rotation.set(-q*.5*s,0,q*.06)}rig.Torso.rotation.set(.05,0,0)}else if(f.up===0)frog.position.set(0,0,0)}
 {const on=!S.home&&aloft()&&kite.S.phase!=='film'&&!S.bike&&!S.bus&&!S.drive&&!S.fly&&!S.fall&&!S.swim&&!S.air&&!S.down&&!S.armed;C.rc=damp(C.rc||0,on?1:0,on?7:11,dt);if(C.rc>.02&&!f&&!S.fly&&!S.swim)moves.force('pilot',t,smooth(C.rc,.02,.98))}
 moves.seat=Math.max(ride,sit);moves.short=ride>sit?1:0;moves.voice=solo?.level||0;moves.apply(dt);solo?.update(dt)
 const w=S.home?null:S.swim
 if(w){ // arms and legs going, belly down a little when he gets somewhere
  // front crawl when he is in a hurry: flat on the water, one arm after the other over the back and down again, feet beating
  const c=w.arm||clockNow*3,g=clamp(w.v/1.8,0,1),j=w.k!=='swim'?1:0,z=w.crawl=damp(w.crawl||0,!j&&w.fast&&w.v>1.1?1:0,3.4,dt),M=ik?K.J.mouth:[.74,.34];r=lerp(ik?.06+.24*g:.16+.4*g,1.27,z)*(1-j);w.f=damp(w.f||0,1-j,7,dt)
  const at=DEEP-(M[0]-.15)*Math.cos(r)+(M[1]-.10*z)*Math.sin(r);frog.position.y=w.f*(ik?at:z*at);frog.position.z=-z*.48*K.H*Math.sin(r);frog.rotation.set(r,.30*Math.sin(c)*z,0)
  for(const q of [-1,1]){const a=Math.sin(c+q*1.5708);rig['Arm'+q].rotation.x=j?-2.5+.3*q:-1.35-.75*a;rig['Arm'+q].rotation.z=q*(j?.7:.35+.25*Math.cos(c+q*1.5708));rig['Leg'+q].rotation.x=j?-.5*q:.7*Math.sin(c*1.4+q*1.5708);rig['Leg'+q].scale.y=1
   if(z>.01){const p=((c+(q>0?0:pi))%(2*pi)+2*pi)%(2*pi),A=rig['Arm'+q].rotation,k=Math.sin(c*2.9+(q>0?0:pi));A.x=lerp(A.x,p-pi,z);A.z=lerp(A.z,q*(.10+.22*Math.max(0,Math.sin(p-pi))),z);rig['Leg'+q].rotation.x=lerp(rig['Leg'+q].rotation.x,.06+.24*k,z);if(ik){moves.bend.e[q]=z*1.15*Math.max(0,Math.sin(p-pi));moves.bend.k[q]=z*(.16+.16*k)}}}rig.Torso.rotation.set(0,0,0)
 }
 if(S.drip>0&&!S.home){S.drip-=dt;if((S.dripT=(S.dripT||0)-dt)<0){S.dripT=.07;rk.drop(S.x+(Math.random()-.5)*.5,S.gh+.3+Math.random()*.8,-S.y+(Math.random()-.5)*.5)}}
 if(f&&(f.up||0)<1){
  // turn about the belly, not the feet
  const k=f.k||0,up=f.up||0,w=smooth(up,0,.5),turn=(k<1?1-(1-k)**1.5:1),a=(f.way==='side'?f.tilt*pi/2:f.flip)*turn,b=f.way!=='side'&&Math.abs(f.flip)>4?lerp(a,2*pi,w):a*(1-w),wig=Math.sin(f.t*(k<1?24:7))*(1-w)
  const h=lerp(lerp(K.fall,K.lie,k)+(.4+f.q*.05)*4*k*(1-k),K.mid,w)+.05*Math.sin(pi*w),y=frog.position.y,z=frog.position.z
  if(f.way==='side'){frog.rotation.z=b;frog.position.x+=K.mid*Math.sin(b);frog.position.y=y+h-K.mid*Math.cos(b)}else{frog.rotation.x=b;frog.position.y=y+h-K.mid*Math.cos(b);frog.position.z=z-K.mid*Math.sin(b)}
  const loose=(k<1?1:.55)*(1-w)
  if(up<=0)for(const q of [-1,1]){rig['Leg'+q].rotation.x=q*.65*wig*loose-(k<1?.35:.1);rig['Leg'+q].scale.y=1;rig['Arm'+q].rotation.x=-2.5*loose+q*.5*wig*loose;rig['Arm'+q].rotation.z=q*.75*loose;rig['Arm'+q].scale.setScalar(1)}
  if(up<=0)rig.Torso.rotation.set(0,0,0)
 }
}
function brawl(t,dt,ik){ // on top of the walk: kicks, hook, uppercut, the pull at a car door, a throw, being hit
 const A=k=>rig['Arm'+k].rotation,L=k=>rig['Leg'+k].rotation,F=moves.bend,p=S.punch,To=rig.Torso.rotation,lift=v=>{frog.position.y+=v}
 if(p&&!S.bike&&S.view!==1){const o=swing(p,p.kind==='kick'?.1:.06),k=p.k,wind=p.t<p.at?1-o:0
  A(-k).x=lerp(A(-k).x,-1.0,.8*o);if(ik)F.e[-k]=lerp(F.e[-k],1.75,o)
  if(p.kind==='hook'){A(k).x=lerp(A(k).x,-1.45,o);A(k).z=k*lerp(1.15,-.55,p.t<p.at?o:1);To.y=k*lerp(.35,-.7,o)*Math.min(1,o*3+wind);if(ik)F.e[k]=1.35-.5*o}
  if(p.kind==='upper'){const q=p.t<p.at*.5?smooth(p.t,0,p.at*.5):1-smooth(p.t,p.at*.5,p.at);A(k).x=lerp(.55*q,-2.65,p.t<p.at*.5?0:o);A(k).z=-k*.18;To.x+=.35*q-.18*o;lift(-.07*q+.2*Math.sin(pi*clamp((p.t-p.at*.6)/(p.T-p.at*.6),0,1)));if(ik){F.e[k]=1.5-.9*o;F.k[1]+=.5*q;F.k[-1]+=.5*q}}
  if(p.kind==='kick'){L(k).x=-1.5*o;L(-k).x=.14*o;To.x-=.3*o;A(k).x=lerp(A(k).x,-.75,o);A(k).z=k*.55*o;A(-k).z=-k*.45*o;if(ik){F.k[k]=p.t<p.at?1.7*Math.sin(pi*clamp(p.t/p.at,0,1)):.12;F.k[-k]=.18*o;F.e[k]=.9}else{frog.rotation.x=-.2*o;rig['Leg'+k].scale.y=1+.18*o}}
  if(p.kind==='fly'){const u=clamp(p.t/.5,0,1),h=Math.sin(pi*u);lift(.62*h);frog.rotation.x=-.42*h;L(k).x=-1.35*o;L(-k).x=lerp(L(-k).x,.35,o);To.x-=.15*o;A(k).x=lerp(A(k).x,.5,o);A(k).z=k*.8*o;A(-k).x=lerp(A(-k).x,-1.3,o);A(-k).z=-k*.6*o;if(ik){F.k[k]=.1;F.k[-k]=1.9*o+F.k[-k]*(1-o)}}
 }else if(p&&S.view!==1&&p.kind==='jab'){}
 if(S.pull>0){const q=S.pull;for(const k of [-1,1]){A(k).x=lerp(A(k).x,-1.5,q);A(k).z=-k*.12*q;if(ik)F.e[k]=.35}To.x+=.28*q}
 else if(S.jack?.phase==='pull'&&S.jack.t>.3){const q=1-clamp((S.jack.t-.3)/.2,0,1);for(const k of [-1,1])A(k).x=lerp(A(k).x,-.7,q);To.x-=.22*q}
 const w=S.wind,o=S.toss;if((w||o)&&!S.drive){const a=w?smooth(w.t,0,.2):1,q=o?clamp(o.t/.16,0,1):0,d=o?1-smooth(o.t,.2,.42):1;A(-1).x=lerp(A(-1).x,lerp(-2.75,-.7,q),a*d);A(-1).z=lerp(A(-1).z,-.25,a*d);A(1).x=lerp(A(1).x,-1.15,a*d*(1-q));To.y=lerp(.4,-.35,q)*a*d;To.x+=lerp(-.14,.2,q)*a*d;if(ik){F.e[-1]=lerp(lerp(1.3,.1,q),F.e[-1],1-a*d);F.e[1]=.3}}
 if(S.reel){const q=Math.sin(pi*clamp(S.reel.t/.4,0,1)),h=Math.cos(S.reel.a-(pi-avatar.rotation.y));To.x+=.42*h*q;for(const k of [-1,1])A(k).x=lerp(A(k).x,-.8,q*.7)}
 if(S.down&&S.down.kind==='law'){const q=smooth(S.down.t,0,.3);for(const k of [-1,1]){A(k).x=lerp(A(k).x,-2.8,q);A(k).z=k*.22*q;if(ik)F.e[k]=lerp(F.e[k],.7,q)}}
 if(S.drive&&!ik){const a=S.steer||0;for(const k of [-1,1]){A(k).x=lerp(A(k).x,-1.22+.22*k*a,C.coach);A(k).z=lerp(A(k).z,-k*.14,C.coach)}}
}
/** a figure with real knees and elbows: loose joints in the walk, feet on the pedals or the bus floor, hands on the bars, the knees or the launcher */
const P3=(x,y,z)=>new T.Vector3(x,y,z)
function joints(t,st,run,ride,sit,out,side){
 const J=K.J,B=moves.base,F=moves.bend,ph=S.step,arm=S.home||S.fall?0:C.arm||0
 for(const k of [-1,1]){
  const lx=k*st*Math.sin(ph),swing=Math.max(0,-k*Math.cos(ph)),kn=Math.min(1.5,st*(.16+swing*(1.15+.9*run)));F.k[k]=kn;F.a[k]=lerp(kn,-lx,.62*Math.min(1,st*3));F.e[k]=k===side&&out>.02?1.5*(1-out):.16+st*.55+run*.95+out*.9
  if(ride>.001&&bike){
   const [px,py,pz]=bike.userData.at(k,S.crank);B.f[k]=[P3(px*1.15,py+.012+J.ankle[1],pz-.05),P3(k*.34,.3,1),ride,true]
   const a=-S.steer*.42/(1+S.v*.13),c=Math.cos(a),s=Math.sin(a);if(!(out>.02&&k===side)&&!(S.wave>0&&k<0))B.h[k]=[P3(k*.335*c-.04*s,.985,.355-k*.335*s-.04*c),P3(k,-.55,-.4),ride]
  }
  if(sit>.001){const th=Math.hypot(J.leg[1]-J.knee[1],J.leg[2]-J.knee[2]);const all=th+Math.hypot(J.knee[1]-J.ankle[1],J.knee[2]-J.ankle[2]),stub=all<.5;B.f[k]=[P3(k*Math.max(stub?.06:.09,J.leg[0]*(stub?.85:1.05)),stub?K.sit+J.leg[1]+.02:.37+J.ankle[1],stub?frog.position.z+J.leg[2]+all*.97:th*.98+.02),P3(k*.1,1,.5),sit];if(S.drive){const a=(S.steer||0)*1.15,c=Math.cos(a),s=Math.sin(a),r=.165;B.h[k]=[P3(k*r*c,1.06-(S.drive.floor||0)-k*r*s*.81,.61-k*r*s*.58),P3(k*.8,-.8,-.2),sit]}else if(!(S.wave>0&&k<0))B.h[k]=J.front>.2?[P3(k*J.wide*.94,J.leg[1]+K.sit+.10,.17),P3(k,-.1,-.7),sit*.95]:[P3(k*Math.max(.1,J.leg[0]),J.leg[1]+K.sit+.13,th*.72),P3(k,-.2,-.6),sit*.95]}
  if(arm>.01&&ride<.01&&sit<.01){const [x,y,z]=K.carry,q=S.recoil*S.recoil,p=aimPitch();B.h[k]=k<0?[P3(x+.01,y-.21+.04*q,z+.1-.16*q),P3(-.8,-1,-.35),arm]:[P3(x+.05,y-.10+.3*Math.sin(p),z+.40*Math.cos(p)-.1*q),P3(.7,-1,.2),arm]}
 }
}
function placeBike(){
 const on=S.bike,b=S.own;bike.visible=!!b;if(!b)return
 if(!on){racks.set(bike,b);bike.userData.set(S.crank,S.roll,.32*(1-Math.abs(b.tilt)/1.4),!b.dir);return}
 bike.position.set(S.x,S.gh,-S.y)
 bike.rotation.set(0,pi-S.head,S.lean);bike.userData.set(S.crank,S.roll,-S.steer*.42/(1+S.v*.13),false)
 if(S.fall){const f=S.fall,t=f.t,b=(t<.4?(t/.4)**2:1-.1*Math.sin(pi*clamp((t-.4)/.2,0,1)))*(1-smooth(f.lift||0,.15,.9));bike.rotation.z=f.tilt*1.3*b;bike.rotation.x=f.kind==='person'?0:.42*Math.sin(pi*clamp(t/.34,0,1));bike.position.y+=.045*b;bike.userData.set(S.crank,S.roll,-f.tilt*.55*b,false)}
}
function carry(t,dt){ // tube on the right shoulder, or at the edge of the picture in first person
 S.cool=Math.max(0,S.cool-dt);S.recoil=Math.max(0,S.recoil-dt*3.2);C.arm=damp(C.arm||0,S.armed&&!S.home?1:0,12,dt)
 const on=C.arm>.03&&!S.fall,q=S.recoil*S.recoil,fp=S.view===1&&C.third<.35
 tubes.third.visible=on&&!fp;tubes.hand.visible=on&&fp
 if(tubes.third.visible){tubes.third.position.set(K.carry[0]*frog.scale.x+frog.position.x,frog.position.y+lerp(K.carry[1]-.43,K.carry[1],C.arm)*frog.scale.y+.05*q,frog.position.z+K.carry[2]-.16*q);tubes.third.rotation.set(-aimPitch()*C.arm-.12*q+(1-C.arm)*.9,0,0);const a=rig['Arm-1'],b=rig.Arm1;if(!K.ik){a.rotation.x=lerp(a.rotation.x,-1.7-aimPitch()*.7,C.arm);a.rotation.z=lerp(a.rotation.z,-.12,C.arm);b.rotation.x=lerp(b.rotation.x,-1.5-aimPitch()*.7,C.arm);b.rotation.z=lerp(b.rotation.z,-.35,C.arm)}}
 if(tubes.hand.visible){tubes.hand.position.copy(camera.position);tubes.hand.quaternion.copy(camera.quaternion);tubes.first.position.set(.29,-.25-.35*(1-C.arm)+.004*Math.sin(t*1.9),-.46+.14*q);tubes.first.rotation.set(-.03*Math.sin(t*1.3)*.3+.1*q,pi+.03,0,'YXZ')}
 if(S.soot>0){S.soot=Math.max(0,S.soot-dt);if(S.soot<4)tint(S.soot/4)}   // wears off over the last seconds
}
function tick(t,dt){
 if(!frog)return
 dt=Math.min(.055,dt);clockNow=t
 camera.up.set(0,1,0)
 if(drops){drops.tick(dt);drops.material.uniforms.px.value=renderer.domElement.height/(2*Math.tan(camera.fov*pi/360))}
 if(S.home){
  avatar.visible=true;frog.position.set(0,0,0);avatar.position.set(0,0,0);avatar.rotation.set(0,S.orbit+.045*Math.sin(t*.8),0);fade(1);pose(t,dt)
  for(const q of detail)q.visible=false;fists.visible=marker.visible=tubes.third.visible=tubes.hand.visible=false
  const aspect=camera.aspect,portrait=aspect<.88
  const hs=C.hs=damp(C.hs??1,Math.max(1,K.top/1.35),5,dt);camera.near=.085;camera.fov=29;camera.position.set(0,.86*hs,(portrait?5.64:3.77)*hs);camera.lookAt(0,.71*hs,0)
  camera.setViewOffset(innerWidth,innerHeight,portrait?-innerWidth*.01:-innerWidth*.23,portrait?innerHeight*.154:innerHeight*.014,innerWidth,innerHeight)
  target.position.set(0,0,0);light.position.set(-2,4,3);light.intensity=2.22;light.castShadow=false
  return
 }
 if(mobile&&camera.aspect<.88)camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*.085*(1-C.bird),innerWidth,innerHeight);else if(camera.view?.enabled)camera.clearViewOffset()
 const live=!S.popup&&!S.loading;S.hold=Math.max(0,(S.hold||0)-dt);S.slow=Math.max(0,(S.slow||0)-dt);const step=S.hold?dt*.12:S.slow?dt*.42:dt
 if(S.wave>0)S.wave-=dt
 {const far=C.bird>.8;for(const b of coach.list)b.dyn.on=b!==S.bus&&b!==S.drive&&!(b.off_&&!b.live)
  if(live){coach.update(step,Object.assign(busWay,{full:S.cine||fine?.mode==="fine"||S.view===2,x:S.fly?.z>2.4?9e4:S.x,y:S.y,far,auto:!!S.auto,riding:S.bus,driving:S.drive,slide:wheel.slide,flame:(b,k,old)=>rk.flame(b.x+Math.sin(b.h)*b.L*.3,(b.car?.9:1)+b.z+outdoors(b.x,b.y),-(b.y+Math.cos(b.h)*b.L*.3),k,old),burst:b=>{blast(b.x,outdoors(b.x,b.y)+.7,-b.y,wallBy(b.x,.9,-b.y),b.car?1.05:1.2)},land:(b,v)=>{const k=clamp(1-b.d/40,0,1)*clamp(v/8,0,1);if(k>.05){sub(90,34,.24,.8*k);noise(.2,.2*k,1500,240);rk.sparks(b.x,.3,-b.y,10*k|0)}},cruise:PACE.bus[S.gear.bus][1],people:people.list,racks:racks.list,gates:gate.list}));town.update(step);busting(dt);if(S.hp<100&&!S.down&&clockNow-(S.hurtAt||-9)>6)S.hp=Math.min(100,S.hp+11*dt);splash();hum()}
  wheel.night(coach.list,weather.amount.lamps||0)}
 if(live){scanning(dt);if(!S.room&&S.fl<3&&!S.bus&&!S.drive&&!S.jack&&!S.fall&&!S.swim&&!S.air?.over&&!S.auto&&!S.fly){const [x,y]=coach.push(S.x,S.y,.34);if((x!==S.x||y!==S.y)&&!block(x,y,.3,false,feet())){S.x=x;S.y=y}}if(S.scan&&!S.scan.said)S.v=S.vx=S.vy=0;else if(!S.veil)still(()=>move(step,t));strike(step);still(doorway)}
 const P=S.view===1,A=S.view===2
 S.fl=groundAt(S.x,S.y,S.fl||0);S.gh=damp(S.gh,S.fl,S.fl>S.gh+.02||S.fl<S.gh-.02?13:16,dt)
 // springs: about half a second between first and third person, a little longer up to the bird's-eye view
 spring('third',P?0:1,.34,dt);spring('bird',A&&!(kite.S.phase==='rise'&&kite.S.p<1.2&&C.bird<.01)?1:0,A?.42:clamp((C.away||0)/420,.36,.85),dt);spring('ride',S.bike&&!S.fall?1:0,.16,dt);spring('coach',S.bus||S.drive?1:0,.2,dt);spring('wheel',S.drive?1:0,.3,dt);spring('zoom',S.zoom,.14,dt);spring('kick',clamp((S.v-3.4)/9,0,1),.35,dt)
 if(S.fly)S.fl=S.gh=S.fly.z;else if(S.swim)S.fl=S.gh=S.swim.z;else if(S.air?.over)S.fl=S.gh=S.air.z
 C.gh=damp(C.gh,S.swim?Math.max(S.gh,S.swim.sea-.1):S.gh,S.view===1?40:6,dt)
 const turn=drag||S.view===1?1-Math.exp(-dt*32):1-Math.exp(-dt*17);C.yaw+=wrap(S.yaw-C.yaw)*turn;C.pitch+=(S.pitch-C.pitch)*turn
 // the drone: sticks and keys are its own while it is up; the frog waits where it was left
 let air=null;if(A){air=kite.S.phase==='down'?crashed(dt):kite.update(dt,{...remote.sticks(S.keys,aloft()&&!S.popup),who:[S.x,S.y,S.gh+K.H*.8+(S.air?.h||0)*.5],wind:Math.max(weather.S.weather==='rain'?.55:0,weather.S.weather==='snow'?.7:0)});if(air){S.yaw=C.yaw=air.yaw;reel(air);remote.update(dt,air);if(air.landed)home_()}}else if(C.bird>.0005)air=kite.pose.last;hangar(dt,t)
 const third=clamp(C.third,0,1),bird=clamp(C.bird,0,1),x=S.x,y=S.y,up=air&&bird>.6,trk=up&&trailed(),high=up&&air.eye[2]>170,fx_=up?air.px:x,fy_=up?air.py:y,s=Math.sin(C.yaw),c=Math.cos(C.yaw)
 if(S.from){const k=clamp((S.hop??1)*1.3,0,1);avatar.position.set(lerp(S.from[0],x,k),S.gh,-lerp(S.from[1],y,k));if(k===1)S.from=null}else avatar.position.set(S.fall?S.fall.x:x,S.gh,-(S.fall?S.fall.y:y))
 avatar.position.y+=S.lift_||0;if(cam_?.st.on&&cam_.st.face&&S.v<.2&&!S.bike&&!S.bus&&!S.drive&&!S.fly&&!moves.now)avatar.rotation.y+=wrap(pi-(S.yaw+pi)-avatar.rotation.y)*(1-Math.exp(-7*dt))
 {const f=S.fall,l=f?clamp(f.k||0,0,1)*(1-(f.up||0)):0,m=1-Math.exp(-dt*9);const w=S.drive&&S.view!==1?S.drive:null;C.ox+=((f?f.x-x:w?w.x-x:0)-C.ox)*m;C.oy+=((f?f.y-y:w?w.y-y:0)-C.oy)*m;C.low+=(l-C.low)*(1-Math.exp(-dt*14));const lw=f&&f.way!=='side'?Math.sign(Math.sin(f.flip))*.5:0;dizzy(!!f&&f.k===1&&f.up<.75,t,f&&f.way==='side'?-f.tilt*.5:0,lerp(K.top+.15,.62,l),lw);voice.update(dt,0,lerp(K.top+.5,1.05,l),0,bird<.5&&third>.5)}
 if(live&&S.v>.3&&!S.auto&&!S.bus&&!S.drive&&!S.fly&&!S.fall&&!S.room&&!S.swim){const q=gate.guide(S.x,S.y,step,S.v);if(q&&!yard(...q,.26)){S.x=q[0];S.y=q[1]}}
 avatar.rotation.x=0;avatar.rotation.z=S.bike&&!S.fall?S.lean:0;if(S.drive)aboard();pose(t,dt);carry(t,dt);placeBike()
 birds.update(step,t,{x:fx_,y:fy_,far:high});fx.update(step);rk.update(step);racks.update(step,{x:fx_,y:fy_,far:high})
 rolls.update(step,{x:fx_,y:fy_,far:high});wreck.update(x,y,camera);felled.update(step);if(live)still(()=>{hopOn(step);emoting(step)})
 {const e=gate.update(step,{x:up?fx_:S.fly?9e4:x,y:fy_,live:live&&!S.bus&&!S.drive&&(!up||trk),bike:S.bike,speed:S.v,auto:!!S.auto,meters:S.meters,far:high,out:outward});if(e==='out'){tone(1320,1330,.1,.06);msg('出校免刷 · 闸机已打开')}else if(e==='auto'){tone(1320,1330,.1,.06);msg('自动刷脸 · 已放行')}}
 if(live)people.update(step,{x:up?fx_:S.fly?.z>2.2?9e4:x,y:fy_,buses:coach.list,drive:S.drive,own:S.own,airborne:(S.air?.h||0)>.36,foot:S.fl<3&&!S.drive&&!S.bus&&!S.fall&&!S.swim&&!S.fly&&!S.scan&&!S.down&&!S.room&&(!up||trk),gone:!!(S.fl>=3||S.fly||S.room||S.swim||S.bus||up&&!trk),pace:(4.7+.32*town.law.stars)*town.law.rules.speed,hit,seize:town.seize,thump:(n,k)=>{const v=k*clamp(1-n.d/26,0,1);if(v>.04){sub(105,40,.14,.55*v);noise(.07,.14*v,900,200);if(n.d<20&&S.view!==1||n.d<8)fx.dust(n.x,n.y,outdoors(n.x,n.y)+.05,2,.45)}},armed:S.armed,waiting:!!S.ask?.gate,hush:!!S.down,yaw:S.bike||S.auto||S.bus||S.drive?S.head:facing(),speed:S.v,bike:S.bike&&!S.fall,auto:!!S.auto,far:high})
 if(live)town.place(step)
 // In third person the camera keeps one place behind the frog: no shaking, leaning, zooming or side steps. Only a real wall brings it closer;
 // trunks, posts, columns and leaves in between are thinned out in the shader instead.
 const cx=x+C.ox,cy=y+C.oy,head=lerp(C.eye=damp(C.eye??K.cam,K.cam,7,dt),Math.max(1.3,K.cam+.08),C.ride)*lerp(1,lerp(.33,1,third),C.low)+C.gh+(S.air?.h||0)*(1-third)+(C.up=damp(C.up||0,S.air?.big?S.air.h*.72:(S.air?.h||0)*.38,7,dt))*third+(S.lift_||0)*(1-third)+C.coach*lerp(.4,.75,third)-(S.swim?.55*(1-third):0),rise=.193-clamp(C.pitch,-.65,.37)*.97+.15*C.wheel,full=(5.36+1.1*C.ride+2.9*C.coach-(S.drive?.car?.7:0)*C.wheel)*C.zoom
 const free=S.room?indoorArm(cx,cy,s,c,head,rise,full):outdoorArm(cx,cy,s,c,head,rise,full)
 C.free=Math.min(free,damp(C.free??free,free,4.35,dt))
 // under a roof (the long gallery, arcades, canopies) the lens stays below the ceiling instead of sticking in it
 const ceiling=S.room||bird>.02?full:underRoof(cx,cy,s,c,head,rise,full);C.lid=Math.min(ceiling,damp(C.lid??9,ceiling,7,dt))
 const arm=Math.min(C.free,full,C.lid)*third,fp=1-third
 // with the launcher up it looks over the shoulder, so that the crosshair is free
 spring('side',S.armed&&!P&&!A?.78:0,.28,dt);const over=C.side*(arm/Math.max(.4,full))*(1-bird)
 // aerial: same pivot, distance grows exponentially so the pull-back keeps an even pace
 const bx=air?air.eye[0]-cx:0,by=air?air.eye[1]-cy:-1,bz=air?air.eye[2]-head:0,far=Math.max(3,Math.hypot(bx,by,bz));C.away=far;const d3=Math.max(.03,arm*Math.hypot(1,rise)),bow=Math.sin(pi*bird)*.42
 const dist3=bird>.0005?Math.exp(lerp(Math.log(d3),Math.log(far),bird)):arm*Math.hypot(1,rise),el=lerp(Math.atan(rise),Math.atan2(bz,Math.hypot(bx,by)),bird)+bow,az=C.yaw+wrap(Math.atan2(-bx,-by)-C.yaw)*bird,turnTo=C.yaw+wrap((air?air.yaw:C.yaw)-C.yaw)*bird
 const look=lerp(C.pitch-.245*C.wheel*third,air?air.pitch:0,bird)-bow,sit=-.26*C.ride*fp*(1-bird)
 S.shake=Math.max(0,S.shake-dt*2.6);const q=S.shake*S.shake*.09*(1-bird)*fp,flat=Math.cos(el)*dist3-sit
 const as=Math.sin(az),ac=Math.cos(az),ls=Math.sin(turnTo),lc=Math.cos(turnTo),ux=cx-as*flat+c*over,uy=cy-ac*flat-s*over
 camera.position.set(ux+q*Math.sin(t*71),bird>.9?head+Math.sin(el)*dist3:Math.max(C.gh+.3+(C.wade=damp(C.wade||0,S.swim?.38:0,6,dt)),groundAt(ux,uy,S.gh+1.2)+.3,head+Math.sin(el)*dist3+q*Math.sin(t*83)),-uy+q*Math.cos(t*67))
 {const on=S.room?0:smooth(third,.02,.2)*(1-bird);lens.value.set(S.room?0:Math.max(.04*smooth(third,.05,.3),.23*third*(1-third),bird>.002&&bird<.7?Math.min(7,dist3*.5)*smooth(bird,.002,.05)*(1-smooth(bird,.5,.7)):0),C.gh+.35,0,0);C.veil=damp(C.veil||0,C.hid&&!S.room?1:0,C.hid?14:7,dt);see.at.value.set(cx,C.gh+.78,-cy,on);see.wall.value.set(cx,C.gh+.78,-cy,on*(C.veil<.02?0:C.veil))}
 const cp=Math.cos(look);camera.lookAt(camera.position.x+ls*cp,camera.position.y+Math.sin(look),camera.position.z-lc*cp);if(air)camera.rotateZ(-(air.roll||0)*smooth(bird,.6,1))
 if(S.open>0){const hurry=S.view!==0||S.joy[0]||S.joy[1]||Object.values(S.keys).some(Boolean);S.open=Math.max(0,S.open-dt/(hurry?.55:3.4));const k=1-S.open,e=k*k*k*(k*(k*6-15)+10);pose3.copy(camera.position);turn3.copy(camera.quaternion);from3.set(x-s*96+c*84,S.gh+100,-y+c*96+s*84);camera.position.lerpVectors(from3,pose3,e);camera.position.y+=Math.sin(e*pi)*7;back3.set(x+s*30*(1-e),S.gh+lerp(12,1.5,e),-y-c*30*(1-e));camera.lookAt(back3);camera.quaternion.slerp(turn3,smooth(e,.55,1))}
 if(S.bike)camera.rotateZ(-S.lean*.16*(1-bird)*fp-(S.fall?S.fall.tilt:0)*.8*C.low*fp)
 // Frame the roof finials and the doorway together. Ease out the wider
 // arrival lens over the first few metres of walking.
 const arrival=views[S.card],wide=arrival?.[1]==='ZhuangHan'?11:arrival?.[1]==='LvZhenwan'?3:0
 const extra=wide&&!S.room&&!S.fly&&!S.drive&&!S.armed&&!S.cine?(wide+(mobile&&camera.aspect<.88?6:0))*(1-smooth(Math.hypot(x-arrival[4],y-arrival[5]),1,13)):0
 C.lens=damp(C.lens||0,S.lens?Math.atan(12/S.lens)*360/pi:0,S.lens?9:14,dt);camera.fov=lerp(lerp(68+9*C.kick,57+extra,third),2*Math.atan(Math.tan((camera.aspect<.9?64:50)*pi/360)/(air?.zoom||1))*180/pi,bird);if(S.lens)camera.fov=C.lens<8?camera.fov:C.lens;camera.near=clamp(up?Math.min(dist3*.055,C.snug=damp(C.snug??2,Math.min(...Object.values(kite.S.near).map(v=>v??16),air.eye[2]-kite.S.home[2]+2)*.12,3,dt)):dist3*.055,.1,up?2.2:6);camera.updateProjectionMatrix()
 if(tubes.hand.visible){tubes.hand.position.copy(camera.position);tubes.hand.quaternion.copy(camera.quaternion)}   // same frame as the view, also in a jump
 const seen=smooth(dist3,.98,1.22);fade(seen);avatar.visible=seen>.24&&(bird<.75||dist3<420);tubes.third.visible&&=seen>.5
 // first person hands: they swing in for a punch
 fists.visible=fp>.8&&!!S.punch;if(fists.visible){const o=reachOut();fists.position.copy(camera.position);fists.quaternion.copy(camera.quaternion);for(const a of fists.children){const on=a.userData.k===S.punch.k,j=-a.userData.k;a.visible=on;a.position.set(j*lerp(.46,.3,o),lerp(-.5,-.27,o),lerp(.1,-.42,o));a.rotation.set(pi/2+.16,0,-j*.42*o);a.scale.set(K.ik?K.fist[0]:.74,K.ik?K.fist[1]*1.02:1,K.ik?K.fist[0]:.74)}}
 marker.visible=false;if(marker.visible){const k=dist3*.022;marker.position.set(x,S.gh+2+k*(.35+.2*Math.sin(t*3)),-y);marker.scale.setScalar(k);marker.rotation.y=t*1.2;marker.material.opacity=smooth(bird,.2,.8)}
 shade(air,bird,x,y);light.castShadow=true
 if(S.room){light.position.set(x-95,142,-y+71);light.intensity=2.25;light.shadow.intensity=1}else weather.light(target.position.x,-target.position.z,smooth(bird,.35,.8),up?1:0)
 game?.update(live?step:0,t,renderer.domElement.height/(2*Math.tan(camera.fov*pi/360)),S.room?1:1-(weather.amount.lamps||0))
 turf??=group.add((turf=meadow({ground:lawn,free:(x,y)=>!yard(x,y,.05),tint:sward,mobile})).mesh)&&turf;turf.update(S.x,S.y,S.gh||0,!S.room&&S.view!==2)
 weather.tick(dt,{x,y,z:S.gh,camera,room:S.room,px:renderer.domElement.height/(2*Math.tan(camera.fov*pi/360)),meshes:roofs()})
 lake.tick(dt,{y:up?air.eye[1]:S.y,bird:up?air.eye[2]>70:C.bird>.02||S.fly?.z>24,climate:weather.now,fog:sky,fps})
 leader.update(dt,{x,y,z:S.fl||0,room:S.room||S.view===1&&S.armed,home:S.home||S.loading})
 visible();counter++;fpst+=dt
 if(t-timer>.24){timer=t;HUD();mini();stream();inOrder(fabric(),camera.position.x,camera.position.z,camera.position.y,Math.tan(camera.fov*.00873)*(fine?.mode==="fine"?(mobile?2.4:1.37):mobile?3.5:S.fine?.low?3.26:2.24),S.view===2||C.bird>.02||S.fly?.z>24||S.open||S.cine?Infinity:mobile?263:S.fine?.low?302:fine?.mode==="fine"?820:450)}
 batchDistant(fabric(),camera,!S.open&&!S.cine&&S.view!==2&&C.bird<.002&&!S.fly&&fine?.mode!=="fine")
}
/** Sweep the optical centre and four near-plane corners against the actual triangles.
    This also catches the edge of Yueming's thin awning when only one corner enters it. */
const pose3=new T.Vector3(),turn3=new T.Quaternion(),back3=new T.Vector3(),from3=new T.Vector3()
const footprint=[[0,0],[1,1],[-1,1],[1,-1],[-1,-1]]
function outdoorArm(x,y,s,c,head,rise,full){
 const l=Math.hypot(1,rise),W=fabric(),side=C.side||0,sl=side/Math.max(.4,full)
 back3.set(-s+c*sl,rise,c+s*sl).normalize()
 const half=Math.max(.084,camera.near*Math.tan(camera.fov*Math.PI/360)+.04)
 const width=Math.min(.32,half*Math.max(1,camera.aspect))
 const norm=Math.hypot(l,sl)
 let safe=full
 for(const [du,dv] of footprint){
  const u=du*width,v=dv*half/l
  from3.set(x+c*u+s*rise*v,head+v,-y+s*u-c*rise*v)
  const hit=cast(W,from3,back3,.012,norm*safe+.245)
  if(hit)safe=Math.min(safe,Math.max(.025,(hit.distance-.235)/norm))
 }
 C.hid=false
 return safe
}
const up3=new T.Vector3(0,1,0)
function underRoof(x,y,s,c,head,rise,full){
 if(rise<=.02)return full
 const W=fabric();let z=99,n=0
 for(const k of [0,1.1,2.2]){from3.set(x-s*k,head,-y+c*k);const h=cast(W,from3,up3,.05,4.4);if(h){n++;z=Math.min(z,h.distance)}}
 return n<2?full:Math.min(full,Math.max(.9,(z-.42)/rise))
}
function indoorArm(x,y,s,c,head,rise,full){ // the lens stays in the room, it does not back out through an open door
 const {a,b,D}=S.room.R,out=k=>{const [u,v]=houses.loc(S.room.e,x-s*k,y-c*k);return u<a+.5||u>b-.5||v<.5||v>D-.5},fro=out(0)
 for(let k=.15;k<full;k+=.15)if(block(x-s*k,y-c*k,.26,head+rise*k)||!fro&&out(k))return Math.max(.05,k-.15);return full}
let shown=1,clockNow=0
/** both versions of the wall shader are made ready while the loading picture still covers everything */
function both(){const go=()=>{if(dark){renderer.setRenderTarget(dark.target());renderer.compile(scene,camera);renderer.setRenderTarget(null)}else renderer.compile(scene,camera)},w=sheer.on;sheer.set(!w);go();sheer.set(w);go()}
function fade(k){if(k===shown)return;shown=k;frog.traverse(o=>{if(o.isMesh)o.material.opacity=k*(o.material.userData.o??1)})}
// Supersample sub-1080p desktop windows. Cap oversampling for large Retina panels.
const SHARP=Math.max(1,Math.min(2,Math.sqrt(6100000/(innerWidth*innerHeight)),Math.max(devicePixelRatio||1,mobile?1:Math.min(1.45,2220/innerWidth))))
let fine=null   // how finely, see tuner.mjs
let dark,turf,game,cam_
const size2=new T.Vector2()
const sward=new T.Color(0x9cc46a)   // the colour of the lawns, as the model has it
/** the frame itself: through the darkroom on the campus, straight to the screen on the first page */
function develop(sc,cam,g){
 busy.value=cutout.size.w>.5||holes.open.some(v=>v>.5)?1:0
 {const need=busy.value>.5||lens.value.x>.6||see.wall.value.w>.005;S.sieve=need?2.5:Math.max(0,(S.sieve??2.5)-.016);sheer.set(S.sieve>0)}
 if(dark===undefined)dark=/noglow/.test(location.hash)?null:darkroom(g,mobile)
 if(dark&&!dark.set){dark.set=true;fine?.choose(kept('quality','auto'))}
 if(!dark||!dark.on||S.home||!group.visible){if(dark)dark.plain(sc,cam);else{g.setRenderTarget(null);g.render(sc,cam)}return}
 cam.updateMatrixWorld();if(lake){g.getDrawingBufferSize(size2);lake.reflect(sc,cam,size2.x*dark.scale,size2.y*dark.scale,[turf?.mesh,weather.falling,fists,tubes.hand,marker,leader?.g])}dark.draw(sc,cam,S.room?0:weather?.amount.lamps||0)
 if(S.shot){const f=S.shot;S.shot=null;f(g.domElement)}
}
function Engine(){
 let s=useThree()
 React.useEffect(()=>{
  scene=s.scene;camera=s.camera;renderer=s.gl
  renderer.setClearColor(0,0)
  renderer.outputColorSpace=T.SRGBColorSpace
  renderer.toneMapping=T.NoToneMapping
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
  ambient=new T.HemisphereLight(0xfffaff,0xdac5ab,1.72);scene.add(ambient);lampLight=new T.DirectionalLight(0xfffaf2,1.15);lampLight.position.set(.25,1,.4);lampLight.visible=false;scene.add(lampLight)
  light=new T.DirectionalLight(0xfff4e0,2.25);target=light.target;scene.add(light,target)
  let sz=mobile?1024:Math.min(2048,s.gl.capabilities.maxTextureSize);light.shadow.mapSize.set(sz,sz)
  let extent=mobile?22:40;Object.assign(light.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:3,far:470});light.shadow.camera.updateProjectionMatrix()
  light.shadow.normalBias=.032;light.shadow.bias=-.000143;scene.add(group);group.add(horizon());group.visible=false
  let prev=performance.now(),n=0;fine=tuner({mobile,screen:SHARP,apply:q=>{S.fine=q;s.setDpr(q.out);if(dark){dark.scale=q.scale;dark.ink=mobile||q.low?0:.74}}})
  renderer.info.autoReset=false
  function report(){
   const now=performance.now(),elapsed=now-prev
   if(elapsed>750){fps=n*1000/elapsed;n=0;prev=now
    fine.step(fps,group.visible&&!S.pin&&!S.loading&&!document.hidden&&elapsed<2500&&!!dark?.on)}
   const ri=renderer.info.render
   S.calls=ri.calls;S.tris=ri.triangles
   n++;renderer.info.reset()
  }
  S.report=report;startup()
 },[])
 useFrame(({clock,gl:g,scene:sc,camera:cam},dt)=>{S.report?.();tick(clock.elapsedTime,dt);develop(sc,cam,g)},1)
 return null
}
const lines={
 map:'M3 6L9 3 15 6 21 3V18L15 21 9 18 3 21Z M9 3V18M15 6V21',
 camera:'M8 6L10 3H14L16 6H20Q22 6 22 8V18Q22 20 20 20H4Q2 20 2 18V8Q2 6 4 6Z M16.2 13A4.2 4.2 0 1 1 7.8 13A4.2 4.2 0 1 1 16.2 13',
 help:'M8 8A4 4 0 1 1 14 11.5Q12 12.4 12 15M12 19V19.2',
 arrow:'M3 12H21M14 5L21 12 14 19',next:'M9 6L15 12 9 18',
 route:'M10 7A3.5 3.5 0 1 1 3 7C3 10 6.5 13 6.5 13S10 10 10 7ZM6.5 6.9V7M21 16.5A3.5 3.5 0 1 1 14 16.5A3.5 3.5 0 1 1 21 16.5M5 16C0 22 8 23 10 18S10 7 16 6Q19 6 20 9',
 walk:'M16 4A2 2 0 1 1 12 4A2 2 0 1 1 16 4M6 13L8 9 12 8 16 12H20M12 8L10 14 15 17 16 22M10 14L8 19 4 22',
 drag:'M7 12L7 5Q9 2 10 5V10L10 3Q12 1 13 3V10L13 5Q16 3 16 6V11L16 8Q19 6 19 10V15Q19 22 13 22H11Q8 22 6 18L3 13Q2 10 5 11L7 13',
 pin:'M20 10C20 15 12 22 12 22S4 15 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 close:'M5 5L19 19M19 5L5 19',expand:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
 back:'M15 5L8 12 15 19',film:'M3 6h13v12H3zM16 10l5-3v10l-5-3',rth:'M3 12L12 4 21 12M6 10V20H10V15H14V20H18V10',touch:'M12 3V14M7 9.500L12 14.500 17 9.500M4 20H20',aimat:'M4 8V4H8M16 4H20V8M20 16V20H16M8 20H4V16M14.500 12A2.500 2.500 0 1 1 9.500 12A2.500 2.500 0 1 1 14.500 12',sat:'M9 9L15 15M7.500 4.500L10.500 7.500 7.500 10.500 4.500 7.500ZM16.500 13.500L19.500 16.500 16.500 19.500 13.500 16.500ZM10.500 7.500L16.500 13.500M7.500 10.500L13.500 16.500M4 15.500A5 5 0 0 0 8.500 20',orbit:'M12 5a7 7 0 1 0 7 7M12 5l3-3M12 5l3 3M12 12h.01',
 clock:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M12 6.500V12L16 14.500',
 bird:'M12 3L22 8 12 13 2 8ZM2 12L12 17 22 12M2 16L12 21 22 16',
 view:'M2 12Q12 -3 22 12Q12 27 2 12ZM15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12',
 bike:'M10 16A4 4 0 1 1 2 16A4 4 0 1 1 10 16M22 16A4 4 0 1 1 14 16A4 4 0 1 1 22 16M6 16L9.5 8.5H15.5L18 16M9.5 8.5L12.5 16H6M12.5 16L15.8 9.5M8 8.5H11M14.5 5.5H17L15.5 8.5',
 bus:'M4 5H18Q20 5 20.5 7L22 12V17H2V7Q2 5 4 5ZM2 11.5H22M8 5V11.5M14 5V11.5M9 17.5A2 2 0 1 1 5 17.5A2 2 0 1 1 9 17.5M19 17.5A2 2 0 1 1 15 17.5A2 2 0 1 1 19 17.5',
 bell:'M6 16Q7.5 14 7.5 10.5A4.5 4.5 0 0 1 16.5 10.5Q16.5 14 18 16ZM10.3 19A1.9 1.9 0 0 0 13.7 19M12 3.6V6M3.4 9Q3.6 6.3 5.2 4.6M20.6 9Q20.4 6.3 18.8 4.6',
 face:'M4 8V5Q4 4 5 4H8M16 4H19Q20 4 20 5V8M20 16V19Q20 20 19 20H16M8 20H5Q4 20 4 19V16M9 9.5V10.5M15 9.5V10.5M8.5 14Q12 17 15.5 14',
 card:'M3 7Q3 5 5 5H19Q21 5 21 7V17Q21 19 19 19H5Q3 19 3 17ZM3 9.5H21M6.5 15H10.5M15 15H17.5',
 rocket:'M3 16L13 6 17 10 7 20ZM13 6L15.5 3.5 19.5 7.5 17 10M6 13L3.5 13.5 3 16M10 17L9.5 19.5 7 20M9 10L13 14M19 3L21 5',
 jack:'M4 13L6 8Q6.4 7 7.500 7H16.500Q17.600 7 18 8L20 13V18H17.500V16.500H6.500V18H4ZM4 13H20M7.500 14.700H8.500M15.500 14.700H16.500M12 1V4.500M10 3L12 5 14 3',bomb:'M17 14A7 7 0 1 1 3 14A7 7 0 1 1 17 14M14.200 8.500L16.500 6.200M16.500 6.200Q18.500 3.500 20.500 5M21.500 2.500L20.500 5 22.500 6.500M6.500 13Q7 10.500 9.500 10',brake:'M12 4V13M8.500 9.500L12 13 15.500 9.500M4 17Q12 13.500 20 17M6 20.500Q12 18 18 20.500',
 fist:'M7 11V7.5Q8.3 6 9.6 7.5V10.6M9.6 7.5Q11 5.6 12.4 7.3V10.6M12.4 7.3Q13.8 5.8 15.1 7.4V10.8M15.1 8.2Q16.5 7 17.8 8.6V14Q17.8 19 13.5 19.5H10.5Q6.5 19 5.5 14.5L5 12.6Q5 11 7 11H11.6Q12.8 12.4 11 13.4H8.6M2.5 6L4 7M12 2V3.8M20.5 4.8L19.2 6',
 laugh:'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12M7 13.5H17Q16.4 18 12 18T7 13.5M7.2 10Q8.4 8.2 9.6 10M14.4 10Q15.6 8.2 16.8 10',jump:'M12 3V13M8 7L12 3 16 7M6 17Q12 13 18 17M4 21H20',
 door:'M5 21V3.5H16V21M3 21H21M16 5.5L19 7V21M12.6 12.4V13.4',gate:'M4 21V4H20V21M4 8H20M4 12H20M4 16H20M8.5 4V16M15.5 4V16M12 22V18.5M10 20L12 18.3 14 20',
 minus:'M5 12H19',plus:'M5 12H19M12 5V19',
 power:'M13 2L4.500 13.500H11L9.500 22 19 9.800H12.400Z',flag:'M5 22V3.500M5 4.500Q8.500 2.500 12 4.500T19 4.500V13.500Q15.500 15.500 12 13.500T5 13.500',photo:'M12 8.200A4.300 4.300 0 1 1 12 16.800A4.300 4.300 0 1 1 12 8.200M3 9V5.500Q3 4 4.500 4H8M16 4H19.500Q21 4 21 5.500V9M21 15V18.500Q21 20 19.500 20H16M8 20H4.500Q3 20 3 18.500V15',
 home:'M2 11L12 3 22 11M5 9V21H10V15H14V21H19V9'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+lines[k]+'"/></svg>'
document.querySelectorAll('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))
const shots='Gate Lake Library Jianfa Zhongshan Link Gallery Chengyi North Stadium Myriad Westyard CanteenC Pool Sport Guangqian Jiageng Jicheng Jiyi Cunmu LibraryC Glass GymC Theatre Teaching East SportsGate Yueming Jiyou Wanda CyStop LvZhenwan ZhuangHan'.split(' ')
function nearest(x,y){
 const list=views.map((v,i)=>Math.min(dist([x,y],v.slice(2,4)),dist([x,y],v.slice(4,6))*1.22+15))
 return list.indexOf(Math.min(...list))
}
function HUD(){
 S.near=nearest(S.x,S.y)
 $('floorLift').hidden=!S.room||!S.room.R.tower&&!linksFrom(S.room).length
 updateHud(S,town?.law)
 $('location').textContent=S.room?S.room.R.full+(S.room.n>1?' · '+(houses.storey(S.room,S.fl)+(S.room.R.num||(S.room.R.up?2:1)))+' 楼':''):views[S.near][0]+(dist([S.x,S.y],views[S.near].slice(2,4))>155?'附近':'')
 document.body.classList.toggle('air',S.view===2);cabin(S.view===2)
 document.querySelectorAll('[data-view]').forEach(b=>{const on=+b.dataset.view===S.view;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)})
 {const g=leader?.S;$('lead').hidden=!g?.on;if(g?.on)$('leadText').textContent=g.name+' · '+(leader.way?g.left+' 米':'找路中')}
 $('auto').hidden=!S.auto;$('tour').hidden=!!S.auto
 $('meter').textContent=(S.meters/1000).toFixed(2)+' / '+KM+' km'
 const m=mode(),g=S.gear[m],[name,v]=PACE[m][g];$('pace').textContent=name;$('kmh').title='当前档位上限 '+(v*3.6).toFixed(1)+' km/h'
 if($('dots').dataset.gearKey!==m+g){$('dots').dataset.gearKey=m+g;$('dots').innerHTML=PACE[m].map((q,i)=>'<button data-gear="'+i+'" class="'+(i<=g?'on':'')+'" aria-label="'+q[0]+'"></button>').join('')}
 ask();$('bike').classList.toggle('on',S.bike||!!S.bus||!!S.drive);$('bike').classList.toggle('dim',!S.bike&&!S.bus&&!S.drive&&!S.ask?.bike);$('rocket').classList.toggle('on',S.armed);$('punchText').textContent=S.armed?'发射':'出拳';$('bikeText').textContent=S.bike||S.bus||S.drive?'下车':'骑车';$('bell').hidden=!S.bike&&!S.bus&&!S.drive;$('bell').querySelector('span').textContent=S.drive?'喇叭':'响铃';$('rocket').hidden=S.bike||!!S.bus||!!S.drive;$('punch').hidden=!!S.bus||!!S.drive;$('brake').hidden=!S.drive;$('jump').hidden=!!(S.drive||S.bus||S.bike||S.fly);$('emote').hidden=!!S.drive;$('bomb').hidden=!!S.bus||!!S.room;wanted()
 const foe=!S.room&&S.fl<3&&!S.auto&&people?.front(S.x,S.y,S.view===1?S.yaw:facing(),2.6,1.3);$('punch').classList.toggle('call',!!foe&&!S.armed)
 $('perf').hidden=!S.stats
 if(S.stats)$('perf').textContent=fps.toFixed(1)+' FPS\n'+S.calls+' draws\n'+(S.tris||0).toLocaleString()+' tris'
}
const KM=(path.length/1000).toFixed(2);document.querySelectorAll('.km').forEach(q=>q.textContent=KM)
let starred=''
function wanted(){ // stars while the guards are after him, a bar while he is hurt
 const l=town?.law;if(!l)return;const show=l.stars>0||l.phase==='win'||S.hp<99,k=l.stars+'|'+Math.round(S.hp)+'|'+(l.lost>1.5)+'|'+show;$('law').classList.toggle('near',l.grab>.05);$('grab').style.width=clamp(l.grab,0,1)*100+'%'
 if(k===starred)return;starred=k;$('law').hidden=!show;$('stars').hidden=!l.stars;$('stars').innerHTML=[1,2,3,4,5].map(i=>'<svg viewBox="0 0 24 24" class="'+(i<=l.stars?'on':'')+'" aria-hidden="true"><path d="M12 2.4l2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.300l-6 3.400 1.400-6.700-5-4.600 6.700-.8z"/></svg>').join('');$('stars').classList.toggle('lost',l.lost>1.5);$('stars').setAttribute('aria-label','保安追捕 '+l.stars+' 星');$('life').style.width=Math.max(0,S.hp)+'%';$('life').parentElement.hidden=S.hp>=99
}
/** he sits in the vehicle's own frame, so that he rolls and jumps with it */
const seatV=new T.Vector3()
function aboard(){const b=S.drive,[x,z]=b.seats[1];b.g.updateMatrix();b.hull.updateMatrix();const y=(b.floor||0);seatV.set(x,y,z).applyMatrix4(b.hull.matrix).applyMatrix4(b.g.matrix);const k=clamp((S.hop??1)*1.3,0,1);if(k>=1||!S.from){S.from=null;avatar.position.copy(seatV)}else avatar.position.set(lerp(S.from[0],seatV.x,k),lerp(S.gh,seatV.y,k),lerp(-S.from[1],seatV.z,k));avatar.quaternion.copy(b.g.quaternion).multiply(b.hull.quaternion)}
let asked=''
function ask(){ // what can be done right here
 const free=!S.home&&!S.popup&&!S.loading&&!S.fall&&!S.swim&&!S.scan&&!S.auto&&!S.fly&&(S.view!==2||trailed()),h=free&&!S.drive&&gate?.near(S.x,S.y,S.bike),b=free&&!S.drive&&!S.bike&&!S.armed&&!S.bus&&racks?.nearest(S.x,S.y),foot=free&&!S.drive&&!S.bike&&!S.bus&&!S.armed&&coach,grille=free&&!S.drive&&!S.bike&&!S.bus&&!S.armed&&rolls?.near(S.x,S.y,S.fl||0),door=free&&S.view!==2&&!S.drive&&!S.bike&&!S.bus&&!S.armed&&houses?.near(S.x,S.y,S.fl||0)
 if(S.room){S.ask=null;if(asked){asked='';$('ask').hidden=true}return}
 const link=foot&&bridgeNear(2.3)
 if(link){S.ask={link};const label=link.name+' · 进入二楼';if(asked!==label){asked=label;$('ask').innerHTML='<button class="chip" data-act="door">'+label+' <kbd>E</kbd></button>';$('ask').hidden=false}return}
 if(S.fl>=3&&!door){S.ask=null;asked="";$("ask").hidden=true;return}
 const near=foot&&coach.beside(S.x,S.y),way=foot&&!near&&coach.hailing(S.x,S.y),q=foot&&!near&&!way&&coach.stopAt(S.x,S.y),due=way&&way.hail>0||q&&coach.list.some(o=>o.called===q)
 S.ask=S.bus&&free?{bus:S.bus.off?'不下了':'下车'}:h&&h.shut&&h.outside&&!S.bus?{gate:h}:grille?{grille}:door?{door:door.e}:near?{bus:'上车'}:b||way&&!due||q&&!due?{...(b?{bike:b}:{}),...(due?{}:way?{bus:'招手停车'}:q?{bus:'叫小白公交'}:{})}:null
 const chip=(a,k,i,s)=>'<button class="chip" data-act="'+a+'">'+icon(i)+'<span>'+s+'</span><kbd>'+k+'</kbd></button>'
 const prey=free&&!S.drive&&town?.prey(),steal=prey?chip('jack','Y','jack',prey.n?'抢单车':prey.b.free?'开走这辆'+prey.b.name:'抢'+prey.b.name):''
 const mate=free&&!S.drive&&!S.bike&&!S.bus&&!S.armed&&!S.fly&&!game?.run&&people.front(S.x,S.y,S.view===1?S.yaw:facing(),2.6,1.1),hi=mate&&mate.state==='walk'&&!(mate.angry>0)&&!mate.bike?.visible&&!(mate.sayT>.5&&mate.wave>0)?chip('greet','I','face','打招呼'):''
 const html=steal+hi+(!S.ask?'':S.ask.gate?chip('face','E','face','刷脸')+chip('card','Q','card','刷卡'):S.ask.door?chip('door','E','door','进楼 · '+S.ask.door.name.replace(/^集美大学(?=.{3})|^诚毅学院(?=.{3})/,'')):S.ask.grille?chip('grille','E','gate',S.ask.grille.to?'拉下铁门':'拉开铁门'):(S.ask.bus?chip('bus','T','bus',S.ask.bus+(S.bus&&!S.bus.off?' · 下一站 '+(S.bus.wait>0&&dist([S.bus.x,S.bus.y],[S.bus.next.x,S.bus.next.y])<8?coach.after(S.bus.next):S.bus.next).name:'')):'')+(S.ask.bike?chip('bike','F','bike',S.ask.bike===S.own?'骑回这辆':'骑这辆单车'):''))
 if(html!==asked){asked=html;$('ask').innerHTML=html;$('ask').hidden=!html}
}
function reset(){S.leap=false;S.bufferTo=0;S.keys={};S.joy=[0,0];S.rise=0;remote?.reset();$('knob').style.transform=''}
function close(){S.popup='';$('scrim').hidden=true;$('content').innerHTML='';reset()}
function panel(k,title,html){
 $('toast').hidden=true;S.popup=k;reset();$('panel').className=k;$('title').textContent=title;$('content').innerHTML=html;$('scrim').hidden=false
 $('content').scrollTop=0
}
function info(i){
 let v=views[i]
 panel('info',v[0],'<div class="copy"><img src="'+pic(shots[i])+'" alt="'+v[0]+'"><p>'+v[9]+'</p><div class="row">'+(v[10]?'<a href="'+v[10]+'" target="_blank" rel="noopener">查看参考资料 ↗</a>':'<span></span>')+'<span class="two"><button class="pill" style="color:white" data-lead="'+i+'">带我走过去</button><button class="pill" style="color:white" data-to="'+i+'">传送 '+icon('arrow')+'</button></span></div></div>')
}
function wearMenu(){
 if(S.loading)return
 panel('wear','换个形象','<div class="looks">'+LOOKS.map(l=>'<button data-wear="'+l.k+'" style="--c:'+l.color+'"><img src="'+pic('me_'+l.k)+'" alt=""><span><b>'+l.n+'</b><small>'+l.s+'</small><em>'+l.power+'</em></span></button>').join('')+'</div>');names()
}
function emoteMenu(){
 if(S.home||S.loading||S.fall||S.swim||S.scan)return
 if(S.jack||S.down)return
 if(S.bike||S.bus||S.drive)return msg(S.bus||S.drive?'下车以后再做动作':'先下车，再做动作')
 const b=(p,i)=>'<button data-emote="'+i+'"><kbd>'+(i+1)+'</kbd>'+p.n+'</button>',l=moves.list
 panel('emote',me()+'的动作','<div class="poses own"><h3>'+me()+'专属'+(mobile?'':'<small>不开菜单也能按 6、7</small>')+'</h3>'+l.slice(0,2).map(b).join('')+'</div><div class="poses">'+l.slice(2).map((p,i)=>b(p,i+2)).join('')+'</div>')
}
// ---- the two rows of tabs and the switch at the upper right
function forecast(kind,v){
 if(!weather||S.home||S.loading)return
 setLive(false);const say=weather.set(kind,v);tabs();msg(say||(kind==='night'?v?'入夜了，灯亮起来了':'天亮了':kind==='season'?{spring:'春 · 新叶和花树',summer:'夏 · 浓绿树冠和凤凰木',autumn:'秋 · 落叶铺在校道上',winter:'冬 · 草坪微黄'}[v]:{clear:'晴空 · 下午四点的斜阳',dusk:'黄昏 · 晚霞',rain:'微雨 · 地面会反光',snow:'下雪 · 屋顶和草坪慢慢变白'}[v]))
}
// ---- the real time at the campus, wherever the visitor is; with the switch on, season, dusk and night go by it
let real=kept('live',false),hour=''
const put=(k,v)=>{for(const q of document.querySelectorAll('[data-'+k+']'))if(q.textContent!==v)q.textContent=v}
function clock(){const q=moment();put('time',two(q.h)+':'+two(q.m));put('sec',':'+two(q.s));put('day',q.mo+'/'+q.d+' 周'+q.w);put('date',q.mo+'月'+q.d+'日 周'+q.w);if(real&&weather)follow(q)}
function follow(q,loud){
 const p=phase(q),k=p.season+p.weather+p.night,W=weather.S,was=hour;if(k===was&&!loud)return;hour=k
 for(const f of ['season','weather','night'])if(W[f]!==p[f])weather.set(f,p[f]);tabs()
 if(!S.home&&!S.loading&&(loud||was))msg((loud?'跟随厦门真实时间 '+two(q.h)+':'+two(q.m)+' · ':'')+(p.night?'入夜了，灯亮起来了':p.weather==='dusk'?'太阳快落山了':loud?SEASON.find(q=>q[0]===p.season)[1]+'季的白天':'天亮了'))
}
function setLive(on){if(on===real)return;real=on;hour='';keep('live',on);if(on)follow(moment(),true);else tabs()}
clock();setInterval(clock,1000)
function tabs(){
 const W=weather.S;$('live').classList.toggle('on',real);$('live').setAttribute('aria-checked',real);for(const b of $('sky').querySelectorAll('button[data-season],button[data-weather]')){const on=(b.dataset.season??b.dataset.weather)===(b.dataset.season?W.season:W.weather);b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}
 const h=$('hour');h.classList.toggle('on',W.night);h.setAttribute('aria-checked',W.night);$('skyText').textContent=[SEASON.find(q=>q[0]===W.season)[1],WEATHER.find(q=>q[0]===W.weather)[1],W.night?'夜晚':'白天'].join(' · ')
}
function help(){
 panel('help','漫游指南','<div class="copy"><div class="quality"><b>画质</b>'+[['auto','自适应'],['fine','高清'],['quick','流畅']].map(([k,n])=>'<button data-quality="'+k+'" aria-pressed="'+(fine?.mode===k)+'">'+n+'</button>').join('')+'</div>'+[['移动 / 临时冲刺','W A S D / 按住 Shift'],['调节速度（五档）','1 – 5，或 − / +'],['过校门闸机','E 刷脸 / Q 刷卡'],['骑路边的单车 / 下车','F（走到车旁）'],['坐小白公交 / 下车','T（停车点叫车，路边招手）'],['响铃或按喇叭，请前面的人让开','R（骑车或坐车时）'],['打架','J 连按：直拳、勾拳、正踢、上勾拳；跑动中是飞踢'],['扔炸弹','Z：点一下近抛，按住看抛物线再松手，三秒后爆炸'],['抢小白 / 抢单车','Y（靠近小白公交或骑车的人，把人拉下来）'],['开小白','W 油门、S 刹车倒车、A D 转向、空格手刹漂移、R 喇叭、F 下车'],['甩掉保安','星星亮起就会被追，跑远躲一会儿就灭'],['保安掏枪了','停手站住就不会开枪；要跑就躲到楼、车、树后面，血量见底会倒地重来'],['扛起 / 收起火箭筒','G，单击或 J 开炮，每栋楼都能炸，回首页再进来就复原'],['走跳 / 助跑跳 / 翻越矮栏','方向键或 WASD + 空格，按住 C 连跳'],['下水 / 上岸','走进水里就下水，松手会自己游回岸边'],['做动作','H，再按 1 – 8；6、7 直接做当前形象的专属动作'],['换形象','O，奶蛙、哪吒、敖丙、灭霸、牛来、奶龙随时切换'],['形象技能','X，每个形象一个：弹跳、风火轮、冰封、响指、冲撞、笑声'],['校园活动','K：每日任务、闯关、集章册、商店和背包'],['拍照模式','L：滤镜、焦段、明信片，空格按快门'],['跟人打招呼','I（走到人旁边）'],['隐藏 / 显示界面','U'],['一直飞','动作里选“中国人能飞”：W A S D 飞，空格上升、C 下降，H 落地'],['进楼 / 出楼','走到门口就进，走出门就出（或按 E）'],['二楼连廊','吕振万楼、尚大楼、庄汉水楼内点「楼层直达」，选目的地后沿连廊走'],['拉开 / 放下教学楼铁门','E（走到门前）'],['看向四周 / 调整距离','按住拖动 / 滚轮'],['第一、三人称 / 无人机航拍','V / B'],['无人机：前后左右 / 升降 / 转向',mobile?'右摇杆 / 左摇杆上下 / 左摇杆左右':'W A S D / 空格、C 或 ↑ ↓ / Q、E 或 ← →'],['无人机：转镜头 / 变焦',mobile?'拖动画面 / 双指':'拖动画面 / 滚轮'],['无人机：挡位 / 返航 / 降落',mobile?'顶部和左侧按钮':'1 2 3 / H / G'],['无人机：跟拍 / 短片 / 拍照 / 录像',mobile?'左侧和右侧按钮':'T / K / L / R'],['校园地图 / 关闭浮窗','M / Esc'],['让纸飞机带路','地图左下角选“纸飞机带路”，再点地标'],['换季节、天气、昼夜',mobile?'点右上角的天气标签':'右上角的标签'],['地标资料','点击地标或左上地名'],['音效开关 / 显示性能','N / P']].map(([a,b])=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>').join('')+'<p>骑车时 W 加速、S 刹车、A D 转向，骑快了撞到人、树、楼或没开的闸机会摔倒。单车只能从路边的停车点骑（地图上的蓝点），操场和球场不能骑进去。小白公交绕两个校区跑一圈，在停车点按 T 叫车，车停稳后再按 T 上车，坐在车上可以用 −/+ 调车速，随时能下。进校要刷脸或刷卡，出校自动放行。滚轮一直拉近会自然进入第一人称。手机用左下摇杆移动，右侧按钮调速、骑车、出拳和开火，空白处滑动转向，双指缩放。自动导览时使用方向键或摇杆可接管。</p><small>主要楼名题字按实景照片和视频描摹，其余名牌用同一款行楷补出。走到楼门口就能进去：部分场馆的内部参考了实景，其余按常见布局推测。颜色、铺装和夜景灯光参照实景照片，照片里看不到的地方按同类建筑推断。地理数据 © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap 贡献者</a>。</small></div>')
 const level=town?.law.level??rankOf(kept('rank',1)),started=!!town&&town.law.phase!=='idle'
 const enabled=town?.law.on&&!S.home&&!S.room&&!S.bike&&!S.drive&&!S.bus&&!S.fly&&!S.swim&&S.view!==2&&S.fl<3&&!S.down
 $('content').querySelector('.quality').insertAdjacentHTML('afterend',pursuitOptions(level,started,enabled))
 $('bossRule').textContent=describeRank(level,town?.law.total)
}
function photos(){
 panel('shots','取景机位','<div class="shots">'+shots.map((f,i)=>'<button data-to="'+i+'"><img src="'+pic(f)+'" alt=""><span>'+views[i][0]+'</span></button>').join('')+'</div><div class="mapfoot">点一张图，直接去那个取景点。</div>')
}
let baseMap
function atlas(){
 if(baseMap)return baseMap
 baseMap=document.createElement('canvas');baseMap.width=2260;baseMap.height=4740
 const g=baseMap.getContext('2d')
 g.setTransform(2,0,0,-2,860,1920)
 function path(p){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))}
 function poly(p,c){path(p);g.fillStyle=c;g.fill()}
 poly(data.site,'#ccdaba')
 g.lineJoin=g.lineCap='round'
 for(let p of data.water)poly(p,'#87bec9')
 for(const q of data.pools||[])poly(q.p,'#5cc6de')
 for(let p of data.bridges)poly(p,'#fffdf2')
 for(let p of data.courts)poly(p,'#dcb9a6')
 for(let p of data.roads){path(p);g.lineWidth=7.6;g.strokeStyle='#fffef6';g.stroke()}
 for(let p of data.buildings){poly(p,'#f8f4e7');g.lineWidth=1.9;g.strokeStyle='#aaac9c';g.stroke()}
 g.strokeStyle='#6f8378';g.lineWidth=1;g.beginPath();for(const [a,b,c,d] of data.fences){g.moveTo(a,b);g.lineTo(c,d)}g.stroke()
 g.fillStyle='#799b716b';for(let t of data.trees){if(t.off)continue;const [x,y,k]=t;g.beginPath();g.arc(x,y,4.2*k,0,pi*2);g.fill()}
 return baseMap
}
let mapState
function drawMap(canvas,x,y,s,full=false){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(w*h===0)return
 const r=2
 if(canvas.width!==w*r||canvas.height!==h*r){canvas.width=w*r;canvas.height=h*r}
 const g=canvas.getContext('2d')
 g.setTransform(r,0,0,r,0,0);g.fillStyle='#e9ecdf';g.fillRect(0,0,w,h)
 const X=a=>(a-x)*s+w/2,Y=b=>(y-b)*s+h/2
 g.drawImage(atlas(),X(-430),Y(960),1130*s,2370*s)
 if(full||S.auto){
  g.beginPath();data.route.forEach(([a,b],j)=>j?g.lineTo(X(a),Y(b)):g.moveTo(X(a),Y(b)))
  g.strokeStyle='#fef9e7';g.lineWidth=5;g.stroke();g.strokeStyle='#d79940';g.lineWidth=2.5;g.stroke()
 }
 {const l=data.bus.line;g.beginPath();for(let i=0;i<l.length;i+=8)i?g.lineTo(X(l[i]),Y(l[i+1])):g.moveTo(X(l[0]),Y(l[1]));g.closePath();g.strokeStyle='#4f9c86';g.lineWidth=full?1.6:2.2;g.setLineDash([5,4]);g.stroke();g.setLineDash([])}
 const dot=(a,b,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(a,b,r,0,pi*2);g.fill()}
 for(const [,a,b] of data.racks){const u=X(a),v=Y(b);if(u<-9||v<-9||u>w+9||v>h+9)continue;if(full&&s<.5)dot(u,v,2.4,'#2c7fa0');else{dot(u,v,7,'#fff');dot(u,v,5.6,'#2c7fa0');g.fillStyle='#fff';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('P',u,v+3)}}
 for(const [,,a,b] of data.bus.stops){const u=X(a),v=Y(b);if(u<-9||v<-9||u>w+9||v>h+9)continue;const k=full&&s<.5?3:5.5;g.fillStyle='#fff';g.fillRect(u-k-1.2,v-k-1.2,2*k+2.4,2*k+2.4);g.fillStyle='#3f8f79';g.fillRect(u-k,v-k,2*k,2*k);if(k>5){g.fillStyle='#fff';g.font='bold 8px sans-serif';g.textAlign='center';g.fillText('停',u,v+3)}}
 if(coach&&!S.home)for(const b of coach.list){if(b.off_&&!b.live)continue;const u=X(b.x),v=Y(b.y);if(u<-9||v<-9||u>w+9||v>h+9)continue;g.save();g.translate(u,v);g.rotate(b.h);g.fillStyle=b.live?(clockNow*3%1<.5?'#ff6a55':'#5a8bff'):b.dead?'#5b5550':b.car?'#f3d9a8':'#fff';g.strokeStyle=b.live?'#fff':b.car?'#8a6a2f':'#2f6f58';g.lineWidth=2;g.beginPath();b.car?g.roundRect(-3.4,-5.4,6.8,10.8,3):g.roundRect(-4,-7,8,14,3);g.fill();g.stroke();g.restore()}
 if(!full&&town?.law.stars){
  for(const n of people.list)if((n.kind==='guard'||n.role==='law')&&n.outer.visible&&n.hp>0){
   const u=X(n.x),v=Y(n.y)
   if(n.boss){
    g.save();g.translate(u,v);g.rotate(pi/4)
    g.fillStyle='#411f29';g.fillRect(-10,-10,20,20);g.fillStyle='#ffdd87';g.fillRect(-8,-8,16,16)
    g.fillStyle='#d62d31';g.fillRect(-6,-6,12,12);g.restore();dot(u,v,2.7,'#fff8df');continue
   }
   if(n.kind==='guard'){dot(u,v,5,'#1a3343');dot(u,v,3,'#8fd3ec');continue}
   dot(u,v,7,'#2b1b28');dot(u,v,5,Math.floor(clockNow*3)%2?'#ff6058':'#64b6ff')
  }
 }
 if(full){
  mapState.pins=[]
  g.fillStyle='#405e5c';g.textAlign='center';g.font='bold 12px sans-serif'
  g.fillText('N',24,28);g.beginPath();g.moveTo(24,33);g.lineTo(19,51);g.lineTo(24,47);g.lineTo(29,51);g.fill()
  // name tags: one column on each side of the route, pushed apart until none covers another
  const LEFT=[1,2,3,5,6,7,8,9,13,14,15,20,21,22,29,31,32],row=(h-8)/Math.max(LEFT.length,views.length-LEFT.length),small=w<450||row<28,H=Math.min(small?21:26,Math.floor(row)-2),gap=Math.min(3,row-H),tags=views.map((v,i)=>{const a=X(v[2]),b=Y(v[3]);return {v,i,a,b,left:LEFT.includes(i),t:b-H/2+(i===8?-6:0)}})
  for(const left of [true,false]){
   const l=tags.filter(q=>q.left===left).sort((p,q)=>p.t-q.t)
   for(let n=0;n<90;n++){let moved=0;for(let k=1;k<l.length;k++){const d=l[k-1].t+H+gap-l[k].t;if(d>.05){l[k-1].t-=d/2;l[k].t+=d/2;moved=1}}if(!moved)break}
   l.forEach((q,k)=>q.t=Math.max(q.t,k?l[k-1].t+H+gap-.01:4));for(let k=l.length;k--;)l[k].t=Math.min(l[k].t,(k<l.length-1?l[k+1].t-gap:h-4)-H)
  }
  g.font=(small?'11':'12')+'px sans-serif'
  for(const q of tags){
   q.width=g.measureText(q.v[0]).width+(small?18:22);q.u=clamp(q.a+(q.left?-29-q.width:29),5,w-q.width-(full&&q.t<140?54:5))
   g.strokeStyle='#98713c';g.lineWidth=1.4;g.beginPath();g.moveTo(q.a,q.b);g.lineTo(q.u+(q.left?q.width-6:6),q.t+H/2);g.stroke()
  }
  for(const {a,b} of tags){dot(a,b,7,'#fff');dot(a,b,5,'#ce8e36')}
  for(const {v,i,a,b,u,t,width} of tags){
   g.fillStyle=i===S.near&&!S.home?'#905a1c':'#234b49';g.beginPath();g.roundRect(u,t,width,H,H/2);g.fill()
   g.fillStyle='white';g.fillText(v[0],u+width/2,t+H/2+4)
   mapState.pins.push([u,t,width,a,b,H])
  }
 }else for(const v of views){dot(X(v[2]),Y(v[3]),5,'white');dot(X(v[2]),Y(v[3]),3,'#b57f31')}
 if(full&&!S.home&&town)for(const n of town.law.crew){const u=X(n.x),v=Y(n.y);if(n.state!=='gone'&&u>0&&v>0&&u<w&&v<h){dot(u,v,4.6,'#fff');dot(u,v,3.3,'#d2402b')}}
 if(!S.home){
  g.save();g.translate(X(S.x),Y(S.y));g.rotate(S.yaw)
  dot(0,0,full?7:11,'#fff');dot(0,0,full?5:9,'#146b7c')
  if(!full){g.beginPath();g.fillStyle='#146b7c';g.moveTo(0,-21);g.lineTo(-6,-10);g.lineTo(6,-10);g.fill()}
  g.restore()
  const a=!full&&C.bird>.6&&kite.pose.last;if(a){const [hx,hy]=kite.S.home,u=X(hx),v=Y(hy);g.setLineDash([4,4]);g.lineWidth=2;g.strokeStyle='#d5892a';g.beginPath();g.moveTo(X(a.eye[0]),Y(a.eye[1]));g.lineTo(u,v);g.stroke();g.setLineDash([]);dot(u,v,7.5,'#fff');dot(u,v,6.2,'#d5892a');g.fillStyle='#fff';g.font='bold 9px sans-serif';g.textAlign='center';g.fillText('H',u,v+3.2);g.save();g.translate(X(a.eye[0]),Y(a.eye[1]));g.rotate(a.yaw);g.fillStyle='#e8a93566';g.beginPath();g.moveTo(0,0);g.lineTo(-30,-58);g.lineTo(30,-58);g.fill();g.strokeStyle='#3b2d10';g.lineWidth=2.6;for(const [u,v] of [[-6,-6],[6,-6],[-6,6],[6,6]]){g.beginPath();g.moveTo(0,0);g.lineTo(u,v);g.stroke();dot(u,v,3.6,'#fff');dot(u,v,2.4,'#d5892a')}g.restore()}
 }
}
function mini(){if(S.mapOld&&clockNow>(S.idleAt||0)){S.mapOld=false;baseMap=null}const a=C.bird>.6&&kite.pose.last;drawMap($('locator'),a?a.eye[0]:S.x,a?a.eye[1]:S.y,a?.62:1.02)}
const HINT=['点地标或地图上任意一点，纸飞机带你走过去','点击地标传送 · 拖动平移 · 滚轮缩放']
function fullMap(){
 let list=views.map((v,i)=>(i===0?'<h4>集美大学主校区</h4>':i===6?'<h4>诚毅学院</h4>':i===9?'<h4>体育场馆与食堂</h4>':i===15?'<h4>更多地标</h4>':i===29?'<h4>校门外</h4>':i===31?'<h4>主校区 · 二楼连廊</h4>':'')+'<button class="rowbtn '+(i===S.near&&!S.home?'sel':'')+'" data-to="'+i+'"><b>'+String(i+1).padStart(2,'0')+'</b>'+v[0]+icon('next')+'</button>').join('')
 panel('map','校园全景地图','<div class="layout"><div class="mapwrap"><canvas id="map"></canvas><div class="tools"><button id="plus" aria-label="放大">+</button><button id="minus" aria-label="缩小">−</button><button id="center" aria-label="复位">'+icon('expand')+'</button></div><a class="attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a></div><div class="list">'+list+'</div></div><div class="mapfoot"><span class="tabs way" role="radiogroup" aria-label="去地标的方式"><button role="radio" data-jump="1" class="'+(jump?'on':'')+'" aria-checked="'+jump+'">直接传送</button><button role="radio" data-jump="0" class="'+(jump?'':'on')+'" aria-checked="'+!jump+'">纸飞机带路</button></span><span id="maphint">'+HINT[+jump]+'</span><span>蓝点是单车，绿方块是小白停车点 · 全程 '+KM+' km</span></div>')
 let el=$('map'),d=mapState={},point
 if(S.mapOld){S.mapOld=false;baseMap=null}
 function draw(){drawMap(el,d.x,d.y,d.s,true)}
 const center=()=>{d.x=32;d.y=-246;d.s=d.base=Math.min((el.clientHeight-72)/2110,(el.clientWidth-50)/1020);draw()}
 $('center').onclick=center;center()
 const zoom=k=>{d.s=clamp(d.s*k,d.base*.84,d.base*10);draw()}
 $('plus').onclick=()=>zoom(1.4);$('minus').onclick=()=>zoom(1/1.4)
 el.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.002))}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);point=[e.clientX,e.clientY,d.x,d.y]}
 el.onpointermove=e=>{if(!point)return;d.x=clamp(point[2]-(e.clientX-point[0])/d.s,-400,630);d.y=clamp(point[3]+(e.clientY-point[1])/d.s,-1330,920);draw()}
 el.onpointercancel=()=>point=null
 el.onpointerup=e=>{if(!point)return;let p=point;point=null;if(Math.hypot(p[0]-e.clientX,p[1]-e.clientY)>5)return
 let x=e.offsetX,y=e.offsetY
 let i=-1
 for(let j=d.pins.length-1;j>=0;j--){const [u,t,w,,,H]=d.pins[j];if(x>=u&&y>=t&&x<u+w&&y<t+H){i=j;break}}
 if(i<0){let best=10;d.pins.forEach(([,,,a,b],j)=>{const r=Math.hypot(x-a,y-b);if(r<best){best=r;i=j}})}
 if(i>=0)return visit(i)
 if(!jump){const r=el.getBoundingClientRect(),u=d.x+(x-r.width/2)/d.s,v=d.y-(y-r.height/2)/d.s;lead('标记的地方',u,v)}}
}
// ---- 带路: the paper plane leads the way, on foot, by bicycle or in the air
let jump=true
async function lead(name,x,y){
 if(S.loading)return
 if(S.home)await go(0);else close()
 S.auto=0;const r=S.room,p=r?houses.spot(r.way.e,0,-2.4):[S.x,S.y];msg('正在找去'+name+'的路')
 leader.start(name,x,y,[p[0],p[1],r?0:S.fl||0],w=>{
  if(w==='way')msg(r?'先出门，纸飞机在门外等你':'跟着纸飞机走 · '+name+' '+leader.S.left+' 米')
  else if(w==='none')msg('这里走不过去，换个地方试试')
  else if(w==='there'){msg('到了 · '+name);chime()}
  else msg('正在重新找路')
  HUD()});HUD()
}
const visit=i=>jump?go(i):lead(views[i][0],views[i][4],views[i][5])
function look(v){
 if(v===S.view)return
 if(v===2&&S.room)return msg('先走出大楼，再起飞')
 if(v===2&&(S.down||S.fall||S.jack))return
 if(v===2){cam_?.toggle(false);if(S.armed){S.armed=false;$('aim').hidden=true}const how=takeoff();S.back=S.view;S.view=2;C.bird=Math.max(C.bird,0);game?.count('drone');remote.reset();HUD();remote.update(1,kite.pose.last)
  return msg(kept('flown')?(how||'正在起飞'):mobile?'左杆升降、转向，右杆前后左右 · 拖画面转镜头，双指变焦':'W A S D 平移 · 空格升 C 降 · Q E 转向 · 拖动转镜头 · 滚轮变焦 · 1 2 3 换挡'),keep('flown',1)}
 if(S.view===2)landed();else S.back=S.view
 S.view=v;if(v===0&&S.zoom<.62)S.zoom=1
 msg(['第三人称','第一人称'][v]);HUD()
}
/** a free spot on the ground beside him, and nothing in the way above it; otherwise from the nearest clearing, and at worst it is simply up there already */
function takeoff(){
 const s=Math.sin(S.yaw),c=Math.cos(S.yaw),z=S.fl||0,can=(x,y,h=z)=>!yard(x,y,.42,false,h)&&!yard.wet(x,y,.4)&&Math.abs(outdoors(x,y,h)-h)<.3,go=(x,y,h)=>kite.launch({x:S.x,y:S.y,z:h,yaw:S.yaw,spot:[x,y]})
 if(!S.fly&&!S.swim&&!S.bus&&!S.drive){
  for(const [r,f] of [[1.5,.5],[-1.5,.5],[1.7,-.4],[-1.7,-.4],[1.3,1.6],[-1.3,1.6],[0,2.2],[2.5,.4],[-2.5,.4]]){const x=S.x+c*r+s*f,y=S.y-s*r+c*f;if(can(x,y)&&go(x,y,z)){spin();return ''}}
  for(let r=3;r<20;r+=1.6)for(let i=0;i<14;i++){const a=S.yaw+pi+i/14*2*pi,x=S.x+Math.sin(a)*r,y=S.y+Math.cos(a)*r,h=outdoors(x,y,z);if(can(x,y,h)&&go(x,y,h)){spin();return '头顶有遮挡 · 从旁边空地起飞'}}
 }
 kite.over(S.x,S.y,S.yaw,mobile?34:28,.55);kite.S.home=[S.x,S.y,S.fly?outdoors(S.x,S.y):z];return '无人机已在空中'
}
const spin=()=>{tone(880,880,.07,.05,'square');setTimeout(()=>tone(1175,1175,.07,.05,'square'),110);setTimeout(()=>tone(1568,1568,.12,.05,'square'),220);noise(.9,.05,900,2600)}
/** the frog neither walks nor jumps while the keys belong to the drone */
function still(f){if(!aloft())return f();const k=S.keys,j=S.joy;S.keys={};S.joy=[0,0];try{f()}finally{S.keys=k;S.joy=j}}
/** the picture goes back to the frog at once; the aircraft follows on its own and is caught */
function landed(){if(kite.S.film)kite.finish();filmUi(false);rec?.stop();S.pitch=.05;document.body.classList.remove('track');kite.recall()}
/** touched down after flying home or landing */
function home_(){const near=dist([kite.S.x,kite.S.y],[S.x,S.y])<9;kite.S.phase='fly';look(S.back||0);msg(near?'已降落 · 无人机收好了':'已降落 · 无人机自己飞回来了');tone(1568,1568,.07,.045,'square');setTimeout(()=>tone(1175,1175,.1,.045,'square'),110)}
function crashed(dt){const D=kite.S;if(!D.told){D.told=true;rec?.stop();noise(.35,.5,3800,240);sub(150,38,.3,.6);tone(620,90,.5,.09,'sawtooth');fx.dust(D.x,D.y,D.z,8,.9);if(D.what==='tree')fx.leaves(D.x,D.y,D.z,14)}
 const done=kite.falling(dt),a=kite.pose.last;if(done){D.told=false;look(S.back||0);D.phase='off';C.bird=0;C.vel.bird=0;msg('炸机了 · 运动挡没有避障，已经换上备用机')}return a}
/** the aircraft where people can see it: on its way up beside him, and on its way back into his hand */
function hangar(dt,t){
 if(!craft)return;const D=kite.S,u=craft.userData;let p=null,sp=1,l=[0,0]
 if(S.view===2&&D.phase==='rise'&&C.bird<.45){p=[D.x,D.y,D.z];sp=clamp(D.p/.6,0,1);l=[-.1*clamp(D.p-.9,0,1),0];if(D.p<1.1&&(u.puff=(u.puff||0)-dt)<0){u.puff=.12;fx.dust(D.x,D.y,D.home[2]+.03,2,.35)}}
 else if(D.phase==='recall'){if(S.room||S.home||S.fall||S.down){D.phase='off'}else{const h=[S.x+Math.sin(facing())*.55,S.y+Math.cos(facing())*.55,S.gh+K.H*.82],q=kite.fetch(dt,...h);if(q){if(C.bird<.3)p=[q.x,q.y,q.z];sp=q.last>.86?.4:1;l=[q.f,0];u.yaw=q.yaw}else{noise(.12,.08,2400,700);tone(1320,1760,.09,.05)}}}
 craft.visible=!!p;if(p){craft.position.set(p[0],p[2],-p[1]);craft.rotation.y=-(D.phase==='recall'?u.yaw:D.yaw);u.turn(sp,t,dt,...l)}
 // the motors: loud beside him, a hum in the picture
 const inair=S.view===2&&C.bird>.5&&D.phase!=='off'&&D.phase!=='film',v=inair?(D.phase==='down'?0:.010+.004*clamp(Math.hypot(D.vx,D.vy)/15,0,1)+.004*Math.max(0,D.vz)/6):p?.05*sp*clamp(1-craft.position.distanceTo(camera.position)/60,0,1)**1.7:0
 const e=loop('rotor',v,()=>{const g=audio.createGain(),f=audio.createBiquadFilter(),o=[1,1.013,2.02].map((k,i)=>{const q=audio.createOscillator();q.type='sawtooth';q.connect(i>1?f:g);q.start();return [q,k]});f.type='bandpass';f.frequency.value=1700;f.Q.value=.8;g.gain.value=.6;g.connect(f);const lo=audio.createBiquadFilter();lo.type='lowpass';lo.frequency.value=2600;f.connect(lo);return {o,out:lo}})
 if(e){const w=(inair?196+38*clamp(Math.hypot(D.ax,D.ay,Math.max(0,D.az)+D.vz*.5)/6,0,1):150+70*sp)+3*Math.sin(t*5.3);for(const [q,k] of e.o)q.frequency.setTargetAtTime(w*k,audio.currentTime,.08)}
}
/** in and out of the cabin: map and weather switch move onto the remote's screen while it is in use */
let inCabin=false
function cabin(on){if(on===inCabin)return;inCabin=on;$('drone').hidden=!on;$('sky').classList.remove('open');document.querySelector(on?'.fmap':'.mapcorner').prepend($('mini'));if(on)document.querySelector('.fsky').append($('sky'));else document.querySelector('#hud nav').after($('sky'));mini()}
/** shadows follow the drone: a wider, coarser map that is only redrawn now and then */
let shadeKey='',shadeAge=0
function shade(air,bird,x,y){const L=light.shadow,up=air&&bird>.6,e=up?[46,70,110,170,260].find(v=>v>=air.reach*.72)||260:mobile?22:40,st=up?e/6:0,tx=up?Math.round(air.px/st)*st:x,ty=up?Math.round(air.py/st)*st:y
 target.position.set(tx,0,-ty);const k=e+'|'+(up?tx+'|'+ty:'');L.autoUpdate=!up
 if(e!==L.camera.right){Object.assign(L.camera,{left:-e,right:e,bottom:-e,top:e});L.camera.updateProjectionMatrix();L.normalBias=up?.09*e/40:.032;L.needsUpdate=true}
 if(up&&(k!==shadeKey||++shadeAge>9)){shadeAge=0;L.needsUpdate=true}shadeKey=k}
// ---- the drone's own buttons and its film
function filmUi(on){document.body.classList.toggle('film',on);$('filmbar').hidden=!on;$('filmcap').classList.remove('on');S.cap=null}
function filmEnd(){if(!kite.S.film)return;kite.finish();filmUi(false);msg('航拍交还给你 · 可以继续飞');HUD()}
function pilot(a){
 if(a==='filmend')return filmEnd()
 if(a==='filmhold'){const F=kite.S.film;if(F){F.hold=!F.hold;$('filmhold').textContent=F.hold?'继续':'暂停'}return}
 if(a==='filmrate'){const F=kite.S.film;if(F){F.rate=F.rate===1?1.8:F.rate>1?.6:1;$('filmrate').textContent=F.rate===1?'原速':F.rate>1?'快速':'慢速'}return}
 if(S.room)return msg('先走出大楼，再起飞')
 if(a==='film')return veil(()=>{if(S.view!==2)look(2);if(S.view!==2)return;C.bird=1;C.vel.bird=0;kite.start();filmUi(true);$('filmhold').textContent='暂停';$('filmrate').textContent='原速';HUD()})
 if(S.view!==2)return
 if(a==='setdown'){const q=kite.pose.last,[x,y]=q.pitch<-.16?[q.px,q.py]:[q.eye[0],q.eye[1]];let p=null;for(let r=0;r<46&&!p;r+=1.2)for(let i=0,n=Math.max(1,Math.round(r*3));i<n&&!p;i++){const u=x+r*Math.sin(i/n*2*pi),v=y+r*Math.cos(i/n*2*pi);if(active[region(v)]&&!block(u,v,.5)&&!data.water.some(w=>inside(u,v,w)))p=[u,v]}
  if(!p)return msg('这里没有落脚的地方，换一处');S.auto=0;if(S.bus||S.fly||S.drive)return msg('先从车上或空中下来');if(S.bike)parkUp();S.x=p[0];S.y=p[1];S.fl=S.gh=groundAt(S.x,S.y,0);kite.S.home=[S.x,S.y,S.fl];fx.dust(S.x,S.y,S.gh,8,1);tone(520,1150,.2,.06,'triangle');return msg(me()+'到这里了')}
}
/** commands of the remote */
function fly(c){
 const [a,b]=c.split(':'),D=kite.S;if(S.view!==2||D.film)return
 if(a==='clips')return remote.clips()
 if(D.phase==='rise'||D.phase==='down')return
 if(a==='gear'){const g=kite.gear(+b);tone(1400+200*b,1400+200*b,.05,.04,'square');return msg(g.n+'挡 · '+g.v+' 米/秒'+(+b===2?' · 避障已关闭，小心撞楼':''))}
 if(a==='home'){const on=kite.back();tone(on?1568:1175,on?1568:1175,.09,.04,'square');return msg(on?'先升到安全高度，再飞回起飞点':'已取消返航')}
 if(a==='land')return msg(kite.land()?(yard.wet(D.x,D.y,.5)?(kite.land(),'下面是水，不能降落'):'正在降落 · 再点一次取消'):'已取消降落')
 if(a==='track'){if(D.phase==='follow'){kite.track(null);return msg('跟拍结束')}if(S.bus)return msg('先下车，再让无人机跟拍');kite.track([S.x,S.y,S.gh+K.H*.8]);HUD();return msg(mobile?'跟拍中 · 用摇杆带着'+me()+'走，拖动换角度':'跟拍中 · W A S D 带着'+me()+'走，拖动换角度，再按 T 结束')}
 if(a==='shot'){const w=[S.x,S.y,S.gh+K.H*.7],q=kite.pose.last,far=dist([D.x,D.y],[S.x,S.y])>95,c=b==='orbit'&&(far||q.pitch<-.1&&dist([q.px,q.py],[S.x,S.y])>14)||far?[q.px,q.py,Math.max(1,kite.below(q.px,q.py,D.z)+1)]:w;kite.shoot(b,c);if(!mobile&&b!=='orbit'&&rec.can()&&!rec.on){cover();rec.start({quiet:true});D.shot.done=()=>rec.stop()}return msg(b==='orbit'?'环绕中 · 推一下摇杆就停':'短片开拍 · 推一下摇杆就停')}
 if(a==='zoom'){const z=[1,2,3,5].find(v=>v>D.to.zoom+.05)||1;D.to.zoom=z;return}
 if(a==='snap'){if(S.shot)return;$('flash').style.background='#000';$('flash').animate([{opacity:.8},{opacity:0}],{duration:170,easing:'ease-out'});noise(.05,.16,5200,1800);tone(1900,1200,.04,.05,'square');S.shot=src=>src.toBlob(v=>{if(!v)return msg('这台设备没能存下照片');(remote.album??=[]).push({url:URL.createObjectURL(v),pic:shotOf(src)});roll_();game.count('photo')},'image/jpeg',.93);return}
 if(a==='rec'){if(rec.on){rec.stop();return}cover();if(rec.start()){tone(1200,1200,.08,.05,'square');msg('开始录像 · 再按一次停止')}return}
 if(a==='roll')return album()
}
/** the first picture of a film, for its button */
const cover=()=>{if(!S.shot)S.shot=src=>{remote.cover=shotOf(src)}}
/** a small copy of the picture for the button */
function shotOf(src=renderer.domElement){try{const c=document.createElement('canvas');c.width=c.height=120;const w=src.width,h=src.height,m=Math.min(w,h);c.getContext('2d').drawImage(src,(w-m)/2,(h-m)/2,m,m,0,0,120,120);return c.toDataURL('image/jpeg',.7)}catch{return ''}}
function roll_(){const a=remote.album.at(-1),q=$('froll');if(a?.pic)q.style.backgroundImage='url('+a.pic+')';while(remote.album.length>12)URL.revokeObjectURL(remote.album.shift().url)}
function album(i){const a=remote.album||[];if(!a.length)return msg('还没有照片 · 按快门拍一张');i=clamp(i??a.length-1,0,a.length-1);const q=a[i],n='集美大学航拍_'+String(i+1).padStart(2,'0')+(q.film?(/mp4/.test(q.type)?'.mp4':'.webm'):'.jpg')
 panel('photo','航拍相册 '+(i+1)+' / '+a.length,'<div class="shotview">'+(q.film?'<video src="'+q.url+'" controls playsinline autoplay loop muted></video>':'<img src="'+q.url+'" alt="航拍照片">')+'<div class="go2">'+(a.length>1?'<button data-album="'+(i+a.length-1)%a.length+'">上一张</button><button data-album="'+(i+1)%a.length+'">下一张</button>':'')+'<a class="save" href="'+q.url+'" download="'+n+'">保存'+(q.film?'视频':'图片')+'</a><button data-act="close">继续飞</button></div></div>')}
/** captions and progress of the film */
function reel(p){const F=kite.S.film;if(!F)return;if(F.u===0&&!F.ready){F.ready=true}
 $('filmdone').style.width=(F.u*100).toFixed(2)+'%';if(p.cap&&p.cap!==S.cap){S.cap=p.cap;const c=$('filmcap');c.classList.remove('on');void c.offsetWidth;c.innerHTML='<b>'+p.cap.name+'</b><span>'+p.cap.text+'</span>';c.classList.add('on')}
 if(p.done)filmEnd()}
function shift(g){const m=mode();S.gear[m]=clamp(g,0,4);HUD();const [n,v]=pace();msg(n+' · '+(v*3.6).toFixed(v<2.5?1:0)+' km/h')}
function roll(){const G=S.ask?.grille;if(!G||S.fall)return;const r=rolls.toggle(G,S.x,S.y);S.lift=r==='under'?0:.7;msg(r==='under'?'先走开一点，铁门才放得下来':r==='up'?'铁门拉开了，可以进楼梯厅':'铁门放下来了');HUD()}
// Game shortcut between the two towers' floors. Check each landing against the actual collision map.
function landing(h,k){
 const z=h.base+h.R.H*k
 for(const v of (h.R.deck&&k===h.n-1?[1.12,1.6,2.4,3.2]:[3.2,4.3,2.4,5.6,1.5,7.3]))for(const u of [0,1.3,-1.3,2.5,-2.5,3.7,-3.7]){
  const [x,y]=houses.spot(h.e,u,v)
  if(Math.abs(h.at(x,y,z)-z)<.08&&!h.block(x,y,.45,false,z))return [x,y,z]
 }
 return null
}
const linksFrom=h=>(data.skyways||[]).filter(e=>e.name===h.R.full)
 function bridgeNear(r){return (data.skyways||[]).find(e=>Math.abs(S.fl-e.z)<.2&&Math.hypot(e.x-S.x,e.y-S.y)<r)}
 function crossBridge(e){
  if(S.veil||S.room||S.air||S.down||S.bike||S.fly||S.bus||S.drive||S.view===2||e!==bridgeNear(2.5))return
  const door=houses.entries.find(q=>q.name===e.name);if(!door)return
  if(S.armed)arm();moves.stop();leader.stop()
  veil(()=>{
   if(S.home)return
   game.quit(true);const h=houses.enter(door),p=landing(h,1)
   if(!p){houses.hide(h);msg('二楼暂时无法落脚');return}
   S.room=h;S.x=p[0];S.y=p[1];S.yaw=Math.atan2(-h.e.nx,-h.e.ny);S.pitch=-.04;S.from=null
   settle(p[2]);indoors(true);houses.show(h,S.fl);game.count('room');HUD();msg(e.name+' · 二楼')
  })
 }
 function takeBridge(h,e){
  if(S.room!==h||S.veil||!e||yard(e.px,e.py,.4,false,e.z))return msg('连廊入口暂不可用')
  close();moves.stop();leader.stop()
  veil(()=>{
   leave(null,true);S.x=e.px;S.y=e.py;S.yaw=Math.atan2(e.px-e.x,e.py-e.y);S.pitch=-.045;S.zoom=.83;S.from=null;settle(e.z)
   visible();HUD();msg('二楼连廊 · 前往'+e.to)
  })
 }
function floors(){
 const h=S.room
 if(!h||(!h.R.tower&&!linksFrom(h).length)||S.veil||S.fall||S.down)return
 const now=houses.storey(h,S.fl),buttons=Array.from({length:h.n},(_,k)=>{
  const deck=h.R.deck&&k===h.n-1
  return '<button data-level="'+k+'" class="'+(deck?'deckKey':'')+'" aria-label="'+(k+1)+'楼'+(deck?'观景平台':'')+'" aria-current="'+(k===now)+'">'+(k+1)+(deck?' · 观景台':'')+'</button>'
 })
 const links=linksFrom(h)
 panel('levels',h.R.full+' · 楼层直达',links.map((e,i)=>'<button class="bridgeBtn" data-bridge="'+i+'">二楼连廊　→　'+e.to+'</button>').join('')+'<p>选择想去的楼层。室内布局为漫游示意。</p><div class="levelKeys">'+buttons.join('')+'</div>')
 for(const key of $('content').querySelectorAll('[data-bridge]'))key.onclick=()=>takeBridge(h,links[+key.dataset.bridge])
 for(const key of $('content').querySelectorAll('[data-level]'))key.onclick=()=>{
  const k=Number(key.dataset.level),p=landing(h,k)
  if(!p||S.room!==h){close();msg('这里暂时无法落脚');return}
  close();if(k===now)return
  veil(()=>{
   if(S.room!==h)return
   S.x=p[0];S.y=p[1];S.yaw=Math.atan2(-h.e.nx,-h.e.ny)+(k===h.n-1&&h.R.deck?Math.PI:0);S.pitch=k===h.n-1&&h.R.deck?-.19:-.05
   settle(p[2]);houses.show(h,S.fl);HUD();msg(h.R.full+' · '+(k+1)+' 楼'+(h.R.deck&&k===h.n-1?'观景平台':''))
  })
 }
}
function act(a){
 if(S.loading)return
 if(a==='close')return close()
 if(a==='map')return S.popup==='map'?close():fullMap()
 if(a==='levels')return floors()
 if(a==='shots')return photos()
 if(a==='wear')return S.popup==='wear'?close():wearMenu()
 if(a==='help')return help()
 if(a==='play'){if(!game)return msg('正在准备角色');return S.popup==='play'?close():game.open()}
 if(a==='begin'||a==='auto'){if(!readyHome)return msg('正在准备角色');return go(0,a==='auto')}
 if(S.home||S.popup)return
 if(a==='home'){
  game.quit(true);cam_.toggle(false);document.body.classList.remove('bare');leader.stop();if(S.room)leave(null,true);if(S.fly)grounded();restore();reset();S.home=true;S.open=0;S.view=S.auto=0;parkUp();S.down=S.reel=null;S.hp=100;$('bust').hidden=$('law').hidden=true;starred='';S.punch=S.fall=S.scan=S.swim=S.air=null;S.drip=0;S.armed=false;$('aim').hidden=$('pass').hidden=true;S.shake=0;S.orbit=-.36;group.visible=false;scene.fog=scene.background=null;$('hud').hidden=true;$('home').hidden=false;document.body.classList.add('intro');$('toast').hidden=true
 }
 if(a==='land')return land()
 if(a==='skill')return game.skill()
  if(a==='greet')return S.view===2?msg('先收回航拍 · 按 B'):game.greet()
  if(a==='bare'){const on=document.body.classList.toggle('bare');return msg(on?(mobile?'界面已隐藏 · 点右上角小圆点恢复':'界面已隐藏 · 再按 U 恢复'):'界面已恢复')}
  if(a==='shoot'){if(S.view===2)return fly('snap');document.body.classList.remove('bare');return cam_.toggle()}
 if(S.fly&&['bike','bus','punch','bell','jump','auto','door','face','card','grille','jack'].includes(a))return msg('先落地 · '+(mobile?'点“落地”':'按 H 落地'))
 if(S.fly&&a==='emote')return land()
 if(a==='sky'){$('sky').classList.toggle('open');return}
 if(a==='view')look(S.view===1?0:1)
 if(['film','setdown','filmhold','filmrate','filmend'].includes(a))return pilot(a)
 if(S.view===2&&(trailed()?['bus','punch','rocket','emote','jack']:['bike','bus','punch','jump','rocket','emote','bell','jack']).includes(a))return msg('先收回航拍 · '+(mobile?'点第三人称':'按 B'))
 if(a==='aerial')look(S.view===2?S.back:2)
 if(a==='stop')S.auto=0
 if(a==='nolead'){leader.stop();msg('纸飞机收起来了')}
 if(a==='faster'||a==='slower')shift(S.gear[mode()]+(a==='faster'?1:-1))
 if(!S.drive&&!S.bike&&!S.bus&&(S.air||S.fl>=3||S.room)&&['bike','bus','jack','greet'].includes(a))return msg(S.air?'落地后再试':'请先回到地面')
 if(a==='jack')return town.jack()
 if(a==='bike')return toggleBike()
 if(a==='bus')return takeBus()
 if(a==='punch')return punch()
 if(a==='jump')return requestJump()
 if(a==='emote')return S.popup==='emote'?close():emoteMenu()
 if((a==='door'||a==='face')&&S.ask?.link)return crossBridge(S.ask.link)
 if(a==='door'||a==='face'&&S.ask?.door)return S.ask?.door&&enter(S.ask.door)
 if(a==='grille'||a==='face'&&S.ask?.grille)return roll()
 if(a==='face'||a==='card')return pass(a)
 if(a==='rocket')return arm()
 if(a==='bell'){if(S.drive){honk(1.4);coach.horn(S.drive);people.ring(S.x,S.y,S.head);return}if(S.bus){honk();coach.horn(S.bus);people.ring(S.bus.x,S.bus.y,S.head);return}if(!S.bike||S.fall)return;bell();people.ring(S.x,S.y,S.head);birds.startle(S.x,S.y,9);return}
 if(a==='mute'){S.mute=!S.mute;msg(S.mute?'音效已关闭':'音效已打开')}
 if(a==='stats')S.stats=!S.stats
 if(a==='info')info(S.near)
 HUD()
}
document.addEventListener('click',e=>{
 if(e.target===$('scrim'))return close()
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.rank!=null){
  const r=rankOf(Number(b.dataset.rank));keep('rank',r);town?.law.change(r)
  for(const e of document.querySelectorAll('[data-rank]'))e.setAttribute('aria-pressed',e===b)
  $('bossRule').textContent=describeRank(r,town?.law.total)
  if(town)updateHud(S,town.law)
  return
 }
 if(b.id==='startPursuit'){
  close()
  if(!town?.challenge())msg('请在室外平地步行时开始挑战')
  return
 }
 if(b.dataset.quality){keep('quality',b.dataset.quality);fine?.choose(b.dataset.quality);for(const e of document.querySelectorAll('[data-quality]'))e.setAttribute('aria-pressed',e===b);return}
 if(b.id==='jump'&&e.detail&&performance.now()-(S.lastJumpTouch??-1000)<950)return
 if(b.dataset.act)act(b.dataset.act)
 if(b.dataset.fly){b.blur();return fly(b.dataset.fly)}
 if(b.dataset.album)return album(+b.dataset.album)
 if(b.dataset.play)return game?.press(b.dataset.play)
 if(b.dataset.cam)return cam_?.press(b.dataset.cam)
 if(b.dataset.season)return forecast('season',b.dataset.season)
 if(b.dataset.weather)return forecast('weather',b.dataset.weather)
 if(b.dataset.hour)return forecast('night',!weather.S.night)
 if(b.dataset.live){if(weather&&!S.home&&!S.loading)setLive(!real);return}
 if(b.dataset.lead!=null)return lead(views[+b.dataset.lead][0],views[+b.dataset.lead][4],views[+b.dataset.lead][5])
 if(b.dataset.jump){jump=b.dataset.jump==='1';for(const q of document.querySelectorAll('[data-jump]')){const on=(q.dataset.jump==='1')===jump;q.classList.toggle('on',on);q.setAttribute('aria-checked',on)}$('maphint').textContent=HINT[+jump];return}
 if(b.dataset.to!=null)S.popup==='map'?visit(+b.dataset.to):go(+b.dataset.to)
 if(b.dataset.emote)return emote(+b.dataset.emote)
 if(b.dataset.wear){const k=b.dataset.wear;if(S.popup==='wear')close();return void wear(k)}
 if(!S.home&&!S.popup&&!S.loading){if(b.dataset.view)look(+b.dataset.view);if(b.dataset.gear)shift(+b.dataset.gear);b.blur()}
})
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 const k={KeyM:'map',KeyV:'view',KeyB:'aerial',KeyP:'stats',KeyN:'mute',KeyF:'bike',KeyT:'bus',KeyJ:'punch',KeyR:'bell',KeyE:'face',KeyQ:'card',KeyG:'rocket',KeyH:'emote',KeyO:'wear',KeyY:'jack',KeyK:'play',KeyX:'skill',KeyI:'greet',KeyU:'bare',KeyL:'shoot',Minus:'slower',BracketLeft:'slower',NumpadSubtract:'slower',Equal:'faster',BracketRight:'faster',NumpadAdd:'faster',Escape:'close'}[e.code]
 if(e.code==='Space'&&!S.home&&!S.popup)e.preventDefault()
 if(e.repeat)return
 if(k==='close'&&kite.S.film&&!S.popup)return filmEnd()
 if(S.view===2&&!S.home&&!S.popup&&!kite.S.film){const c={Digit1:'gear:0',Digit2:'gear:1',Digit3:'gear:2',KeyH:'home',KeyG:'land',KeyT:'track',KeyL:'snap',KeyR:'rec',KeyK:'clips'}[e.code];if(c)return fly(c);if(aloft()&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyC','KeyQ','KeyE','KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();return void(S.keys[e.code]=true)}}
 if(cam_?.st.on&&!S.popup){if(e.code==='Escape')return cam_.toggle(false);if(e.code==='Enter'||e.code==='Space'){e.preventDefault();return cam_.shoot()}if(k&&!['shoot','emote','view','skill','greet','bike','slower','faster'].includes(k))return}
 if(e.code==='KeyZ'&&!S.home&&!S.popup)return S.view===2?msg('先收回航拍 · 按 B'):town.wind()
 if(S.drive&&e.code==='Space'&&!S.popup&&S.view!==2)return void(S.keys.Space=true)
 if(S.fly&&!S.popup&&!S.home&&(e.code==='Space'||e.code==='KeyC'))return void(S.keys[e.code]=true)
 if(['punch','face','card','rocket'].includes(k)&&(S.home||S.popup))return
 if(/^(Digit|Numpad)[1-9]$/.test(e.code)&&!S.home&&S.popup==='emote')return emote(+e.code.at(-1)-1)
 if((e.code==='Space'||e.code==='KeyC')&&!S.home&&!S.popup){
  if(e.code==='KeyC')S.keys.KeyC=true
  return requestJump()
 }
 if(k)act(k)
 else if(/^(Digit|Numpad)[67]$/.test(e.code)&&!S.popup&&!S.home&&S.view!==2)emote(+e.code.slice(-1)-6)
 else if(/^(Digit|Numpad)[1-5]$/.test(e.code)&&!S.popup&&!S.home&&!S.loading)shift(+e.code.slice(-1)-1)
 else if(!S.popup&&!S.home)S.keys[e.code]=true
})
addEventListener('keyup',e=>{delete S.keys[e.code];if(e.code==='KeyZ')town?.toss()})
{const b=$('bomb');b.onpointerdown=e=>{if(S.home||S.popup)return;if(S.view===2)return msg('先收回航拍');b.setPointerCapture(e.pointerId);town.wind()};b.onpointerup=()=>town?.toss();b.onpointercancel=()=>{S.wind=null}}
{const b=$('brake');b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);S.brake=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{S.brake=false}}
for(const b of document.querySelectorAll('[data-hold]')){const set=v=>e=>{if(S.fly)S.fly[b.dataset.hold]=v;if(v)b.setPointerCapture?.(e.pointerId)};b.addEventListener('pointerdown',set(1));for(const k of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(k,set(0))}
addEventListener('blur',()=>{reset();S.wind=null;S.brake=false})
addEventListener('resize',()=>{if(S.popup==='map')fullMap()})
new ResizeObserver(()=>{const h=document.querySelector('.dock').offsetHeight;h&&$('hud').style.setProperty('--dock',h+'px')}).observe(document.querySelector('.dock'))   // what floats above the tools keeps clear of them
let drag
const el=$('stage')
// two fingers zoom; pinching all the way in or out changes person, like the wheel does
const touch=new Map();let pinch=0
const spread=()=>{const [a,b]=[...touch.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])}
function zoomBy(k,step=0){
 if(S.view===2)kite.zoom(k)
 else if(S.view===1){S.pull=k>1?(S.pull||0)+step:0;if(S.pull>90){S.pull=0;S.zoom=.62;look(0)}}
 else{S.zoom=clamp(S.zoom*k,.42,2);S.pull=0;if(S.zoom<=.425){S.zoom=1;look(1)}}
}
el.onpointerdown=e=>{if(e.pointerType==='touch'){touch.set(e.pointerId,[e.clientX,e.clientY]);if(touch.size===2){pinch=spread();drag=null;el.setPointerCapture(e.pointerId);return}}if(drag||touch.size>1)return;drag={x:e.clientX,y:e.clientY,startY:e.clientY,angle:S.home?S.orbit:S.yaw,p:S.pitch,id:e.pointerId};el.setPointerCapture(e.pointerId)}
el.onpointermove=e=>{
 if(touch.has(e.pointerId)){touch.set(e.pointerId,[e.clientX,e.clientY]);if(touch.size===2){const d=spread();if(!S.home)zoomBy(pinch/Math.max(d,20),Math.abs(pinch-d)*1.6);pinch=d;return}}
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(S.home){S.orbit=drag.angle+dx*.011;return}
 if(S.view===2){if(!kite.S.film)kite.drag(e.clientX-(drag.lx??drag.x),e.clientY-(drag.ly??drag.y));drag.lx=e.clientX;drag.ly=e.clientY;return}
 const fine=S.armed?.7:1;S.yaw=drag.angle+dx*.005*fine;S.pitch=clamp(drag.p-dy*.004*fine,-.81,1.16);drag.p=S.pitch;drag.y=e.clientY;drag.moved=drag.moved||Math.hypot(dx,e.clientY-drag.startY)>5;S.lookT=clockNow
 if(Math.abs(dx)>4)S.autoYaw=false
}
el.onpointercancel=e=>{touch.delete(e.pointerId);drag=null}
el.onpointerup=e=>{
 touch.delete(e.pointerId)
 if(drag?.id!==e.pointerId)return
 const old=drag;drag=null
 if(S.home||S.popup||old.moved||Math.hypot(old.x-e.clientX,old.startY-e.clientY)>5)return
 const ray=new T.Raycaster()
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 if(S.armed&&S.view!==2)return fire()
 if(S.view!==2){
  let best=null,bd=9;for(const n of people.list)if(n.outer.visible&&(n.state==='walk'||n.state==='up')&&n.d<3.2){const v=new T.Vector3(n.x,n.z+.9,-n.y),k=ray.ray.distanceToPoint(v);if(k<.7&&n.d<bd){bd=n.d;best=n}}
  if(best)return punch(best)
 }
 const hit=cast(fabric(),ray.ray.origin,ray.ray.direction,0,900)
 if(hit){
  const a=hit.point.x,b=-hit.point.z
  let i=views.map((v,i)=>[dist([a,b],v.slice(2,4)),i]).sort((p,q)=>p[0]-q[0])[0]
  if(i[0]<([42,44,59,54,58,41,54,40,30,90,46,40,52,44,95][i[1]]||42))info(i[1])
 }
}
el.onwheel=e=>{
 e.preventDefault();if(S.home)return
 zoomBy(Math.exp(clamp(e.deltaY,-120,120)*.0011),Math.max(0,e.deltaY))
}
const stick=$('stick')
let stickId=null
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);stick.onpointermove(e)}
stick.onpointermove=e=>{
 if(stickId!==e.pointerId)return
 let r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,d=Math.max(37,Math.hypot(x,y))
 S.joy=[x/d,y/d];$('knob').style.transform='translate('+37*x/d+'px,'+37*y/d+'px)'
}
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(e.pointerId!==stickId)return;stickId=null;S.joy=[0,0];$('knob').style.transform=''}
 // A second contact does not always generate a click in mobile browsers.
 $('jump').addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||S.popup||S.home||S.loading)return
  e.preventDefault();S.lastJumpTouch=performance.now();requestJump()
 })
window.jmuMetrics=()=>({fps,calls:S.calls,tris:S.tris,regions:Object.keys(active).length,view:S.view,yaw:S.yaw,head:S.head,mode:mode(),pace:pace(),v:S.v,bike:S.bike,bus:S.bus&&{id:S.bus.id,s:S.bus.s,next:S.bus.next.name,off:S.bus.off},armed:S.armed,scan:S.scan?.kind,ask:S.ask&&Object.keys(S.ask)[0],lean:S.lean,fall:S.fall&&{kind:S.fall.kind,way:S.fall.way,t:S.fall.t,up:S.fall.up,dust:S.fall.dust,walk:S.fall.walk,lift:S.fall.lift,tilt:bike?.rotation.z,end:S.fall.end,x:S.fall.x,y:S.fall.y},swans:birds?.list.map(b=>({x:b.x,y:b.y,v:b.v,mood:b.mood})),cam:{third:C.third,bird:C.bird,free:C.free,fov:camera?.fov,p:camera?.position.toArray()},people:(people?.list||[]).filter(n=>n.outer.visible).map(n=>({id:n.id,kind:n.kind,state:n.state,x:n.x,y:n.y,d:n.d})),x:S.x,y:S.y,auto:S.auto,meters:S.meters,loaded:S.ready,rig:Object.keys(rig).filter(i=>/^Arm|^Leg/.test(i))})
installHud();
if(location.hash==='#test')window.jmu={takeBridge,crossBridge,bridgeNear,landing,outdoorArm,visible,fabric,sheer,get fine(){return fine},REACH,get solo(){return solo},get lake(){return lake},T,group,cast,get game(){return game},get cam_(){return cam_},wear,crash:(...a)=>crash(...a),getOn,stepOff,get K(){return K},get frog(){return frog},get rig(){return rig},kite,S,C,act,go,lead,forecast,get leader(){return leader},get weather(){return weather},path,block,views,get people(){return people},get birds(){return birds},get camera(){return camera},get scene(){return scene},get gl(){return renderer},settle,look,get gate(){return gate},get rolls(){return rolls},get moves(){return moves},get felled(){return felled},get tubes(){return tubes},get wreck(){return wreck},get houses(){return houses},enter,leave,zone:y=>loadZone(region(y)),emote,get racks(){return racks},get rk(){return rk},get coach(){return coach},data,dark:()=>dark,get town(){return town},get wheel(){return wheel},takeWheel,getOut,bust,hit,blast,wallBy}
createRoot(el).render(<Canvas shadows dpr={SHARP} gl={{antialias:true,alpha:true,powerPreference:'high-performance'}} camera={{fov:52,near:.085,far:4200}} fallback={<p>当前设备无法启动 WebGL 2，请在启用硬件加速的浏览器中打开。</p>}><Engine/></Canvas>)
