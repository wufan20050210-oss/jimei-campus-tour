// Things to do on campus: seven challenge levels, a skill for every figure, tasks for the day, a stamp album, a small shop, photographs.
// Nothing here leaves the browser; what has been collected is kept in its own store on this computer.
import * as T from 'three'
import {fete,HUES} from './fete.mjs'
const {sin,cos,PI,min,max,hypot,atan2,abs,floor,ceil,random}=Math,rnd=(a,b)=>a+random()*(b-a),clamp=(v,a,b)=>max(a,min(b,v)),wrap=a=>atan2(sin(a),cos(a))
export const SKILL={frog:{n:'超级弹跳',cd:3},nezha:{n:'风火轮',cd:15},aobing:{n:'冰封',cd:10},thanos:{n:'响指',cd:16},niulai:{n:'蛮牛冲撞',cd:6},nailong:{n:'大笑声波',cd:9}}
const TASKS=[
 {k:'walk',n:'校道散步',s:'步行或跑步 600 米',g:600,u:' 米'},{k:'ride',n:'骑上单车',s:'骑车 800 米',g:800,u:' 米'},{k:'bus',n:'坐一趟小白',s:'坐校园小白公交 500 米',g:500,u:' 米'},
 {k:'stamp',n:'校园打卡',s:'走到 3 处地标',g:3},{k:'greet',n:'认识新同学',s:'和 4 位同学或老师打招呼',g:4},{k:'coin',n:'捡金币',s:'捡起 15 枚金币',g:15},{k:'level',n:'闯一关',s:'完成任意 1 个关卡',g:1},
 {k:'skill',n:'大显身手',s:'用 2 次形象技能',g:2},{k:'emote',n:'摆个姿势',s:'做 3 个动作',g:3},{k:'fly',n:'飞一会儿',s:'飞行 500 米',g:500,u:' 米'},{k:'room',n:'串串门',s:'走进 2 栋楼',g:2},
 {k:'photo',n:'拍张明信片',s:'用拍照模式拍 1 张',g:1},{k:'jump',n:'活动活动',s:'原地或跑动跳 12 次',g:12},{k:'night',n:'看看夜景',s:'在夜晚的校园走 100 米',g:100,u:' 米'},{k:'drone',n:'航拍升空',s:'打开一次俯瞰航拍',g:1}]
const SHOP=[{k:'fire',n:'烟花',p:30,q:2,s:'一次八发，夜里最好看'},{k:'lamp',n:'孔明灯',p:15,q:5,s:'点亮放飞，越飘越高'},{k:'pop',n:'彩带筒',p:10,q:5,s:'砰的一声，彩带满天'},
 {k:'star',n:'星光脚印',p:80,trail:1,s:'走过的地方留下星星'},{k:'petal',n:'凤凰花瓣',p:80,trail:1,s:'边走边落花瓣'},{k:'rainbow',n:'彩虹尾迹',p:120,trail:1,s:'跑得越快彩虹越长'},{k:'gold',n:'金色流光',p:0,trail:1,s:'找齐 12 架金色纸飞机后获得'}]
const MILES=[[5,50],[10,100],[20,200],[31,500]]
// golden paper planes: roughly where they hang; the exact free spot is looked for when somebody comes near
const GOLD=[[-116,-1180],[19,-938],[-205,-846],[66,-862],[-42,-566],[96,-536],[-22,-424],[-69.8,-123.5],[17.3,444],[-75,198],[74,642],[104,740]]
const CX=-69.8,CY=-123.5,HALF=42.195,RAD=37.5
const oval=s=>{const A=2*HALF,B=PI*RAD;s%=2*A+2*B;if(s<A)return [CX+RAD,CY-HALF+s,0];s-=A;if(s<B){const a=s/RAD;return [CX+RAD*cos(a),CY+HALF+RAD*sin(a),-a]}s-=B;if(s<A)return [CX-RAD,CY+HALF-s,PI];s-=A;const a=s/RAD;return [CX-RAD*cos(a),CY-HALF-RAD*sin(a),PI-a]}
const clock=t=>{const m=floor(t/60),s=t-60*m;return (m?m+':'+String(floor(s)).padStart(2,'0'):floor(s))+'.'+floor(s*10%10)}
export function play(E){
 const {S,mobile,msg,path,views}=E,F=fete({scene:E.scene,mobile,sound:{shell(x,y,z,w,up,k){const d=hypot(x-S.x,y-S.y,z-(S.gh||0)),v=clamp(1.15-d/420,.12,1),l=d/340;E.tone(520,1500,up*.9,.016*v,'sine',w);E.air(.4,.75*v,1500,120,w+up+l);E.sub(95,34,.5,.8*v,w+up+l);if(k==='crackle'||k==='willow')for(let i=0;i<14;i++)E.noise(.03,.05*v,5200+random()*2500,2600,w+up+l+.75+random()*.9)}}})
 const $=k=>document.getElementById(k)
 const save={pts:0,total:0,day:'',num:{},got:{},stamps:{},miles:{},best:{},bag:{fire:1,lamp:2,pop:1},own:{},trail:'',gold:{},coins:{},seen:'',...E.kept('play',{})};let dirty=0
 const store=()=>{dirty=0;E.keep('play',save)},soon=()=>{dirty=dirty||2.5}
 const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
 // ---- points and tasks ------------------------------------------------------------------------------------------
 let daily=[],strewn=[]
 function newDay(){const d=today();if(save.day!==d){save.day=d;save.num={};save.got={};save.coins={};store()}
  let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))%2147483647;const r=()=>(h=(h*16807+11)%2147483647)/2147483647,l=TASKS.slice();for(let i=l.length;i-->1;){const j=floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}daily=l.slice(0,5)
  strewn=[];for(let i=0;i<8;i++){const s=110+(i+r()*.6)*((path.length-240)/8),side=r()<.5?-1:1;for(let j=0;j<5;j++){const id=i*5+j,[x,y]=path.at(s+j*2.1),[a,b]=path.at(s+j*2.1+1),t=atan2(a-x,b-y),o=side*(1.2+.5*sin(j*1.3));strewn.push({id,x:x+cos(t)*o,y:y-sin(t)*o,z:.95,raw:true,off:!!save.coins[id]})}}}
 function gain(n,why){if(!n)return;save.pts+=n;save.total+=n;soon();const q=document.createElement('i');q.textContent='+'+n;q.className='gain';$('activity').appendChild(q);setTimeout(()=>q.remove(),1500);if(why)msg(why+' · +'+n+' 分');badge()}
 const reach=t=>min(t.g,save.num[t.k]||0),ready=t=>reach(t)>=t.g&&!save.got[t.k]
 function count(k,v=1){const t=daily.find(t=>t.k===k),was=save.num[k]||0;save.num[k]=was+v;soon();if(t&&was<t.g&&was+v>=t.g){E.tone(660,660,.12,.06,'triangle');E.tone(990,990,.22,.06,'triangle',.12);msg('每日任务完成 · '+t.n+' · 去“活动”领取 20 分');badge()}}
 function badge(){const n=daily.filter(ready).length+MILES.filter(([m])=>stamped()>=m&&!save.miles[m]).length;$('todo').hidden=!n;$('todo').textContent=n}
 const stamped=()=>Object.keys(save.stamps).length
 // ---- finding a free spot near a point
 const settleAt=(x,y,r=.5)=>{for(let R=0;R<9;R+=.6)for(let i=0;i<(R?12:1);i++){const X=x+R*sin(i*PI/6),Y=y+R*cos(i*PI/6);if(!E.block(X,Y,r,false,E.ground(X,Y,1))&&!E.block.wet?.(X,Y,.4))return [X,Y,E.ground(X,Y,1)]}return null}
 const gold=GOLD.map(([x,y],i)=>({id:i,x,y,z:1.5,k:1.25,raw:true,off:!!save.gold[i]}))
 function lay(l,far,h){for(const c of l)if(c.raw&&!c.off&&hypot(c.x-S.x,c.y-S.y)<far&&E.loaded(c.y)){c.raw=false;const p=settleAt(c.x,c.y,.35);if(p)[c.x,c.y,c.z]=[p[0],p[1],p[2]+h];else c.off=true}}
 // ---- levels ----------------------------------------------------------------------------------------------------
 const along=(from,to,n,r,off=.0)=>Array.from({length:n},(_,i)=>{const s=from+(to-from)*(i+1)/n,[x,y]=path.at(s),[a,b]=path.at(s+1.5),t=atan2(a-x,b-y),o=off*(i%2?1:-1);return {x:x+cos(t)*o,y:y-sin(t)*o,r}})
 const LEVELS=[
  {k:'track',n:'晨跑四百米',s:'庄重文体育场，绕跑道一整圈',how:'W 前进，按住 Shift 冲刺',tap:'推满摇杆往前跑',who:'哪吒的风火轮跑得最快',shot:9,stars:[46,58],
   make(){const [x,y]=oval(0);return {x,y,h:0,mode:'walk',pts:Array.from({length:9},(_,i)=>{const s=(i+1)*(2*HALF*2+2*PI*RAD)/9,[x,y]=oval(s-.01);return {x,y,r:1.9}})}}},
  {k:'city',n:'单车穿城',s:'从南大门一路往北骑，一千米校道',how:'W 加速，A D 转向，撞到人和树会摔',tap:'摇杆控制速度和方向，撞到会摔',who:'谁骑都一样，看走线',shot:0,stars:[86,108],
   make(){const [x,y]=path.at(100),[a,b]=path.at(104);return {x,y,h:atan2(a-x,b-y),mode:'ride',pts:along(100,1130,12,2,.5)}}},
  {k:'coins',n:'长廊收金币',s:'语录碑廊里 60 枚金币，高处的要跳起来拿',how:'按 C 跳，60 秒内跑到另一头',tap:'点“跳”，60 秒内跑到另一头',who:'奶蛙的超级弹跳能一次拿一串',shot:6,limit:60,score:[40,50,57],unit:'枚',
   make(){const c=[];for(let i=0;i<60;i++){const y=337+i*3.45,x=17.25+1.15*sin(i*.55),hi=i%12>8;c.push({x,y,up:hi?1.95:.95,raw:true})}return {x:17.25,y:327,h:0,mode:'walk',coins:c,pts:[{x:17.25,y:551,r:2.2,end:true}]}}},
  {k:'rings',n:'空中穿环',s:'从龙舟池飞过嘉庚图书馆，落在尚大楼顶上空',how:'WASD 飞行，空格上升，C 下降，Shift 加速',tap:'摇杆飞行，按住“上升”“下降”换高度',who:'人人都会飞',shot:1,stars:[48,66],
   make(){const p=[[44,-918,6],[45,-868,9],[47,-815,6],[48,-765,11],[50,-715,20],[76,-640,20],[60,-575,20],[-4,-560,22],[-58,-610,24],[-70,-690,26],[-50,-770,34],[-22,-835,52],[18,-885,60]];return {x:24,y:-930,h:1.03,mode:'fly',pts:p.map(([x,y,z],i)=>{const [a,b]=p[min(i+1,p.length-1)],[c,d]=p[max(0,i-1)];return {x,y,z:max(z,E.roof(x,y,5.5)+(i===p.length-1?9:6.5)),r:3.6,air:true,h:atan2(a-c,b-d),end:i===p.length-1}})}}},
  {k:'range',n:'火箭靶场',s:'诚毅运动场上弹出来的靶子，45 秒打得越多越好',how:'准星对准靶子，J 或空格发射',tap:'拖动画面瞄准，点“发射”',who:'第一人称更准',shot:14,limit:45,score:[8,14,20],unit:'靶',
   make(){return {x:-75,y:168,h:0,mode:'aim',pts:[],range:true}}},
  {k:'lamps',n:'夜巡点灯',s:'绕龙舟池一圈，把岸边的灯一盏盏点亮放飞',how:'走到灯旁就会点亮，先点哪盏都行',who:'点完有惊喜',shot:1,stars:[62,84],
   make(){return {x:20,y:-925,h:0,mode:'walk',night:true,pts:[],lamps:[[19,-898],[19.5,-860],[27,-822],[27,-782],[27,-742],[32,-700],[70,-700],[66,-742],[62,-782],[66,-824],[66,-862],[66,-902]].map(([x,y])=>({x,y,z:0,raw:true}))}}},
  {k:'bus',n:'小白接同学',s:'开着校园小白去三站接人，一路到诚毅餐厅',how:'W 油门，S 刹车倒车，空格手刹；进光圈停稳',tap:'摇杆上推油门、下拉刹车，进光圈停稳',who:'撞到人会减速',shot:27,stars:[92,125],
   make(){const [x,y,h]=E.line(1968),stops=E.stops.filter(q=>['宿舍','诚毅餐厅'].includes(q[0])&&q[1]<2900),pts=[];for(let s=2040;s<2800;s+=76){const [x,y]=E.line(s);if(!stops.some(q=>abs(q[1]-s)<38))pts.push({s,x,y,r:3.4,tall:4.5,lift:3.8})}for(const q of stops){const [x,y]=E.line(q[1]);pts.push({s:q[1],x,y,r:4.6,tall:4.5,lift:3.8,stop:q[0]})}{const [x,y]=E.line(2505);pts.push({s:2505,x,y,r:4.6,tall:4.5,lift:3.8,stop:'影剧院路口'})}pts.sort((a,b)=>a.s-b.s);const f=pts.filter((p,i)=>p.stop||!pts.some(q=>q.stop&&abs(q.s-p.s)<34));f.at(-1).end=true;return {x,y,h,mode:'drive',pts:f}}}]
 let run=null,ghost=null,still=null
 const lampG=new T.LatheGeometry([[.17,0],[.215,.16],[.262,.36],[.285,.54],[.27,.68],[.2,.79],[.09,.845],[0,.855]].map(p=>new T.Vector2(...p)),18),idle=new T.InstancedMesh(lampG,new T.MeshStandardMaterial({color:0xd8cbb4,roughness:.9,side:T.DoubleSide,emissive:0x5a4630,emissiveIntensity:.5}),14);idle.count=0;idle.frustumCulled=false;idle.castShadow=true;F.root.add(idle)
 const D=new T.Object3D()
 async function begin(k){
  const L=LEVELS.find(l=>l.k===k);if(!L||S.loading)return;quit(true);const q=L.make()
  if(!await E.stage(q))return
  if(q.night&&!E.night())E.forecast('night',true)
  for(const p of q.pts)if(!p.air)p.z=E.ground(p.x,p.y,1);if(q.coins)for(const c of q.coins)c.z=E.ground(c.x,c.y,.6)+c.up
  if(q.lamps)for(const l of q.lamps){const p=settleAt(l.x,l.y,.4);if(p)[l.x,l.y,l.z]=p}
  run={L,...q,x0:S.x,y0:S.y,t:0,k:0,n:0,state:'count',c:3.6,trace:[],left:L.limit,next:0,combo:0,hold:0}
  if(q.range){for(const b of F.boards){b.on=false;b.t=0}}
  E.lawful(false);const b=save.best[L.k];if(b?.trace?.length>8&&q.mode!=='drive')ghost={d:b.trace,o:E.shadow(q.mode)};$('run').hidden=false;$('runN').textContent=L.n;document.body.classList.add('running');show();E.hud()
 }
 function quit(quiet){if(!run)return;const was=run;run=null;F.hide();F.coins([],0,0);idle.count=0;ghost&&E.scene.remove(ghost.o);ghost=null;$('run').hidden=$('big').hidden=true;document.body.classList.remove('running');E.lawful(true);E.unstage(was.mode);if(!quiet)msg('已退出关卡');E.hud()}
 const grade=(L,t,n)=>L.score?n>=L.score[2]?3:n>=L.score[1]?2:n>=L.score[0]?1:0:t<=L.stars[0]?3:t<=L.stars[1]?2:1
 function finish(){
  const {L,t,n,trace,mode}=run,stars=grade(L,t,n),old=save.best[L.k],better=stars&&(!old||(L.score?n>old.n||n===old.n&&t<old.t:t<old.t)),fresh=max(0,stars-(old?.stars||0))
  if(stars)count('level');if(better)save.best[L.k]={t:+t.toFixed(1),n,stars:max(stars,old?.stars||0),who:E.me(),trace:mode==='drive'||L.score?null:trace};const p=stars?10+20*fresh:0;gain(p)
  const night=run.lamps;quit(true);store()
  if(stars){const y=S.yaw;F.confetti(S.x+2*sin(y),S.y+2*cos(y),(S.gh||0)+1.2,y+PI,120);for(const [i,f] of [523,659,784,1047].entries())E.tone(f,f,.24,.06,'triangle',i*.1)}else E.tone(330,190,.5,.06,'triangle')
  if(night&&stars){F.show(44,-815,2,PI/2,mobile?9:18,.5,46,76,1.15)}
  E.panel('result',stars?['','完成','漂亮','完美'][stars]+' · '+L.n:'差一点 · '+L.n,`<div class="res"><div class="big3">${star(stars)}</div><p><b>${L.score?n+' '+L.unit:clock(t)+' 秒'}</b><span>${L.score?'三星 '+L.score[2]+' '+L.unit:'三星 '+L.stars[0]+' 秒以内'}</span></p>${better?'<p class="new">新的最好成绩 · '+E.me()+'</p>':old?'<p>最好成绩 '+(L.score?old.n+' '+L.unit:clock(old.t)+' 秒')+' · '+old.who+'</p>':''}${p?'<p>积分 +'+p+'</p>':''}<div class="go2"><button data-play="go:${L.k}">再来一次</button><button data-play="tab:levels">换一关</button><button data-act="close">继续逛校园</button></div></div>`)
 }
 const star=n=>[1,2,3].map(i=>'<svg viewBox="0 0 24 24" class="st'+(i<=n?' on':'')+'" aria-hidden="true"><path d="M12 2.4l2.9 6.2 6.7.8-5 4.6 1.4 6.700L12 17.300l-6 3.400 1.400-6.700-5-4.600 6.700-.8z"/></svg>').join('')
 function show(){const r=run;if(!r)return;const L=r.L,goal=r.lamps?r.lamps.filter(l=>l.lit).length+' / '+r.lamps.length+' 盏':r.range?r.n+' 靶':r.coins?r.n+' / '+r.coins.length+' 枚':r.k+' / '+r.pts.length;$('runT').textContent=L.limit?clock(max(0,r.left)):clock(r.t);$('runG').textContent=goal;$('runT').classList.toggle('hot',!!L.limit&&r.left<8)
  const g=target();$('runA').style.opacity=g?1:0;if(g){$('runA').style.transform='rotate('+(wrap(atan2(g.x-S.x,g.y-S.y)-S.yaw)*180/PI).toFixed(0)+'deg)';$('runD').textContent=hypot(g.x-S.x,g.y-S.y).toFixed(0)+' 米'+(g.air?dz(g):g.stop?' · 停稳接人':'')}else $('runD').textContent=''}
 const dz=g=>{const d=g.z-(S.gh+.9);return d>5?' · 再高一点':d<-5?' · 低一点':''}
 const target=()=>{const r=run;if(r.lamps){let b=null,d=1e9;for(const l of r.lamps)if(!l.lit){const k=hypot(l.x-S.x,l.y-S.y);if(k<d){d=k;b=l}}return b}return r.pts[r.k]}
 const RANGE=()=>{for(let i=0;i<20;i++){const a=rnd(-.8,.8),d=rnd(15,44),x=run.x0+d*sin(a),y=run.y0+d*cos(a);if(!E.block(x,y,1)&&!F.boards.some(b=>b.on&&hypot(b.x-x,b.y-y)<4))return [x,y]}return null}
 function levels(dt){
  const r=run;if(!r)return
  if(r.state==='count'){r.c-=dt;const n=ceil(r.c-.6),q=n>0?String(n):'出发';if(q!==r.said){r.said=q;$('big').hidden=false;$('big').textContent=q;$('big').classList.remove('pop');void $('big').offsetWidth;$('big').classList.add('pop');E.tone(n>0?440:880,n>0?440:880,n>0?.14:.4,.08,'triangle')}
   F.point(r.pts[0]||null,r.pts[1]||null);if(r.c<.6){r.state='go';setTimeout(()=>{if(run===r||!run)$('big').hidden=true},600)}else{E.hold(r);return}}
  r.t+=dt;if(r.L.limit)r.left=r.L.limit-r.t
  const h=S.gh+(S.air?.h||0)
  if(r.pts.length){const p=r.pts[r.k],d=hypot(p.x-S.x,p.y-S.y),in_=p.air?hypot(d,p.z-(h+.8))<p.r+.5:d<p.r+(S.drive?.6:.35)&&abs(p.z-S.gh)<4
   if(in_&&p.stop){if(S.drive&&S.v<1.1&&S.v>-1.1){r.hold+=dt;if(r.hold>.9){r.hold=0;pass(p)}}else r.hold=0}else if(in_&&(r.mode!=='drive'||S.drive))pass(p)
   if(run!==r)return;F.point(r.pts[r.k],r.pts[r.k+1]||null)}
  if(r.coins){for(const c of r.coins)if(!c.off&&abs(c.y-S.y)<1.4&&hypot(c.x-S.x,c.y-S.y)<.85&&abs(c.z-(h+.8))<.98){c.off=true;r.n++;count('coin');chime(r.n);for(let i=0;i<7;i++)F.emit(c.x,c.y,c.z,rnd(-1.4,1.4),rnd(-1.4,1.4),rnd(0,2),{life:.5,size:.09,c:0xffd95a,shape:1,g:3})}}
  if(r.lamps){for(const l of r.lamps)if(!l.lit&&hypot(l.x-S.x,l.y-S.y)<1.9){l.lit=true;F.lantern(l.x,l.y,l.z+.05,{k:1.25});chime(r.lamps.filter(q=>q.lit).length*3);for(let i=0;i<26;i++)F.emit(l.x,l.y,l.z+.5,rnd(-1.3,1.3),rnd(-1.3,1.3),rnd(.4,2.6),{life:rnd(.6,1.3),size:.08,c:0xffc45c,g:1.2,body:2})}
   let n=0;for(const l of r.lamps)if(!l.lit){D.position.set(l.x,l.z+.01,-l.y);D.rotation.set(0,l.x,0);D.scale.setScalar(1.25);D.updateMatrix();idle.setMatrixAt(n++,D.matrix)}idle.count=n;idle.instanceMatrix.needsUpdate=true;const g=target();F.point(g?{x:g.x,y:g.y,z:g.z,r:1.5}:null,null);if(!n)return finish()}
  if(r.range){r.next-=dt;const on=F.boards.filter(b=>b.on);for(const b of on){b.t+=dt;if(b.w){b.x=b.x0+b.w*sin(b.t*1.3);b.o.position.x=b.x}if(b.t>b.T){b.on=false;r.combo=0}}
   if(r.next<0&&on.length<(r.t>20?3:2)){const b=F.boards.find(b=>!b.on&&b.up<.03),p=b&&RANGE();if(p){[b.x,b.y]=p;b.x0=b.x;b.z=E.ground(b.x,b.y,1);b.t=0;b.T=rnd(3.4,4.6);b.w=r.t>12&&random()<.4&&!E.block(b.x+2.4,b.y,1)&&!E.block(b.x-2.4,b.y,1)?2:0;b.on=true;b.o.position.set(b.x,b.z,-b.y);b.o.rotation.y=PI-atan2(S.x-b.x,S.y-b.y);r.next=rnd(.35,.8);E.tone(300,420,.07,.04,'square')}}}
  if(ghost){const i=r.t/.2,a=ghost.d[floor(i)],b=ghost.d[floor(i)+1];ghost.o.visible=!!b;if(b){const k=i%1,l=j=>a[j]+(b[j]-a[j])*k;ghost.o.position.set(l(0),l(2),-l(1));ghost.o.rotation.y=PI-(a[3]+wrap(b[3]-a[3])*k);ghost.o.userData.step?.(r.t)}}
  if(!r.L.score&&r.mode!=='drive'&&r.trace.length<r.t/.2&&r.trace.length<900)r.trace.push([+S.x.toFixed(1),+S.y.toFixed(1),+h.toFixed(1),+(S.bike?S.head:PI-E.avatar.rotation.y).toFixed(2)])
  if(r.L.limit&&r.left<=0)return finish()
 }
 const SCALE=[0,2,4,7,9,12,14,16];const chime=n=>{const f=784*2**(SCALE[n%8]/12);E.tone(f,f,.1,.045,'triangle');E.tone(f*1.5,f*1.5,.18,.03,'sine',.05)}
 function pass(p){const r=run;r.k++;chime(r.k*2);if(p.stop){msg('同学们上车啦 · '+p.stop);E.noise(.3,.07,900,300)}
  for(let i=0;i<(mobile?16:34);i++){const a=i*.37;p.air?F.emit(p.x+p.r*cos(a)*cos(p.h),p.y-p.r*cos(a)*sin(p.h),p.z+p.r*sin(a),rnd(-3,3),rnd(-3,3),rnd(-3,3),{life:.7,size:.24,c:0xffd95a,shape:1}):F.emit(p.x+p.r*cos(a),p.y+p.r*sin(a),p.z+.2,0,0,rnd(2,6),{life:.7,size:.12,c:0xffd95a,shape:1})}
  if(r.k>=r.pts.length)finish()}
 // ---- skills ----------------------------------------------------------------------------------------------------
 let cool=0,full=1,blaze=0;const wheels=new T.Group();{const m=new T.MeshStandardMaterial({color:0xffb43a,emissive:0xff5a14,emissiveIntensity:1.1,roughness:.35,metalness:.4});for(const s of [-1,1]){const w=new T.Group();w.add(new T.Mesh(new T.TorusGeometry(.115,.019,10,30).rotateY(PI/2),m));for(let i=0;i<4;i++)w.add(new T.Mesh(new T.CylinderGeometry(.007,.007,.21,6).rotateX(i*PI/4),m));w.position.set(s*.1,-.14,.02);w.userData.s=s;wheels.add(w)}wheels.visible=false;E.avatar.add(wheels)}
 /** the snap itself: at the moment the fingers meet, if the skill is ready or has just been called for */
 let due=0
 const wink=()=>E.wink()
 function snap(){
  if(!due){if(cool>0||S.look!=='thanos')return false;cool=full=SKILL.thanos.cd;count('skill');paint()}
  due=0;const x=S.x,y=S.y,z=S.gh;E.wink();E.noise(.05,.35,3800,900);E.sub(70,30,1.4,1,.05);E.air(1.6,.5,500,60,.08);F.ring(x,y,z,16,0xb58cff,1.1);const l=E.people.around(x,y,42).filter(n=>n.outer.visible),half=l.filter((_,i)=>i%2===0);for(const n of half){E.people.dust(n);for(let i=0;i<(mobile?34:96);i++){const h=rnd(.05,1.75);F.emit(n.x+rnd(-.22,.22),n.y+rnd(-.22,.22),E.ground(n.x,n.y,n.fz)+h,rnd(.3,1.6),rnd(-.4,1.1),rnd(.1,1.1),{wait:.15+rnd(0,1.15),life:rnd(.9,1.9),drag:.6,g:-.5,size:rnd(.05,.13),c:[0x5a3d2c,0x7a5a44,0x3a2a22,0xd8743a][i%4],body:1})}}msg(half.length?'一个响指 · '+half.length+' 个人化成了灰，过一会儿就回来':'一个响指 · 附近没有人')
  return true}
 function skill(){
  const k=S.look,q=SKILL[k];if(!q||S.home||S.popup||S.loading)return
  if(cool>0)return msg(q.n+' 还要 '+ceil(cool)+' 秒')
  if(S.view===2)return msg('先收回航拍再用技能');if(S.bike||S.bus||S.drive)return msg('下车以后再用技能')
  if(S.fly||S.swim||S.fall||S.down||S.jack||S.scan||S.veil)return msg('站稳了再用技能')
  if(S.room&&k!=='nailong'&&k!=='thanos')return msg('这个技能到室外再用')
  if(S.auto)S.auto=0;if(run?.state==='count')return
  const x=S.x,y=S.y,z=S.gh,a=E.facing();cool=full=q.cd;count('skill')
  if(k==='frog'){const v=min(9.4,Math.sqrt(25*max(.7,E.headroom(x,y,z)-1.7)));if(v<5){cool=.6;return msg('头顶太低，跳不起来')}S.punch=null;S.air={h:.001,v,sq:-.17,down:0,big:true};F.ring(x,y,z,2.6,0xd8f2a8,.55);for(let i=0;i<16;i++)E.fx.dust(x+rnd(-.5,.5),y+rnd(-.5,.5),z,1,.7);E.tone(180,760,.38,.10,'triangle');E.air(.25,.5,1800,300)}
  else if(k==='nezha'){blaze=8;E.tone(140,420,.5,.07,'sawtooth');E.air(.8,.8,1400,260);F.ring(x,y,z,2.4,0xff7a2a,.5);msg('风火轮 · 八秒内跑得飞快')}
  else if(k==='aobing'){F.ring(x,y,z,9.5,0xa8e4ff,.7);F.ring(x,y,z,7,0xffffff,.55,.08);let n=0;for(const p of E.people.around(x,y,9)){const d=hypot(p.x-x,p.y-y);setTimeout(()=>{E.people.freeze(p,5.2);E.tone(2400,1500,.12,.03,'triangle')},d*60);if(++n>11)break}
   for(let i=0;i<(mobile?60:150);i++){const t=rnd(0,6.28),v=rnd(4,12);F.emit(x,y,z+rnd(.1,1.2),v*sin(t),v*cos(t),rnd(-.3,1.6),{life:rnd(.5,1.3),drag:2.4,size:rnd(.05,.12),c:i%3?0xd6f2ff:0xffffff,shape:1})}E.noise(.6,.16,6500,2200);E.tone(1800,520,.6,.05,'sine');E.town.heat(n?.3:0);if(n)msg('冻住了 '+n+' 个人 · 五秒后化开')}
  else if(k==='thanos'){due=1;E.emote('snapq');if(!S.jack&&!E.acting())snap()}
  else if(k==='niulai'){S.charge={t:0,T:1.2,a,v:12.5};E.tone(110,70,.5,.1,'sawtooth');E.air(.5,.6,900,160)}
  else if(k==='nailong'){E.emote('laugh');for(let i=0;i<4;i++)F.ring(x,y,z,8.5,0xffd84a,.9,i*.32);let n=0;for(const p of E.people.around(x,y,10)){E.people.laugh(p,4.2);n++}if(n)msg('笑声传开了 · '+n+' 个人跟着笑')}
  paint()
 }
 /** head down and forward: returns true while it lasts */
 function charge(dt){
  const c=S.charge;if(!c)return false;c.t+=dt;const s=sin(c.a),k=cos(c.a),v=c.v*min(1,c.t*6)*min(1,(c.T-c.t)*5+.2);S.stride=min(.95,S.stride+dt*6);S.step+=19*dt;E.avatar.rotation.y+=wrap(PI-c.a-E.avatar.rotation.y)*(1-Math.exp(-20*dt))
  let stop=false;for(let i=0,n=max(1,ceil(v*dt/.2));i<n&&!stop;i++)if(E.advance(s*v*dt/n,k*v*dt/n,.38)<.4)stop=true
  S.v=v;for(const n of E.people.around(S.x+s*.9,S.y+k*.9,1.15)){E.people.knock(n,n.x-S.x+s*2,n.y-S.y+k*2,1.5,'hit',1.2);E.thud(1);S.hold=.04;S.shake=.5;E.town.heat(.4);E.people.scare(S.x,S.y,12)}
  if(random()<.7)E.fx.dust(S.x-s*.4,S.y-k*.4,S.gh+.05,1,.8)
  if(stop){if(E.ram(S.x+s*.6,S.y+k*.6,c.a))msg('树被撞倒了');E.thud(1.2);S.shake=max(S.shake,.7);F.ring(S.x+s*.5,S.y+k*.5,S.gh,1.8,0xe8d2a0,.35)}
  if(stop||c.t>=c.T){S.charge=null;S.vx=s*2;S.vy=k*2}return true}
 function powers(dt,t){
  if(due&&!E.acting())due=0
  if(cool>0){cool=max(0,cool-dt);paint()}
  if(blaze>0){blaze-=dt;if(S.look!=='nezha'||S.bike||S.bus||S.drive||S.fly||S.swim||S.room)blaze=0}
  const on=blaze>0;S.lift_=(S.lift_||0)+((on?.27:0)-(S.lift_||0))*(1-Math.exp(-12*dt));wheels.visible=S.lift_>.05;if(wheels.visible){for(const w of wheels.children){w.rotation.x=t*24;w.scale.setScalar(min(1,S.lift_/.2))}
   const a=E.facing(),v=S.v;for(let i=0;i<(mobile?2:4);i++){const s=i%2?1:-1,x=S.x+cos(a)*.1*s,y=S.y-sin(a)*.1*s;F.emit(x+rnd(-.05,.05),y+rnd(-.05,.05),S.gh+rnd(.03,.2),-sin(a)*v*.25+rnd(-.4,.4),-cos(a)*v*.25+rnd(-.4,.4),rnd(.5,1.5),{life:rnd(.22,.5),size:rnd(.1,.2),c:random()<.35?0xffe08a:random()<.6?0xff8a2a:0xf2400f,g:-1.2,drag:1})}}
  const l=E.people.icy();F.frozen(l.map(n=>({x:n.x,y:n.y,z:E.ground(n.x,n.y,n.fz)-.01,a:n.id,k:n.size*1.03*(n.ice<.12?.98:1)})))
 }
 E.people.onThaw=n=>{const z=E.ground(n.x,n.y,n.fz);for(let i=0;i<(mobile?14:30);i++)F.emit(n.x+rnd(-.35,.35),n.y+rnd(-.35,.35),z+rnd(.1,1.8),rnd(-2.6,2.6),rnd(-2.6,2.6),rnd(.3,3),{life:rnd(.5,.9),size:rnd(.05,.13),c:i%2?0xbfe8ff:0xf2fbff,g:9,drag:.4,shape:2,body:1});E.noise(.16,.12,7200,2600);E.tone(3000,1700,.14,.03,'triangle')}
 function paint(){const q=SKILL[S.look],b=$('skill');if(!q)return;b.style.setProperty('--k',(cool/full*360).toFixed(0)+'deg');b.classList.toggle('wait',cool>0);$('skillC').textContent=cool>0?ceil(cool):'';if(b.dataset.k!==S.look){b.dataset.k=S.look;$('skillT').textContent=q.n;b.setAttribute('aria-label','技能 '+q.n)}}
 // ---- hello, and the shop's things -------------------------------------------------------------------------------
 function greet(){const n=E.people.front(S.x,S.y,S.view===1?S.yaw:E.facing(),3.4,1.7);if(!n)return msg('身边没有人 · 走近一点再打招呼');if(n.state!=='walk'||n.angry>0)return msg('现在不太合适…');const a=atan2(n.x-S.x,n.y-S.y);if(S.view!==1&&!S.bike)S.face=null,E.turn(a);E.people.greet(n);E.say(['你好呀！','嗨～','同学好！'][floor(random()*3)]);E.tone(520,700,.1,.05,'triangle');if(!n.met_){n.met_=true;count('greet')}}
 function use(k){
  const it=SHOP.find(q=>q.k===k);if(!it)return
  if(it.trail){if(!save.own[k])return;save.trail=save.trail===k?'':k;store();msg(save.trail?it.n+' · 走几步看看':'已收起');return open('shop')}
  if(!save.bag[k])return msg('用完了 · 去商店换');if(S.home)return msg('进校园以后再用');if(S.room)return msg('到室外再放');E.close();save.bag[k]--;store();const a=S.yaw,x=S.x+sin(a)*2,y=S.y+cos(a)*2
  if(k==='fire'){F.show(S.x+sin(a)*150,S.y+cos(a)*150,1,a,mobile?7:12,.5,58,86,1.35);msg('烟花升空 · 抬头看')}
  else if(k==='lamp'){for(let i=0;i<5;i++)F.lantern(S.x+sin(a)*(1.6+i*.5)+rnd(-1.4,1.4),S.y+cos(a)*(1.6+i*.5)+rnd(-1.4,1.4),(S.gh||0)+.5,{wait:i*.55,k:1.1});E.tone(420,520,.5,.05,'sine');msg('孔明灯飞起来了')}
  else{F.confetti(S.x+sin(a)*.6,S.y+cos(a)*.6,(S.gh||0)+1,a,150);E.air(.12,.8,6000,1200);E.sub(180,60,.2,.4)}
 }
 let step=0
 function trail(dt){const k=save.trail;if(!k||S.v<1||S.bus||S.drive||S.room||S.home||S.swim)return;step+=min(S.v,14)*dt;const a=S.bike||S.auto?S.head:E.facing(),z=(S.gh||0)+(S.air?.h||0);while(step>.16){step-=.16;const x=S.x-sin(a)*.35,y=S.y-cos(a)*.35
   if(k==='rainbow')for(let i=0;i<6;i++)F.emit(x,y,z+.14+i*.13,0,0,.05,{life:1.6,size:.2,c:HUES[i],body:1})
   else if(k==='petal')F.emit(x+rnd(-.4,.4),y+rnd(-.4,.4),z+rnd(.5,1.5),rnd(-.3,.3),rnd(-.3,.3),0,{life:rnd(1.6,2.6),size:rnd(.05,.09),c:random()<.7?0xe8452c:0xff8a4a,shape:2,body:1,g:1.6,drag:2.4})
   else F.emit(x+rnd(-.28,.28),y+rnd(-.28,.28),z+rnd(.03,.5),0,0,rnd(.05,.4),{life:rnd(.7,1.4),size:rnd(.07,.15),c:k==='gold'?(random()<.5?0xffd34d:0xfff0b8):[0xffe58a,0xa8d8ff,0xffffff][floor(random()*3)],shape:1,body:2})}}
 // ---- stamps and golden planes -----------------------------------------------------------------------------------
 let scan=0;const queue=[];let stampT=0
 function collect(dt){
  if((stampT-=dt)<0&&queue.length){const i=queue.shift();stampT=3;const c=$('stamp');$('stampP').src=E.pic(E.shots[i]);$('stampN').textContent=views[i][0];$('stampS').textContent='集章 '+stamped()+' / '+views.length+' · +10 分';c.hidden=false;c.classList.remove('hit');void c.offsetWidth;c.classList.add('hit');setTimeout(()=>{E.sub(150,60,.16,.5);E.noise(.05,.12,1600,400)},330);clearTimeout(c.t);c.t=setTimeout(()=>c.hidden=true,2900)}
  if((scan-=dt)>0||S.room||S.view===2)return;scan=.15
  if(!run)for(const [i,v] of views.entries())if(!save.stamps[i]&&(hypot(S.x-v[4],S.y-v[5])<15||hypot(S.x-v[2],S.y-v[3])<24)&&(S.gh||0)<30){save.stamps[i]=Date.now();gain(10);count('stamp');queue.push(i);if(stamped()===views.length)setTimeout(()=>msg('31 处地标全部集齐！去“活动”领大奖'),3200);badge()}
  lay(gold,90,1.35);lay(strewn,70,.92)
  const h=(S.gh||0)+(S.air?.h||0)+.7;for(const g of gold)if(!g.off&&!g.raw&&hypot(g.x-S.x,g.y-S.y)<1.3&&abs(g.z-h)<1.5){g.off=true;save.gold[g.id]=1;const n=Object.keys(save.gold).length;gain(20,'金色纸飞机 '+n+' / '+GOLD.length);chime(n);chime(n+3);for(let i=0;i<40;i++)F.emit(g.x,g.y,g.z,rnd(-2.4,2.4),rnd(-2.4,2.4),rnd(-1,3),{life:rnd(.6,1.4),size:.12,c:0xffd95a,shape:1,g:2,body:2});if(n===GOLD.length){save.own.gold=1;save.trail='gold';setTimeout(()=>msg('12 架纸飞机全找到了 · 获得“金色流光”'),2800)}store()}
 }
 function strew(){if(run)return;const h=(S.gh||0)+(S.air?.h||0)+.7;for(const c of strewn)if(!c.off&&!c.raw&&hypot(c.x-S.x,c.y-S.y)<(S.bike||S.drive?1.5:.9)&&abs(c.z-h)<1.4){c.off=true;save.coins[c.id]=1;save.pts++;save.total++;count('coin');chime(c.id);for(let i=0;i<7;i++)F.emit(c.x,c.y,c.z,rnd(-1.4,1.4),rnd(-1.4,1.4),rnd(0,2),{life:.5,size:.09,c:0xffd95a,shape:1,g:3})}}
 // ---- the panel -------------------------------------------------------------------------------------------------
 let tab='tasks'
 const TABS=[['tasks','每日任务'],['levels','闯关'],['stamps','集章册'],['shop','商店 · 背包'],['news','更新日志']]
 const NEWS=[['本次更新',['六个形象各有两个专属动作：牛来喊妈妈，哪吒我命由我不由天，灭霸打响指，按 H 打开','俯瞰改成真实的大疆无人机：起飞、降落、返航、云台、跟拍、录像','湖水更清，近岸看得到水底，水面有倒影和波纹','闹得太大，保安会先警告、再掏枪；停手站住就不会开枪','夜里的灯不再闪','集美大学一侧的楼按嘉庚建筑重做屋顶和立面','照航拍和地图逐栋核对：补齐六社区、海外教育学院、留学生公寓、克立楼、感恩楼等 40 多栋','南大门、诚毅北大门、湖边园林和雕塑照实景重做','体育学院的校门、门卫室和公寓都能走进去','手机和电脑同一个网页，横屏竖屏都能玩，按键互不遮挡']],['上一版',['两个校区上色，19 位同学、老师和保安住进校园','闯关七关、每日任务、集章册、商店和背包','拍照模式：滤镜、焦段、明信片边框','打架连招、抢小白公交、定时炸弹']]]
 const VIEWS={
  tasks:()=>`<div class="rowsx">${daily.map(t=>{const n=reach(t),r=ready(t),g=save.got[t.k];return `<div class="task${g?' got':''}"><div><b>${t.n}</b><small>${t.s}</small></div><div class="bar"><i style="width:${n/t.g*100}%"></i></div><em>${t.g>50?floor(n)+' / '+t.g+(t.u||''):floor(n)+' / '+t.g}</em>${g?'<span class="done">已领取</span>':`<button data-play="claim:${t.k}"${r?'':' disabled'}>${r?'领取 20 分':'未完成'}</button>`}</div>`}).join('')}</div><p class="tip">每天零点换一批任务，五个全部领取再送 50 分。校道上每天撒 40 枚金币，一枚 1 分。</p>`,
  levels:()=>`<div class="who">${E.looks.map(l=>`<button data-wear="${l.k}" class="${l.k===S.look?'on':''}" style="--c:${l.color}"><img src="${E.pic('me_'+l.k)}" alt=""><b>${l.n}</b><small>${SKILL[l.k].n}</small></button>`).join('')}</div><div class="lvs">${LEVELS.map((L,i)=>{const b=save.best[L.k];return `<button data-play="go:${L.k}"><img src="${E.pic(E.shots[L.shot])}" alt=""><span><i>${i+1}</i><b>${L.n}</b><small>${L.s}</small><small class="how">${mobile&&L.tap||L.how}</small><em>${star(b?.stars||0)}<u>${b?(L.score?b.n+' '+L.unit:clock(b.t)+' 秒')+' · '+b.who:L.who}</u></em></span></button>`}).join('')}</div><p class="tip">选好形象再开始，技能（X）在关卡里也能用。破了纪录，下次会和自己的影子一起跑。</p>`,
  stamps:()=>`<div class="mile">${MILES.map(([m,p])=>{const ok=stamped()>=m,g=save.miles[m];return `<button data-play="mile:${m}"${ok&&!g?'':' disabled'} class="${g?'got':ok?'ok':''}"><b>${m} 处</b><small>${g?'已领取':'+'+p+' 分'}</small></button>`}).join('')}<div class="gplane"><b>金色纸飞机 ${Object.keys(save.gold).length} / ${GOLD.length}</b><small>藏在校园各处，离近了会闪光</small></div></div><div class="album">${views.map((v,i)=>`<button data-play="see:${i}" class="${save.stamps[i]?'on':''}"><img src="${E.pic(E.shots[i])}" alt=""><span>${v[0]}</span>${save.stamps[i]?'<svg class="seal" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28"/><circle cx="32" cy="32" r="22"/><text x="32" y="30">集美</text><text x="32" y="44">大学</text></svg>':''}</button>`).join('')}</div>`,
  shop:()=>`<div class="goods">${SHOP.map(q=>{const have=q.trail?save.own[q.k]:save.bag[q.k]||0;return `<div class="good"><b>${q.n}</b><small>${q.s}</small><em>${q.trail?(have?(save.trail===q.k?'使用中':'已拥有'):q.p?q.p+' 分':'找到才有'):'背包里 '+have+' 个'}</em><span>${q.trail?(have?`<button data-play="use:${q.k}">${save.trail===q.k?'收起':'使用'}</button>`:q.p?`<button data-play="buy:${q.k}"${save.pts>=q.p?'':' disabled'}>兑换</button>`:''):`<button data-play="use:${q.k}"${have?'':' disabled'}>使用</button><button data-play="buy:${q.k}"${save.pts>=q.p?'':' disabled'}>${q.p} 分换 ${q.q} 个</button>`}</span></div>`}).join('')}</div><p class="tip">积分来自每日任务、关卡、集章和金币，只保存在这台设备的浏览器里。</p>`,
  news:()=>`<div class="news">${NEWS.map(([h,l])=>`<h4>${h}</h4><ul>${l.map(q=>'<li>'+q+'</li>').join('')}</ul>`).join('')}</div>`}
 function open(k=tab){tab=k;newDay();E.panel('play','校园活动',`<div class="ptabs" role="tablist">${TABS.map(([q,n])=>`<button role="tab" aria-selected="${q===k}" class="${q===k?'on':''}" data-play="tab:${q}">${n}</button>`).join('')}<span class="pts"><b>${save.pts}</b> 分</span></div><div class="pbody">${VIEWS[k]()}</div>`)}
 function press(v){
  const [a,b]=v.split(':')
  if(a==='tab')return open(b)
  if(a==='go')return void begin(b)
  if(a==='quit')return quit()
  if(a==='use')return use(b)
  if(a==='see')return E.info(+b)
  if(a==='claim'){const t=TASKS.find(q=>q.k===b);if(ready(t)){save.got[b]=1;gain(20);if(daily.every(q=>save.got[q.k]))gain(50);E.tone(880,1320,.25,.06,'triangle');store();badge();open('tasks')}return}
  if(a==='mile'){const m=MILES.find(q=>q[0]===+b);if(m&&stamped()>=m[0]&&!save.miles[b]){save.miles[b]=1;gain(m[1]);E.tone(880,1320,.25,.06,'triangle');store();badge();open('stamps')}return}
  if(a==='buy'){const q=SHOP.find(q=>q.k===b);if(!q||save.pts<q.p)return;save.pts-=q.p;if(q.trail){save.own[b]=1;save.trail=b}else save.bag[b]=(save.bag[b]||0)+q.q;E.tone(700,1050,.16,.06,'triangle');store();open('shop')}
 }
 let last=null,busy=0
 const api={F,save,LEVELS,press,open,skill,snap,wink,greet,quit,count,gain,charge,begin,paint,badge,get run(){return run},get gold(){return gold},get strewn(){return strewn},get daily(){return daily},
  /** how much faster than usual */
  get speed(){return blaze>0?1.75:1},get glide(){return blaze>0},get frozen(){return run?.state==='count'},
  /** what a rocket can hit besides walls and people */
  aims:()=>run?.range?F.boards.filter(b=>b.on&&b.up>.5).map(b=>({x:b.x,y:b.y,z:b.z+1.95})):[],
  blast(x,y,z){if(!run?.range)return;for(const b of F.boards)if(b.on&&b.up>.3&&hypot(b.x-x,b.y-y,b.z+1.9-z)<2.6){b.on=false;run.n++;run.combo++;chime(run.n+run.combo);if(run.combo>1)msg('连中 '+run.combo+' 靶');for(let i=0;i<30;i++)F.emit(b.x,b.y,b.z+1.9,rnd(-5,5),rnd(-5,5),rnd(0,6),{life:rnd(.6,1.2),size:rnd(.08,.2),c:i%3?0xd9382c:0xf7f3e6,shape:2,body:1,g:9,drag:.6})}},
  update(dt,t,px,day){
   F.update(dt,{t,px,day});if(dirty&&(dirty-=dt)<=0)store()
   if(S.home||S.loading)return
   if(S.popup){last=null;return}
   levels(dt);powers(dt,t);trail(dt);strew();collect(dt)
   F.coins(run?.coins||(run?[]:strewn),S.x,S.y);F.planes(run?[]:gold,S.x,S.y)
   if((busy-=dt)<0){busy=.1;show()
    const p=[S.x,S.y];if(last&&!S.room){const d=hypot(p[0]-last[0],p[1]-last[1]);if(d<6&&d>0){const k=S.fly?'fly':S.bus?'bus':S.bike?'ride':S.drive||S.view===2?'':'walk';if(k)count(k,d);if(E.night()&&k)count('night',d)}}last=p}
  },
  clear(){quit(true);F.clear();blaze=cool=0;S.charge=null}}
 newDay();badge();paint();return api
}
