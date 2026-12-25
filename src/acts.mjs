// What goes with a figure's own moves: the voice, the sound, light and small things in the air, each at its moment.
import * as T from 'three'
import {CLIPS} from './voices.mjs'
const {PI,sin,cos,min,max,random,sqrt}=Math,rnd=(a,b)=>a+random()*(b-a),clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,k)=>a+(b-a)*k,ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const GEMS=[['mind',0xffd21f],['power',0xb040f0],['space',0x3f8dff],['reality',0xff3a30],['soul',0xff8a1c],['time',0x3fe268]]
export function acts(E){
 const {S,F,mobile,avatar,tone,noise,air,sub,thud,msg}=E,made={},ready=new Map(),tip=V(),v=V(),q=V()
 let cur=null,line=null,after=0
 // ---- voices: decoded on first use, silent lips still move when the sound is off
 function speak(id,vol=.9,pan=0){
  const c=CLIPS[id];if(!c)return;line={t:0,T:c[0],e:c[1]};if(S.mute)return
  try{const {ctx,out}=E.audio();let b=ready.get(id);const go=buf=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;g.gain.value=vol;let n=s.connect(g);if(pan&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;n=n.connect(p)}n.connect(out);s.start();if(cur)(cur.src??=[]).push(g)}
   if(b)return go(b);const raw=atob(c[2]),u=new Uint8Array(raw.length);for(let i=0;i<u.length;i++)u[i]=raw.charCodeAt(i);const mine=cur;ctx.decodeAudioData(u.buffer,buf=>{ready.set(id,buf);if(cur===mine)go(buf)},()=>{})}catch{}
 }
 const warm=k=>{for(const [,f] of EV[k]||[])if(f.say&&!ready.has(f.say)&&!S.mute)try{const {ctx}=E.audio(),raw=atob(CLIPS[f.say][2]),u=new Uint8Array(raw.length);for(let i=0;i<u.length;i++)u[i]=raw.charCodeAt(i);ctx.decodeAudioData(u.buffer,b=>ready.set(f.say,b),()=>{})}catch{}}
 // ---- places: map coordinates (x east, y north, z up)
 const hand=s=>{E.moves().tip(s,tip);return [tip.x,-tip.z,tip.y]},ahead=(d,h=0,side=0)=>{const a=E.facing();return [S.x+sin(a)*d+cos(a)*side,S.y+cos(a)*d-sin(a)*side,(S.gh||0)+h]},mouth=()=>{const J=E.K().J;return J?ahead(J.mouth[1]+.03,J.mouth[0]+.01):ahead(.16,1.12)},N=n=>mobile?Math.ceil(n*.45):n
 const spray=(p,n,o)=>{for(let i=0;i<N(n);i++){const a=rnd(0,2*PI),u=rnd(-1,1),s=sqrt(1-u*u),w=(o.v||2)*rnd(.5,1);F.emit(p[0]+(o.r||0)*rnd(-1,1),p[1]+(o.r||0)*rnd(-1,1),p[2]+(o.r||0)*rnd(-1,1),w*s*cos(a),w*s*sin(a),w*(u+(o.up||0)),{life:rnd(.5,1)*(o.life||1),drag:o.drag??2,g:o.g||0,size:rnd(.6,1.1)*(o.size||.09),c:o.c[i%o.c.length],shape:o.shape??1,body:o.body||0,wait:(o.wait||0)*random()})}}
 const near=(r,f)=>{let n=0;for(const p of E.people.around(S.x,S.y,r)){f(p);n++}return n}
 // ---- props
 const make=(k,f)=>made[k]??=(()=>{const g=f();g.visible=false;(g.userData.world?E.scene:avatar).add(g);return g})()
 const shuttle=()=>make('shuttle',()=>{const g=new T.Group(),gold=new T.MeshStandardMaterial({color:0xd9a637,roughness:.35,metalness:.6}),red=new T.MeshStandardMaterial({color:0xd8302a,roughness:.8,side:T.DoubleSide}),lime=new T.MeshStandardMaterial({color:0xf2b632,roughness:.8,side:T.DoubleSide});for(let i=0;i<2;i++){const c=new T.Mesh(new T.CylinderGeometry(.034,.034,.007,18),i?gold:new T.MeshStandardMaterial({color:0x3b2a1c,roughness:.8}));c.position.y=i*.007;g.add(c)}
  for(let i=0;i<9;i++){const s=new T.Shape();s.moveTo(0,0);s.quadraticCurveTo(.03,.07,.012,.15);s.lineTo(-.012,.15);s.quadraticCurveTo(-.03,.07,0,0);const f=new T.Mesh(new T.ShapeGeometry(s,4),i%3?red:lime);const h=new T.Group();f.rotation.x=.3;f.position.set(0,.008,.004);h.rotation.y=i*2*PI/9;h.add(f);g.add(h)}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g})
 const lotus=()=>make('lotus',()=>{const g=new T.Group();g.userData.world=true;const ice=new T.MeshPhysicalMaterial({color:0xbfe9ff,emissive:0x4fb0e8,emissiveIntensity:.45,roughness:.12,metalness:0,transparent:true,opacity:.86,side:T.DoubleSide,flatShading:true}),P=(()=>{const w=.032,l=.12,p=[],ix=[];for(let i=0;i<=6;i++){const k=i/6,x=w*sin(PI*min(1,k*.92+.04))**.8,y=l*k,z=.03*k*k-.016*sin(PI*k);p.push(-x,y,z,0,y,z-.010*sin(PI*k),x,y,z)}for(let i=0;i<6;i++)for(const j of [0,1]){const a=i*3+j;ix.push(a,a+1,a+3,a+1,a+4,a+3)}const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setIndex(ix);b.computeVertexNormals();return b})()
  g.userData.p=[];for(const [n,r,t,s] of [[8,.012,1.0,1],[8,.010,.66,.92],[6,.006,.32,.8]])for(let i=0;i<n;i++){const h=new T.Group(),m=new T.Mesh(P,ice);m.scale.setScalar(s);m.position.z=r;h.rotation.y=(i+(n===8&&s<1?.5:0))*2*PI/n;h.add(m);g.add(h);g.userData.p.push([m,t])}
  const core=new T.Mesh(new T.IcosahedronGeometry(.017,0),new T.MeshStandardMaterial({color:0xffffff,emissive:0xbfeaff,emissiveIntensity:1.4}));core.position.y=.03;g.add(core);return g})
 const ribbon=()=>make('ribbon',()=>{const n=mobile?44:72,g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*2*3),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(n*2*3),3));for(let i=0;i<n-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}g.setIndex(ix);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xd6231c,emissive:0x5a0606,roughness:.55,side:T.DoubleSide}));m.frustumCulled=false;m.castShadow=true;m.userData.n=n;return m})
 const orbs=()=>make('orbs',()=>{const g=new T.Group();g.userData.world=true;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,1,32,32,31);r.addColorStop(0,'#fff');r.addColorStop(.25,'rgba(255,255,255,.95)');r.addColorStop(.5,'rgba(255,255,255,.35)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);g.userData.o=GEMS.map(([,h])=>{const s=new T.Sprite(new T.SpriteMaterial({map:t,color:h,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));s.visible=false;g.add(s);return s});return g})
 // ---- the gauntlet's stones
 const stones=()=>E.stones(),glow=(i,k)=>{const m=stones();if(!m)return;for(const j of i<0?GEMS.keys():[i]){const g=m[GEMS[j][0]];if(g)g.emissiveIntensity=(g.userData.e0??=g.emissiveIntensity)*k}}
 function snap(big){
  const p=hand(1);noise(.03,.5,7000,2600);tone(1900,900,.05,.22,'square');sub(120,34,.7,1,.02);spray(p,46,{v:3.2,c:GEMS.map(g=>g[1]),size:.12,life:.7});F.ring(S.x,S.y,S.gh||0,7,0xc9a2ff,.8);glow(-1,9);if(cur)cur.glow=1
  if(big&&E.dust()){after=9.4;return}E.wink();S.shake=max(S.shake||0,.35);if(big)msg('响指打响了 · 技能还在冷却，这次没人消失')}
 const flame=(d,n)=>{const m=mouth(),a=E.facing();for(let i=0;i<N(n);i++){const w=rnd(3.2,5.2);F.emit(m[0]+sin(a)*.04,m[1]+cos(a)*.04,m[2]+.02,sin(a)*w+rnd(-.5,.5),cos(a)*w+rnd(-.5,.5),1.5+rnd(-.3,.9),{life:rnd(.28,.62),drag:2.2,g:-2.4,size:rnd(.12,.30),c:random()<.3?0xfff0a0:random()<.6?0xffa62a:0xf4560f,body:random()<.25?1:0})}}
 const pat=k=>{tone(k%2?150:122,64,.16,.34);tone(320,120,.05,.08,'triangle');if(k%4===0)F.ring(S.x,S.y,S.gh||0,1.5,0xffe08a,.45)}
 const said=(s,d)=>()=>E.say(s,d)
 const L=(id,s,d,vol)=>Object.assign(()=>{speak(id,vol);if(s)E.say(s,d||CLIPS[id][0]+.5)},{say:id})
 const EV={
  laugh:[[.22,L('laugh')]],
  cocky:[[.35,L('ha',0,0,.6)]],
  fist:[[.50,said('哼！',.7)],[.55,()=>{air(.12,.4,3200,500);noise(.06,.1,2600,700)}],[1.22,said('哈！',.7)],[1.25,()=>air(.12,.4,3200,500)],[2.05,said('嘿！',.8)],[2.08,()=>air(.18,.5,2400,360)],[2.62,()=>{thud(.5);E.puff(...ahead(.2),3)}],[3.26,said('哈！',.8)],[3.28,()=>{air(.2,.55,2800,400);F.ring(S.x,S.y,S.gh||0,1.9,0xffe9a8,.4)}],[4.3,()=>{E.say('军体拳，练完了！',1.7);for(let i=0;i<6;i++)tone(360+i%2*70,250,.1,.06,'triangle',i*.17)}]],
  fate:[[.32,L('nezha1','我命由我不由天！',2.2,1)],[1.62,()=>{air(.4,.4,300,2400)}],[1.80,()=>{S.shake=max(S.shake||0,.4);thud(1);sub(95,30,.9,.9);F.ring(S.x,S.y,S.gh||0,4.2,0xff7a2a,.7);F.ring(S.x,S.y,S.gh||0,2.6,0xffd05a,.55,.08);cur&&(cur.fire=1.5);const n=near(16,p=>E.people.cheer(p,3.2));if(n>2)noise(1.6,.05,1800,700,.5)}],[2.72,L('nezha2','我自己说了才算！',3.2,1)],[4.56,()=>{S.shake=max(S.shake||0,.45);sub(90,30,1,.8);F.ring(S.x,S.y,S.gh||0,5,0xff5a1a,.8);F.ring(S.x,S.y,S.gh||0,3.1,0xffd05a,.6,.1);cur&&(cur.fire=1.1)}]],
  shuttle:[[.35,said('一、二、三、四、五！',3.4)]],
  lotus:[[.9,()=>{for(let i=0;i<6;i++)tone(1250+i*210,1300+i*230,.5,.028,'sine',i*.13)}],[2.3,said('送你一朵冰莲。',2.4)],[5.35,()=>{const p=cur?.at||hand(1);noise(.4,.12,8200,3000);for(let i=0;i<8;i++)tone(2600-i*170,1700-i*120,.22,.03,'triangle',i*.03);spray(p,90,{v:2.4,c:[0xd6f2ff,0xffffff,0x9fdcff],size:.085,life:1.5,g:.8,drag:1.6});F.ring(S.x,S.y,S.gh||0,3.2,0xa8e4ff,.8)}]],
  bow:[[.6,L('aobing1','我叫敖丙，你呢？',2.4,1)],[1.2,()=>{for(let i=0;i<3;i++)F.ring(S.x,S.y,S.gh||0,2.4+i*.8,0x8fd0ff,1.1,i*.22);tone(520,780,.7,.035);tone(780,1040,.9,.025,'sine',.2)}]],
  snap:[[.25,L('thanos1','我要粉碎整个宇宙，化为原子',5,1)],[3.4,()=>{if(cur)cur.hum=1;sub(46,58,1.8,.3,0,'triangle')}],[5.3,()=>snap(true)]],
  snapq:[[.02,L('thanos2','然后……',.8,1)],[.72,()=>snap(true)]],
  gems:[[.72,L('thanos3','用你们帮我收集的原石',2.7,1)],...GEMS.map((g,i)=>[1.12+i*.46,()=>{const p=hand(1);glow(i,7);tone(392*2**([0,2,4,7,9,12][i]/12),392*2**([0,2,4,7,9,12][i]/12),.7,.05,'triangle');tone(784*2**([0,2,4,7,9,12][i]/12),784*2**([0,2,4,7,9,12][i]/12),.5,.02);spray(p,16,{v:1.7,c:[g[1],0xffffff],size:.09,life:.5})}]),[4.15,()=>{glow(-1,9);if(cur)cur.glow=1;sub(60,34,1.2,1);air(.9,.6,260,2600);const p=hand(1);spray(p,70,{v:4.4,c:GEMS.map(g=>g[1]),size:.13,life:.9});F.ring(S.x,S.y,S.gh||0,5.5,0xffd76a,.8);F.ring(S.x,S.y,S.gh||0,3.4,0xb58cff,.7,.1);S.shake=max(S.shake||0,.5);E.wink()}],[4.5,L('thanos4','创造一个新宇宙',1.8,1)]],
  mama:[[.5,L('niulai1','妈——妈————',4.4,1)],[3.1,()=>near(15,p=>E.people.laugh(p,3))]],
  trip:[[.12,()=>noise(.05,.05,1500,500)],[.42,()=>noise(.05,.05,1500,500)],[.74,()=>{tone(700,240,.3,.09,'triangle')}],[1.16,()=>{thud(1.3);sub(100,36,.4,.9);S.shake=max(S.shake||0,.55);for(let i=0;i<3;i++)E.puff(...ahead(.2+.45*i),4);F.ring(...ahead(.6),1.6,0xe8d2a0,.4);near(12,p=>E.people.laugh(p,2.6))}],[2.45,L('niulai2','妈……',1.5)],[4.9,()=>noise(.12,.07,1700,500)],[5.3,()=>noise(.12,.07,1700,500)]],
  flame:[[.35,L('nailong1','我是奶龙！我才是奶龙！',2.9,1)],[3.2,()=>{air(1.4,.6,500,1500);noise(1.3,.22,1500,500);if(cur)cur.breath=1.25}],[3.45,()=>{const n=near(9,p=>E.people.cheer(p,2.6));if(!n)return}],[4.85,()=>E.say('嗝。',1.2)],[4.85,()=>tone(210,120,.22,.12,'sawtooth')]],
  belly:[...Array.from({length:12},(_,i)=>[.62+i*.24,()=>pat(i)]),[3.75,L('nailong2','我是奶龙～',1.8,1)]]}
 function hush(){if(!cur)return;for(const g of cur.src||[])try{g.gain.setTargetAtTime(0,g.context.currentTime,.05)}catch{}line=null;glow(-1,1);cur=null}
 // ---- the shuttlecock's way: from foot to foot, the last one high and into the hand
 const KICK=[.62,1.32,2.02,2.72,3.42],LAST=4.62
 function kicks(t,g){const m=E.moves(),H=E.K().H;let i=KICK.length-1;while(i>=0&&KICK[i]>t)i--
  const at=j=>j<0?v.set(.12,H*.62,.36):j>=KICK.length?v.set(...m.at(-1,.17,.70,.40)).add(q.set(0,.05,0)):v.set(...m.step(SIDE[j],.03,.36,.30)).add(q.set(0,.03,0)),t0=i<0?0:KICK[i],t1=i+1<KICK.length?KICK[i+1]:LAST,k=clamp((t-t0)/(t1-t0),0,1),a=at(i).clone(),b=at(i+1).clone(),d=t1-t0;if(i<0&&t<.3){g.position.copy(a);g.rotation.set(0,0,0);return}
  const kk=i<0?clamp((t-.3)/(t1-.3),0,1):k;g.position.lerpVectors(a,b,kk);g.position.y+=(i<0?.12:4.9*d*d)*4*kk*(1-kk)*.25*(i<0?4:1)*.95;const up=kk<.5;g.rotation.set(up?PI*(1-ease(kk*2.4))*.0+.25:.1,t*5,up?.18:-.1);if(t>LAST){g.position.copy(at(9));g.rotation.set(0,0,0)}}
 const api={GEMS,
  get busy(){return !!cur},get t(){return cur?.t??-1},get level(){return line?+(line.e[line.t*20|0]||0)/9:0},
  start(k,o={}){hush();if(!EV[k]||k==='laugh'&&S.look!=='frog')return;cur={k,t:0,i:0,o,list:EV[k].slice().sort((a,b)=>a[0]-b[0])};warm(k)},
  stop:hush,
  update(dt){
   if(after>0&&(after-=dt)<=0&&S.look==='thanos'&&!cur&&!S.fall&&!S.home){speak('thanos4',1);E.say('创造一个新宇宙',1.8)}   // as they all come back
   if(line&&(line.t+=dt)>line.T)line=null
   const now=E.moves().now;if(cur&&now!==cur.k)hush()
   for(const k in made)made[k].visible=false
   if(!cur)return
   cur.t+=dt;const t=cur.t;while(cur&&cur.i<cur.list.length&&cur.list[cur.i][0]<=t)cur.list[cur.i++][1]()
   if(!cur)return
   if(cur.k==='shuttle'&&t<6.6){const g=shuttle();g.visible=t>.05;kicks(t,g);for(const [j,a] of KICK.entries())if(!cur['k'+j]&&t>=a){cur['k'+j]=1;tone(980+j*60,520,.06,.12,'square');noise(.05,.14,3600,1200)}}
   if(cur.k==='lotus'&&t>.8&&t<5.36){const g=lotus(),k=ease((t-.8)/1.5),p=hand(1);cur.at=[p[0],p[1],p[2]+.10+.012*sin(t*2.4)];g.visible=true;g.position.set(p[0],cur.at[2],-p[1]);g.rotation.y=t*.7;g.scale.setScalar(max(.01,k)*1.55);for(const [m,b] of g.userData.p)m.rotation.x=b*ease((t-1.1)/1.4)+.05;if(random()<dt*26)spray(cur.at,1,{r:.12,v:.35,c:[0xe6f7ff,0xffffff],size:.045,life:1.4,g:.25})}
   if(cur.k==='fate'&&t>1.72){const m=ribbon(),n=m.userData.n,K=E.K(),H=K.H,g=m.geometry,P=g.attributes.position,Q=g.attributes.normal,grow=ease((t-1.72)/.7),fade=1-ease((t-5.4)/.6),h=hand(-1),yw=avatar.rotation.y,hx=h[0]-avatar.position.x,hz=-h[1]-avatar.position.z,X=hx*cos(yw)-hz*sin(yw),Z=hx*sin(yw)+hz*cos(yw),Y=h[2]-avatar.position.y;m.visible=fade>.02;for(let i=0;i<n;i++){const u=i/(n-1)*grow,a=u*PI*3.4+t*2.6,r=(.40+.16*sin(u*PI)+.05*sin(a*1.7+t*3))*(H/1.1),y0=H*(.08+.56*u)+.03*sin(a*2+t*4),w=.050*sin(PI*clamp(i/(n-1),.02,.98))**.45*fade,b=ease((u-.72)/.28),x=lerp(r*cos(a),X,b),z=lerp(r*sin(a),Z,b),y=lerp(y0,Y,b*b);P.setXYZ(i*2,x,y-w,z);P.setXYZ(i*2+1,x*1.03,y+w,z*1.03);Q.setXYZ(i*2,cos(a),.15,sin(a));Q.setXYZ(i*2+1,cos(a),.15,sin(a))}P.needsUpdate=Q.needsUpdate=true
    if(cur.fire>0){cur.fire-=dt;for(let i=0;i<N(5);i++){const a=rnd(0,2*PI),r=rnd(.75,1.0);F.emit(S.x+r*cos(a),S.y+r*sin(a),(S.gh||0)+.04,-sin(a)*.8,cos(a)*.8,rnd(1.2,3.2),{life:rnd(.25,.6),drag:1.2,g:-1,size:rnd(.10,.22),c:random()<.35?0xffe08a:random()<.6?0xff8a2a:0xf2400f})}}}
   if(cur.k==='flame'&&cur.breath>0){cur.breath-=dt;flame(dt,6)}
   if(cur.k==='gems'){const g=orbs();g.visible=true;const p=hand(1);g.userData.o.forEach((o,i)=>{const a=1.12+i*.46,k=clamp((t-a+.75)/.75,0,1);o.visible=k>0&&k<1;if(!o.visible)return;const w=i*1.05+t*1.5,r=(1-k)*1.9,h=(1-k)*(1-k)*1.6;o.position.set(p[0]+r*cos(w),p[2]+h,-(p[1]+r*sin(w)));o.scale.setScalar(.13+.12*sin(PI*k));if(random()<.6)F.emit(o.position.x,-o.position.z,o.position.y,0,0,0,{life:.32,size:.07,c:GEMS[i][1],shape:1})})}
   if(cur.hum&&t<5.3)glow(-1,1+5*ease((t-3.4)/1.7)*(1+.15*sin(t*30)))
   if(cur.glow!=null){cur.glow=max(0,cur.glow-dt*.55);glow(-1,1+8*cur.glow)}
  }}
 return api
}
/** which foot kicks */
export const SIDE=[-1,-1,1,-1,-1],KICKS=[.62,1.32,2.02,2.72,3.42]
