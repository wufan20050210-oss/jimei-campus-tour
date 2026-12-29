// Everybody on campus: strollers, a few who stand in the way, cyclists, gate guards, and a troop of extras for whoever is pulled out of a vehicle or sent after the visitor.
import * as T from 'three'
import {note,starry,makeBike} from './props.mjs'
import {person,GUARD,LOOK,cloth,sooty,dusty,DUST,live,loosen,tumble,drape,lying,take,mix,pose,still,limb,hold} from './body.mjs'
const {PI,sin,cos,abs,max,min,hypot,exp,atan2,sqrt}=Math
const SNAP=11,FROM=['航海学院','轮机工程学院','水产学院','体育学院','美术与设计学院','音乐学院','计算机工程学院','财经学院','理学院','诚毅学院'],YEAR=['大一','大二','大三','大四','研一'],PASS=['你好呀！','嗨～','同学好！','哈喽～'],PLUS=['一起去食堂吗？','下课一起打球？','图书馆还有座位','今天天气真好','龙舟池那边风好大','记得早八别迟到']
const LESSON={essays:'同学好，作业交了吗？',square:'同学好，这道题会了吧？',tube:'同学好，进实验室要戴护目镜',palette:'同学好，来写生吗？'}
/** says hello and who he is */
const hello=n=>n.L.teacher?LESSON[n.L.kit]||'同学好！':n.seen_?PLUS[(n.id+n.seen_++)%PLUS.length]:(n.seen_=1,PASS[n.id%PASS.length]+FROM[n.id*7%FROM.length]+YEAR[n.id*3%YEAR.length]+'的')
const TALK={dust:['我感觉不太舒服…','我的手…？','不是吧——'],back:['我又回来了！','刚才发生什么了？','我是不是做了个梦'],cold:['好、好冷！','冻死我了…','阿嚏！'],cheer:['加油！加油！','集大加油！','诚毅加油！','冲呀！'],laugh:['哈哈哈哈！','笑得肚子疼','别笑了别笑了','哈哈哈救命'],block:['此路不通！','站住，聊两句～','我就站这儿','先打卡再走'],bump:['同学，借过～','小心看路呀','赶着去上课'],ride:['哇，慢点骑！','叮铃铃～'],hit:['哎哟！','我让我让！','别打啦～','服了服了'],crash:['你骑车看路呀！','哎哟我的腰','怎么撞我呀'],bell:['好好好，让你','来啦来啦～','听见啦'],blast:['我的头发！！','咳咳…谁开的炮','我是谁我在哪','衣服白洗了…','赔我奶茶！'],panic:['快跑啊！！','救命！','我还没毕业呢！','报警！快报警！'],post:['同学，刷脸或者刷卡','请刷卡进校～'],armed:['站住！那是什么！','火箭筒不能带进校！'],pass:['欢迎回校！','好嘞，请进～'],ram:['哎！先刷卡啊！','闸机很贵的…'],guard:['你完了！','敢打保安？！'],teach:['作业写了没有？','上课别迟到～','这道题会了吗？','同学，注意安全'],teachhit:['哪个班的？！','我要找你辅导员！','尊师重道懂不懂！'],
 reel:['嘿！','干嘛呀！','你再动手试试','疼！'],fight:['看拳！','来啊！','别跑！','我练过的！'],film:['快拍快拍！','发校园群！','家人们谁懂啊'],car:['你会不会开车！','撞我干嘛！','哎哟——！'],mine:['我的车！！','还我车！','有人抢车啊！','驾照都没有吧！'],cower:['别炸我！','妈呀！'],law:['站住！','别跑！','校园里不许动手！','跟我回保卫处！'],jump:['这车我不坐了！','师傅换人了？！'],tired:['算了…跑不动了','等着，我去调监控','呼…呼…']}
const pick=(a,i)=>a[i%a.length],lerp=(a,b,k)=>a+(b-a)*k,damp=(a,b,l,dt)=>lerp(a,b,1-exp(-l*dt)),wrap=a=>atan2(sin(a),cos(a)),clamp=(v,a,b)=>max(a,min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)}
const REACH=.31,BIKE=1.14,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),HUES=[0x1c7485,0xdba32f,0xc7643f,0x5d8f63]
/** a short hard flash where a blow lands */
const spark=()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.translate(128,128);let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;const q=g.createRadialGradient(0,0,2,0,0,58);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,240,200,.75)');q.addColorStop(1,'rgba(255,190,90,0)');g.fillStyle=q;g.beginPath();g.arc(0,0,60,0,7);g.fill();for(let i=0;i<17;i++){const a=i/17*6.283+r()*.25,l=62+r()*62,w=.035+r()*.035;g.fillStyle=`rgba(255,${225+r()*30|0},${170+r()*70|0},${.75+r()*.25})`;g.beginPath();g.moveTo(24*cos(a-w*3),24*sin(a-w*3));g.lineTo(l*cos(a),l*sin(a));g.lineTo(24*cos(a+w*3),24*sin(a+w*3));g.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
export function crowd({scene,path,block,ground,mobile,racks,stops=[],posts=[]}){
 let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647}
 const list=[],L=path.length,root=new T.Group();scene.add(root);let said=0
 const hits=Array.from({length:5},()=>{const q=new T.Sprite(new T.SpriteMaterial({map:hits_??=spark(),depthTest:false,transparent:true,blending:T.AdditiveBlending,fog:false}));q.visible=false;q.renderOrder=9;root.add(q);return {q,t:9,k:1}});let hi=0
 const starMat=new T.SpriteMaterial({map:starry(),transparent:true})
 const place=(s,off)=>{const a=path.at(s),b=path.at(min(L,s+2.2)),c=path.at(max(0,s-2.2)),t=atan2(b[0]-c[0],b[1]-c[1]);return [a[0]+cos(t)*off,a[1]-sin(t)*off,t]}
 const fit=(s,off)=>{for(let k=1;k>-.01;k-=.25){const p=place(s,off*k);if(!block(p[0],p[1],.34))return off*k}return 0}
 function add(kind,s,off,dir,look){
  const phone=kind==='walk'&&list.length%4===3,who=look||LOOK[list.length*5%LOOK.length],p=person(list.length,phone&&!who.kit,who),n={phone:phone&&!who.kit,heard:0,kind,s,home:s,off:fit(s,off),off0:off,dir,shift:0,side:rnd()<.5?-1:1,speed:kind==='ride'?rnd(3.1,4.4):rnd(.95,1.4),state:'walk',t:0,step:rnd(0,6),gait:0,sayT:0,wait:0,clear:0,z:0,fz:0,arm:0,hp:3,run:0,mood:rnd(),mixT:1,from:still(),id:list.length,...p}
  const outer=new T.Group();outer.add(p.g);outer.rotation.order='YXZ'
  n.outer=outer;n.bubble=new T.Sprite(new T.SpriteMaterial({map:note('哎哟！').map,transparent:true,depthTest:false}));n.bubble.visible=false;n.bubble.renderOrder=8;outer.add(n.bubble)
  n.phone=phone&&!who.kit;n.stars=[0,1,2].map(()=>{const q=new T.Sprite(starMat);q.visible=false;q.scale.setScalar(.13);outer.add(q);return q})
  if(kind==='ride'){n.hue=list.length%4;n.bike=makeBike(HUES[n.hue]);n.bike.scale.setScalar(BIKE);n.crank=0;n.roll=0;outer.add(n.bike);n.off0=n.off=2.35*dir}
  if(kind!=='extra'){const w=place(s,n.off);n.x=w[0];n.y=w[1];n.h=w[2]+(dir<0?PI:0)}else{n.x=n.y=-9e3;n.h=0;n.state='gone'}outer.visible=false;root.add(outer);list.push(n);return n
 }
 for(const s of [34,214,505,742,1010,1262,1490,1768,2015])add('block',s,0,-1)
 const N=mobile?16:26;for(let i=0;i<N;i++)add('walk',(i+rnd(.2,.8))/N*(L-40)+20,(i%2?1:-1)*rnd(3.2,4.3),i%4<2?1:-1)
 // one guard per gate, standing just inside
 for(const [x,y,h] of posts){const n=add('guard',8,0,1,GUARD);n.x=x;n.y=y;n.h=n.face=h;n.post=[x,y];n.hp=4}
 const R_=mobile?4:8;for(let i=0;i<R_;i++)add('ride',(i+.45)/R_*(L-60)+30,0,i%2?1:-1)
 for(let i=0;i<(mobile?5:9);i++)add('extra',8,0,1)
 for(const n of list)if(n.kind==='block')n.hp=4
 const dirty=(n,on)=>{n.soot=on;n.mesh.material=on?sooty:cloth}
 function say(n,s,t=1.9){const q=note(s);n.bubble.material.map=q.map;n.bubble.scale.set(.42*q.k,.42,1);n.sayT=t}
 const flash=(x,y,z,k=1)=>{const h=hits[hi++%hits.length];h.t=0;h.k=k;h.q.position.set(x,z,-y);h.q.material.rotation=rnd(0,6);h.q.visible=true}
 const solid=n=>n.outer.visible&&n.state!=='fly'&&n.state!=='down'&&n.state!=='gone'
 const go=(n,state)=>{n.state=state;n.t=0},from=n=>{take(n,n.from);n.mixT=0}
 /** off the bicycle, which topples or skids away */
 function unseat(n,vx=0,vy=0,keep=false){if(!n.bike||!n.bike.visible)return null;n.bike.visible=false;n.foot=0;const b=racks?.loose(n.hue,n.x,n.y,n.h,BIKE);n.cart=b;if(b&&!keep){racks.fling(b,vx,vy,n.side)}return b}
 function captainHit(n,dx,dy,amount){
  if(n.outAt||n.hp<=0||n.guardT>0)return false
  n.guardT=.19
  const half=n.maxHp/2
  n.hp=max(0,n.hp-min(7,amount))
  if(n.hp<=0){knock(n,dx,dy,1.18,'guard',.4);return true}
  if(n.ice>0)thaw(n)
  flash(n.x,n.y,n.fz+n.tall*.52,1.3)
  if(!n.rage&&n.hp<=half){
   n.rage=true;n.burst=0;n.fire=.85;n.kick=0
   say(n,'第二回合！',1.5)
   api.onRage?.()
  }
  return false
 }
 function knock(n,dx,dy,power=1,talk='hit',lift=0){
  if(n.outAt||n.state==='gone')return false
  if(n.boss&&n.hp>0)return captainHit(n,dx,dy,talk==='blast'?max(1.4,2.5*power):max(1.7,1.65*power))

  if(n.snap>0)return;if(n.ice>0)thaw(n)
  if(talk==='hit'&&(n.kind==='guard'||n.role==='law'))talk='guard';else if(talk==='hit'&&n.L.teacher)talk='teachhit'
  const d=hypot(dx,dy)||1,X=dx/d,Y=dy/d;if(n.bike?.visible)unseat(n,X*2.4*power,Y*2.4*power)
  const v=V(X*3.9*power,2.3+1.0*power+lift,-Y*3.9*power),w=(3.2+2.6*power)*(rnd()<.85?1:-1),spin=V(0,1,0).cross(V(X,0,-Y)).multiplyScalar(w);spin.y+=rnd(-3,3)
  if(n.state==='fly'||n.state==='down'){ // already on the way: only pushed on
   for(let i=0;i<n.rag.p.length;i++)n.rag.o[i].addScaledVector(v,-.75/90)
  }else{n.outer.position.set(n.x,ground(n.x,n.y,n.fz)+n.z,-n.y);n.outer.rotation.set(0,PI-n.h,0);loosen(n,v,spin)}
  go(n,'fly');n.hp=0;n.run=0;
  if((n.kind==='guard'||n.role==='law')&&!n.outAt){
   n.outAt=3.2;n.aim=false;n.sw=0;n.angry=0;n.wave=0;api.onDefeat?.(n)
  }
  n.rag.power=power;say(n,pick(TALK[talk]||TALK.hit,said++),2.3);if(!lift)flash(n.x-X*.22,n.y-Y*.22,ground(n.x,n.y,n.fz)+1.1,.8+power*.5)
  return true
 }
 const thaw=n=>{n.ice=0;api.onThaw?.(n)}
 /** a blow that does not floor them: they reel, and some of them hit back. kind: jab, hook, body */
 function hurt(n,dx,dy,kind='jab',force=1){
  if(n.outAt||n.state==='gone')return false
  if(n.boss)return captainHit(n,dx,dy,force)
  const d=hypot(dx,dy)||1;n.hp-=force;if(n.hp<=0||n.bike?.visible){knock(n,dx,dy,1.05+.2*force);return true}
  if(n.state!=='reel')from(n);go(n,'reel');n.rx=dx/d;n.ry=dy/d;n.rk=kind;n.wait=0;n.tw=wrap(atan2(-dx,-dy)-n.h);flash(n.x-n.rx*.2,n.y-n.ry*.2,ground(n.x,n.y,n.fz)+(kind==='body'?.95:1.34),.62);if(n.sayT<.6||rnd()<.4)say(n,pick(n.kind==='guard'?TALK.guard:n.L.teacher?TALK.teachhit:TALK.reel,said++),1.2);return false
 }
 /** steps towards tx,ty round whatever is in the way; false if there is no way on */
 const TURN=[0,.4,-.4,.8,-.8,1.2,-1.2,1.65,-1.65,2.15,-2.15]
 function roam(n,tx,ty,v,dt){
  const a=atan2(tx-n.x,ty-n.y),far=.42+v*.13;n.veer??=1;n.keep=max(0,(n.keep||0)-dt);let best=null
  for(const q of TURN){const o=q*n.veer;if(n.keep>0&&q&&sign_(o)!==n.veer&&abs(q)<1.7&&TURN.indexOf(q)%2===0)continue;const s=sin(a+o),c=cos(a+o);if(block(n.x+s*.34,n.y+c*.34,.27,false,n.fz)||block(n.x+s*far,n.y+c*far,.27,false,n.fz))continue;best=o;break}
  if(best==null){n.jam=(n.jam||0)+dt;const s=sin(a+PI*n.veer*.8),c=cos(a+PI*n.veer*.8);if(!block(n.x+s*.2,n.y+c*.2,.24,false,n.fz)){n.x+=s*v*.4*dt;n.y+=c*v*.4*dt}if(n.jam>.8){n.veer*=-1;n.jam=0}return false}
  if(best){n.keep=.8;n.veer=sign_(best)||1}n.jam=0;const h=a+best,x=n.x+sin(h)*v*dt,y=n.y+cos(h)*v*dt;n.go=h
  if(block(x,y,.24,false,n.fz)&&!block(n.x,n.y,.24,false,n.fz))return false;n.x=x;n.y=y;n.fz=ground(x,y,n.fz);return true
 }
 const sign_=v=>v>0?1:v<0?-1:0
 function rejoin(n){let bs=n.s,bd=1e9;for(let s=max(3,n.s-60);s<min(L-3,n.s+60);s+=.5){const a=path.at(s),d=hypot(a[0]-n.x,a[1]-n.y);if(d<bd){bd=d;bs=s}}
  const c=place(bs,0);n.s=bs;n.back=c;n.lat=(n.x-c[0])*cos(c[2])-(n.y-c[1])*sin(c[2]);n.shift=n.lat-n.off;n.side=abs(n.lat)>.15?sign_(n.lat):n.side;return bd}
 function settle(n){ // on his feet again: what now?
  n.fz=0;n.wait=0;if(n.kind==='extra')return go(n,n.role==='law'?'chase':'free')
  if(n.kind==='guard'){n.hp=4;return go(n,n.angry>0?'fight':'walk')}
  if(n.angry>0&&n.kind==='block'){n.hp=3;return go(n,'fight')}
  n.hp=n.kind==='block'?4:3;n.clear=n.kind==='block'?40:6;go(n,rejoin(n)>3.2?'back':'walk')
 }
 const env={solid:(x,y,r,h)=>block(x,y,r,false,h),ground:(x,y,h)=>max(ground(x,y,h),block.rest?.(x,y,h)??-9),fleet:[],
  carts(a,b,r){for(const c of env.fleet){if(c.off_&&!c.live||abs(c.x-a.x)>4.5||abs(c.y+a.z)>4.5)continue;const s=sin(c.h),k=cos(c.h),dx=a.x-c.x,dy=-a.z-c.y,u=dx*k-dy*s,v=dx*s+dy*k,w=c.W/2+r,l=c.L/2+r,g=ground(c.x,c.y)+c.z,top=g+(c.car?(v>-1.25&&v<.95?1.45:.93):2.12);if(abs(u)>=w||abs(v)>=l||a.y>top+r)continue
   const vx=c.free||c.live?c.vx:c.v*s,vy=c.free||c.live?c.vy:c.v*k,H=1/90;if(a.y>top-.2){a.y=top+r;b.y=a.y;b.x+=(a.x-vx*H-b.x)*.12;b.z+=(a.z+vy*H-b.z)*.12;continue}
   let mx,my;if(w-abs(u)<l-abs(v)){const m=(u<0?-w:w)-u;mx=m*k;my=-m*s}else{const m=(v<0?-l:l)-v;mx=m*s;my=m*k}a.x+=mx;a.z-=my;const q=hypot(mx,my)||1;b.x=a.x-(vx+mx/q*1.2)*H;b.z=a.z+(vy+my/q*1.2)*H}}}
 // Reuse the guard's rig, not the defeated guard's position or behaviour.
 function relieve(n,p){
  const [gx,gy]=n.post
  for(const d of [7,5,3,1.6,0])for(const k of [1,-1]){
   const x=gx+k*d*cos(n.face),y=gy-k*d*sin(n.face)
   if(hypot(x-p.x,y-p.y)<1.35||block(x,y,.4,false,0)||list.some(o=>o!==n&&solid(o)&&hypot(x-o.x,y-o.y)<.86))continue
   // Keep a clear path to the post, including the last couple of steps.
   let ok=true
   for(let j=.25;j<d;j+=.25)if(block(gx+k*j*cos(n.face),gy-k*j*sin(n.face),.31,false,0)){ok=false;break}
   if(!ok)continue
   Object.assign(n,{x,y,h:n.face,z:0,fz:ground(x,y),hp:4,sayT:-8,wave:0,met:false,mixT:1,rag:null,relief:0,life:0,aim:false,cool:1,snap:0,ice:0,serial:(n.serial||0)+1})
   n.g.position.set(0,0,0);n.outer.rotation.set(0,PI-n.face,0);dirty(n,false);pose(n,{});go(n,'walk');return
  }
  n.relief=.55
 }
 const api={blend:from,list,say,flash,hurt,unseat,TALK,line:k=>pick(TALK[k],said++),
  /** bicycle bell: everybody ahead within earshot steps aside, even those who stand there on purpose */
  ring(x,y,yaw){let c=0;for(const n of list)if(solid(n)&&n.state==='walk'&&n.d<16&&abs(wrap(atan2(n.x-x,n.y-y)-yaw))<.75){n.heard=2.6;say(n,pick(TALK.bell,said++),1.7);c++}return c},
  /** keep a circle of radius r out of everyone who is standing */
  push(x,y,r){for(const n of list){if(!solid(n)){ // whoever lies there is walked round
     if(n.state!=='down'&&!(n.state==='fly'&&n.rag?.rest>0)||!n.outer.visible||!n.rag||abs(n.x-x)>2||abs(n.y-y)>2)continue;const g=ground(n.x,n.y,n.fz)+.75;for(const q of n.rag.p.slice(0,11)){if(q.y>g)continue;const dx=x-q.x,dy=y+q.z,d=hypot(dx,dy),m=.13+r;if(d<m&&d>.001){x+=dx/d*(m-d);y+=dy/d*(m-d)}}continue}const dx=x-n.x,dy=y-n.y,d=hypot(dx,dy),m=REACH+r;if(d<m){const k=d>.001?m/d:1;x=n.x+(d>.001?dx*k:m);y=n.y+dy*k;n.touch=.25}}return [x,y]},
  /** nearest person in front, within reach */
  front(x,y,yaw,reach=2,cone=1.15){let best=null,bd=reach;for(const n of list){if(!solid(n))continue;const d=hypot(n.x-x,n.y-y);if(d<bd&&abs(wrap(atan2(n.x-x,n.y-y)-yaw))<cone){bd=d;best=n}}return best},
  /** a cyclist who could be pulled off */
  rider(x,y,r=3){let best=null,bd=r;for(const n of list){if(!n.bike?.visible||n.state!=='walk'||!n.outer.visible)continue;const d=hypot(n.x-x,n.y-y);if(d<bd){bd=d;best=n}}return best},
  knock,
  /** everybody inside R goes flying and comes down sooty, everybody further out runs for it */
  blast(x,y,R,power=1){let c=0;for(const n of list){if(!n.outer.visible)continue;const dx=n.x-x,dy=n.y-y,d=hypot(dx,dy)
    if(d<R){const k=1-d/R;knock(n,d>.05?dx:.1,d>.05?dy:.1,(1.25+1.3*k)*power,'blast',(1.6+4.4*k)*power);dirty(n,true);n.sootT=9;c++}}
   api.scare(x,y,R*4.2,true);return c},
  /** those on their feet inside R */
  around:(x,y,R)=>list.filter(n=>solid(n)&&!(n.snap>0)&&n.state!=='up'&&hypot(n.x-x,n.y-y)<R).sort((a,b)=>a.d-b.d),
  /** gone in a cloud of dust, back after a while */
  dust(n){if(n.boss)return captainHit(n,0,1,3);if(n.bike?.visible)unseat(n);n.carry(false);n.snap=SNAP;n.mesh.material=dusty;n.soot=false;say(n,pick(TALK.dust,said++),1.3)},
  freeze(n,t=5){if(n.boss){if(n.iceLock>0)return;n.iceLock=4;t=min(t,.75)}if(n.bike?.visible)unseat(n,0,0,true);n.ice=t},
  icy:()=>list.filter(n=>n.ice>0&&n.outer.visible),
  laugh(n,t=4){if(n.bike?.visible||n.state!=='walk'||n.kind==='guard')return;n.laugh=t+rnd(0,1.2);say(n,pick(TALK.laugh,said++),1.3)},
  /** arms up and jumping */
  cheer(n,t=4){if(n.bike?.visible||n.state!=='walk'||n.kind==='guard')return;n.cheer=t+rnd(0,.8);say(n,pick(TALK.cheer,said++),1.6)},
  /** hello: the one in front waves back and says who he is */
  greet(n){n.wave=2.4;n.touch=2.6;n.met=true;say(n,n.kind==='guard'?pick(TALK.post,said++):hello(n),3.4)},
  /** a fight or a bang: some run, some duck, some film it */
  scare(x,y,R,bang=false){for(const n of list){if(!n.outer.visible||n.state!=='walk'||n.kind==='guard'||n.kind==='extra')continue;const dx=n.x-x,dy=n.y-y,d=hypot(dx,dy);if(d>R||d<.9)continue
    const m=(n.mood+said*.37)%1;if(!bang&&m>.62&&d>3.2&&!n.bike?.visible&&n.kind!=='block'){n.filmT=4.5+rnd(0,2);n.fx=x;n.fy=y;if(n.sayT<0)say(n,pick(TALK.film,said++),1.8);continue}
    if(bang&&m>.7&&d>R*.3&&!n.bike?.visible){n.duck=2.2+rnd(0,1.4);n.fx=x;n.fy=y;if(n.sayT<0)say(n,pick(TALK.cower,said++),1.6);continue}
    if(n.kind==='block'&&!bang)continue
    const a=path.at(n.s),b=path.at(min(L,n.s+2)),was=n.dir;n.dir=(b[0]-a[0])*dx+(b[1]-a[1])*dy>0?1:-1;if(n.bike&&n.dir!==was)n.off0=n.off=2.35*n.dir;n.run=(bang?4.2:3)+rnd(0,1.8);n.clear=0;n.filmT=0;if(n.sayT<0||rnd()<.5)say(n,pick(TALK.panic,said++),1.8)}},
  /** somebody from the troop appears: role 'law' runs after the visitor, 'owner' after his vehicle, 'away' just runs */
  hire(o){const n=list.find(n=>n.kind==='extra'&&n.state==='gone')||list.filter(n=>n.kind==='extra'&&n.role!=='law').sort((a,b)=>b.d-a.d)[0];if(!n)return null;{const p=n.wear(o.look||LOOK[n.id%LOOK.length]);for(const k of ['L','build','size','tall','rl'])n[k]=p[k]}dirty(n,false);Object.assign(n,{x:o.x,y:o.y,h:o.h||0,z:0,fz:ground(o.x,o.y),role:o.role,car:o.car||null,hp:o.hp??3,maxHp:o.hp??3,boss:!!o.boss,rage:false,guardT:0,iceLock:0,burst:0,loading:0,strafe:1,fire:0,sw:0,aim:false,pistol:null,stalled:0,best:Infinity,see:false,lookT:0,kick:0,outAt:0,relief:0,ice:0,snap:0,done:false,keep:0,jam:0,thT:0,sootT:0,run:0,angry:0,filmT:0,duck:0,life:0,grab:0,cool:1,sayT:-9,back:null,mixT:1,rag:null});n.g.position.set(0,0,0);go(n,o.role==='law'?'chase':'free');if(o.say)say(n,o.say,2);return n},
  dismiss(n){n.boss=n.rage=false;n.bubble.visible=false;n.rag=n.pistol=null;n.outAt=n.relief=0;n.aim=false;n.state='gone';n.role=null;n.x=n.y=-9e3;n.outer.visible=false},
  /** a fresh start: everybody whole and on his feet */
  calm(){for(const n of list){if(n.kind==='extra'){api.dismiss(n);continue}if(n.bike){n.bike.visible=true;n.cart=null}n.angry=n.run=n.filmT=n.duck=n.snap=n.ice=n.laugh=n.cheer=0;n.z=0;n.outAt=n.relief=0;dirty(n,false);if(n.kind==='guard'){[n.x,n.y]=n.post;n.h=n.face;n.hp=4;n.sw=0;n.aim=false;n.outer.rotation.set(0,PI-n.face,0);pose(n,{})}if(n.state!=='walk'){n.rag=null;n.hp=n.kind==='guard'?4:3;n.shift=0;go(n,'walk')}n.mixT=1}},
  guard(x,y,talk){const n=list.filter(n=>n.kind==='guard'&&n.outer.visible&&n.state==='walk'&&hypot(n.x-x,n.y-y)<16)[0];if(n){say(n,pick(TALK[talk],said++),2);n.wave=talk==='pass'?1.3:0}},
  update(dt,p){ // p: x,y,yaw,speed,bike,auto,far; foot: can be hit; hit(n,force), seize(n,dt): what they do to the visitor
   for(const h of hits)if(h.q.visible){h.t+=dt;const k=h.t/.17;h.q.scale.setScalar(h.k*(.45+.9*sqrt(k)));h.q.material.opacity=clamp(1.7-1.7*k,0,1);if(k>=1)h.q.visible=false}
   env.fleet=p.buses||[]
   const near=[]
   for(const n of list){
    if(n.boss){n.guardT=max(0,n.guardT-dt);n.iceLock=max(0,n.iceLock-dt)}
    if(n.outAt>0 && (n.outAt-=dt)<=0){
     n.outAt=0;n.rag=null;n.aim=false;n.bubble.visible=false;n.outer.visible=false
     if(n.kind==='guard'){n.relief=4.8;go(n,'gone')}else api.dismiss(n)
    }
    if(n.relief>0&&(n.relief-=dt)<=0)relieve(n,p)
    if(n.state==='gone')continue;n.d=hypot(n.x-p.x,n.y-p.y);if(n.d<(n.kind==='extra'?120:78)&&!p.far)near.push(n);else{n.outer.visible=false;if(n.kind==='extra'&&!p.far&&n.role!=='law')api.dismiss(n);else if(n.bike&&!n.bike.visible&&!p.far&&n.d>90&&(n.foot+=dt)>20&&n.cart!==p.own){racks?.hide(n.cart);n.cart=null;n.bike.visible=true;n.off=n.off0=2.35*n.dir;n.shift=0;const w=place(n.s,n.off);n.x=w[0];n.y=w[1];go(n,'walk')}}}
   near.sort((a,b)=>(+!!b.boss-+!!a.boss)*1000+(a.kind==='extra'?a.d-60:a.d)-(b.kind==='extra'?b.d-60:b.d))
   // nobody stands inside anybody else: the later one gives way, sideways as far as there is room
   for(let i=0;i<min(near.length,20);i++){const n=near[i];if(!solid(n)&&i>0||n.state==='down'||n.state==='fly')continue;for(let j=i+1;j<min(near.length,20);j++){const m=near[j];if(!solid(m)||abs(m.x-n.x)>.7||abs(m.y-n.y)>.7)continue;const w=(n.bike?.visible||m.bike?.visible)?.72:.56,dx=m.x-n.x,dy=m.y-n.y,d=hypot(dx,dy);if(d>=w)continue;const a=d>.01?atan2(dx,dy):m.id,g=(w-d)*min(1,dt*14);
     for(const [o,k] of [[m,1],[n,-1]]){if(k<0&&hypot(m.x-n.x,m.y-n.y)>=w-.02)break;for(const t of [0,.7,-.7,1.4,-1.4]){const x=o.x+sin(a+t)*g*k,y=o.y+cos(a+t)*g*k;if(!block(x,y,.26,false,o.fz)&&hypot(x-p.x,y-p.y)>.55){const s=o.state==='walk'&&o.kind!=='guard'&&o.kind!=='extra';if(s){const c=place(o.s,0);o.shift+=(x-o.x)*cos(c[2])-(y-o.y)*sin(c[2])}o.x=x;o.y=y;break}}}}}
   near.forEach((n,i)=>{
    if(n.snap>0){ // dust for a while
     n.snap-=dt;const k=n.snap>SNAP-1.5?(SNAP-n.snap)/1.5:n.snap<1.1?n.snap/1.1:1;DUST.value=clamp(k,0,1);n.outer.visible=k<1;n.sayT-=dt;n.bubble.visible=n.sayT>0&&n.snap>SNAP-1.5;n.bubble.position.set(0,n.tall+.22,0);if(n.snap<=0){n.snap=0;dirty(n,false);say(n,pick(TALK.back,said++),2)}return}
    n.outer.visible=i<(mobile?9:17);if(!n.outer.visible)return
    if(n.ice>0&&n.state!=='fly'&&n.state!=='down'){n.ice-=dt;n.sayT=-3;n.bubble.visible=false;if(n.ice<=0){thaw(n);if(n.state==='walk'&&n.kind!=='guard')n.run=2.5;say(n,pick(TALK.cold,said++),2)}return}
    n.t+=dt;n.touch=max(0,(n.touch||0)-dt);n.sayT-=dt;n.clear-=dt;n.heard-=dt;n.angry=max(0,(n.angry||0)-dt);n.filmT=max(0,(n.filmT||0)-dt);n.duck=max(0,(n.duck||0)-dt)
    const mx=n.x,my=n.y;let face=n.h,armT=0,P=null,fast=7
    n.run=max(0,(n.run||0)-dt);if(n.soot&&(n.sootT-=dt)<0)dirty(n,false)
    if(n.state==='walk'&&n.kind==='guard'){
     const [gx,gy]=n.post,dx=gx-n.x,dy=gy-n.y,d=hypot(dx,dy);if(d>.12){const v=min(d,1.5*dt);if(d>3)roam(n,gx,gy,1.7,dt);else{n.x+=dx/d*v;n.y+=dy/d*v}face=atan2(n.x-mx,n.y-my)}else{n.fz=0;face=n.d<9?atan2(p.x-n.x,p.y-n.y):n.face}
     n.wave=max(0,(n.wave||0)-dt);if(n.d<5&&n.greet!==1&&!p.armed){n.greet=1;n.wave=max(n.wave,1.8)}else if(n.d>14)n.greet=0;if(n.d<7&&n.sayT<-7&&(p.armed||p.waiting))say(n,pick(TALK[p.armed?'armed':'post'],said++),2.2)
    }else if(n.state==='walk'){
     const rides=!!n.bike?.visible,c=place(n.s,0),lat=(p.x-c[0])*cos(c[2])-(p.y-c[1])*sin(c[2]),ahead=abs(wrap(atan2(n.x-p.x,n.y-p.y)-p.yaw))<.7
     const wheels=p.bike||p.drive,rush=(p.auto||n.heard>0||wheels&&p.speed>2.2&&!n.phone)&&n.d<(n.heard>0?16:p.auto?max(11,p.speed*1.9):p.drive?max(9,p.speed*1.25):8)&&(ahead||p.auto&&n.d<3)
     let goal=0
     if(n.clear>0&&!rides)goal=n.side*3
     else if(rush&&(p.auto||n.kind!=='block'||n.heard>0||p.drive)){const o=n.off+n.shift-lat;if(abs(o)<(p.drive?2.1:1.5)){n.dodge=(abs(o)<.2?n.side:sign_(o))*(p.drive?2.7:1.9);n.dodgeT=1.6;if(wheels&&!p.auto&&n.sayT<-3&&n.heard<=0)say(n,pick(TALK.ride,said++),1.5)}}
     // the bus needs its lane
     if(!rides)for(const b of p.buses||[]){if(b===p.drive||b.off_)continue;const dx=n.x-b.x,dy=n.y-b.y;if(abs(dx)>24||abs(dy)>24||b.v<.2&&!(b.held>0))continue
      const u=dx*cos(b.h)-dy*sin(b.h),v=dx*sin(b.h)+dy*cos(b.h);if(v<0||v>9+b.v*2||abs(u)>1.55)continue
      const o=(abs(u)>.1?sign_(u):n.side)*(b.held>2.2?-1:1);n.dodge=n.shift+o*(cos(b.h-c[2])<0?-1:1)*(1.9-o*u);n.dodgeT=.6}
     if((n.dodgeT=(n.dodgeT||0)-dt)>0)goal=n.dodge
     if(n.kind==='block'&&n.clear<=0&&!p.auto&&n.heard<=0&&n.dodgeT<=0){
      if(n.d<8&&abs(lat)<4.5){face=atan2(p.x-n.x,p.y-n.y);armT=1;if(n.sayT<-2.6)say(n,pick(TALK.block,said++))}
      if(n.d<5.5&&abs(lat)<3.4)goal=clamp(lat,-2.5,2.5)
     }
     if(n.duck>0||n.filmT>0||n.laugh>0||n.cheer>0)goal=n.shift
     const sp=n.kind==='block'?(n.clear>0?1.3:1.55):p.auto||p.drive?max(2.6,p.speed*.32):2.6,was=n.shift;n.shift+=clamp(goal-n.shift,-sp*dt,sp*dt)
     let ns=n.s
     const turnBack=()=>{n.dir*=-1;ns=n.s;if(rides){n.off0=n.off=2.35*n.dir;n.shift-=2*n.off;n.v_=.8}}
     if(n.laugh>0){n.laugh-=dt;const b=sin(n.t*13+n.id),h=.5+.5*sin(n.t*1.7+n.id);face=n.d<12?atan2(p.x-n.x,p.y-n.y):n.h;P={y:.655,bend:.30+.10*b+.12*h,nod:-.25+.1*b,arm:[-.62,-.62],elbow:[-1.55,-1.6],out:[-.32,-.32],leg:[.1,-.14],knee:[.24,.3]};if(n.sayT<-.2)say(n,pick(TALK.laugh,said++),1.2)}
     else if(n.cheer>0){n.cheer-=dt;const h=max(0,sin(n.t*8.5+n.id));n.z=n.cheer>.1?.16*h:0;face=n.d<14?atan2(p.x-n.x,p.y-n.y):n.h;P={arm:[-2.95,-2.95],elbow:[-.12-.3*(1-h),-.12-.3*(1-h)],out:[.62+.12*h,.62+.12*h],leg:[-.12*(1-h),-.12*(1-h)],knee:[.24*(1-h),.24*(1-h)],nod:-.1}}
     else if(n.duck>0){face=n.h;P={y:.40,leg:[-1.75,-1.6],knee:[2.15,2.1],bend:.75,nod:.5,arm:[-2.35,-2.35],elbow:[-2.0,-2.0],out:[-.15,-.15]};fast=9}
     else if(n.filmT>0&&!rides){face=atan2(n.fx-n.x,n.fy-n.y);P={arm:[-.1,-1.25+.03*sin(n.t*5)],elbow:[-.2,-.62],out:[.08,-.16]};if(n.d>1.4&&n.filmT%2<dt&&n.sayT<-.5)say(n,pick(TALK.film,said++),1.6)}
     else if(n.run>0){ns+=n.dir*(rides?6.4:4.8)*dt;for(const q of stops)if((n.s-q)*(ns-q)<=0||abs(ns-q)<2.4&&abs(ns-q)<abs(n.s-q)){turnBack();break}ns=clamp(ns,6,L-6)}
     else if(rides){ // slows down for whoever is in front of the wheel
      let want=n.speed;const see=(x,y)=>{const dx=x-n.x,dy=y-n.y,a=dx*sin(n.h)+dy*cos(n.h),o=abs(dx*cos(n.h)-dy*sin(n.h));if(a>.2&&a<6&&o<.75)want=min(want,max(0,(a-1.35)*1.3))};see(p.x,p.y);for(const m of near)if(m!==n&&m.d<n.d+7)see(m.x,m.y);if(n.grab>0){n.grab-=dt;want=0}
      n.v_=n.v_??want;n.v_+=clamp(want-n.v_,-6*dt,1.8*dt);if(want<.4&&n.v_<.4){n.wait+=dt;if(n.wait>.8&&n.sayT<-2.4){say(n,pick(TALK.ride.slice(1).concat(TALK.bump[0]),said++),1.4)}if(n.wait>1.6){n.dodge=(lat>n.off+n.shift?-1:1)*1.5;n.dodgeT=2.2}}else n.wait=0
      if(n.wait>1.6)n.v_=max(n.v_,1.1);ns+=n.dir*n.v_*dt;for(const q of stops)if((n.s-q)*(ns-q)<=0||abs(ns-q)<3&&abs(ns-q)<abs(n.s-q)){turnBack();break}if(ns<8||ns>L-8){turnBack();ns=clamp(ns,8,L-8)}
     }else if(n.kind==='walk'||n.kind==='ride'){
      const facing=n.d<1.35&&abs(wrap(atan2(p.x-n.x,p.y-n.y)-n.h))<1
      if(n.touch>0||facing){n.wait+=dt;face=n.h+clamp(wrap(atan2(p.x-n.x,p.y-n.y)-n.h),-1,1);if(n.sayT<-2.2)say(n,pick(n.L.teacher?TALK.teach:TALK.bump,said++));if(n.wait>2.6&&!n.touch){n.dodge=(lat>n.off?-1:1)*1.3;n.dodgeT=2.5}}
      else n.wait=0
      if(!n.wait||n.wait>2.6&&!facing)ns+=n.dir*min(n.speed,1.4)*dt
      // nobody walks through a turnstile without a card
      for(const q of stops)if((n.s-q)*(ns-q)<=0||abs(ns-q)<2.4&&abs(ns-q)<abs(n.s-q)){n.dir*=-1;ns=n.s;break}
      if(ns<6||ns>L-6){n.dir*=-1;ns=clamp(ns,6,L-6)}
     }
     let q=place(ns,n.off+n.shift)
     if(block(q[0],q[1],rides?.38:.32)){n.shift=was*.96;q=place(ns,(n.off+n.shift)*.92);n.off*=.96}else if(n.kind!=='block')n.off+=(n.off0-n.off)*min(1,dt*(rides?.4:.1))
     if(hypot(q[0]-p.x,q[1]-p.y)<REACH+.3&&!p.auto&&!wheels)q=[n.x,n.y]
     else n.s=ns
     n.x=q[0];n.y=q[1]
     if(p.auto){const e=hypot(n.x-p.x,n.y-p.y);if(e<.75){const g=(.75-e)*(n.dodge<0?-1:1),x=n.x+cos(c[2])*g,y=n.y-sin(c[2])*g;if(!block(x,y,.2)){n.x=x;n.y=y;n.shift+=g}}}
     const v=hypot(n.x-mx,n.y-my)/max(dt,.001)
     if(v>.12&&(!armT||n.run>0)&&!n.wait&&!P)face=atan2(n.x-mx,n.y-my)
     if(rides)fast=3.6
    }else if(n.state==='reel'){ // knocked back a step, chest and head thrown round by the blow
     const k=n.t/.46,v=2.6*(1-k)**2*dt,x=n.x+n.rx*v,y=n.y+n.ry*v;if(!block(x,y,.3,false,n.fz)){n.x=x;n.y=y}
     const e=sin(PI*min(1,k*1.05))**.7,s=n.rk==='hook'?1:n.rk==='jab'?-.6:0,b=n.rk==='body';P={y:.68-.06*e,bend:(b?.75:-.42)*e,twist:s*.75*e,nod:(b?.3:-.55)*e,look:s*.6*e,tip:s*.35*e,arm:[-.5*e-(b?.5:0)*e,-.4*e-(b?.5:0)*e],elbow:[-.8*e,-.9*e],out:[.5*e*(b?.1:1),.6*e*(b?.1:1)],leg:[.3*e,-.35*e],knee:[.35*e,.4*e]};face=n.h;fast=0
     if(k>=1){from(n);const brave=n.kind==='block'||n.kind==='guard'||n.role==='law';if(brave){n.angry=12;go(n,n.role==='law'?'chase':'fight')}else if(n.kind==='extra')go(n,'free');else{go(n,'walk');api.scare(p.x,p.y,3)
       const a=path.at(n.s),b=path.at(min(L,n.s+2));n.dir=(b[0]-a[0])*n.rx+(b[1]-a[1])*n.ry>0?1:-1;n.run=4.5;say(n,pick(TALK.panic,said++),1.5)}}
    }else if(n.state==='fight'||n.state==='chase'||n.state==='free'){
     const law=n.state==='chase',dx=p.x-n.x,dy=p.y-n.y;n.cool=(n.cool??.7)-dt;n.life=(n.life||0)+dt;P=null
     if(n.state==='free'){ // driver, passenger, cyclist without a vehicle
      const c=n.car;if(n.role==='owner'&&c&&n.life<11&&p.drive===c){const s=sin(c.h),k=cos(c.h),ex=n.x-c.x,ey=n.y-c.y,u=ex*k-ey*s,w=ex*s+ey*k,gap=hypot(max(0,abs(u)-c.W/2),max(0,abs(w)-c.L/2));if(gap>.5){const [ox,oz]=c.seats[1],e=(u<0?-1:1)*(c.W/2+.5);if(roam(n,c.x+e*k+oz*s,c.y-e*s+oz*k,4.4,dt))face=n.go}else{face=atan2(c.x-n.x,c.y-n.y);const b=max(0,sin(n.t*11));P={bend:.18,arm:[-1.2-.5*b,-1.2-.5*(1-b)],elbow:[-.7,-.7],out:[.05,.05]}}if(n.sayT<-.6)say(n,pick(TALK.mine,said++),1.6);armT=.45}
      else if(n.role==='away'&&n.life<7){const a=atan2(n.x-p.x,n.y-p.y);if(roam(n,n.x+sin(a)*6,n.y+cos(a)*6,4.2,dt))face=n.go}
      else{if(!n.done){n.done=true;say(n,pick(TALK.tired,said++),2.4)}face=n.d<14?atan2(dx,dy):n.h;P={arm:[-.55,-.6],elbow:[-1.75,-1.7],out:[.5,.5],bend:.1+.03*sin(n.t*4)};if(n.life>45&&n.d>30)return api.dismiss(n)}
     }else if(n.sw>0){ // the blow itself, announced by a wide swing
      n.sw-=dt;const k=1-n.sw/.62,o=k<.62?-ease(k/.62):k<.78?ease((k-.62)/.16)*2-1:1-ease((k-.78)/.22);face=n.h;fast=0
      P=law&&!n.boss?{arm:[-1.4,-1.4],elbow:[-.3,-.3],out:[-.1,-.1],bend:.35,leg:[.35,-.35],knee:[.2,.3]}:{twist:.75*o,bend:.12+.12*o,arm:[-.9-.0*o,o<0?-.4+.9*o:-1.62*o-.2],elbow:[-1.7,o<0?-1.5:-1.6+1.5*o],out:[.2,.35-.3*max(0,o)],leg:[.3,-.3],knee:[.25,.3],y:.67}
      if(!n.struck&&k>.72){n.struck=true;if(n.d<(n.boss?1.78:1.45)&&p.foot&&(!n.boss||!p.airborne&&abs(wrap(atan2(dx,dy)-n.h))<1.22))p.hit?.(n,sin(n.h),cos(n.h))}
      if(n.sw<=0){n.cool=n.boss?(n.rage?.52:.82):.75+rnd(0,.6);from(n)}
     }else if(n.boss&&p.foot&&n.d<1.5&&n.cool<=0){
      n.sw=.62;n.struck=false;n.aim=false;face=atan2(dx,dy);from(n)
     }else if(n.boss&&n.loading>0&&n.d>1.8&&!p.gone){
      // Reposition during the break instead of sprinting all the way into melee.
      face=atan2(dx,dy);fast=10
      const side=n.strafe||1,stride=(n.rage?2.15:1.45)*dt
      const h=face+side*(n.d>12?.92:n.d<5?2.05:1.43)
      const x=n.x+sin(h)*stride,y=n.y+cos(h)*stride
      if(block(x,y,.43,false,n.fz))n.strafe=-side
      else {n.x=x;n.y=y;n.fz=ground(x,y,n.fz)}
      P={bend:.13,twist:.15*side,nod:.25,arm:[-.82,-.65],elbow:[-1.2,-1.12],out:[.12,.1]}
     }else if(law&&n.aim){ // stands and takes aim, a step back if it gets too close
      face=atan2(dx,dy);fast=13;P={y:.672,bend:.05-.10*(n.kick||0),twist:0,nod:.02,leg:[.26,-.24],knee:[.16,.18],arm:[-1.4,-1.4],elbow:[-.2,-.2],out:[0,0]};if(n.d<3.2){const s=sin(n.h+PI),c=cos(n.h+PI),x=n.x+s*1.1*dt,y=n.y+c*1.1*dt;if(!block(x,y,.3,false,n.fz)){n.x=x;n.y=y}}
     }else{
      const near_=law?.95:1.1,v=law?(p.pace||4.5)*(n.boss?(n.rage?1.32:1.13):1):3.3;if(n.d>near_){const ok=p.gone?false:roam(n,p.x,p.y,min(v,1.1+n.d*1.8),dt);if(ok)face=n.go;else if(p.gone){face=atan2(dx,dy)}if(n.d>2.2&&n.sayT<-2.2&&!p.gone)say(n,pick(law?TALK.law:TALK.fight,said++),1.5);n.grab=max(0,(n.grab||0)-dt*1.5)}
      else{face=atan2(dx,dy);fast=11;P={bend:.1,arm:[-.95,-.95],elbow:[-1.75,-1.75],out:[.15,.15],leg:[.22,-.22],knee:[.18,.22],y:.675};if(law){P={bend:.2,arm:[-1.35,-1.35],elbow:[-.35,-.35],out:[-.08,-.08],leg:[.25,-.25],knee:[.2,.25]};if(p.foot&&!n.boss)p.seize?.(n,dt)}else if(n.cool<0&&p.foot){n.sw=.62;n.struck=false;from(n);if(rnd()<.6)say(n,pick(TALK.fight,said++),1)}}
      if(!law&&(n.angry<=0||n.d>11)){n.clear=n.kind==='block'?20:0;n.hp=4;if(n.kind==='guard')go(n,'walk');else go(n,rejoin(n)>3.2?'back':'walk')}
     }
    }else if(n.state==='back'){ // walks round the houses back to the road
     if(roam(n,n.back[0],n.back[1],1.7,dt))face=n.go;if(hypot(n.x-n.back[0],n.y-n.back[1])<3.2||n.t>16){rejoin(n);go(n,'walk')}
    }else if(n.state==='fly'){
     const b=tumble(n,dt,env);if(b>3.4&&n.t>.12){if(p.thump&&(n.thT||0)<n.t){n.thT=n.t+.16;p.thump(n,min(1,b/11))}}
     if(n.rag.rest>.3||n.t>5){go(n,'down');n.thT=0}
    }else if(n.state==='down'){
     if(n.t<1.6||n.rag.fast>.4)tumble(n,dt,env);if(!n.outAt&&n.t>(n.rag.power>1.5?1.5:.75)&&n.rag.fast<.8){ // gets up where there is room
      const w=lying(n);from(n);n.lie=w.up;n.fz=ground(n.x,n.y,n.fz||0);n.h=w.up?w.head+PI:w.head;const O=n.outer,q=O.quaternion.clone();O.rotation.set(0,PI-n.h,0);O.quaternion.setFromEuler(O.rotation);n.from.hips.premultiply(q.premultiply(O.quaternion.clone().invert()));n.spot=[n.x,n.y];n.perch=max(0,(block.rest?.(n.x,n.y,1)??-9)-ground(n.x,n.y,n.fz));if(n.perch||block(n.x,n.y,.3,false,n.fz)){let f=null;const free=(x,y)=>!block(x,y,.3,false,n.fz)&&!((block.rest?.(x,y,1)??-9)>.12);for(let r=.2;r<4.2&&!f;r+=.2)for(let j=0;j<16&&!f;j++){const x=n.x+r*sin(j*.3927),y=n.y+r*cos(j*.3927);if(free(x,y))f=[x,y]}if(f)n.spot=f}
      go(n,'up')}
    }else if(n.state==='up'){
     {const k=1-exp(-(n.perch?2.2+4*n.t:4)*dt);n.x=lerp(n.x,n.spot[0],k);n.y=lerp(n.y,n.spot[1],k);n.z=n.perch?max(0,(block.rest?.(n.x,n.y,1)??-9)-ground(n.x,n.y,n.fz)):0;n.z=n.z_=lerp(n.z_??n.perch,n.z,1-exp(-12*dt))}face=n.h;fast=0
     if(n.t>1.25){n.z=0;n.z_=undefined;settle(n)}
    }
    // ---- drawn
    const v=hypot(n.x-mx,n.y-my)/max(dt,.001);if(fast)n.h+=wrap(face-n.h)*(1-exp(-fast*dt))
    if(n.state!=='walk')n.carry(false);if(n.state==='fly'||n.state==='down'&&n.rag){drape(n,max(ground(n.x,n.y,n.fz||0),block.rest?.(n.x,n.y,n.outer.position.y+.6)??-9))}
    else{
     n.outer.position.set(n.x,ground(n.x,n.y,n.kind==='extra'||n.state!=='walk'?n.fz:undefined)+n.z,-n.y);n.outer.rotation.set(0,PI-n.h,0)
     if(n.state==='up'){ // rolls onto hands and feet, then straightens
      const k=n.t/1.25,a=ease(k/.5),b=ease((k-.45)/.55);if(k<.5||!n.crouch){pose(n,n.lie?{y:.30,pitch:-.15,bend:.7,nod:.2,leg:[-1.5,-1.75],knee:[2.2,1.7],arm:[.55,.6],elbow:[-.2,-.2],out:[.35,.35]}:{y:.42,pitch:.55,bend:.65,nod:-.3,leg:[-1.75,-1.1],knee:[1.95,2.1],arm:[-1.15,-1.1],elbow:[-.1,-.1],out:[.12,.12]});mix(n,n.from,a);n.crouch=false}
      if(k>=.45){if(!n.crouch){take(n,n.from);n.crouch=true}pose(n,{bend:.22*(1-b),nod:.2*sin(k*9)*(1-b)});mix(n,n.from,b)}
     }else{
      n.gait=damp(n.gait,min(1,v/1.1),9,dt);n.arm=damp(n.arm,armT,8,dt);const r=clamp((v-1.9)/2.6,0,1);n.rk_=damp(n.rk_||0,r,6,dt);const R=n.rk_,wide=lerp(.44,n.L.face==='t1'?.54:.82,R),A=wide*n.gait;n.step+=min(17,v*PI/(1.34*sin(wide)*n.rl*n.size))*dt
      if(n.bike?.visible)cycle(n,v,dt)
      else{const f=[n.step,n.step+PI].map(a=>({x:A*sin(a)-.12*R*n.gait,k:(.1+max(0,-cos(a))*lerp(.72,1.55,R))*n.gait})),len=f.map(o=>.335*cos(o.x)+.335*cos(o.x+o.k)),y=max(...len)+.03+.045*R*abs(cos(n.step))*n.gait,wv=n.wave>0,calm=n.state==='walk'&&!P&&!(n.run>0)&&n.arm<.05&&!n.angry&&!(n.sw>0),o={y,leg:f.map(o=>o.x),knee:f.map(o=>o.k),bend:.03*n.gait+.2*R,twist:-.12*sin(n.step)*n.gait*(1+R),nod:-.12*R,arm:[0,1].map(j=>(j?1:-1)*A*.85*sin(n.step)-.1*n.arm),elbow:[0,1].map(()=>-.16-.16*n.gait-1.25*R),out:[0,1].map(()=>.06+.06*R+1.34*n.arm+.05*sin(n.t*2)*n.arm),fold:[0,0]}
       if(n.phone&&n.state==='walk'&&!n.run&&!P){o.arm[1]=-.62;o.elbow[1]=-1.35;o.out[1]=-.12;o.nod=.32}
       if(wv&&n.L.build!=='guard'){o.arm[0]=-2.95;o.elbow[0]=-.16;o.out[0]=.72+.20*sin(n.t*9)}
       if(P){for(const k in P)o[k]=P[k];if(P.y===undefined&&P.leg===undefined)o.y=y}
       const carry=n.carry(calm);if(carry){o.twist*=.3;o.nod*=.5}pose(n,o);if(carry)hold(n);if(n.aim&&n.state==='chase')hold(n,'gun');if(wv&&n.L.build==='guard')hold(n,'salute')}
      if(n.mixT<1){n.mixT=min(1,n.mixT+dt*(n.state==='reel'?16:6.5));mix(n,n.from,ease(n.mixT))}
     }
    }
    if(n.d<26&&n.L.head)live(n,n.t+n.id*3.3,{talk:n.sayT>0&&n.sayT<9?1:0,glee:n.laugh>0||n.cheer>0||n.wave>0&&n.state==='walk',shut:n.state==='fly'||n.state==='down'||n.state==='reel',wow:n.run>0||n.duck>0||n.filmT>0})
    const top=n.hips.position.y*n.size,low=n.state==='fly'||n.state==='down'||n.state==='up'?clamp(1.2-top*1.4,0,1):n.duck>0?.4:0,stars=n.state==='down'||n.state==='up'&&n.t<.8||n.state==='fly'&&n.rag.rest>0
    n.bubble.visible=n.sayT>0&&!p.hush;if(n.bubble.visible){n.bubble.position.set(0,top+(n.tall-n.build.HIP*n.size)*lerp(1.12,.80,low)+.20+(n.bike?.visible?.08:0)+.02*sin(n.t*4),0);n.bubble.material.opacity=min(1,n.sayT*5)}
    if(stars)n.head.getWorldPosition(tmpV),n.outer.worldToLocal(tmpV)
    n.stars.forEach((q,j)=>{q.visible=stars;if(stars){const a=n.t*4+j*2.09,R=.12+n.build.headR*n.size;q.position.set(tmpV.x+R*cos(a),tmpV.y+(n.build.tall-n.build.NECK)*n.size+.05+.05*sin(a*2),tmpV.z+R*sin(a))}})
    n.mesh.castShadow=n.d<(mobile?17:29);n.away(n.d>(n.far_?(mobile?6:9):(mobile?8:12)))
   })
  }}
 const tmpV=V(),t1=V(),t2=V(),qi=new T.Quaternion()
 /** hands on the bars, feet on the pedals; lengths of the bicycle in units of the rider */
 function cycle(n,v,dt){
  n.carry(false);n.roll+=v*dt/.25;if(v>.3)n.crank+=clamp(v*1.5,2,11)*dt;const W=wrap(n.h-(n.h_??n.h))/max(dt,.001);n.h_=n.h;n.lean_=damp(n.lean_||0,clamp(-W*v*.055,-.32,.32),6,dt);n.outer.rotation.z=n.lean_;n.bike.userData.set(n.crank,n.roll,clamp(-W*.3,-.4,.4),false)
  const b=n.build,q=BIKE/n.size,bend=.42,hz=-.155*q,hy=.655*q+.045;pose(n,{y:hy/n.rl,z:hz,bend,nod:-.30})
  if(v<.35){n.legs[0].rotation.set(-.12,0,.20);n.shins[0].rotation.x=.08;n.shins[1].rotation.x=0}
  for(const i of [0,1]){const s=i?1:-1;if(v>=.35||i){const [px,py,pz]=n.bike.userData.at(s,n.crank);limb(n.legs[i],n.shins[i],b.leg[i],b.shin[i],t1.set(s*.1*q-s*b.HX,py*q+.055-hy,pz*q-.02-hz),t2.set(s*.05,.35,1))}
   // the grip as seen from the bent chest
   t1.set(s*.33*q,.985*q-hy,.335*q-hz);t1.y-=b.SPINE-b.HIP;t1.applyQuaternion(qi.copy(n.spine.quaternion).invert());t1.sub(t2.set(s*b.SX,b.SHO-b.SPINE,0));limb(n.arms[i],n.fore[i],b.arm[i],b.fore[i],t1,t2.set(s*.7,-.7,-.35))}
 }
 return api
}
let hits_=null
