// The screen of the remote while the drone is up: state of the flight, both sticks, gimbal, lens, shutter, map, distances. Laid out as one grid, so that nothing can
// cover anything else. The program asks sticks() for what the fingers want and hands back what the aircraft does.
const {round,abs,hypot,min,max,floor,PI}=Math,$=k=>document.getElementById(k),clamp=(v,a,b)=>min(b,max(a,v)),DEG=180/PI
const pad2=n=>String(n).padStart(2,'0'),clock=s=>floor(s/60)+':'+pad2(floor(s%60))
export function cockpit(E){ // E: S, kite, mobile, run(command), place(x,y), sky() -> {night,rain,snow,dusk}, canvas(), me(), project([x,y,z]) -> [px,py,ahead]
 const {S,kite}=E,D=kite.S,root=$('drone'),L=[0,0],R=[0,0],text={},T=(k,v)=>{if(text[k]!==v){text[k]=v;$(k).textContent=v}}
 const pads=[[$('padL'),L],[$('padR'),R]].map(([el,v])=>{const knob=el.querySelector('i');let id=null
  const at=e=>{const r=el.getBoundingClientRect(),q=r.width*.36,x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2,d=max(q,hypot(x,y));v[0]=x/d;v[1]=y/d;p.held=true},off=()=>{id=null;p.held=false;v[0]=v[1]=0},p={el,knob,v,held:false,shown:''}
  el.onpointerdown=e=>{id=e.pointerId;el.setPointerCapture(id);at(e);e.preventDefault()};el.onpointermove=e=>{if(e.pointerId===id)at(e)};el.onpointerup=el.onpointercancel=el.onlostpointercapture=off;p.off=off;return p})
 // ---- gimbal: a scale that can also be pulled
 const G=$('fgim'),HI=.60,LO=-1.55;{const at=e=>{const r=G.getBoundingClientRect();kite.tilt(HI+(LO-HI)*clamp((e.clientY-r.y-8)/(r.height-16),0,1))};let on=false;G.onpointerdown=e=>{on=true;G.setPointerCapture(e.pointerId);at(e)};G.onpointermove=e=>on&&at(e);G.onpointerup=G.onpointercancel=()=>{on=false}
  G.insertAdjacentHTML('afterbegin',[30,0,-30,-60,-90].map(a=>`<s style="top:${8+(HI*DEG-a)/((HI-LO)*DEG)*100}%"><em>${a}</em></s>`).join('').replace(/top:([\d.]+)%/g,(m,v)=>`top:calc(8px + (100% - 16px)*${((v-8)/100).toFixed(4)})`))}
 const needle=$('fgimN')
 $('fclips').addEventListener('click',()=>clips(false))
 const clips=on=>{$('fclips').hidden=!on;$('fclip').setAttribute('aria-expanded',on)}
 const NAME={rise:'正在起飞',hover:'悬停中',fly:'飞行中',stop:'前方有障碍 · 已刹停',home:'正在返航',land:'正在降落',shot:'短片拍摄中',follow:'跟拍中',down:'炸机 · 图传信号丢失',film:'',recall:'',off:''}
 let age=0,sat=26,satT=0,start=null
 const api={L,R,clips:()=>clips($('fclips').hidden),reset(){for(const p of pads)p.off();clips(false)},
  /** what the sticks say together with the keys */
  sticks(K,on){if(!on)return {move:[0,0],lift:0,turn:0,fast:false}
   const k=(a,b)=>(K[a]||K[b])?1:0,q={move:[clamp(k('KeyD')-k('KeyA')+R[0],-1,1),clamp(k('KeyW')-k('KeyS')-R[1],-1,1)],lift:clamp(k('Space','ArrowUp')-k('KeyC','ArrowDown')-L[1],-1,1),turn:clamp(k('KeyE','ArrowRight')-k('KeyQ','ArrowLeft')+L[0],-1,1),fast:!!(K.ShiftLeft||K.ShiftRight)}
   for(const [i,[x,y]] of [[q.turn,-q.lift],[q.move[0],-q.move[1]]].entries()){const p=pads[i],l=max(1,hypot(x,y)),s=(x/l*32).toFixed(0)+'%,'+(y/l*32).toFixed(0)+'%';if(s!==p.shown){p.shown=s;p.knob.style.transform=`translate(calc(${(x/l*.32).toFixed(2)}*var(--pad)),calc(${(y/l*.32).toFixed(2)}*var(--pad)))`;p.el.classList.toggle('on',!!(x||y))}}
   return q},
  /** where somebody stands in the picture, how far away; in a frame while he is followed */
  mark(a){const f=D.phase==='follow',w=$('fwho'),b=$('fbox'),q=a&&E.project([S.x,S.y,S.gh+E.high()+.35]),d=a?hypot(a.eye[0]-S.x,a.eye[1]-S.y,a.eye[2]-S.gh-1):0,W=innerWidth,H=innerHeight,in_=q&&q[2]&&q[0]>70&&q[0]<W-90&&q[1]>70&&q[1]<H-150
   w.hidden=f||!in_||d<11||D.phase==='rise'||D.phase==='down';if(!w.hidden){w.style.transform=`translate(${q[0].toFixed(0)}px,${q[1].toFixed(0)}px) translate(-50%,-100%)`;T('fwhoD',d<1000?round(d)+' m':(d/1000).toFixed(1)+' km')}
   b.hidden=!f||!in_;if(!b.hidden){const g=E.project([S.x,S.y,S.gh]),h=max(26,abs(g[1]-q[1])),v=h*.62;b.style.width=v.toFixed(0)+'px';b.style.height=h.toFixed(0)+'px';b.style.transform=`translate(${(q[0]-v/2).toFixed(0)}px,${q[1].toFixed(0)}px)`}},
  update(dt,a){if(!a)return;api.mark(a);if((age+=dt)<.08)return;age=0
   const [x,y,z]=a.eye,h=z-D.home[2],d=hypot(x-D.home[0],y-D.home[1]),v=hypot(D.vx,D.vy),film=D.phase==='film',sky=E.sky(),st=film?'film':a.state
   T('fH',h.toFixed(h<100?1:0));T('fD',d.toFixed(d<100?1:0));T('fV',(D.vz>=.05?'+':'')+(abs(D.vz)<.05?0:D.vz).toFixed(1));T('fS',v.toFixed(1));T('fat',E.place(a.px,a.py))
   // status line
   const n=D.near,ahead=min(n.f??99,n.l??99,n.r??99,n.b??99,n.u??99);let t=NAME[st]||'',c='';if(st==='home')t+=' · '+round(d)+' m';if(st==='follow')t+=' · '+E.me();if(st==='shot'){const q=D.shot;t=q?.k==='orbit'?'环绕中 · 推杆结束':q?'短片 · '+({away:'渐远',rocket:'冲天',helix:'螺旋'}[q.k])+(q.t<q.T?' '+round(q.t/q.T*100)+'%':' · 飞回原位'):t}
   if(st==='down')c='bad';else if(st==='stop'){c='warn';if(ahead<20)t='障碍 '+ahead.toFixed(1)+' m · 已刹停'}else if(D.batt<20){c=D.batt<10?'bad':'warn';t='电量不足 · 请返航'}else if((st==='fly'||st==='hover')&&D.sport){c='warn';t='运动挡 · 避障已关闭'}else if((st==='fly'||st==='hover')&&(sky.rain||sky.snow)){c='warn';t+=sky.snow?' · 雪天注意安全':' · 雨天注意安全'}
   if(text.st!==t+c){text.st=t+c;const q=$('fstat');q.textContent=t;q.className=c}
   // links and battery
   if((satT-=.08)<0){satT=3+Math.random()*5;sat=clamp(sat+round((Math.random()-.5)*3),22,31);T('fsat',sat)}
   const bars=st==='down'?0:d<450?4:d<900?3:2;if(text.bars!==bars){text.bars=bars;$('frc').dataset.n=bars}
   const p=round(D.batt),left=D.batt/(.038+.000045*v*v);T('fbatP',p+'%');T('fbatT',floor(left/60)+"'"+pad2(floor(left%60))+'"');if(text.b!==p){text.b=p;$('fbatI').style.width=p+'%';$('fbat').classList.toggle('low',p<20)}
   for(const [i,b] of [...root.querySelectorAll('.fgear button')].entries()){const on=i===D.gear;if(b.classList.contains('on')!==on){b.classList.toggle('on',on);b.setAttribute('aria-checked',on)}}
   // gimbal and lens
   const g=round(a.pitch*DEG);T('fgimV',g+'°');needle.style.top=`calc(8px + (100% - 16px)*${clamp((HI-a.pitch)/(HI-LO),0,1).toFixed(3)})`;T('fzoom',(D.zoom<9.95?D.zoom.toFixed(1):round(D.zoom))+'×')
   const c_=E.canvas(),hp=c_?.height||1080,P=hp>2000?'4K':hp>1300?'1440P':hp>1000?'1080P':'720P',k=sky.night?[1600,60,'0']:sky.dusk?[200,240,'0']:sky.rain?[100,500,'+0.3']:sky.snow?[100,1600,'+0.7']:[100,1250,'0'];T('fp1',P+' 30');T('fp2','ISO '+k[0]);T('fp3','1/'+k[1]);T('fp4','F2.8');T('fp5','EV '+k[2])
   // buttons that stay pressed
   for(const [id,on] of [['fhome',st==='home'],['fland',st==='land'],['ftrack',st==='follow']])$(id).classList.toggle('on',on)
   document.body.classList.toggle('track',D.phase==='follow');root.classList.toggle('lost',st==='down')
   if(E.rec?.on){T('frecT',clock(E.rec.time()));$('frec').classList.add('on')}else if(text.frecT){T('frecT','');$('frec').classList.remove('on')}
   // arcs at the edge of the picture: how near things are
   for(const k of ['f','b','l','r']){const q=n[k],s=film||q==null||q>13||st==='rise'||st==='land'?0:q<3?3:q<6.5?2:1,e=$('fr_'+k);if(e.dataset.s!=s)e.dataset.s=s;if(s)T('frt_'+k,q.toFixed(1)+' m')}},
  film(on){root.classList.toggle('filming',on)}}
 return api
}
/** the picture as a video file, straight from the canvas */
export function recorder(E){ // E: canvas(), mobile, msg, done({url,type,pic})
 let m=null,parts=[],t0=0,limit=0,quiet=false
 const TYPES=['video/mp4;codecs=avc1.640033','video/mp4;codecs=avc1.4d002a','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm']
 const api={get on(){return !!m},time:()=>(performance.now()-t0)/1000,
  can:()=>typeof MediaRecorder!=='undefined'&&!!E.canvas()?.captureStream&&TYPES.some(t=>MediaRecorder.isTypeSupported(t)),
  start(o={}){if(m)return true;if(!api.can()){if(!o.quiet)E.msg('这个浏览器不能录像 · 可以用拍照');return false}
   try{const type=TYPES.find(t=>MediaRecorder.isTypeSupported(t)),st=E.canvas().captureStream(30);quiet=!!o.quiet;parts=[];m=new MediaRecorder(st,{mimeType:type,videoBitsPerSecond:E.mobile?6e6:12e6});const q=m;q.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};q.onerror=()=>{m=null;E.msg('录像中断了')};q.onstop=()=>{for(const t of st.getTracks())t.stop();const b=new Blob(parts,{type:type.split(';')[0]});parts=[];m=null;clearTimeout(limit);if(b.size>2000&&!q.drop)E.done({url:URL.createObjectURL(b),type:b.type,size:b.size,s:api.last})}
    q.start(1000);t0=performance.now();limit=setTimeout(()=>api.stop(),(E.mobile?60:180)*1000);return true}catch(e){m=null;if(!o.quiet)E.msg('这个浏览器不能录像 · 可以用拍照');return false}},
  stop(drop=false){if(!m)return;api.last=api.time();m.drop=drop;const q=m;if(q.state!=='inactive')q.stop()}}
 return api
}
