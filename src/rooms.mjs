// Floor plans. plan(R) gets the clear rectangle a..b x 0..D, storey height H, storey count n and the kind of house; it returns
// {ground, upper, stairs, cap}: drawings for the entrance storey, for the ones above, for the flights between them and for the top landing.
import {Layout} from './layout.mjs'
const {PI,sin,cos,abs,max,min,ceil,floor,round,hypot}=Math
const T=.22
const dice=s=>()=>(s=(s*16807+11)%2147483647)/2147483647
/** windows between the partitions of an outside wall */
function panes(from,to,cuts,{w=1.9,lo=.95,hi=2.75,gap=.8}={}){const L=[],c=[from,...cuts.filter(q=>q>from+.4&&q<to-.4).sort((a,b)=>a-b),to];for(let i=0;i+1<c.length;i++){const l=c[i+1]-c[i]-.5,n=floor((l+gap)/(w+gap));for(let j=0;j<n;j++){const m=c[i]+.25+l*(j+.5)/n;L.push({a:m-w/2,b:m+w/2,lo,hi,t:'win'})}}return L}
const gaps=(L,D)=>[...L.filter(o=>!D.some(d=>o.a<d.b+.15&&o.b>d.a-.15)),...D]
/** the four outside walls of one storey */
function shell(l,R,z0,{ground=false,cuts=[],side=[],back=cuts,win={},wins={},h=R.H-.26,no=[],bare={},openFront=false}={}){
 const D=s=>ground?R.doors.filter(d=>d.side===s).map(d=>({a:d.at-d.w/2,b:d.at+d.w/2,hi:min(2.75,h-.2),t:'gap'})):[]
 const v=(s,f,t,c)=>no.includes(s)?D(s):gaps(panes(f,t,c,{...win,...(wins[s]||{})}).filter(o=>!bare[s]?.some(([p,q])=>o.a<q&&o.b>p)),D(s)),o={t:T,z:z0}
 if(!openFront)l.wall('u',T/2,R.a,R.b,h,{...o,inn:1,open:v('front',R.a+T,R.b-T,cuts)});l.wall('u',R.D-T/2,R.a,R.b,h,{...o,inn:-1,open:v('back',R.a+T,R.b-T,back)})
 l.wall('v',R.a+T/2,T,R.D-T,h,{...o,inn:1,open:v('left',T,R.D-T,side)});l.wall('v',R.b-T/2,T,R.D-T,h,{...o,inn:-1,open:v('right',T,R.D-T,side)})
 if(ground&&R.up)for(const d of R.doors){const q=d.w/2+.1,V=v=>R.D-v;l.box(d.at,V(-1.28),-1,2*q,.1,3.6,'dark');for(const s of [-1,1])l.box(d.at+s*q,V(-.62),-1,.08,1.3,3.6,'soft');l.box(d.at,V(-.62),2.55,2*q,1.4,.08,'white');for(let i=0;i<4;i++)l.box(d.at,V(-.2-i*.3),-.17*i-.3,2*q,.3,.3,'stone');l.lamp(d.at,V(-.7),2.55,.9,.25);l.box(d.at,V(T+.03),2.78,1.5,.05,.28,'dark');l.say('楼梯间　下楼',d.at,V(T+.06),2.83,.17,{col:'paper'})}
 else if(ground)for(const d of R.doors){const s=d.side==='front'||d.side==='back',w=d.w/2-.04,c=d.side==='front'?.1:d.side==='back'?R.D-.1:d.side==='left'?R.a+.1:R.b-.1,H=min(2.75,h-.2)
  for(const e of [-1,1])s?(l.glass(d.at+e*w,c+(d.side==='front'?.62:-.62),.05,.02,1.1,H-.4),l.box(d.at+e*w,c+(d.side==='front'?.06:-.06),0,.06,.06,H,'rail'),l.box(d.at+e*w,c+(d.side==='front'?1.2:-1.2),0,.05,.05,H-.35,'rail'),l.solid(d.at+e*w,c+(d.side==='front'?.62:-.62),.05,1.2,0,H)):(l.glass(c+(d.side==='left'?.62:-.62),d.at+e*w,.05,1.1,.02,H-.4),l.solid(c+(d.side==='left'?.62:-.62),d.at+e*w,1.2,.05,0,H))
  s?l.box(d.at,c,H-.06,d.w,.24,.08,'rail'):l.box(c,d.at,H-.06,.24,d.w,.08,'rail');if(s)l.box(d.at,c+(d.side==='front'?1.0:-1.0),0,min(d.w-.4,2.4),1.2,.012,'dark')}
}
const lamps=(l,u0,v0,u1,v1,z,du=2.6,dv=2.4)=>{const n=max(1,round((u1-u0)/du)),m=max(1,round((v1-v0)/dv));for(let i=0;i<n;i++)for(let j=0;j<m;j++)l.lamp(u0+(u1-u0)*(i+.5)/n,v0+(v1-v0)*(j+.5)/m,z-.06)}
// ---- stairs in a well: two flights side by side, landing at the far end. q: left edge, front edge, width, depth
function well(R,q){const N=ceil(R.H/2/.165),d0=1.3,land=1.35,run=q.d-d0-land;return {...q,N,run,v1:q.v+d0,v2:q.v+d0+run,hole:[q.u,q.v+d0,q.u+q.w,q.v+q.d]}}
function flights(R,q,first){const l=new Layout,m=q.u+q.w/2,h=R.H/2;l.flight(q.u,m-.07,q.v1,q.run,q.N,0,h,1,first);l.floor(q.u,q.v2,q.u+q.w,q.v+q.d,h,.2,'stone',0);l.flight(m+.07,q.u+q.w,q.v2,q.run,q.N,h,R.H,-1)
 for(const [s,z0,z1,a,b] of [[-1,0,h,q.v1,q.v2],[1,h,R.H,q.v2,q.v1]]){l.bar([m+s*.05,a,z0+.98],[m+s*.05,b,z1+.98],.03,'wood',6);const n=q.N*2;for(let i=0;i<=n;i++){const v=a+(b-a)*i/n,z=z0+(z1-z0)*i/n;l.box(m+s*.05,v,z,.018,.018,.98,'steel')}}
 l.box(m,q.v2-.02,0,.14,.1,h+1.02,'soft');l.solid(m,(q.v1+q.v2)/2,.1,q.run,0,R.H+.9);return l}
/** ceiling plate; keeps clear of the slab above */
function lid(l,R,hole){const m=l.decks.length,k=l.low.length,z=R.H-.226;if(hole){const [a,b,c,d]=hole;for(const r of [[R.a,0,R.b,b],[R.a,d,R.b,R.D],[R.a,b,a,d],[c,b,R.b,d]])if(r[2]-r[0]>.02&&r[3]-r[1]>.02)l.floor(...r,z,.034,'white',0)}else l.floor(R.a,0,R.b,R.D,z,.034,'white',0);l.decks.length=m;l.low.length=k}
function cap(R,q){const l=new Layout;{const [a,b,c,d]=q.hole;l.box((a+c)/2,(b+d)/2,R.H-.258,c-a+.1,d-b+.1,.03,'white')}l.rail(q.u,q.v1-.04,q.u+q.w/2,q.v1-.04);return l}
// ---- what stands in a room. r: {u0,v0,u1,v1,z,H, out: +1 window side is at v1, -1 at v0, no}
const FILL={
 store(l,r){for(let i=0;i<3;i++)l.put('cabinet',r.u0+.6+i*.0,r.out>0?r.v1-.5-i*1.05:r.v0+.5+i*1.05,PI/2,r.z)},
 class(l,r,d){const w=r.u1-r.u0,D=r.v1-r.v0,z=r.z,s=r.flip?-1:1,x=q=>s>0?r.u0+q:r.u1-q,a=s>0?PI*1.5:PI/2,vm=(r.v0+r.v1)/2
  l.box(x(.03),vm,z+.95,.05,min(4.2,D-2.2),1.2,'board');l.box(x(.05),vm,z+.9,.1,min(4.2,D-2.2)+.1,.04,'soft');l.box(x(.05),vm,z+2.15,.07,min(4.2,D-2.2)+.1,.04,'soft');l.box(x(.12),vm+(r.out>0?.7:-.7),z+2.5,.12,2.2,.1,'white');if(r.H>3.1)l.put('clock',x(.012),vm,s*PI/2,z+2.86)
  l.floor(min(x(0),x(1.7)),r.v0+.9,max(x(0),x(1.7)),r.v1-.9,z+.13,.13,'stone',0);l.put('lectern',x(1.15),vm-(r.out>0?1.4:-1.4)*min(1,D/7),a+PI,z+.13)
  const nx=max(1,floor((w-3.3)/.98)),ny=max(1,floor((D-.9)/1.95)),py=(D-.5)/ny;for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const v=r.v0+.25+py*(j+.5),u=x(3.1+i*.98);l.put('desk2',u,v,a,z);if(d()<.035)l.folk.push([u+s*.42,v+(d()<.5?-.28:.28),s>0?-PI/2:PI/2,floor(d()*9),true,z])}
  for(let j=0;j<ny;j++)l.pool(x(3.1+(nx-1)*.49),r.v0+.25+py*(j+.5),nx*.98-.2,.9,z,.13)
  {const bw=min(3.6,D-2.6),bu=x(w-.03);l.box(bu,vm,z+1.2,.04,bw,1.15,'board2');l.box(bu,vm,z+2.33,.06,bw+.1,.05,'wood');l.box(bu,vm,z+1.16,.06,bw+.1,.05,'wood');for(let i=0;i<8;i++)l.box(x(w-.06),vm-bw/2+.28+(bw-.56)*i/7,z+1.34+.38*(i%2),.02,.34,.3,['g2','g3','paper','g6','g4','cloth2'][(i*5+floor(r.u0))%6<0?0:(i*5+abs(floor(r.u0)))%6])}
  for(const p of [.3,.72])for(const q of [.28,.72])l.put('fan',r.u0+w*p,r.v0+D*q,p+q,z+r.H-.02)},
 pc(l,r){const w=r.u1-r.u0,D=r.v1-r.v0,nx=floor((w-1.2)/1.5),ny=floor((D-1.4)/1.75);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)l.put('work',r.u0+.9+i*1.5,r.v0+1.9+j*1.75,0,r.z);l.box(r.u0+.03,(r.v0+r.v1)/2,r.z+1,.05,min(3,D-2.4),1.4,'board2')},
 office(l,r,d){const w=r.u1-r.u0,D=r.v1-r.v0,z=r.z,n=max(1,floor((w-.8)/1.6)),m=max(1,floor((D-1.6)/2.3));for(let j=0;j<m;j++)for(let i=0;i<n;i++){const u=r.u0+.4+(w-.8)*(i+.5)/n,v=r.v0+(D-m*2.3)/2+2.3*j+1.55;if(abs(u-r.door)<.95&&(r.out>0?j===0:j===m-1))continue;l.put('work',u,v,0,z);l.pool(u,v-.2,1.3,1.1,z,.14);if(d()<.12)l.folk.push([u-.1,v-.78,PI,floor(d()*9),true,z+.1])}l.put('cabinet',r.u1-.3,r.out>0?r.v1-.75:r.v0+.75,-PI/2,z);l.put('plant',r.u0+.4,r.out>0?r.v1-.45:r.v0+.45,0,z)},
 dorm(l,r){const z=r.z,o=r.out>0,v0=r.v0,v1=r.v1,D=v1-v0;const n=D>4.9?2:1;for(const s of [-1,1])for(let i=0;i<n;i++){const v=(o?v1-1.25-i*2.15:v0+1.25+i*2.15);l.put(['loft','loft2','loft3','loft4'][(i+(s>0?2:0)+abs(round(r.u0*1.7)))%4],s<0?r.u0+.52:r.u1-.52,v,s<0?PI/2:-PI/2,z);l.pool(s<0?r.u0+.5:r.u1-.5,v,.9,2,z,.16);l.put('chair',s<0?r.u0+1.22:r.u1-1.22,v+.25,s<0?PI/2:-PI/2,z)}},
 hotel(l,r){l.box((r.u0+r.u1)/2,(r.v0+r.v1)/2,r.z,r.u1-r.u0,r.v1-r.v0,.008,'rug',14);const o=r.out>0,z=r.z,m=(r.v0+r.v1)/2+(o?.6:-.6);l.put('bed',r.u0+1.2,m,PI/2,z);l.put('cabinet',r.u1-.3,m+(o?-1.4:1.4),-PI/2,z);l.put('sofa',(r.u0+r.u1)/2+.4,o?r.v1-.6:r.v0+.6,o?0:PI,z);l.box(r.u1-.05,m,z+1.1,.06,1.3,.75,'black');l.mass(r.u1-.25,m,z,.4,1.6,.5,'wood')},
 piano(l,r){l.box((r.u0+r.u1)/2,(r.v0+r.v1)/2,r.z,r.u1-r.u0,r.v1-r.v0,.008,'wood',16);const o=r.out>0;l.put('piano',(r.u0+r.u1)/2+.3,o?r.v1-.6:r.v0+.6,o?0:PI,r.z);l.box(r.u0+.03,(r.v0+r.v1)/2,r.z+.9,.03,min(1.6,r.v1-r.v0-1),1.2,'screen')},
 lab(l,r){const w=r.u1-r.u0,n=floor((w-1)/3.2);for(let i=0;i<n;i++)for(const s of [.32,.7]){const u=r.u0+.5+(w-1)*(i+.5)/n,v=r.v0+(r.v1-r.v0)*s;l.mass(u,v,r.z,2.6,.8,.82,'labside');l.box(u,v,r.z+.82,2.7,.9,.05,'labtop');l.box(u,v,r.z+.87,2.2,.08,.45,'labtop');for(const q of [-.8,.1])l.box(u+q,v-.22,r.z+.87,.42,.3,.2,'cab').box(u+q-.05,v-.375,r.z+.92,.24,.01,.1,'screen');l.pool(u,v,2.6,.9,r.z);for(const q of [-.7,.7])l.put('stool',u+q,v-.7,0,r.z)}},
 dance(l,r){l.box((r.u0+r.u1)/2,(r.v0+r.v1)/2,r.z,r.u1-r.u0,r.v1-r.v0,.008,'wood',16);const v=r.out>0?r.v0+.03:r.v1-.03;l.box(r.u1-.03,(r.v0+r.v1)/2,r.z+.2,.03,r.v1-r.v0-.8,2.1,'steel');l.bar([r.u0+.4,r.out>0?r.v1-.3:r.v0+.3,r.z+1],[r.u1-.5,r.out>0?r.v1-.3:r.v0+.3,r.z+1],.025,'wood');void v}}
const NAMES={class:'教室',pc:'机房',office:'办公室',lab:'实验室',dance:'舞蹈室',piano:'琴房',hotel:'客房',dorm:''}
/** corridor house: entrance hall with the stair well, rooms on one or both sides of a corridor */
function corridor(R,o){
 // numbers differ from storey to storey, everything else upstairs is one drawing used again
 const first=R.up?2:1,marks=[],mark=(l,k,t,...at)=>k?marks.push([t,at]):l.say(t(0),...at)
 const {a,b,D,H,n}=R,d=dice(R.seed+3),C=o.corr||2.6,dbl=!R.up&&D>=(o.dbl||15.2),c0=dbl?(D-C)/2:T,c1=c0+C,hw=min(o.hall||9,(b-a)*.6),h0=max(a+T,min(-hw/2,b-T-hw)),h1=h0+hw,ch=H-.26
 const depth=min(6.3,max(4.9,D-T-c1)),W=well(R,{u:h0+.09,v:c1,w:3.5,d:min(depth,D-T-c1)}),cw=h0+.09+3.5
 const rows=[...(dbl?[{v0:T,v1:c0,out:-1}]:[]),{v0:c1,v1:D-T,out:1}],segs=[[a+T,h0],[h1,b-T]]
 const rooms=[];for(const r of rows)for(const [s,e] of segs){const l=e-s;if(l<2.2)continue;const k=max(1,round(l/o.room));for(let i=0;i<k;i++)rooms.push({...r,u0:s+l*i/k,u1:s+l*(i+1)/k,first:i===0,last:i===k-1})}
 const cuts=[...new Set(rooms.filter(r=>!dbl||r.out>0).flatMap(r=>[r.u0,r.u1]))],front=dbl?[...new Set(rooms.filter(r=>r.out<0).flatMap(r=>[r.u0,r.u1]))]:[]
 function storey(k,m){ // m: how the storey is furnished
  const l=new Layout,g=k===0,bare={left:[],right:[]};rooms.forEach((r,i)=>{const w=r.u1-r.u0-.18,t=o.type(i+1,k,R);if(w<2.5||w<5.2&&['class','pc','lab'].includes(t)||!['class','pc','dance','piano','hotel'].includes(t))return;if(abs(r.u0-(a+T))<.1)bare.left.push([r.v0,r.v1]);if(abs(r.u1-(b-T))<.1)bare.right.push([r.v0,r.v1])})   // no windows behind blackboards, mirrors and screens
  l.slab(a,0,b,D,0,g?null:W.hole,'floor',15);shell(l,R,0,{bare,ground:g,cuts:dbl?[...front,h0,h1]:[],back:[...cuts,cw,h1],side:dbl?[c0,c1]:[c1],win:o.win,wins:dbl?{}:{front:{lo:.95,hi:min(2.8,ch-.4),w:2.4}}})
  lid(l,R,n>1&&W.hole)
  let no=0;for(const r of rooms){const cv=r.out>0?c1:c0,s=r.out,q=[],u0=r.u0+.09,u1=r.u1-.09,w=u1-u0,num=++no,open=o.open(no,k,d),type=w<2.5?'store':w<5.2&&['class','pc','lab'].includes(o.type(no,k,R))?'office':o.type(no,k,R),dv=1.12,at=r.last&&!r.first?u1-1.5:u0+.45
   q.push({a:at,b:at+dv,t:open?'door':'shut',s,hinge:at<(u0+u1)/2?-1:1});if(o.two&&w>7){const x=at<(u0+u1)/2?u1-1.5:u0+.45;q.push({a:x,b:x+dv,t:'shut'})}
   if(o.strip&&w>5)q.push({a:u0+1.9,b:u1-1.9,lo:1.25,hi:2.5,t:'glass'})
   l.wall('u',cv,r.u0,r.u1,ch,{t:.16,open:q});if(!r.last||abs(r.u1-(b-T))>.1)l.wall('v',r.u1,min(cv,r.out>0?r.v1:r.v0),max(cv,r.out>0?r.v1:r.v0),ch,{t:.16});if(r.first&&abs(r.u0-(a+T))>.1)l.wall('v',r.u0,min(cv,r.out>0?r.v1:r.v0),max(cv,r.out>0?r.v1:r.v0),ch,{t:.16})
   const f=s>0?0:PI,p=cv-s*.1;l.box(at+dv+.32,p,1.55,.34,.02,.2,'dark');mark(l,k,K=>String((K+first)*100+num),at+dv+.32,p-s*.013,1.59,.13,{a:f,col:'paper'});if(NAMES[type]&&open)l.say(NAMES[type],at+dv+.32,p-s*.005,1.36,.1,{a:f})
   const e={u0,u1,v0:min(cv,r.out>0?r.v1:r.v0)+.09,v1:max(cv,r.out>0?r.v1:r.v0)-(r.out>0?0:0)-.02,z:0,H:ch,out:s,flip:at>(u0+u1)/2,door:at+dv/2};if(s<0)e.v1-=.07
   l.shade(e.u0,e.v0,e.u1,e.v1,0,ch);{FILL[type](l,e,d);lamps(l,e.u0,e.v0,e.u1,e.v1,ch)}}
  // corridor, hall, well
  l.shade(a+T,c0+(dbl?.09:0),h0,c1-.09,0,ch);l.shade(h1,c0+(dbl?.09:0),b-T,c1-.09,0,ch);const v0=dbl?T:T;l.shade(h0+.09,v0,h1-.09,c1-.09,0,ch,.8)
  lamps(l,a+T,c0,h0,c1,ch,3.6,9);lamps(l,h1,c0,b-T,c1,ch,3.6,9);lamps(l,h0,v0,h1,c1,ch,3,2.6)
  if(dbl){for(const x of [h0,h1])if(!rooms.some(r=>r.out<0&&(abs(r.u0-x)<.05||abs(r.u1-x)<.05)))l.wall('v',x,T,c0,ch,{t:.16})}
  l.wall('v',cw+.02,c1,D-T,ch,{t:.16});if(!rooms.some(r=>r.out>0&&abs(r.u1-h0)<.05))l.wall('v',h0,c1,D-T,ch,{t:.16})
  // the rest of the hall behind the corridor: wash rooms
  const wa=cw+.1,wb=h1,wm=(wa+wb)/2,deep=g&&!dbl;if(deep){l.shade(wa,c1-.09,wb-.09,D-T,0,ch,.8);lamps(l,wa,c1,wb,D-T,ch,2.7,2.6);if(!rooms.some(r=>r.out>0&&abs(r.u0-h1)<.05))l.wall('v',h1,c1,D-T,ch,{t:.16})}else if(wb-wa>2){l.wall('u',c1,wa,wb,ch,{t:.16,open:[{a:wm-1.15,b:wm-.3,t:'shut'},{a:wm+.3,b:wm+1.15,t:'shut'}]});if(!rooms.some(r=>r.out>0&&abs(r.u0-h1)<.05))l.wall('v',h1,c1,D-T,ch,{t:.16});l.box(wm,c1-.1,2.32,.95,.03,.24,'dark');l.say('洗手间',wm,c1-.118,2.37,.14,{col:'paper'})}
  if(W.v+W.d<D-T-.1)l.wall('u',W.v+W.d+.08,h0,cw,ch,{t:.16})
  if(b-T-h1>2)l.put('fire',h1+.75,c1-.2,0,0);if(h0-a-T>2)l.put('bin',h0-.7,c1-.32,0,0);l.box(W.u+W.w/2,c1+.03,2.55,1.0,.04,.26,'dark');mark(l,k,K=>(K+first)+'楼',W.u+W.w/2,c1,2.6,.17,{col:'paper'})
  if(g)o.lobby?.(l,{h0,h1,c0,c1,dbl,W,R,ch,d});else{l.put('bench',h1-1.65,T+.5,PI,0);l.put('plant',h1-.4,T+.45);l.put('plant',h0+.5,T+.45)}
  for(let i=0;i<(m||3);i++){const u=a+1+(b-a-2)*d(),v=c0+(dbl?.45:.4);if(dbl&&(C<2.5||rooms.some(r=>r.out<0&&[r.u0,r.u1].some(x=>abs(u-x)<2.4)||r.out>0&&abs(u-r.u0)<1.6)))continue;if(abs(u)>2.4&&!l.low.some(s=>s.lo<1.2&&s.hi>.2&&s.q[0][0]-.5<u&&s.q[2][0]+.5>u&&min(s.q[0][1],s.q[2][1])-.45<v&&max(s.q[0][1],s.q[2][1])+.45>v))l.folk.push([u,v,d()*6.28,floor(d()*9),false])}
  return l}
 // Open landing on the observation floor. Keep the same stair void and stair cap.
 let deck=null
 if(R.deck){
  const l=deck=new Layout()
  l.slab(a,0,b,D,0,W.hole,'floor',15)
  shell(l,R,0,{openFront:true,win:{w:3.35,gap:.28,lo:.46,hi:ch-.25}})
  // The lake side is a covered lookout, with a guardrail and solid piers.
  l.rail(a,.12,b,.12,0,1.16)
  l.solid((a+b)/2,.12,b-a,.20,0,ch)
  l.box((a+b)/2,.12,ch-.16,b-a,.37,.32,'stone')
  for(let j=0;j<=5;j++){
   const x=a+.18+(b-a-.36)*j/5
   l.box(x,.17,0,.36,.36,ch,'stone')
   l.box(x,.17,0,.48,.48,.34,'dark')
   l.solid(x,.17,.48,.48,0,ch)
  }
  lid(l,R,W.hole);l.shade(a+T,T,b-T,D-T,0,ch,.58)
  lamps(l,a+.9,.7,b-.9,D-.7,ch,4.4,5.1)
  for(const u of [a+2.2,b-2.2]){
   for(const v of [D*.33,D*.66])l.put('bench',u,v,u<0?-PI/2:PI/2,0)
   l.put('plant',u,1.5);l.put('plant',u,D-1.4)
  }
  // A low parapet follows the opening, leaving the last flight clear.
  const [x,y,r,t]=W.hole
  l.rail(x,y,x,t);l.rail(r,y,r,t);l.rail(x,t,r,t)
  l.box(x-.1,y,0,.32,.26,2.65,'stone')
  l.box(x-.1,y-.145,1.8,.72,.08,.44,'dark')
  l.say('23 楼',x-.1,y-.2,1.8,.18,{col:'paper'})
 }
 return {deck,ground:storey(0),upper:n>1?storey(1):null,marks,stairs:n>1?[flights(R,W,true),flights(R,W,false)]:null,cap:n>1?cap(R,W):null,well:W}
}
const title=(l,R,u,v,z,size=.55,a=0,col='deep')=>{const s=R.title||R.name;l.say(s,u,v,z,min(size,(R.wide||8)/s.length/1.08),{f:'x',a,col})}
const KIND={
 teaching:{maxW:58,maxD:21,minD:8.8,H:3.72,max:6,make:R=>{const p=R.name==='琴房';return corridor(R,{room:p?3.1:9.3,strip:!p,two:!p,hall:p?8:9,open:(i,k)=>p||i%2===1||i<3,type:(i,k)=>p?'piano':(R.lab&&i%3===0?'lab':i%6===5?'pc':'class'),lobby(l,q){
  const {h0,h1,c0,c1,dbl}=q;if(dbl){l.put('bench',h0+.45,c0/2+1.2,PI/2);l.put('bench',h1-.45,c0/2+1.2,-PI/2);l.put('plant',h0+.5,c0-.7);l.put('plant',h1-.5,c0-.7);l.box(h1-.12,c0/2,1.1,.05,min(3,c0-2.4),1.3,'board2');l.box(h0+.12,c0/2,1.1,.05,min(3,c0-2.4),1.3,'board2');for(let i=0;i<4;i++)for(const s of [0,1])l.box((s?h1-.16:h0+.16),c0/2-1+.62*i,1.25+.1*(i%2),.02,.42,.6,['paper','g2','sky','cloth2'][(i+s)%4])}
  if(dbl)title(l,{...R,wide:4.4},(q.W.u+q.W.w+h1)/2+.05,c1-.1,2.72,.42);else{const m=(q.W.u+q.W.w+h1)/2+.1,v=R.D-T-.02;if(!R.up){l.box(m,v,1.15,4.2,.05,1.7,'dado');l.box(m,v,2.84,4.3,.07,.05,'dline');l.box(m,v,1.12,4.3,.07,.05,'dline');title(l,{...R,wide:3.6},m,v-.04,2.15,.4);for(let i=0;i<5;i++)l.box(m-1.6+i*.8,v-.04,1.3,.56,.02,.72,'paper');for(let i=0;i<5;i++)l.box(m-1.6+i*.8,v-.055,1.6,.44,.01,.34,['sky','grass','sun','g6','b2'][i])}else{l.box(h1-.11,R.D-4.6,1.3,.05,3.4,1.3,'dado');title(l,{...R,wide:3},h1-.15,R.D-4.6,2.1,.36,-PI/2);for(let i=0;i<4;i++)l.box(h1-.15,R.D-5.8+i*.8,1.4,.02,.56,.62,'paper').box(h1-.165,R.D-5.8+i*.8,1.62,.01,.44,.3,['sky','grass','sun','g6'][i])}l.put('bench',h1-.4,R.D-3.4,-PI/2);l.put('plant',h1-.45,R.D-1.0)};l.folk.push([h1-1.3,c0+(dbl?-.9:1.3),2.6,4,false])}})}},
 dorm:{maxW:52,maxD:19,minD:9.2,H:3.3,max:6,make:R=>corridor(R,{room:3.6,corr:2.1,dbl:13.4,hall:7.6,open:(i,k)=>i%2===1,type:()=>'dorm',win:{w:1.5,lo:.9,hi:2.5},lobby(l,q){const {h0,h1,c0,c1,dbl,W}=q,v=dbl?c0-1.1:c1-.6;if(dbl){l.put('guard',h1-1.2,2.6,-PI/2);l.folk.push([h1-.5,2.6,-PI/2,2,false]);l.put('vend',h0+.75,2.2,PI/2);l.put('vend',h0+.75,3.4,PI/2);for(const u of [-1.5,-.5,.5,1.5])l.put('gate',(h0+h1)/2+u*1.0,c0-.9);l.solid((h0+h1)/2-2.5,c0-.9,1.8,.1,0,1);l.box((h0+h1)/2-2.55,c0-.9,.1,1.75,.04,.85,'steel')}else l.put('vend',h0+.8,T+.55,PI)
  title(l,{...R,wide:3.4},(W.u+W.w+h1)/2,dbl?c1-.1:R.D-T-.03,dbl?2.64:2.4,.34);if(!dbl){l.put('guard',h1-.85,c1+2.2,-PI/2);l.folk.push([h1-.24,c1+2.2,-PI/2,2,false]);l.put('washer',h1-.45,R.D-.7);l.put('washer',h1-1.1,R.D-.7)}l.box(h1-.11,c1-2.5+v*0,1.1,.03,1.2,1.0,'board2');for(let i=0;i<4;i++)l.box(h1-.13,c1-2.93+.29*i,1.2+.3*(i%2),.02,.24,.32,['paper','g2','sky','g6'][i])}})},
 hotel:{maxW:50,maxD:19,minD:9.2,H:3.5,max:6,make:R=>corridor(R,{room:4.2,corr:2.2,hall:13,open:(i,k)=>i%2===1,type:()=>'hotel',lobby(l,q){const {h0,h1,c0,c1,dbl}=q;l.put('desk',h1-2.4,dbl?c0*.45:1.2,-PI/2);l.folk.push([h1-1.7,dbl?c0*.45:1.2,-PI/2,3,false]);if(dbl){l.put('sofa',h0+1.2,2.2,PI/2);l.put('sofa',h0+3.6,2.2,-PI/2);l.put('tea',h0+2.4,2.2,PI/2);l.put('plant',h0+.5,4)}title(l,{...R,wide:5},(q.W.u+q.W.w+h1)/2,dbl?c1-.1:R.D-T-.03,dbl?2.68:2.4,.5)}})},
 office:{maxW:50,maxD:24,minD:9,H:3.9,max:6,make:R=>corridor(R,{room:6.2,corr:2.6,hall:14,strip:true,open:(i,k)=>i%2===1,type:(i,k)=>i%5===4?'class':'office',lobby(l,q){const {h0,h1,c0,c1,dbl,W}=q,m=(h0+h1)/2;if(dbl){const du=min(m+3.4,h1-1.95);l.put('desk',du,c0-2.0,0);l.folk.push([du,c0-1.35,0,3,false]);for(const s of [-1,1]){l.mass(m+s*(q.h1-q.h0)*.3-(s>0?.4:0),1.9,0,.7,.7,q.ch,'stone');l.box(m+s*(q.h1-q.h0)*.3-(s>0?.4:0),1.9,.1,.74,.74,1.5,'dado');l.put('plant',s>0?h1-.5:h0+.5,1.2)}l.put('sofa',h0+1.0,c0-2.2,PI/2);l.put('tea',h0+2.1,c0-2.2,PI/2)}
  const u=(W.u+W.w+h1)/2+.1;title(l,{...R,wide:7},u,dbl?c1-.1:R.D-T-.03,dbl?2.8:2.3,.6);if(!dbl){l.put('desk',u,R.D-2.4);l.folk.push([u,R.D-1.7,0,3,false])}}})},
 library:{maxW:46,maxD:30,minD:16,H:4.4,max:5,make:library},canteen:{maxW:46,maxD:30,minD:13,H:4.5,max:2,make:canteen},gym:{maxW:44,maxD:46,minD:22,H:11,max:1,tall:true,make:gym},
 theatre:{maxW:28,maxD:38,minD:26,H:9.5,max:1,tall:true,make:theatre},shop:{maxW:26,maxD:20,minD:8,H:3.8,max:1,make:shop},memorial:{maxW:30,maxD:22,minD:12,H:4.6,max:3,make:memorial},
 pool:{maxW:33,maxD:20,minD:12,H:6,max:1,make:open},lodge:{maxW:6,maxD:5,minD:3.6,H:3,max:1,make:open},activity:{maxW:32,maxD:24,minD:10,H:4.2,max:2,make:activity},workshop:{maxW:50,maxD:28,minD:14,H:8,max:1,tall:true,make:workshop}}
const frame=(R,cols=[])=>{const l=new Layout;l.R=R;return l}
function open(R,k,o={}){ // one big storey
 const l=new Layout,{a,b,D,H}=R,ch=H-.26;l.slab(a,0,b,D,0,o.hole,o.col||'floor',o.k??15);shell(l,R,0,{ground:k===0,win:{w:2.6,lo:.5,hi:ch-.55,gap:.7},...o});lid(l,R,R.Q&&(R.n>1)&&R.Q.hole);if(!o.dark)l.shade(a+T,T,b-T,D-T,0,ch,.8);return [l,ch]}
const pillars=(l,R,ch,su,sv,r=.32,skip=()=>false)=>{const nu=max(1,round((R.b-R.a)/su)),nv=max(1,round(R.D/sv));for(let i=1;i<nu;i++)for(let j=1;j<nv;j++){const u=R.a+(R.b-R.a)*i/nu,v=R.D*j/nv;if(abs(u)<1.8&&v<5||skip(u,v))continue;l.cyl(u,v,0,r,ch,'wall',0,16);l.cyl(u,v,.1,r+.012,1.5,'column',0,16);l.cyl(u,v,1.6,r+.022,.05,'dline',0,16);l.cyl(u,v,0,r+.05,.12,'deep',0,16);l.solid(u,v,r*2,r*2,0,ch);l.pool(u,v,r*1.4,r*1.4,0,.2)}}
function library(R){
 const {a,b,D,H,n}=R,d=dice(R.seed),mid=(a+b)/2,Q=R.Q=well(R,{u:mid-2.1,v:D-T-6.2,w:4.2,d:6.2}),aw=min(9,(b-a)*.3),A=[mid-aw/2,5.2,mid+aw/2,max(8,Q.v-2.6)]
 const stacks=(l,u0,u1,v0,v1)=>{const nv=floor((v1-v0)/1.55),nu=floor((u1-u0)/4.9);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=u0+(u1-u0)*(i+.5)/nu,v=v0+(v1-v0)*(j+.5)/nv;l.put('stack',u,v);l.pool(u,v,3.5,.5)}}
 const tables=(l,u0,u1,v0,v1,p=.12)=>{const nu=max(1,floor((u1-u0)/3.4)),nv=max(1,floor((v1-v0)/2.7));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=u0+(u1-u0)*(i+.5)/nu,v=v0+(v1-v0)*(j+.5)/nv;l.put('table4',u,v);l.pool(u,v,2.4,1.3);for(const x of [-.6,.6])for(const s of [-1,1]){l.put('chair',u+x,v+s*.86,s<0?PI:0);if(d()<p)l.folk.push([u+x,v+s*.84,s<0?PI:0,floor(d()*9),true,.02])}}}
 const core=(l,ch)=>{for(const u of [Q.u-.1,Q.u+Q.w+.1])l.wall('v',u,Q.v+.9,D-T,ch,{t:.16})}
 const [g,ch]=open(R,0);lamps(g,a+T,T,b-T,D-T,ch,3.2,3);core(g,ch);pillars(g,R,ch,7.6,7.6,.34,(u,v)=>abs(u-mid)<2.7&&v>Q.v-1)
 // entrance: gates across the hall, service desk on the right, name over the stair
 for(const u of [-2.4,-1.2,0,1.2,2.4])g.put('gate',u,4.1);for(const s of [-1,1])g.rail(s*2.55,4.1,s*4.6,4.1,0,.96)
 g.put('desk',min(b-3,6.4),6.6,-PI/2);g.folk.push([min(b-3,6.4)+.75,6.6,-PI/2,3,false]);g.put('plant',-5.2,4.2);g.put('plant',5.2,4.2)
 g.mass(mid,Math.min(Q.v-3.2,12),0,3.0,1.8,.78,'soft');g.box(mid,Math.min(Q.v-3.2,12),.78,2.6,1.4,.06,'white');for(let i=0;i<9;i++)g.box(mid-1+i%3*.95,Math.min(Q.v-3.2,12)-.45+floor(i/3)*.42,.84,.6,.24,.12+.07*(i%4),'stone')
 title(g,{...R,wide:Q.w+3},mid,Q.v+.82,ch-.9,.62);g.box(mid,Q.v+.9,ch-1.05,Q.w+.36,.14,1.05,'dado');g.solid(mid,Q.v+.9,Q.w+.36,.14,ch-1.05,ch)
 for(const s of [-1,1]){const u0=s<0?a+T+.9:Q.u+Q.w+1.3,u1=s<0?Q.u-1.3:b-T-.9;stacks(g,u0,u1,D*.55,D-T-1.1);tables(g,s<0?a+T+.8:7.6,s<0?-6:b-T-.8,D*.24,D*.5)}
 if(n<2)return {ground:g}
 const hole=[A[0],A[1],A[2],A[3]],[u]=open(R,1,{hole:Q.hole});
 // the opening over the hall is a second hole: cut it from the slab in front of the stair
 lamps(u,a+T,T,b-T,D-T,ch,3.2,3);core(u,ch);pillars(u,R,ch,7.6,7.6,.34,(x,v)=>abs(x-mid)<2.7&&v>Q.v-1);void hole
 for(const s of [-1,1]){const u0=s<0?a+T+.9:mid+3.4,u1=s<0?mid-3.4:b-T-.9;stacks(u,u0,u1,D*.42,D-T-1.1)}
 tables(u,a+T+.6,b-T-.6,1.0,D*.36,.2)
 return {ground:g,upper:u,stairs:[flights(R,Q,true),flights(R,Q,false)],cap:cap(R,Q),well:Q}}
function canteen(R){
 const {a,b,D,H,n}=R,d=dice(R.seed),Q=R.Q=well(R,{u:b-T-4.2,v:D-T-6.4,w:4.2,d:6.4}),end=n>1?Q.u-.3:b-T
 const fit=(k)=>{const [l,ch]=open(R,k,{hole:k?Q.hole:null,no:['back']});const kv=D-T-3.2
  // serving hatches along the back wall, the kitchen shut off behind them
  l.wall('u',kv,a+T,end,ch,{t:.16,open:[{a:a+T+.5,b:end-.6,lo:.88,hi:2.3,t:'gap'}]});l.solid((a+end)/2,kv,end-a-T,.2,0,ch);const nk=floor((end-a-T-1)/2.4);for(let i=0;i<nk;i++){const u=a+T+.5+(end-a-T-1.1)*(i+.5)/nk;l.put('serve',u,kv-.55);l.box(u,kv-.12,2.45,2.1,.06,.55,['s3','s2','s4','g6','s1'][i%5]);l.box(u,kv-.16,2.55,1.7,.02,.05,'paper');l.box(u,kv-.16,2.72,1.2,.02,.12,'paper');if(i%2)l.folk.push([u+.2,kv+.45,0,i,false])}
  l.box((a+end)/2,kv-.1,ch-1.0,min(9,end-a-3),.05,.75,'red');l.box((a+end)/2,kv+1.6,.0,end-a-1.5,.8,.9,'steel');l.box((a+end)/2,kv+1.6,2.2,end-a-1.5,1,.5,'steel')
  l.say(k||R.level?'二楼餐厅':'学生餐厅',(a+end)/2,kv-.14,ch-.85,.42,{f:'x',col:'sun'})
  const u0=a+T+.7,u1=b-T-.7,v0=k||n<2?1.4:2.6,v1=kv-2.1,nu=floor((u1-u0+.7)/2.4),nv=floor((v1-v0+.6)/2.05);for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=u0+(u1-u0)*(i+.5)/nu,v=v0+(v1-v0)*(j+.5)/nv;if((k?abs(u-(a+end)/2)<1.25:abs(u)<1.7)||n>1&&v>Q.v-1.8&&u>Q.u-1)continue;l.put('mess',u,v);l.pool(u,v,1.6,.9);if(d()<.2)l.folk.push([u+(d()<.5?-.4:.4),v-.66,PI,floor(d()*9),true,.02])}
  l.put('trays',a+T+.42,v1+.3,PI/2);l.put('bin',a+T+.35,v1+1.25,PI/2)
  lamps(l,a+T,T,b-T,kv,ch,3,2.8);if(n>1){l.wall('v',Q.u-.1,Q.v+.6,D-T,ch,{t:.16})}
  return l}
 const g=fit(0);if(n<2)return {ground:g};return {ground:g,upper:fit(1),stairs:[flights(R,Q,true),flights(R,Q,false)],cap:cap(R,Q),well:Q}}
function truss(l,R,z,step=5.2){const n=round(R.D/step);for(let i=1;i<n;i++){const v=R.D*i/n;l.bar([R.a+T,v,z],[R.b-T,v,z],.06,'rail',4);l.bar([R.a+T,v,z-1.1],[R.b-T,v,z-1.1],.06,'rail',4);const m=round((R.b-R.a)/1.8);for(let j=0;j<m;j++){const p=R.a+T+(R.b-R.a-2*T)*j/m,q=R.a+T+(R.b-R.a-2*T)*(j+1)/m;l.bar([p,v,j%2?z:z-1.1],[q,v,j%2?z-1.1:z],.035,'rail',4)}}}
function gym(R){
 const {a,b,D}=R,mid=(a+b)/2,[l,ch]=open(R,0,{win:{w:2.2,lo:R.H-3.4,hi:R.H-1.4,gap:1.2},col:'floor'}),lob=4.6
 // foyer
 const dw=[{a:mid-7<a+1?a+1.2:mid-7,b:(mid-7<a+1?a+1.2:mid-7)+1.9,hi:2.6,t:'gap'},{a:-1.6,b:1.6,hi:2.7,t:'gap'},{a:min(b-3.2,mid+5.1),b:min(b-3.2,mid+5.1)+1.9,hi:2.6,t:'gap'}].filter((o,i,A)=>i===1||o.b<-2||o.a>2)
 l.wall('u',lob,a+T,b-T,ch,{t:.2,open:dw});l.floor(a+T,T,b-T,lob-.1,3.4,.24,'white',0);l.decks.pop();lamps(l,a+T,T,b-T,lob,3.14,3.2,4)
 title(l,{...R,wide:min(9,(b-a)*.4)},(dw.at(-1).a+1.6)/2>1.7?(dw.at(-1).a+1.6)/2:4,lob-.12,2.3-.4,.4);l.put('guard',a+T+1.4,1.5,PI);for(const u of [a+4.5,b-4.5])l.put('cabinet',u,lob-.35);l.put('bench',b-2.2,.75,PI)
 // court: boards with lines, 28 x 15 when it fits
 const v0=lob+.1,L=D-T-v0,W=b-a-2*T,along=L>=W*.95,cl=min(28,(along?L:W)-3),cw=min(15,(along?W:L)-5.2),cu=mid,cv=v0+L/2,P=(x,y)=>along?[cu+y,cv+x]:[cu+x,cv+y];
 l.floor(a+T,v0,b-T,D-T,.035,.035,'wood',16)
 const line=(x0,y0,x1,y1,w=.06)=>{const [p,q]=P(x0,y0),[r,s]=P(x1,y1);l.box((p+r)/2,(q+s)/2,.036,abs(r-p)+w,abs(s-q)+w,.004,'white')},ring=(x,y,r,a0,a1)=>{const n=24;for(let i=0;i<n;i++){const A=a0+(a1-a0)*i/n,B=a0+(a1-a0)*(i+1)/n,[p,q]=P(x+r*cos(A),y+r*sin(A)),[s,t]=P(x+r*cos(B),y+r*sin(B));l.box((p+s)/2,(q+t)/2,.036,hypot(s-p,t-q)+.02,.055,.004,'white',0,Math.atan2(t-q,s-p))}}
 const hx=cl/2,hy=cw/2;line(-hx,-hy,hx,-hy);line(-hx,hy,hx,hy);line(-hx,-hy,-hx,hy);line(hx,-hy,hx,hy);line(0,-hy,0,hy);ring(0,0,1.8,0,2*PI)
 for(const s of [-1,1]){line(s*hx,-2.45,s*(hx-5.8),-2.45);line(s*hx,2.45,s*(hx-5.8),2.45);line(s*(hx-5.8),-2.45,s*(hx-5.8),2.45);ring(s*(hx-5.8),0,1.8,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2);const r=min(6.75,hy-.5);ring(s*(hx-1.575),0,r,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2);const [u,v]=P(s*(hx-1.2),0);l.put('hoop',u,v,along?(s>0?0:PI):(s>0?-PI/2:PI/2))}
 // tiers on the long sides
 const tier=(s)=>{const room=((along?W:L)-cw)/2-.9,k=min(5,floor(room/.82));for(let i=0;i<k;i++){const o=((along?W:L)/2-(k-i)*.82),h=.38*(i+1),x=cl/2;const c=o+.41,[u,v]=P(0,s*c),w=along?.82:2*x,d=along?2*x:.82;l.box(u,v,.03,w,d,h,'column');l.decks.push({q:[[u-w/2,v-d/2],[u+w/2,v-d/2],[u+w/2,v+d/2],[u-w/2,v+d/2]],z:h+.03});l.solid(u,v,w,d,0,h);const m=floor(2*x/.62);for(let j=0;j<m;j+=1){const [p,q]=P(-x+(j+.5)*2*x/m,s*(c+.14));if(j%9===8)continue;l.box(p,q,h+.03,along?.36:.44,along?.44:.36,.05,i%2?'seat':'seat2')}}};tier(1);tier(-1)
 truss(l,R,ch-.1);const n=round(D/5.2);for(let i=1;i<n;i++)for(let j=0;j<4;j++)if(D*i/n>lob+1)l.lamp(a+(b-a)*(j+.5)/4,D*i/n,ch-1.25,1.3,.5)
 const [su,sv]=[mid,D-T-.08];l.box(su,sv,ch*.5,4.4,.14,2.2,'black');l.box(su,sv-.08,ch*.5+.2,1.2,.01,.9,'screen');l.box(su-1.4,sv-.08,ch*.5+.2,.9,.01,.9,'screen');l.box(su+1.4,sv-.08,ch*.5+.2,.9,.01,.9,'screen');l.say('生命因运动精彩　体育让梦想成真',mid,D-T-.1,ch*.5-1.1,min(.62,(b-a)/20),{f:'x',col:'paper'});l.box(mid,D-T-.05,ch*.5-1.32,min(b-a-2,18*min(.62,(b-a)/20)+1),.05,1.0,'red')
 l.shade(a+T,v0,b-T,D-T,.03,ch,1.1);l.folk.push([mid-3,cv+2,1,2,false],[mid+2.4,cv-3,4,0,false],[mid+4,cv+4,3,5,false],[2.6,2.2,2,1,false]);return {ground:l}}
function theatre(R){
 const {a,b,D}=R,l=new Layout,ch=R.H-.26,mid=(a+b)/2,fo=5,st=D-T-7.5,rows=floor((st-fo-4)/.98),dz=min(.12,1.6/rows),low=-dz*rows,m0=mid
 shell(l,R,0,{ground:true,win:{w:2.2,lo:.6,hi:3},no:['left','right','back']});l.floor(a,0,b,fo+1.6,0);l.floor(a,0,b,D,R.H,.26,'white',0);l.decks.pop();l.low.pop()
 for(let u=a+T+.7,i=0;u<b-T-.4;u+=1.5,i++)if(abs(u-(max(a+T+.5,mid-7.4)+1))>1.15&&abs(u-(min(b-T-2.5,mid+5.4)+1))>1.15&&abs(u-mid)>(R.wide||8)/2-.4)l.box(u,fo-.13,.12,.09,.05,3.3,'slat');l.wall('u',fo,a+T,b-T,ch,{t:.24,col:'soft',open:[{a:max(a+T+.5,mid-7.4),b:max(a+T+.5,mid-7.4)+2,hi:2.5,t:'gap'},{a:min(b-T-2.5,mid+5.4),b:min(b-T-2.5,mid+5.4)+2,hi:2.5,t:'gap'}]});l.floor(a+T,T,b-T,fo-.12,3.7,.24,'white',0);l.decks.pop();lamps(l,a+T,T,b-T,fo,3.44,3,4);title(l,R,mid,fo-.14,1.9,.7);l.put('guard',mid,3.7);l.folk.push([mid,4.35,0,2,false]);l.put('sofa',a+1.6,.8,PI);l.put('sofa',b-1.6,.8,PI)
 // rake down to the stage
 const v0=fo+1.6,lanes=[[a+T,a+T+1.5],[mid-.8,mid+.8],[b-T-1.5,b-T]];for(let i=0;i<rows;i++){const v=v0+.98*i,z=-dz*(i+1);l.box(mid,v+.49,z-.3,b-a-2*T,.98,.3,'stone');l.decks.push({q:[[a,v],[b,v],[b,v+.98],[a,v+.98]],z});for(const [p,q] of [[a+T+1.5,mid-.8],[mid+.8,b-T-1.5]]){const k=floor((q-p-.1)/.57);for(let j=0;j<k;j++)l.I.seat?l.I.seat.push([p+(q-p)*(j+.5)/k,v+.42,z,PI]):l.I.seat=[[p+(q-p)*(j+.5)/k,v+.42,z,PI]];l.solid((p+q)/2,v+.42,q-p-.1,.6,z,z+1)}}
 const ve=v0+.98*rows;l.box(mid,(ve+st)/2,low-.3,b-a,st-ve,.3,'stone');l.decks.push({q:[[a,ve],[b,ve],[b,st],[a,st]],z:low});for(const s of [a+T/2,b-T/2])l.wall('v',s,fo,D,ch-low,{z:low,t:T+.06,col:'soft',skirt:null});for(const s of [-1,1])for(let i=0,v=fo+2.2;v<st-.6;v+=1.35,i++){const u=s<0?a+T+.05:b-T-.05;l.box(u,v,low+.9,.05,.1,ch-low-1.4,'slat');if(i%4===2)l.box(u+(s<0?.02:-.02),v+.67,low+3.2,.05,1.0,1.7,'slat')}
 // stage, steps at both ends, curtains, portal
 const sh=.95,sw=b-a-2*T-3;l.box(mid,(st+D-T)/2,low,b-a-2*T,D-T-st,sh,'wood');l.decks.push({q:[[a,st],[b,st],[b,D],[a,D]],z:low+sh});l.solid(mid,(st+.05+D)/2,b-a,D-st-.05,low-.1,low+sh-.02);for(const s of [-1,1])for(let i=0;i<4;i++){const u=mid+s*(sw/2-.2),z=low+.19*(i+1),v=st-1.2+.3*i;l.box(u,v+.15,low,1.2,.3,.19*(i+1),'wood');l.decks.push({q:[[u-.6,v],[u+.6,v],[u+.6,v+.3],[u-.6,v+.3]],z});}
 for(const s of [-1,1]){l.mass(mid+s*(b-a-2*T)/2-s*.9,st+.3,low,1.8,.5,ch-low,'soft');for(let i=0;i<7;i++)l.cyl(mid+s*((b-a)/2-2.2-i*.26),st+.95,low+sh,.16,5.2,i%2?'drape':'red',0,8)}l.box(mid,st+.3,low+sh+5.1,b-a-2*T,.5,ch-low-sh-5.1,'soft');for(let i=0;i<round((b-a)/.5);i++)l.cyl(a+.4+i*.5,st+.75,low+sh+4.5,.24,.8,i%2?'drape':'red',0,8);for(let i=0;i<round((b-a-3)/.34);i++)l.box(a+1.6+i*.34,D-T-.35+.08*(i%2),low+sh,.34,.05,5.4,i%2?'drape':'b3')
 l.put('lectern',mid-3.6,st+1.8,0,low+sh);l.put('piano',mid+3.8,st+3.4,.4,low+sh);for(let j=0;j<4;j++)for(let i=0;i<5;i++)l.lamp(a+(b-a)*(i+.5)/5,fo+2+(st-fo-2)*(j+.5)/4,ch-.1,1.2,.4)
 return {ground:l,base:low}}
function shop(R){
 const {a,b,D}=R,parcel=R.parcel,[l,ch]=open(R,0,{no:parcel?['back','left','right']:['back','left']}),d=dice(R.seed);lamps(l,a+T,T,b-T,D-T,ch,2.4,2.2)
 if(parcel){const n=floor((b-a-2)/3),m=floor((D-4.4)/1.7);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const u=a+1+(b-a-2)*(i+.5)/n,v=3.8+1.7*j;l.put('parcels',u,v);l.pool(u,v,2.3,.6)}l.put('till',b-2.2,1.9,-PI/2);l.folk.push([b-1.4,1.9,-PI/2,1,false])}
 else{for(let i=0;i<2;i++)l.put('till',i?min(b-1.6,3.2):max(a+1.6,-3.2),2.4,i?-PI/2:PI/2);l.folk.push([min(b-.8,4.1),2.4,-PI/2,2,false]);const n=floor((b-a-2.4)/1.3);for(let i=0;i<n;i++)l.put('fridge',a+1.2+(b-a-2.4)*(i+.5)/n,D-T-.45);const nu=floor((b-a-1.6)/3.1),nv=floor((D-7)/2.0);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=a+.8+(b-a-1.6)*(i+.5)/nu,v=4.9+(D-7)*(j+.5)/nv;l.put('goods',u,v);l.pool(u,v,2.4,.9);if(d()<.18)l.folk.push([u+.4,v-.85,d()*6,floor(d()*9),false])}const m=floor((D-6)/1.0);for(let i=0;i<m;i++)l.put('cabinet',a+T+.25,4+(D-6)*(i+.5)/m,PI/2)}
 title(l,{...R,wide:min(6,b-a-2)},(a+b)/2,D-T-.02,2.5,.5);return {ground:l}}
function memorial(R){
 const {a,b,D,H,n}=R,mid=0,Q=R.Q=well(R,{u:b-T-3.8,v:D-T-6.2,w:3.8,d:6.2}),[g,ch]=open(R,0,{wins:{back:{w:1.4,lo:1.2,hi:ch0(R)}}})
 for(const v of [D*.3,D*.62])for(const s of [-1,1]){const u=s*min(4.2,(b-a)*.2);g.cyl(u,v,0,.36,ch,'stone',0,18);g.cyl(u,v,0,.52,.24,'deep',0,18);g.cyl(u,v,ch-.24,.36,.24,'deep',0,18,.54);g.solid(u,v,.75,.75,0,ch)}
 // bust on a pedestal in front of a panel with the name
 const v=D*.72;g.mass(mid,v,0,1.3,1.1,1.25,'stone');g.box(mid,v,1.25,1.45,1.25,.08,'deep');const pr=[[.42,.3,0],[.4,.28,.18],[.16,.15,.34],[.15,.16,.42],[.2,.22,.56],[.19,.21,.74],[.09,.1,.86]];for(let i=0;i+1<pr.length;i++){const m=16,P=(q,j)=>{const t=j/m*2*PI;return [mid+q[0]*cos(t),v+q[1]*sin(t),1.33+q[2]]};for(let j=0;j<m;j++)g.quad(P(pr[i],j),P(pr[i],j+1),P(pr[i+1],j+1),P(pr[i+1],j),'deep')}
 g.wall('u',D*.72+1.6,-3.2,3.2,ch-.7,{t:.24,col:'drape'});title(g,{...R,wide:5.4},mid,D*.72+1.47,2.75,.62,0,'sun');for(const s of [-1,1])g.put('plant',s*1.5,v)
 const panels=(l)=>{for(const s of [-1,1]){const u=s<0?a+T+.02:(n>1?null:b-T-.02);if(u!=null)for(let i=0;i<floor((D-3)/2.6);i++){const q=1.9+i*2.6;l.box(u,q,1.1,.05,1.9,1.35,'dark');l.box(u-s*.03,q,1.18,.02,1.74,1.19,'paper');for(let j=0;j<5;j++)l.box(u-s*.045,q-.1*(j%2),1.32+j*.17,.01,1.2-.2*(j%2),.035,'rail');l.box(u-s*.045,q+.45,1.85,.01,.6,.4,'soft')}}const m=3;for(let i=0;i<m;i++){const u=a+2.8+i*2.3;if(abs(u)<2.6)continue;l.mass(u,D*.42,0,1.6,.75,.86,'deep');l.glass(u,D*.42,.86,1.55,.7,.32);l.box(u,D*.42,.87,.9,.4,.03,'paper')}}
 panels(g);lamps(g,a+T,T,b-T,D-T,ch,3.4,3.2);if(n>1)g.wall('v',Q.u-.1,Q.v+.6,D-T,ch,{t:.16})
 g.folk.push([-2.2,D*.5,PI,4,false],[2.4,D*.3,2,1,false]);if(n<2)return {ground:g}
 const [u]=open(R,1,{hole:Q.hole});panels(u);u.wall('v',Q.u-.1,Q.v+.6,D-T,ch,{t:.16});lamps(u,a+T,T,b-T,D-T,ch,3.4,3.2);for(let i=0;i<3;i++){const x=a+4+i*(b-a-9)/2.4;if(x<Q.u-1.6){u.mass(x,D*.68,0,2.2,.24,2.3,'soft');u.box(x,D*.68-.14,.7,1.9,.02,1.4,'paper');u.box(x,D*.68-.155,1.3,.9,.01,.6,'stone')}}u.folk.push([a+3,D*.55,1,2,false])
 return {ground:g,upper:u,stairs:[flights(R,Q,true),flights(R,Q,false)],cap:cap(R,Q),well:Q}}
const ch0=R=>R.H-.8
function activity(R){
 const {a,b,D,n}=R,Q=R.Q=well(R,{u:b-T-3.8,v:D-T-6.2,w:3.8,d:6.2}),up=n>1&&D>11;if(!up)R.Q=null;const zz=0
 const fit=k=>{const [l,ch]=open(R,k,{hole:k?Q.hole:null,win:undefined});lamps(l,a+T,T,b-T,D-T,ch,3,2.8);if(up)l.wall('v',Q.u-.1,Q.v+.6,D-T,ch,{t:.16});const d=dice(R.seed+k),end=up?Q.u-.4:b-T
  if(!k){const du=end-2.4>2.6?min(end-2.4,4.6):max(a+6,-4.6);l.put('desk',du,3.4,-PI/2);l.folk.push([du+.7,3.4,-PI/2,3,false]);for(const s of [0,1]){l.put('sofa',a+1.4,2.6+s*3.0,PI/2);l.put('tea',a+2.7,2.6+s*3.0,PI/2)}l.put('vend',a+T+.5,1.0,PI/2);title(l,{...R,wide:6},(a+end)/2,D-T-.02,2.5,.55)}
  const v0=k?2:D*.5,u1=end-1;for(let i=0,u=a+2.2;u<u1-1;u+=3.6,i++)for(let v=v0+1.6;v<D-2;v+=4.4){const t=i%3===2?'pool':'pingpong';l.put(t,u,v);l.pool(u,v,1.5,2.7)}
  l.folk.push([a+2.2,D-1.2,0,1,false],[(a+end)/2,D*.4,2,4,false]);return l}
 const g=fit(0);if(!up)return {ground:g};return {ground:g,upper:fit(1),stairs:[flights(R,Q,true),flights(R,Q,false)],cap:cap(R,Q),well:Q}}
function workshop(R){
 const {a,b,D}=R,press=/印刷/.test(R.name),[l,ch]=open(R,0,{k:6,col:'epoxy',win:{w:2.4,lo:3.4,hi:5.4,gap:1.4}});truss(l,R,ch-.1,6);const d=dice(R.seed)
 for(const v of [2.4,D*.5+1.2]){for(const e of [-.75,.75])l.box((a+b)/2,v+e,.002,b-a-1,.1,.006,'sun')}
 const rows=[[D*.5-2.6,-1],[D*.5+4.2,1]].filter(([v])=>v>4.6&&v<D-2);if(!rows.length)rows.push([D-2.6,1]);for(const [v] of rows){const n=floor((b-a-2)/3.8);for(let i=0;i<n;i++){const u=a+1+(b-a-2)*(i+.5)/n,t=press?(i%2?'cnc':'goods'):['lathe','lathe','mill','cnc'][floor(d()*4)];l.put(t,u,v);l.pool(u,v,2.4,1.4);if(d()<.2)l.folk.push([u-.3,v-1.3,PI,floor(d()*9),false])}}
 l.bar([a+T,D*.2,ch-1.7],[a+T,D*.8,ch-1.7],.06);for(const v of [D*.35,D*.35+.9])l.box((a+b)/2,v,ch-2.2,b-a-2*T,.22,.5,'s2');l.box(a+(b-a)*.3,D*.35+.45,ch-2.6,1.0,1.1,.5,'red');l.bar([a+(b-a)*.3,D*.35+.45,ch-2.6],[a+(b-a)*.3,D*.35+.45,3.4],.03,'black');l.box(a+(b-a)*.3,D*.35+.45,3.15,.24,.24,.3,'dark')
 for(const v of [.24])for(let i=0;i<floor((b-a)/7);i++)if(abs(a+3+i*7)>3.6)l.put('cabinet',a+3+i*7,v+.35,PI);title(l,{...R,wide:12},(a+b)/2,D-T-.02,6.0>ch-1?ch-1.8:5.75,.7);l.say('安全第一　规范操作',(a+b)/2,D-T-.08,2.6,.42,{f:'h',col:'paper'});l.box((a+b)/2,D-T-.03,2.42,4.8,.05,.75,'red')
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)l.lamp(a+(b-a)*(i+.5)/5,D*(j+.5)/3,ch-1.3,1.4,.5);return {ground:l}}
export {KIND,FILL,open as hallOf,shell,gaps,panes,lamps,well,flights,cap,title,truss,dice,T}
