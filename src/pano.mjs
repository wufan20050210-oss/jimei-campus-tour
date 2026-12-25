import {WebGLRenderer,PerspectiveCamera,Mesh,MeshBasicMaterial,Scene,SphereGeometry,TextureLoader,SRGBColorSpace} from 'three'
const $=k=>document.querySelector(k),canvas=$('canvas'),status=$('#status'),buttons=[...document.querySelectorAll('button[data-v]')]
const renderer=new WebGLRenderer({canvas,alpha:false}),scene=new Scene(),cam=new PerspectiveCamera(66,1,.02,4),loader=new TextureLoader()
const sphere=new Mesh(new SphereGeometry(1,128,80).scale(-1,1,1),new MeshBasicMaterial({color:0xffffff}))
scene.add(sphere)
const params=new URLSearchParams(location.search)
let want={s:0,c:0,n:0},shown=null,revision=0,yaw,pitch,dirty=true
for(const k in want)want[k]=Math.min(k==='s'?3:1,Math.max(0,parseInt(params.get(k))||0))
const lim=(x,a,b)=>Math.max(a,Math.min(b,x))
function reset(){yaw=shown?.c?-2.54:-.78;pitch=shown?.c?-.14:-.235;cam.fov=innerWidth<innerHeight?81:65;dirty=true}
function size(){renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;dirty=true}
function frame(){requestAnimationFrame(frame);if(!dirty||!shown)return;pitch=lim(pitch,-1.53,1.53);cam.fov=lim(cam.fov,26,96);cam.lookAt(-Math.cos(pitch)*Math.cos(yaw),Math.sin(pitch),-Math.cos(pitch)*Math.sin(yaw));cam.updateProjectionMatrix();renderer.render(scene,cam);dirty=false}
function tabs(){for(let b of buttons)b.setAttribute('aria-pressed',want[b.dataset.v[0]]===+b.dataset.v[1])}
function load(){
 const id=++revision,{s,n,c}=want,idx=c*8+s*2+n;tabs();status.textContent='正在展开全景…'
 loader.load(window._pano?.[idx]||'pano/'+idx+'.webp',t=>{
  if(id!==revision){t.dispose();return}
  t.colorSpace=SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  const prev=sphere.material.map;sphere.material.map=t;sphere.material.needsUpdate=true;prev?.dispose()
  const swap=c!==shown?.c;shown={s,n,c};if(swap)reset();dirty=true
  $('#title').textContent=(c?'景祺楼':'尚大楼')+' · '+['春日','春夜','盛夏','夏夜','秋暮','秋夜','冬雪','冬夜'][s*2+n];status.textContent=''
  if(location.protocol!=='file:')history.replaceState(null,'','?'+new URLSearchParams(shown))
 },undefined,()=>{if(id===revision){status.textContent='加载失败，请重新选择季节';if(shown){want={...shown};tabs()}}})
}
for(let b of buttons)b.onclick=()=>{want[b.dataset.v[0]]=+b.dataset.v[1];load()}
$('#reset').onclick=reset
const points=new Map(),span=()=>{const [a,b]=points.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e);$('#tip').hidden=true}
canvas.onpointermove=e=>{const p=points.get(e.pointerId);if(!p)return;let scale=cam.fov*.017453/innerHeight;if(points.size===1){yaw-=(e.x-p.x)*scale;pitch+=(e.y-p.y)*scale;points.set(e.pointerId,e)}else{const d=span();points.set(e.pointerId,e);cam.fov*=d/span()}dirty=true}
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>points.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();cam.fov+=e.deltaY*.04;dirty=true}
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')yaw-=.08;if(e.key==='ArrowRight')yaw+=.08;if(e.key==='ArrowUp')pitch+=.08;if(e.key==='ArrowDown')pitch-=.08;dirty=true})
addEventListener('resize',size);size();load();frame()
