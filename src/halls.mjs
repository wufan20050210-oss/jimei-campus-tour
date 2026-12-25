// Rooms drawn after pictures of the real ones: the garden court of 嘉庚图书馆, the arena of 光前体育馆,
// the lobby of the school museum in 中山纪念楼, and the training halls of the sports college. Shapes only, neutral colours.
import {Layout} from './layout.mjs'
import {hallOf,shell,lamps,well,flights,title,truss,dice,T,KIND} from './rooms.mjs'
import {yankui} from './yankui.mjs'
import {chengyi} from './chengyi.mjs'
import {mall} from './mall.mjs'
const {PI,sin,cos,abs,max,min,floor,round,hypot}=Math
/** what is left of a rectangle after cutting others out, as rectangles */
function cover([a,b,c,d],holes){const U=[...new Set([a,c,...holes.flatMap(h=>[h[0],h[2]])])].filter(u=>u>=a&&u<=c).sort((p,q)=>p-q),V=[...new Set([b,d,...holes.flatMap(h=>[h[1],h[3]])])].filter(v=>v>=b&&v<=d).sort((p,q)=>p-q),o=[]
 for(let j=0;j+1<V.length;j++){let s=null;for(let i=0;i+1<U.length;i++){const u=(U[i]+U[i+1])/2,v=(V[j]+V[j+1])/2,cut=holes.some(h=>u>h[0]&&u<h[2]&&v>h[1]&&v<h[3]);if(cut){s&&o.push(s);s=null}else if(s)s[2]=U[i+1];else s=[U[i],V[j],U[i+1],V[j+1]]}s&&o.push(s)}return o}
const plates=(l,out,holes,z,th,col,k)=>{for(const r of cover(out,holes))l.floor(...r,z,th,col,k)}
const lids=(l,out,holes,z)=>{const m=l.decks.length,n=l.low.length;plates(l,out,holes,z,.034,'white',0);l.decks.length=m;l.low.length=n}
const stacks=(l,u0,u1,v0,v1,a=0)=>{const nv=floor((v1-v0)/1.6),nu=floor((u1-u0)/4.8);for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=u0+(u1-u0)*(i+.5)/nu,v=v0+(v1-v0)*(j+.5)/nv;l.put('stack',u,v,a);l.pool(u,v,3.5,.5)}}
const tables=(l,u0,u1,v0,v1,d,p=.12)=>{const nu=max(1,floor((u1-u0)/3.3)),nv=max(1,floor((v1-v0)/2.8));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=u0+(u1-u0)*(i+.5)/nu,v=v0+(v1-v0)*(j+.5)/nv;l.put('table4',u,v);l.pool(u,v,2.4,1.3);for(const x of [-.6,.6])for(const s of [-1,1]){l.put('chair',u+x,v+s*.86,s<0?PI:0);if(d()<p)l.folk.push([u+x,v+s*.84,s<0?PI:0,floor(d()*9),true,.02])}}}
// ---- 嘉庚图书馆: rooms round a garden, open galleries on every storey
function court(R){
 const {a,b,D,H,n}=R,ch=H-.26,d=dice(55),y=[a+13,11,b-13,D-11],g=2.6,Q=well(R,{u:y[0]+1,v:y[1],w:4,d:6.6}),levels=[],post=Q.v1
 for(let k=0;k<n;k++){const l=new Layout,cut=[y[0],y[1],y[2],y[3]]
  plates(l,[a,0,b,D],[cut],0,.224,'floor',15);if(k)l.floor(Q.u,y[1],Q.u+Q.w,post,0,.224,'stone',0);lids(l,[a,0,b,D],[cut],H-.226)
  shell(l,R,0,{ground:k===0,win:{w:2.6,lo:.7,hi:ch-.6,gap:.9}})
  // the ring of rooms: dark grid windows on the galleries
  const x0=y[0]-g,x1=y[2]+g,z0=y[1]-g,z1=y[3]+g,W=(ax,at,p,q,doors)=>{const L=[];const m=round((q-p)/3.4);for(let i=0;i<m;i++){const s=p+(q-p)*i/m+.35,e=p+(q-p)*(i+1)/m-.35;doors.some(c=>c>s-.3&&c<e+.3)?L.push({a:max(s,(s+e)/2-1),b:min(e,(s+e)/2+1),hi:2.4,t:'gap'}):L.push({a:s,b:e,lo:.75,hi:ch-.45,t:'glass'})}l.wall(ax,at,p,q,ch,{t:.2,col:'white',open:L})}
  W('u',z0,x0,x1,k?[-8,8]:[0,-8,8]);W('u',z1,x0,x1,[-6,6]);W('v',x0,z0,z1,[(z0+z1)/2]);W('v',x1,z0,z1,[(z0+z1)/2])
  // columns and bar rails
  const bars=(p,q,r,s)=>{const L=hypot(r-p,s-q),c=round(L/1.7);for(const z of [.35,.6,.85,1.08])l.bar([p,q,z],[r,s,z],z>1?.045:.028,z>1?'white':'steel',6);for(let i=0;i<=c;i++)l.box(p+(r-p)*i/c,q+(s-q)*i/c,-.02,.09,.09,1.1,'white');l.box((p+r)/2,(q+s)/2,-.42,abs(r-p)+.24,abs(s-q)+.24,.62,'white');l.solid((p+r)/2,(q+s)/2,abs(r-p)+.1,abs(s-q)+.1,-.4,1.1)}
  const col=(u,v)=>{l.box(u,v,-.4,.5,.5,H+.2,'white');l.solid(u,v,.5,.5,-.4,H)};for(let i=0;i<=5;i++){const u=y[0]+(y[2]-y[0])*i/5;col(u,y[1]);col(u,y[3])}for(let i=1;i<4;i++){const v=y[1]+(y[3]-y[1])*i/4;col(y[0],v);col(y[2],v)}
  if(k){bars(Q.u+Q.w+.1,y[1],y[2],y[1]);if(Q.u-y[0]>.3)bars(y[0],y[1],Q.u-.05,y[1]);bars(y[0],y[3],y[2],y[3]);bars(y[0],y[1],y[0],y[3]);bars(y[2],y[1],y[2],y[3])}
  lamps(l,a+T,T,b-T,z0,ch,3.4,3);lamps(l,a+T,z1,b-T,D-T,ch,3.4,3);lamps(l,a+T,z0,x0,z1,ch,3.4,3);lamps(l,x1,z0,b-T,z1,ch,3.4,3)
  l.shade(a+T,T,b-T,z0-.1,0,ch,.8);l.shade(a+T,z1+.1,b-T,D-T,0,ch,.8);l.shade(a+T,z0,x0-.1,z1,0,ch,.8);l.shade(x1+.1,z0,b-T,z1,0,ch,.8)
  if(k===0){for(const u of [-2.4,-1.2,0,1.2,2.4])l.put('gate',u,3.6);for(const s of [-1,1])l.rail(s*2.55,3.6,s*5,3.6,0,.96);l.put('desk',7.6,3.4,-PI/2);l.folk.push([8.35,3.4,-PI/2,4,false]);title(l,{...R,wide:5},-6.4,z0-.12,2.75,.62);tables(l,11,b-1,.9,z0-.9,d);tables(l,a+1,-11,.9,z0-.9,d)
   // the garden
   l.floor(...y,-.1,.1,'lawn',6);for(let i=0;i<13;i++){const t=i/12,u=y[0]+7+(y[2]-y[0]-9)*t,v=(y[1]+y[3])/2+3.2*sin(t*5);l.box(u,v,-.1,1.0,.55,.05,'stone',2,.5*cos(t*5)+.2)}for(let i=0;i<7;i++)l.box(y[2]-6+.4*sin(i*2),y[1]+1.2+i*1.05,-.1,.95,.5,.05,'stone',2,1.4)
   for(const [u,v,s] of [[.42,.3,0],[.74,.62,1],[.3,.78,2]])l.put('tree',y[0]+(y[2]-y[0])*u,y[1]+(y[3]-y[1])*v,s*2,-.1);for(const [u,v] of [[.55,.86],[.9,.3],[.62,.2],[.12,.9],[.88,.88]])l.put('sago',y[0]+(y[2]-y[0])*u,y[1]+(y[3]-y[1])*v,u*9,-.1)
   l.folk.push([y[0]+9.5,(y[1]+y[3])/2+2.4,1,2,false])}
  else{tables(l,a+1,b-1,.9,z0-.9,d,.16)}
  tables(l,x1+.8,b-T-.6,z0+.6,z1-.6,d,.14);stacks(l,a+T+.7,x0-.7,z0+.4,z1-.4);stacks(l,a+1.4,b-1.4,z1+1.2,D-1.2)
  if(k)l.folk.push([y[0]-1.2,y[1]+6+k*3,PI/2,k,false],[y[2]-5-k*3,y[3]+1.3,PI,k+4,false])
  l.box(Q.u+Q.w/2,y[1]-g+.13,2.5,.9,.04,.26,'dark');l.say((k+1)+'楼',Q.u+Q.w/2,y[1]-g+.16,2.55,.17,{a:PI,col:'paper'});levels.push([l,k])}
 // the open stair with its rounded landings and slanting struts
 const st=(first)=>{const l=flights(R,Q,first),c=Q.u+Q.w/2,v=Q.v2+.4;for(let i=0;i<14;i++){const p=i/14*PI,q=(i+1)/14*PI,P=(t,z)=>[c+Q.w/2*cos(t),Q.v+Q.d+1.5*sin(t),z],h=R.H/2;l.tri(P(p,h),P(q,h),[c,Q.v+Q.d,h],'stone');l.tri(P(q,h-.2),P(p,h-.2),[c,Q.v+Q.d,h-.2],'white');l.quad(P(p,h-.2),P(q,h-.2),P(q,h),P(p,h),'white');for(const z of [.4,.7,1.05])l.bar(P(p,h+z),P(q,h+z),z>1?.04:.022,z>1?'white':'steel',5);l.bar(P(p,h),P(p,h+1.05),.025,'steel',4)}
  l.decks.push({q:[[Q.u+.3,Q.v+Q.d],[Q.u+Q.w-.3,Q.v+Q.d],[Q.u+Q.w-1,Q.v+Q.d+1.2],[Q.u+1,Q.v+Q.d+1.2]],z:R.H/2});l.solid(c,Q.v+Q.d+1.45,Q.w-.6,.14,R.H/2-.2,R.H/2+1.05);for(const s of [-1,1]){l.solid(c+s*(Q.w/2-.2),Q.v+Q.d+.75,.14,1.4,R.H/2-.2,R.H/2+1.05,-s*.45);l.bar([c+s*(Q.w/2+.06),Q.v1,first?.98:.98],[c+s*(Q.w/2+.06),Q.v2,R.H/2+.98],.03,'white',5);const z0=s<0?0:R.H,z1=R.H/2;for(let i=0;i<=8;i++){const v=Q.v1+Q.run*i/8,z=z0+(z1-z0)*i/8;l.box(c+s*(Q.w/2+.06),v,z-.1,.03,.03,1.08,'steel')}l.bar([c+s*(Q.w/2+.06),Q.v1,z0+.98],[c+s*(Q.w/2+.06),Q.v2,z1+.98],.035,'white',5);l.solid(c+s*(Q.w/2+.08),(Q.v1+Q.v+Q.d)/2,.1,Q.d-1.3,(s<0?0:R.H/2)-.1,(s<0?R.H/2:R.H)+1);l.bar([c+s*(Q.w/2+.1),Q.v2+1,R.H/2-.2],[c+s*(Q.w/2+.1),Q.v1,-.1],.11,'white',6)}void v;return l}
 const f=[st(true),st(false)];for(let k=0;k+1<n;k++)levels.push([f[k?1:0],k])
 const top=new Layout,Z=(n-1)*H;top.rail(Q.u,Q.v1-.04,Q.u+Q.w/2,Q.v1-.04);for(const [p,q,r,s] of [[a,y[1]-.1,b,y[1]+.25],[a,y[3]-.25,b,y[3]+.1]])top.box((p+r)/2,(q+s)/2,H-.45,y[2]-y[0]+.6,s-q,.75,'white');for(const u of [y[0],y[2]])top.box(u,(y[1]+y[3])/2,H-.45,.35,y[3]-y[1],.75,'white');void Z;levels.push([top,n-1]);return {levels,n,all:true,base:-.1}}
// ---- 光前体育馆: the court lies a storey below the front doors; seats round it, two high stands facing each other
function arena(R){
 const {a,b,D}=R,l=new Layout,ch=R.H-.26,Z=-3.8,hw=17,e=15.45,side=R.doors.find(d=>d.side==='right'),vd=side?side.at:D-13,S=[-1,1],M=v=>D-v
 // plates at the level of the front doors
 for(const m of [0,1]){const r=(p,q,s,t)=>m?[p,M(t),s,M(q)]:[p,q,s,t];l.floor(...r(a,0,b,9),0,.3,'floor',15);l.floor(...r(-23.4,9,23.4,11.2),0,.3,'stone',4);l.floor(...r(-hw,11.2,hw,12.05),0,.3,'stone',4)}
 for(const s of S)l.floor(s<0?-23.4:20.4,11.2,s<0?-20.4:23.4,D-11.2,0,.3,'stone',4)
 // floor of the hall, below everything
 l.box(0,D/2,Z-.2,b-a,D-.1,.2,'stone',6);l.box(0,D/2,Z,2*hw,D-2*e,.03,'wood',16);l.decks.push({q:[[-hw,e],[hw,e],[hw,D-e],[-hw,D-e]],z:Z+.03})
 // outer walls
 const g=q=>({a:q.at-q.w/2,b:q.at+q.w/2,hi:2.75,t:'gap'}),win=(f,t)=>{const L=[];for(let u=f+1.2;u+2.4<t-1;u+=3.6)L.push({a:u,b:u+2.4,lo:.5,hi:4,t:'win'});return L},cut=(L,G)=>[...L.filter(o=>!G.some(d=>o.a<d.b+.2&&o.b>d.a-.2)),...G]
 for(const s of ['front','back'])l.wall('u',s==='front'?T/2:D-T/2,a,b,ch,{t:T,open:cut(win(a,b),R.doors.filter(d=>d.side===s).map(g))})
 l.wall('v',a+T/2,T,D-T,ch-Z,{t:T,z:Z,open:[1,2,3,4].map(i=>({a:D*i/5-3,b:D*i/5+3,lo:-Z+6.4,hi:-Z+8.2,t:'win'}))});const fr=[vd-17,vd-1.9]
 l.wall('v',b-T/2,T,D-T,ch-Z,{t:T,z:Z,open:[...(side?[{a:vd-side.w/2,b:vd+side.w/2,hi:2.3,t:'gap'}]:[]),...[.12,.37,.62,.87].map(t=>({a:fr[0]+15.1*t-1.3,b:fr[0]+15.1*t+1.3,lo:1.5,hi:2.95,t:'win'}))]})
 for(const d of R.doors)if(d.side!=='right'){const v=d.side==='front'?1:D-1;for(const s of S){l.glass(d.at+s*(d.w/2-.04),v-(d.side==='front'?.4:-.4),.05,.02,1.1,2.3);l.solid(d.at+s*(d.w/2-.04),v-(d.side==='front'?.4:-.4),.05,1.2,0,2.7)}l.box(d.at,v,0,2.6,1.2,.012,'dark')}
 // foyers
 for(const m of [0,1]){const v=m?D-9:9,q=m?PI:0,w=m?D-9.14:9-.14,o=[-9.5,0,9.5].map(u=>({a:u-1.3,b:u+1.3,hi:2.6,t:'gap'}));l.wall('u',v,a+T,b-T,ch,{t:.24,col:'soft',k:0,open:o});for(let i=0;i<22;i++){const u=a+1.6+(b-a-3.2)*i/21;if(o.some(d=>u>d.a-.2&&u<d.b+.2)||abs(u-(m?5:-5))<3.4||[-20,-16,16,20].some(q=>abs(u-q)<.6)||abs(abs(u)-12.5)<1.4)continue;l.box(u,m?D-9+.13:9-.13,.12,.1,.05,4.1,'slat')}const f0=m?D-9+.12:T,f1=m?D-T:9-.12;l.box(0,(f0+f1)/2,4.3,b-a-2*T,f1-f0,.2,'white');lamps(l,a+T,f0,b-T,f1,4.3,3.6,3);l.shade(a+T,f0,b-T,f1,0,4.3)
  title(l,{...R,wide:6.4},m?5:-5,m?D-9+.14:9-.14,2.9,.8,q);for(const u of [-20,-16,16,20])l.put('cabinet',u,m?D-9+.42:9-.42,q);l.put('guard',m?-5.5:5.5,m?D-2.2:2.2,m?0:PI);l.folk.push([m?-5.5:5.5,m?D-1.6:1.6,m?0:PI,m*3,false]);for(const u of [-27,27])l.put('bench',u,m?D-2:2,0);for(const u of [-12.5,12.5]){l.box(u,m?D-9+.15:9-.15,1,2.4,.05,1.5,'paper');l.box(u,m?D-9+.18:9-.18,1.15,2.1,.03,1.2,'soft')}void w}
 // the wall round the court, with a stair in every corner
 const rows=4,dep=.85,dz=.3,rowz=i=>-1.2+dz*i
 const bowl=(at,out,f,t,ax)=>{for(let i=0;i<rows;i++){const c=at+out*(dep*(i+.5)),z=rowz(i);ax==='v'?l.box(c,(f+t)/2,z-.3,dep,t-f,.3,'stone'):l.box((f+t)/2,c,z-.3,t-f,dep,.3,'stone');const q=ax==='v'?[[c-dep/2,f],[c+dep/2,f],[c+dep/2,t],[c-dep/2,t]]:[[f,c-dep/2],[t,c-dep/2],[t,c+dep/2],[f,c+dep/2]];l.decks.push({q,z});l.solid(ax==='v'?c:(f+t)/2,ax==='v'?(f+t)/2:c,ax==='v'?dep:t-f,ax==='v'?t-f:dep,z-.3,z-.03);seats(ax,c+out*.12,out,f,t,z)}}
 const seats=(ax,c,out,f,t,z)=>{const nb=max(1,round((t-f)/9)),B=(t-f)/nb;for(let i=0;i<nb;i++){const p=f+B*i+.65,q=f+B*(i+1)-.65,m=floor((q-p)/.52);for(let j=0;j<m;j++){const s=p+(q-p)*(j+.5)/m,t=z<0?'shell2':c>0?'shell3':'shell';ax==='v'?l.put(t,c,s,out>0?-PI/2:PI/2,z):l.put(t,s,c,out>0?0:PI,z)}ax==='v'?l.solid(c,(p+q)/2,.42,q-p,z,z+.8):l.solid((p+q)/2,c,q-p,.42,z,z+.8)}}
 const foot=19.2;for(const s of S){const lo=foot,hi=D-foot;bowl(s*hw,s,lo,hi,'v')
  const op=[];l.wall('v',s*(hw+.1),lo,hi,2.6,{t:.2,z:Z,col:'soft',open:op,skirt:null});l.rail(s*(hw+.1),lo,s*(hw+.1),hi,-1.2,.95)
  for(const m of [0,1]){const V=v=>m?M(v):v,ord=(p,q)=>[min(V(p),V(q)),max(V(p),V(q))];const way=side&&s>0&&m,hole=way?[{a:vd-1.6,b:vd+1.6,hi:2.25,t:'gap'}]:[],hh=way?3.5:4.8;l.wall('v',s*20.5,...ord(11.2,foot),hh,{t:.2,z:Z,col:'soft',skirt:null,open:hole});l.wall('v',s*17.1,...ord(way?11:12.05,17.4),hh,{t:.2,z:Z,col:'soft',skirt:null});if(way){l.floor(17,D-foot,20.4,D-11.2,0,.3,'stone',4);l.wall('u',D-11.1,16.9,20.6,3.5,{t:.2,z:Z,col:'soft',skirt:null})}l.wall('u',V(foot),min(s*17,s*20.6),max(s*17,s*20.6),2.6+1.2+.0,{t:.2,z:Z,col:'soft',skirt:null})
   if(!way)l.flight(min(s*17.2,s*20.4),max(s*17.2,s*20.4),V(17.4),6.2,22,Z,0,m?1:-1,true)}}
 for(const m of [0,1]){bowl(m?D-e:e,m?1:-1,-hw,hw,'u');const v=m?D-e+.1:e-.1;l.wall('u',v,-hw,hw,2.6,{t:.2,z:Z,col:'soft',skirt:null});l.rail(-hw,v,hw,v,-1.2,.95)}
 // high stands on the long sides
 const up=[19,D-19],N=10;for(const s of S){for(let i=0;i<N;i++){const c=s*(23.4+.8*(i+.5)),z=.4*(i+1);l.box(c,D/2,z-.4-(i?0:0),.8,up[1]-up[0],.4,'stone');l.decks.push({q:[[c-.4,up[0]],[c+.4,up[0]],[c+.4,up[1]],[c-.4,up[1]]],z});l.solid(c,D/2,.8,up[1]-up[0],z-.4,z-.03);seats('v',c+s*.1,s,up[0],up[1],z)}
  // half steps in the gangways
  const nb=round((up[1]-up[0])/9),B=(up[1]-up[0])/nb;for(let j=0;j<=nb;j++){const v=min(up[1]-.35,max(up[0]+.35,up[0]+B*j)),w=j%nb?1.1:.6;for(let i=0;i<N;i++){const u=s*(23.4+.8*i+(i?.0:0))-s*.0;l.box(u-s*.17,v,.4*i,.34,w,.2,'soft');l.decks.push({q:[[u-s*.34,v-w/2],[u,v-w/2],[u,v+w/2],[u-s*.34,v+w/2]],z:.4*i+.2})}}
  l.wall('v',s*31.6,up[0],up[1],ch,{t:.3,col:'soft',k:0,skirt:null});for(let i=0;i<=8;i++)l.box(s*31.38,up[0]+(up[1]-up[0])*i/8,0,.16,.7,ch,'rail');for(const v of up)l.wall('u',v,min(s*23.4,s*31.6),max(s*23.4,s*31.6),ch,{t:.2,col:'soft',k:0,skirt:null});for(const [f,t] of [[9.1,up[0]],[up[1],D-9.1]])l.wall('v',s*23.5,f,t,ch,{t:.2,col:'soft',k:0,open:[{a:(f+t)/2-.9,b:(f+t)/2+.9,t:'shut'}]})}
 // boards for the sound, score board, slogans
 for(const m of [0,1]){const v=m?D-9-.2:9.2;for(let i=0;i<16;i++){const u=-21+i*2.8;if(abs(u)<5)continue;l.box(u,v+(m?-.2:.2),3.2,1.5,.08,min(4.6,ch-4),'white',0,(i%2?.16:-.16))}}
 l.box(0,D-9.3,4.1,8.4,.3,2.8,'black');for(const u of [-2.7,0,2.7])l.box(u,D-9.47,4.4,2.3,.02,2.1,'screen');l.box(0,9.3,4.1,8.4,.3,2.8,'black');for(const u of [-2.7,0,2.7])l.box(u,9.47,4.4,2.3,.02,2.1,'screen')
 l.say('弘扬嘉庚精神　凝聚各方力量　建设一流大学',0,D-e-.02,-2.05,.62,{f:'h',col:'red'});l.say('弘扬嘉庚精神　凝聚各方力量　建设一流大学',0,e+.02,-2.05,.62,{f:'h',a:PI,col:'red'});l.say('嘉庚精神立校　诚毅品格树人',-hw+.02,D/2,-2.1,.8,{f:'h',a:PI/2,col:'dark'});l.say('嘉庚精神立校　诚毅品格树人',hw-.02,D/2-6,-2.1,.8,{f:'h',a:-PI/2,col:'dark'})
 // markings, emblem, baskets
 const line=(p,q,r,s,w=.06)=>l.box((p+r)/2,(q+s)/2,Z+.032,abs(r-p)+w,abs(s-q)+w,.005,'white'),ring=(u,v,r,A=0,B=2*PI,w=.06,col='white')=>{const n=max(8,round(r*abs(B-A)*2.2));for(let i=0;i<n;i++){const p=A+(B-A)*i/n,q=A+(B-A)*(i+1)/n;l.box(u+r*cos((p+q)/2),v+r*sin((p+q)/2),Z+.032,abs(B-A)*r/n+.02,w,.005,col,0,(p+q)/2+PI/2)}},c=D/2
 const full=(cv,ax)=>{const P=(x,y)=>ax?[y,cv+x]:[x,cv+y],L=(p,q,r,s)=>line(...P(p,q),...P(r,s));L(-14,-7.5,14,-7.5);L(-14,7.5,14,7.5);L(-14,-7.5,-14,7.5);L(14,-7.5,14,7.5);L(0,-7.5,0,7.5);for(const s of S){L(s*14,-2.45,s*8.2,-2.45);L(s*14,2.45,s*8.2,2.45);L(s*8.2,-2.45,s*8.2,2.45);const o=(x,r)=>ax?ring(0,cv+x,r,s>0?PI:0,s>0?2*PI:PI):ring(x,cv,r,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2);o(s*8.2,1.8);o(s*12.4,6.75);const [u,v]=P(s*12.8,0);l.put('hoop',u,v,ax?(s>0?0:PI):(s>0?-PI/2:PI/2),Z+.03)}}
 full(c,true);for(const s of S){const v=c+s*20.6;for(const q of S){l.put('hoop',q*12.8,v,q>0?-PI/2:PI/2,Z+.03);ring(q*12.4,v,5.4,q>0?PI/2:-PI/2,q>0?PI*1.5:PI/2)}}
 ring(0,c,3.3,0,2*PI,.5,'b2');ring(0,c,2.4,0,2*PI,.12,'b2');{const t='集美大学';let i=0;for(const h of t){const f=new Layout;f.say(h,0,0,0,1.05,{f:'x',col:'deep'});for(let k=0;k<f.P.length;k+=9){const p=j=>[(i-1.5)*1.12+f.P[k+j*3],c-.5+f.P[k+j*3+1],Z+.04];l.tri(p(0),p(1),p(2),'b2',0)}i++}}
 // way in from the side door, and the fitness room beside it
 if(side){for(const s of S){const v=vd+s*1.7;l.wall('u',v,20.5,b-T,3.5,{t:.2,z:Z,open:s<0?[{a:27.2,b:28.8,hi:2.2,t:'gap'}]:[{a:22.6,b:23.55,t:'shut'},{a:26.6,b:27.55,t:'shut'},{a:30.6,b:31.55,t:'shut'}]})}l.box((20.5+b)/2,vd,-1.55,b-20.5,3.2,.1,'white');for(let i=0;i<4;i++)l.lamp(22.4+i*3.4,vd,-1.55,1.2,.3);l.box((20.5+b)/2,vd,Z,b-20.5,3.2,.02,'floor',15);l.shade(20.6,vd-1.6,b-T,vd+1.6,Z+.02,2.23);l.box(18.8,D-16,Z,3.4,8,.02,'floor',15);l.shade(17.2,D-foot+.1,20.4,D-11.3,Z+.02,3.5);for(const v of [D-17,D-13.4])l.lamp(18.8,v,-.31,1.2,.3)
  const p=[23.7,fr[0],b-T,vd-1.8];l.wall('u',p[1]-.1,p[0],p[2],3.5,{t:.2,z:Z});l.wall('v',p[0]-.1,p[1]-.2,p[3],3.5,{t:.2,z:Z});l.box((p[0]+p[2])/2,(p[1]+p[3])/2,-.36,p[2]-p[0],p[3]-p[1],.05,'white');l.box((p[0]+p[2])/2,(p[1]+p[3])/2,Z,p[2]-p[0],p[3]-p[1],.025,'epoxy',6);l.shade(p[0],p[1],p[2],p[3],Z+.025,3.4);lamps(l,p[0],p[1],p[2],p[3],-.36,3,3)
  l.box(p[0]+.03,(p[1]+p[3])/2,Z+.5,.03,p[3]-p[1]-2,2,'steel');l.box(26,p[1]+.02,Z+.7,3.8,.03,1.9,'steel');for(let i=0;i<4;i++){l.put('bells',p[0]+.55,p[1]+2.2+i*3,PI/2,Z+.025);l.box(p[0]+4.2,p[1]+2.2+i*3,Z+.025,2,1.6,.02,'black')}for(let i=0;i<4;i++)l.put('press',p[2]-1.5,p[1]+2.9+i*2.7,-PI/2,Z+.025);for(let i=0;i<3;i++)l.put('rack',p[0]+2.4+i*3.1,p[1]+1.2,PI,Z+.025);for(let i=0;i<2;i++)l.put('tread',p[0]+4.4,p[3]-5-i*2.2,PI/2,Z+.025);l.folk.push([p[0]+4.4,p[1]+5.2,1,2,false,Z+.025],[p[2]-3.4,p[1]+4.8,PI/2,6,false,Z+.025]);l.box(27.98,vd-1.7-.12,Z+2.3,1.2,.03,.26,'dark');l.say('健身房',28,vd-1.7+.12,Z+2.34,.2,{a:PI,col:'dark'})}
 l.floor(a,0,b,D,R.H,.26,'white',0);l.decks.pop();l.low.pop();truss(l,R,ch-.1,5.3);for(let i=2;i<15;i++)for(const u of [-15,-9,-3,3,9,15])l.lamp(u,D*i/16,ch-1.35,1.1,.5)
 l.folk.push([-4,c+3,1.2,2,false,Z+.03],[3,c-5,4,0,false,Z+.03],[5.5,c+7,3,5,false,Z+.03],[-6,c-9,.5,7,false,Z+.03],[-22,D*.4,-PI/2,1,false],[21.8,D*.55,PI/2,6,false])
 return {ground:l,base:Z}}
// ---- 中山纪念楼: lobby of the school museum on the ground floor
function museum(R){
 const base=KIND.memorial.make(R),{a,b,D,H}=R,ch=H-.26,g=new Layout,Q=R.Q,w=8.8,n=26
 g.floor(a,0,b,D,0,.224,'dark',15);const hole=R.n>1&&Q?[Q.hole]:[];lids(g,[a,0,b,D],hole,H-.226);shell(g,R,0,{ground:true,win:{w:2.2,lo:.7,hi:ch-.8}})
 for(const s of [-1,1])g.wall('v',s*w,T,D-T,ch,{t:.24,col:'earth',open:[{a:D*.36,b:D*.36+4.6,hi:2.7,t:'gap'}]})
 for(let i=0;i<floor(2*w/.36);i++)g.box(-w+.3+i*.36,D/2,ch-.34,.07,D-1,.2,'dark');for(const u of [-5.5,-1.8,1.8,5.5])for(let j=0;j<3;j++)g.lamp(u,2+j*2.2,ch-.36,.22,.22)
 // oval ring of light over a long plinth
 const cv=D*.55,ell=(t,r)=>[(4.1+r)*cos(t),cv+(1.7+r)*sin(t)];for(let i=0;i<40;i++){const p=i/40*2*PI,q=(i+1)/40*2*PI,A=ell(p,0),B=ell(q,0),C=ell(q,-.42),E=ell(p,-.42),z=ch-.62,up=t=>[...t,z+.2];g.quad([...A,z],[...B,z],up(B),up(A),'wood');g.quad([...E,z],[...C,z],[...B,z],[...A,z],'wood');g.quad([...C,z],[...E,z],up(E),up(C),'wood');const [u,v]=ell((p+q)/2,-.21);g.lamp(u,v,z,.2,.2)}
 // pale wall in a shallow curve
 const rad=17,cy=D*.8-rad,P=(t,z)=>[rad*sin(t),cy+rad*cos(t),z],m=.47;for(let i=0;i<n;i++){const p=-m+2*m*i/n,q=-m+2*m*(i+1)/n;g.quad(P(p,.0),P(q,.0),P(q,3.1),P(p,3.1),'white');g.quad(P(p,3.1),P(q,3.1),[P(q,0)[0],P(q,0)[1]+.4,3.1],[P(p,0)[0],P(p,0)[1]+.4,3.1],'white');const [u,v]=P((p+q)/2,0);g.solid(u,v+.12,2*m*rad/n+.05,.3,0,3.1,-(p+q)/2);if(abs(p+q)<.62)g.mass(u*.965,v-.75,0,2*m*rad/n+.01,.75,.8,'soft',0,-(p+q)/2)}
 g.wall('u',D*.8+.55,-w,w,ch,{t:.2,col:'earth'});const on=(text,t,z,size,f='x',col='deep')=>{const v=cy+rad*cos(t)-(text.length*size*.54)**2/2/rad;g.say(text,rad*sin(t),v-.06,z,size,{f,col,a:-t})};on('集美大学校史馆',0,2.05,.62);on('嘉庚精神立校',-.32,2.35,.36);on('诚毅品格树人',-.32,1.8,.36);{const t=.33,[u,v]=P(t,0);g.box(u-.1,v-.14,1.15,2.9,.08,1.6,'black',0,-t);g.box(u-.1-.02,v-.19,1.22,2.7,.03,1.45,'screen',0,-t)}
 for(let i=0;i<9;i++)g.box(-2.8+i*.7,cy+rad*.985-1.0-.0*i,.8,.42,.3,.16+.08*(i%3),i%2?'paper':'stone');g.box(0,D*.36,.004,6,2.4,.006,'soft');for(let i=0;i<7;i++)g.box(-2.6+i*.87,D*.36+.5*sin(i*2),.01,.6,.9,.004,'paper')
 // side rooms: photographs on the left, old school desks on the right
 for(let i=0;i<floor((D-3)/2.5);i++){const v=1.8+i*2.5;for(const z of [1.05,1.95])g.box(a+T+.03,v,z,.05,1.7,.75,'paper');g.box(a+T+.06,v,1.13,.02,1.5,.55,i%2?'cloth4':'sky');g.box(a+T+.06,v,2.03,.02,1.5,.55,i%2?'cloth3':'cloth2')}for(const v of [D*.28,D*.62]){g.mass(-w-2.6,v,0,.9,2.6,.86,'deep');g.glass(-w-2.6,v,.86,.86,2.5,.32);g.box(-w-2.6,v,.87,.5,1.8,.03,'paper')}
 for(let j=0;j<3;j++)for(let i=0;i<4;i++)w+1.5+i*1.3<b-T-.75&&g.put('desk2',w+1.5+i*1.25,2.4+j*2,PI);g.box((w+b)/2,T+.03,.9,3.6,.05,1.3,'board');if(R.n>1&&Q){g.wall('v',Q.u-.1,Q.v+.7,D-T,ch,{t:.16});g.box(Q.u+Q.w/2,Q.v+.9,2.55,1,.05,.26,'soft');g.say('1楼',Q.u+Q.w/2,Q.v+.87,2.6,.17)}
 lamps(g,a+T,T,-w,D-T,ch,2.6,3);lamps(g,w,T,b-T,D-T,ch,2.6,3);for(const [p,q] of [[a+T,-w-.12],[-w+.12,w-.12],[w+.12,b-T]])g.shade(p,T,q,D-T,0,ch);g.folk.push([-2.6,D*.42,0,4,false],[4.6,D*.3,2.6,1,false],[-w-3.8,D*.45,PI/2,3,false]);return {...base,ground:g}}
// ---- 综合训练馆: badminton courts between two sides of galleries
function badminton(R){
 const {a,b,D}=R,l=new Layout,ch=R.H-.26,gw=3.4,W=b-a-2*T-2*gw,mid=(a+b)/2,f0=5,G=[3.4,6.6].filter(z=>z<ch-2.2)
 shell(l,R,0,{ground:true,no:['left','right','back'],win:{w:2.4,lo:.6,hi:3}});l.floor(a,0,b,D,0,.26,'floor',15);l.floor(a+T,f0,b-T,D-T,.02,.02,'court',0);l.floor(a,0,b,D,R.H,.26,'white',0);l.decks.pop();l.low.pop()
 for(const s of [a+T/2,b-T/2]){const L=[];for(let v=f0+2;v+3<D-2;v+=4.6)for(const z of [.9,...G.map(z=>z+.9)])if(z===.9||z+1.9<ch)L.push([v,z]);const z0=G.at(-1)+.9;l.wall('v',s,T,D-T,ch,{t:T,open:L.filter(q=>q[1]===z0).map(([v])=>({a:v,b:v+3,lo:z0,hi:z0+2,t:'win'}))})}
 l.wall('u',D-T/2,a,b,ch,{t:T,open:Array.from({length:floor((b-a-4)/4)},(_,i)=>({a:a+2+i*4,b:a+5+i*4,lo:4.4,hi:5.5,t:'win'}))});for(let i=0;i<8;i++){const u=mid+(i-3.5)*min(2.7,(W-1)/8);l.box(u,D-T-.03,1.5,1.7,.05,2.5,'deep');l.box(u,D-T-.06,1.62,1.45,.02,2.25,'paper');l.box(u,D-T-.075,1.85,1.2,.01,1.6,['sky','g6','grass','sun'][i%4]);l.cyl(u,D-T-.08,3.1,.001,.001,'stone')}
 // foyer
 l.wall('u',f0,a+T,b-T,ch,{t:.2,open:[{a:mid-1.6,b:mid+1.6,hi:2.6,t:'gap'},{a:a+T+.6,b:a+T+2.4,hi:2.5,t:'gap'},{a:b-T-2.4,b:b-T-.6,hi:2.5,t:'gap'}]});l.box(mid,(T+f0)/2,3.3,b-a-2*T,f0-T-.1,.2,'white');lamps(l,a+T,T,b-T,f0,3.3,3,4);l.shade(a+T,T,b-T,f0-.1,0,3.3);title(l,{...R,wide:6},mid+(b-mid)*.5,f0-.13,2.2,.6);l.put('guard',mid-4,1.5,PI);l.folk.push([mid-4,.95,PI,2,false]);for(const u of [a+3.5,b-3.5])l.put('cabinet',u,f0-.4)
 // galleries, open stairs in the front corners
 const run=6.2,vs=f0+1.4;for(const s of [-1,1]){const u0=s<0?a+T:b-T-gw,u1=u0+gw,in_=s<0?u1:u0;let z0=0;G.forEach((z,i)=>{const dirv=i%2?-1:1,v=i%2?vs+run+.0:vs,sw=1.5,su=s<0?u0+.75+(i%2?1.55:0):u1-.75-(i%2?1.55:0),hv=[vs-.0,vs+run]
   for(const r of cover([u0,f0+.1,u1,D-T],[[su-sw/2,hv[0],su+sw/2,hv[1]],...(i===0&&G.length>1?[]:[])]))l.floor(...r,z,.24,'white',0);l.flight(su-sw/2,su+sw/2,v,run,round((z-z0)/.17),z0,z,dirv);l.rail(in_,f0+.2,in_,D-T,z,1.05);const e=su+(s<0?1:-1)*(sw/2+.03);l.rail(e,hv[0]+(i%2?1.2:0),e,hv[1]-(i%2?0:1.2),z,1.0);z0=z})
  for(let v=f0+4.2;v<D-1;v+=6){l.box(in_,v,0,.34,.34,G.at(-1),'white');l.solid(in_,v,.34,.34,0,G.at(-1))}}
 // courts across the hall
 const L=13.4,B=6.1,nu=max(1,floor((W-.8)/(L+1.4))),nv=max(1,floor((D-f0-2)/(B+1.5)));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const u=mid+(i-(nu-1)/2)*(W/nu),v=f0+1+(D-f0-1.6)*(j+.5)/nv,ln=(p,q,w,d)=>l.box(u+p,v+q,.021,w,d,.004,'white');for(const s of [-1,1]){ln(0,s*B/2,L,.05);ln(0,s*2.59,L,.05);ln(s*L/2,0,.05,B);ln(s*(L/2-.76),0,.05,B);ln(s*1.98,0,.05,B);ln(s*(1.98+L/2)/2,0,L/2-1.98,.05);l.cyl(u,v+s*3.1,.02,.03,1.55,'dark',0,8);l.box(u,v+s*3.1,.02,.5,.34,.1,'dark');l.solid(u,v+s*3.1,.2,.2,0,1.55)}l.box(u,v,1.49,.03,B,.06,'white');l.glass(u,v,.78,.012,B,.72);l.solid(u,v,.06,B,.0,1.55);if((i+j)%2)l.folk.push([u-3.4,v+.6,PI/2,i*2+j,false],[u+3.6,v-.8,-PI/2,j+3,false])}
 truss(l,R,ch-.1);for(let i=1;i<9;i++)for(let j=0;j<4;j++)l.lamp(a+(b-a)*(j+.5)/4,f0+(D-f0)*i/9,ch-1.3,1.3,.4);l.shade(a+T,f0+.1,b-T,D-T,.02,ch,1);return {ground:l}}
// ---- 训练馆: gymnastics on mats between round pillars
function gymnastics(R){
 const {a,b,D}=R,l=new Layout,ch=R.H-.26,mid=(a+b)/2;shell(l,R,0,{ground:true,win:{w:3,lo:.8,hi:min(3.6,ch-.6),gap:1}});l.floor(a,0,b,D,0,.26,'wood',16);l.floor(a,0,b,D,R.H,.26,'white',0);l.decks.pop();l.low.pop()
 const nu=max(2,round((b-a)/8)),nv=max(2,round(D/8));for(let i=1;i<nu;i++)for(let j=1;j<nv;j++){const u=a+(b-a)*i/nu,v=D*j/nv;if(abs(u)<2&&v<6)continue;l.cyl(u,v,0,.34,ch,'white',0,18);l.cyl(u,v,0,.37,1.7,'mat',0,18);l.solid(u,v,.62,.62,0,ch);l.pool(u,v,.4,.4)}
 const mat=(u,v,w,d,h,c)=>{l.floor(u-w/2,v-d/2,u+w/2,v+d/2,h,h,c,0)},m=(b-a-3)/2;mat(mid-m/2-.5,D*.36,m-1,D*.3,.12,'mat');mat(mid+m/2+.5,D*.36,m-1,D*.3,.12,'mat2');mat(mid,D*.76,b-a-5,D*.3,.2,'mat')
 for(let i=0;i<3;i++)l.put('beam',mid+m/2+.5+(i-1)*2.6,D*.36,0,.12);for(let i=0;i<3;i++)l.put('vault',b-1.4,D*.55+i*2.1,0);for(const s of [-1,1]){l.bar([mid-m/2-3,D*.36+s*1.2,.12],[mid-m/2-3,D*.36+s*1.2,2.4],.04,'rail',7);}l.bar([mid-m/2-3,D*.36-1.2,2.38],[mid-m/2-3,D*.36+1.2,2.38],.025,'steel',6);l.solid(mid-m/2-3,D*.36-1.2,.1,.1,0,2.4);l.solid(mid-m/2-3,D*.36+1.2,.1,.1,0,2.4)
 // cups by the door
 for(const s of [-1,1]){const u=s*4.4;l.box(u,T+.2,1.2,3,.36,1.5,'wood');l.box(u,T+.4,1.26,2.88,.02,1.38,'dark');for(let i=0;i<9;i++)for(const z of [1.3,2]){const x=u-1.28+i*.32;l.cyl(x,T+.5,z,.05,.06,'dark',0,8);l.cyl(x,T+.5,z+.06,.02,.12,'wood',0,8,.1);l.cyl(x,T+.5,z+.18,.1,.16,'wood',0,8,.12)}l.solid(u,T+.35,3,.6,1.1,2.8)}
 lamps(l,a+T,T,b-T,D-T,ch,3.6,3.4);l.shade(a+T,T,b-T,D-T,0,ch,.9);title(l,{...R,wide:5},mid,D-T-.02,min(3.9,ch-.9),.7);l.folk.push([mid-m/2,D*.4,2,4,false,.12],[mid+3,D*.78,1,1,false,.2],[mid-4,D*.7,5,6,false,.2]);return {ground:l}}
// ---- 竞武馆: two carpets under high windows
function wushu(R){
 const {a,b,D}=R,l=new Layout,ch=R.H-.26,mid=(a+b)/2;shell(l,R,0,{ground:true,win:{w:2.2,lo:1.1,hi:2.7,gap:1.1}});l.floor(a,0,b,D,0,.26,'wood',16);l.floor(a,0,b,D,R.H,.26,'white',0);l.decks.pop();l.low.pop()
 for(const v of [T,D-T])for(let i=0;i<=round((b-a)/4.6);i++){const u=a+T+.3+(b-a-2*T-.6)*i/round((b-a)/4.6);if(v===T&&abs(u)<2.6)continue;l.mass(u,v+(v===T?.2:-.2),0,.5,.4,ch,'white');}
 const n=b-a>26?2:1,w=min(14,(b-a-3)/n-1),d=min(8,D-6);for(let i=0;i<n;i++){const u=mid+(i-(n-1)/2)*(w+1.2),v=D*.52;l.floor(u-w/2,v-d/2,u+w/2,v+d/2,.05,.05,'mat',0);l.box(u,v,.05,w-1,d-1,.012,'red');for(const s of [-1,1]){l.box(u+s*(w/2-.5),v,.055,.06,d-1,.01,'white');l.box(u,v+s*(d/2-.5),.055,w-1,.06,.01,'white')}l.box(u,v,.058,.06,d-1.1,.01,'white')}
 l.box(mid,D-T-.45,3.0,min(9,b-a-4),.04,.7,'red');l.say('学武先学礼　习武先习德',mid,D-T-.48,3.14,.42,{col:'paper'});for(let i=0;i<20;i++){const p=i/20*2*PI,q=(i+1)/20*2*PI,v=D-T-.04;l.tri([mid,v,ch-1.4],[mid+.75*cos(p),v,ch-1.4+.75*sin(p)],[mid+.75*cos(q),v,ch-1.4+.75*sin(q)],'dark',0);l.tri([mid,v-.02,ch-1.4],[mid+.6*cos(p),v-.02,ch-1.4+.6*sin(p)],[mid+.6*cos(q),v-.02,ch-1.4+.6*sin(q)],'paper',0)}l.say('武',mid,D-T-.08,ch-1.72,.7,{f:'x',col:'dark'})
 for(let i=0;i<6;i++)l.put('chairs',mid-3+i*1.2,D-1.1,0);for(const s of [-1,1]){l.bar([s<0?a+.8:b-.8,D*.3,.9],[s<0?a+.8:b-.8,D*.3+3,.9],.03,'wood');l.box(s<0?a+.8:b-.8,D*.3+1.5,0,.4,3.2,.08,'dark');for(let i=0;i<9;i++)l.bar([s<0?a+.75:b-.75,D*.3+.2+i*.32,.05],[s<0?a+.7:b-.7,D*.3+.2+i*.32,2.1],.016,'wood',5);l.solid(s<0?a+.8:b-.8,D*.3+1.5,.5,3.2,0,2)}
 lamps(l,a+T,T,b-T,D-T,ch,5,4);l.shade(a+T,T,b-T,D-T,0,ch,1);l.folk.push([mid-3,D*.5,1.3,3,false,.05],[mid+3.5,D*.6,4,0,false,.05]);return {ground:l}}
// ---- 游泳馆: gate hall of the open pool
function poolhall(R){
 const {a,b,D}=R,l=new Layout,ch=R.H-.26,mid=(a+b)/2,c=D*.52;shell(l,R,0,{ground:true,win:{w:2.6,lo:.5,hi:min(4,ch-.6),gap:1}});l.floor(a,0,b,D,0,.26,'floor',4);l.floor(a,0,b,D,R.H,.26,'white',0);l.decks.pop();l.low.pop()
 l.wall('u',c,a+T,b-T,ch,{t:.2,open:[{a:mid-2,b:mid+2,hi:2.7,t:'gap'},{a:a+3,b:a+3.95,t:'shut'},{a:b-3.95,b:b-3,t:'shut'}]});for(const u of [-1.5,-.5,.5,1.5])l.put('gate',mid+u*1.0,c-1.6);for(const s of [-1,1]){l.rail(mid+s*2,c-1.6,mid+s*2,c-.1,0,.98)}l.put('desk',mid+5.4,c-2.2,0);l.folk.push([mid+5.4,c-1.5,0,3,false]);l.put('bench',a+3,1.4,PI);l.put('vend',b-T-.5,2,-PI/2);l.put('plant',a+.8,c-.8);title(l,{...R,wide:5},mid+5.6,c-.12,2.5,.62);for(const [u,t] of [[a+3.5,'男更衣室'],[b-3.5,'女更衣室']]){l.box(u,c-.11,2.28,1.3,.03,.28,'dark');l.say(t,u,c-.13,2.34,.17,{col:'paper'})}
 for(const s of [-1,1])for(let i=0;i<6;i++)l.put('cabinet',s<0?a+1.4+i*1.02:b-1.4-i*1.02,c+.42,PI);for(const u of [-9,9])l.put('bench',mid+u,D-3,0);for(let i=0;i<7;i++)l.box(mid-9+i*.42,D-T-.05,1.1,.3,.05,.6,['s1','s2','s3','s4'][i%4]);l.say('水深1.8米　禁止跳水',mid+8.4,D-T-.03,2.5,.34,{});lamps(l,a+T,T,b-T,D-T,ch,3.2,3);l.shade(a+T,T,b-T,c-.1,0,ch);l.shade(a+T,c+.1,b-T,D-T,0,ch);return {ground:l}}
export {plates,lids,stacks,tables}
/** gate house: desk under the window, monitors of the cameras, keys, a couch for the night shift */
function lodge(R){
 const {a,b,D}=R,[l,ch]=hallOf(R,0,{no:['back','left']});lamps(l,a+T,T,b-T,D-T,ch,1.8,2)
 l.put('work',b-.75,D-1.25,-PI/2);l.put('chair',b-1.35,D-1.25,PI/2);l.folk.push([b-1.33,D-1.25,PI/2,2,true,.02,'guard']);l.pool(b-.75,D-1.25,1.0,1.6)
 l.put('cabinet',a+.62,D-.42,0);l.put('cabinet',a+1.56,D-.42,0);l.put('sofa',a+.62,1.75,PI/2);l.put('bin',b-.6,.62,PI)
 // six pictures on the wall, a board with keys, a cap on its hook
 const v=D-T-.02,m=.35;l.box(m,v,1.25,1.9,.08,1.2,'dark');for(let i=0;i<6;i++){const u=m-.6+(i%3)*.6,z=1.33+floor(i/3)*.54;l.box(u,v-.045,z,.54,.012,.46,'screen');l.box(u-.1+.05*(i%2),v-.053,z+.08,.2,.004,.12+.03*(i%3),'steel');l.box(u,v-.053,z+.03,.44,.004,.025,'soft')}
 l.box(a+T+.03,D-1.7,1.2,.05,.9,.7,'wood');for(let i=0;i<12;i++)l.box(a+T+.065,D-2.03+(i%4)*.22,1.68-floor(i/4)*.2,.02,.03,.1,'steel')
 l.say('门卫室',m,v-.05,2.52,.2,{f:'x',col:'deep'});return {ground:l}}
export const SPECIAL={
 体育学院门卫室:{fix:R=>Object.assign(R,{a:-2.15,b:2.25,D:4.2,H:3,n:1}),make:lodge},
 陈延奎图书馆:{fix:R=>Object.assign(R,{a:-31,b:31,D:56.5,H:4.4,n:4,num:2}),make:yankui},
 嘉庚图书馆:{fix:R=>Object.assign(R,{a:-28,b:28,D:47,H:4.2,n:min(4,max(3,R.n))}),make:court},
 光前体育馆:{fix:R=>Object.assign(R,{a:-35.2,b:35.2,D:85.1,H:min(12.6,max(9.6,R.top-.6)),n:1}),make:arena,sunk:true,lead:true},
 玻璃房:{fix:R=>Object.assign(R,{a:-18.05,b:14.9,D:74.55,H:4.5,n:3}),make:mall,sunk:true,lead:true},
 陈企标体育馆:{fix:R=>Object.assign(R,{a:-39.6,b:23.8,D:81.5,H:13,n:1}),make:chengyi},
 ...Object.fromEntries([1,2,3,4,5].map(i=>['集友楼'+i+'号',{fix:R=>Object.assign(R,{H:3.1,n:18})}])),
 中山纪念楼:{fix:R=>R,make:museum},集美大学综合训练馆:{fix:R=>Object.assign(R,{H:min(11,R.H)}),make:badminton},
 材塗膳厅:{fix:R=>Object.assign(R,{a:-23,b:23,D:32,H:5.4,n:1})},材塗膳厅二楼:{fix:R=>Object.assign(R,{a:-23,b:23,D:32,H:5.4,n:1})},竞武馆:{fix:R=>Object.assign(R,{H:min(8,max(6.4,R.H))}),make:wushu},训练馆:{fix:R=>Object.assign(R,{H:5.4}),make:gymnastics},诚毅游泳馆:{fix:R=>Object.assign(R,{H:min(6,R.H)}),make:poolhall}}
