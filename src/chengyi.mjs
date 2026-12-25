// 陈企标体育馆 inside, after the film (lobby, trophy cases, passage under the stand, court) and the picture of the opening ceremony (rostrum side).
// Shapes only, neutral colours; banners of single events are left out, and so is every word that cannot be read.
import {Layout} from './layout.mjs'
import {T} from './rooms.mjs'
const {PI,sin,cos,abs,max,min,floor,round,hypot}=Math
export function chengyi(R){
 const {a,b,D}=R,l=new Layout,ch=R.H-.26,S=[-1,1]
 // plan: hall behind the wall W0, floor of the court F, gangway round it G (inner edge I, outer edge O)
 const uc=-7.9,W0=18.2,F=[uc-23,34.7,uc+23,64.7],I=[F[0]-3.2,30.3,F[2]+3.2,67.9],O=[I[0]-1.2,29.1,I[2]+1.2,69.2],ZG=4,AL=a+T,AR=b-T,VE=D-T,TUN=[uc-9.5,uc+9.5],VOM=13.2
 l.floor(a,0,b,D,0,.3,'floor',15)
 // ---- shell
 const bays=(f,t,n)=>Array.from({length:n},(_,i)=>f+(t-f)*(i+.5)/n),hw=(f,t,n)=>bays(f,t,n).map(u=>({a:u-1.35,b:u+1.35,lo:10.1,hi:11.6,t:'win'}))
 l.wall('u',VE+T/2,a,b,ch,{t:T,col:'pink',open:hw(a,b,6)})
 l.wall('v',a+T/2,T,VE,ch,{t:T,col:'pink',open:[{a:3,b:5.6,lo:1,hi:3.2,t:'win'},{a:8,b:10.6,lo:1,hi:3.2,t:'win'},...hw(W0,D,6)]})
 l.wall('v',b-T/2,T,VE,ch,{t:T,col:'pink',open:[{a:3,b:5.6,lo:1,hi:3.2,t:'win'},{a:7.6,b:10.6,lo:5.6,hi:8.4,t:'win'},{a:14.4,b:17,lo:5.6,hi:8.4,t:'win'},...hw(W0,D,6)]})
 l.box((a+b)/2,D/2,ch,b-a,D,.24,'white')
 // front: glass hall between the pillars, plain wall on both sides
 const gl=-22.4,gr=13,zg=10.6;l.wall('u',T/2,a,gl,ch,{t:T});l.wall('u',T/2,gr,b,ch,{t:T});l.box((gl+gr)/2,T/2,zg,gr-gl,T,ch-zg,'wall')
 for(const [p,q] of [[gl,-1.8],[1.8,gr]]){l.glass((p+q)/2,T/2,0,q-p,.02,zg);l.solid((p+q)/2,T/2,q-p,T,0,zg)}l.glass(0,T/2,2.8,3.6,.02,zg-2.8);l.solid(0,T/2,3.6,T,2.8,zg)
 for(let i=0;i<=24;i++){const u=gl+(gr-gl)*i/24;if(abs(u)<1.7)continue;l.box(u,T/2,0,.07,.14,zg,'steel')}for(const z of [3.0,5.6,8.2,zg-.1])l.box((gl+gr)/2,T/2,z,gr-gl,.16,.08,'steel');for(const s of S){l.box(s*1.8,T/2,0,.12,.2,3,'steel');l.box(s*1.75,.62,0,.05,1.1,2.4,'steel');l.solid(s*1.75,.62,.05,1.1,0,2.4)}
 l.box(0,1.1,0,3.2,1.6,.012,'dark')
 const pier=(u,v,w,d,h)=>{l.mass(u,v,0,w,d,h,'soft');l.box(u,v,0,w+.08,d+.08,.95,'dark');for(const z of [2.0,2.9,4.9])if(z<h-.3)l.box(u,v,z,w+.03,d+.03,.1,'deep')}
 for(let j=-3;j<4;j++){const u=uc+3.2+5.1*j;if(abs(u)>1.4)pier(u,4.6,.8,.8,ch)}
 // ---- lobby: panels with white lines and a diamond between pale piers, the trophy cases in the low passage behind
 const U1=9.8,P=[-36,-27.6,-19.2,-10.8,-2.4,6];l.wall('u',13,AL,U1,ch-3.1,{t:.2,z:3.1,col:'panel',skirt:null});l.box((AL+U1)/2,12.78,3.1,U1-AL,.44,1.2,'stone',4);l.box((AL+U1)/2,12.7,3.02,U1-AL,.6,.1,'deep')
 for(const u of P)pier(u,12.75,1.5,1.4,ch)
 for(let i=0;i<P.length;i++){const p=P[i]+.75,q=(P[i+1]??U1)-(P[i+1]?.75:0),m=(p+q)/2,v=12.87,w=q-p;if(w<4)continue
  const z=(4.3+ch)/2,r=1.55,ln=(x0,z0,x1,z1)=>{const L=hypot(x1-x0,z1-z0),nx=-(z1-z0)/L*.07,nz=(x1-x0)/L*.07;l.quad([x0-nx,v,z0-nz],[x1-nx,v,z1-nz],[x1+nx,v,z1+nz],[x0+nx,v,z0+nz],'white');l.quad([x0+nx,v,z0+nz],[x1+nx,v,z1+nz],[x1-nx,v,z1-nz],[x0-nx,v,z0-nz],'white')}
  for(const s of S)ln(m+s*2.35,4.3,m+s*2.35,ch);ln(m,4.3,m,z-r);ln(m,z+r,m,ch);for(const s of S){ln(m,z-r,m+s*r*.8,z);ln(m,z+r,m+s*r*.8,z)}}
 l.floor(AL,13.1,U1,W0,3.3,.2,'white',0);l.decks.pop()
 const v1=17,op=TUN.map(u=>({a:u-1.5,b:u+1.5,hi:2.45,t:'gap'}));l.wall('u',v1,AL,U1,3.1,{t:.2,col:'soft',k:1,open:[...op,{a:-33.5,b:-31.7,hi:2.15,t:'shut'}]})
 for(const [m,w] of [[-23.4,6.2],[-7.2,6.4]]){const v=v1-.45;l.mass(m,v,0,w,.7,.5,'white');l.box(m,v+.3,.5,w,.06,2.0,'soft');l.box(m,v,2.5,w,.72,.16,'white');l.glass(m,v-.33,.5,w,.02,2);l.solid(m,v,w,.7,.5,2.6)
  for(const s of S)l.box(m+s*w/2,v,.5,.05,.7,2,'steel');for(let k=0;k<3;k++){const z=.62+.62*k;if(k)l.glass(m,v,z-.03,w-.1,.56,.02);for(let i=0;i<11;i++){const u=m-w/2+.75+(w-1.9)*i/10,t=(i*7+k*3)%5;if(t<2)l.box(u,v+.1,z,.34,.03,.26,t?'wood':'paper');else if(t<4)l.cyl(u,v,z,.05,.05,'dark',0,8).cyl(u,v,z+.05,.02,.12,'steel',0,6).cyl(u,v,z+.17,.03,.15,'steel',0,9,.09);else l.cyl(u,v+.05,z,.1,.04,'steel',0,10)}}
  l.box(m+w/2-.42,v+.22,.62,.62,.03,1.8,'board');l.say('生命因运动精彩',m+w/2-.42,v+.19,2.2,.2,{f:'x',col:'white',down:true});l.lamp(m,v-.9,2.96,w-.6,.16)}
 for(const [u,w] of [[4.6,1.5],[7.6,1.7],[-13.4,1.6],[-29.5,1.6]]){l.box(u,v1-.13,.75,w,.05,1.5,'rail');l.box(u,v1-.16,.82,w-.14,.02,1.36,'paper')}
 for(let i=0;i<5;i++)for(const v of [15])l.lamp(-34+i*9.6,v,3.04,1.2,.3)
 for(let i=0;i<9;i++)l.box((AL+U1)/2,1.4+i*1.35,.001,gr-AL-1,.09,.006,'dark')
 // open stair on the right, balcony with a glass rail beside it
 const X0=15.6,X1=21.4;l.wall('v',U1+.1,13,W0,ch,{t:.2,col:'wall',skirt:null});l.floor(U1+.2,13,AR,W0,ZG,.3,'floor',15);l.floor(U1-.0,9.5,X0-.1,13,ZG,.34,'floor',15);l.box((U1+X0)/2,9.46,ZG-.75,X0-U1,.2,1.0,'stone',4)
 l.wall('u',13.1,U1+.2,AR,ZG-.3,{t:.2,col:'soft',open:[{a:11.2,b:12.9,hi:2.15,t:'shut'},{a:21.9,b:23.1,hi:2.15,t:'shut'}]});l.flight(X0,X1,3.9,9.1,25,0,ZG,1,true,'carpet')
 const grail=(u0,v0,u1,v1,z0,z1=z0)=>{const A=Math.atan2(v1-v0,u1-u0),L=hypot(u1-u0,v1-v0),n=max(1,round(L/1.6));for(let i=0;i<n;i++){const t=(i+.5)/n,z=z0+(z1-z0)*t;const u=u0+(u1-u0)*t,v=v0+(v1-v0)*t;if(z0===z1)l.G.box(u,v,z+.12,L/n-.06,.015,.82,0xbcd2d6,0,A);else{const e=.03/L,q=(k,h)=>[u0+(u1-u0)*k,v0+(v1-v0)*k,z0+(z1-z0)*k+h],A0=q(i/n+e,.14),A1=q((i+1)/n-e,.14),B0=q(i/n+e,.94),B1=q((i+1)/n-e,.94);l.G.quad(A0,A1,B1,B0,0xbcd2d6);l.G.quad(B0,B1,A1,A0,0xbcd2d6)}l.solid(u,v,L/n,.08,min(z0,z)-.1,z+1.1,A)}for(let i=0;i<=n;i++){const t=i/n;l.box(u0+(u1-u0)*t,v0+(v1-v0)*t,z0+(z1-z0)*t,.045,.045,1.0,'steel')}l.bar([u0,v0,z0+1.03],[u1,v1,z1+1.03],.035,'wood',8)}
 grail(U1+.1,9.5,X0-.12,9.5,ZG);grail(X0-.1,9.5,X0-.1,13,ZG);grail(U1+.1,9.5,U1+.1,12.9,ZG);grail(X1+.1,13,AR,13,ZG);for(const u of [X0+.06,X1-.06])grail(u,4.05,u,12.9,.1,ZG)
 for(let u=AL+.5;u<AR;u+=.62)l.box(u,6.6,ch-.16,.16,13,.1,'stone');l.cyl(12.6,7.2,ch-.34,1.7,.3,'dark',0,28);l.cyl(12.6,7.2,ch-.36,1.45,.04,'paper',0,28);for(let i=0;i<6;i++)for(const v of [3,9.6])l.lamp(-33+i*9.4,v,ch-.24,1.1,.34)
 l.put('guard',3.6,2.2,PI);l.folk.push([3.6,1.6,PI,3,false],[-9,9,2.4,1,false]);l.shade(AL,T,AR,12.4,0,ch,.8)
 // ---- hall: rows of seats
 const box=(q,z,h,col='stone')=>{l.box((q[0]+q[2])/2,(q[1]+q[3])/2,z-h,q[2]-q[0],q[3]-q[1],h,col);l.decks.push({q:[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]],z});l.solid((q[0]+q[2])/2,(q[1]+q[3])/2,q[2]-q[0],q[3]-q[1],z-h,z-.03)}
 const rc=(ax,c0,c1,f,t)=>ax==='u'?[f,min(c0,c1),t,max(c0,c1)]:[min(c0,c1),f,max(c0,c1),t]
 /** rows parallel to ax, the first one at `at`, climbing away from the court; gaps [{a,b,n}] leave out the first n rows */
 const tier=(ax,at,out,f,t,n,dep,z0,dz,{gaps=[],aisle=9.2,back=0}={})=>{const nb=max(1,round((t-f)/aisle)),B=(t-f)/nb
  for(let i=0;i<n;i++){const c0=at+out*dep*i,c1=c0+out*(dep+(i===n-1?back:0)),z=z0+dz*i;let seg=[[f,t]];for(const g of gaps)if(i<g.n)seg=seg.flatMap(([p,q])=>g.a>=q||g.b<=p?[[p,q]]:[[p,g.a],[g.b,q]].filter(s=>s[1]-s[0]>.1))
   for(const [p,q] of seg)box(rc(ax,c0,c1,p,q),z,dz+.14)
   const c=c0+out*(dep/2+.12);for(let j=0;j<nb;j++){let blocks=[[f+B*j+.62,f+B*(j+1)-.62]];for(const g of gaps)if(i<g.n)blocks=blocks.flatMap(([p,q])=>g.a-.1>=q||g.b+.1<=p?[[p,q]]:[[p,g.a-.2],[g.b+.2,q]]);for(const [p,q] of blocks){const m=floor((q-p)/.54);if(m<1)continue;for(let k=0;k<m;k++){const s=p+(q-p)*(k+.5)/m;ax==='v'?l.put('shell',c,s,out>0?-PI/2:PI/2,z):l.put('shell',s,c,out>0?0:PI,z)}ax==='v'?l.solid(c,(p+q)/2,.42,q-p,z,z+.8):l.solid((p+q)/2,c,q-p,.42,z,z+.8)}}
   for(let j=0;j<=nb;j++){const s=min(t-.32,max(f+.32,f+B*j)),w=j%nb?1.1:.62;if(gaps.some(g=>i<=g.n&&s+w/2>g.a&&s-w/2<g.b))continue;const q=rc(ax,c0-out*.32,c0,s-w/2,s+w/2),zz=z-dz/2;l.box((q[0]+q[2])/2,(q[1]+q[3])/2,z-dz,q[2]-q[0],q[3]-q[1],dz/2,'soft');l.decks.push({q:[[q[0],q[1]],[q[2],q[1]],[q[2],q[3]],[q[0],q[3]]],z:zz})}}}
 /** closed side of a stand at s, rows from..n */
 const cheek=(ax,at,out,s,n,dep,z0,dz,zb,lo=0)=>{for(let i=0;i<n;i++){const q=rc(ax,at+out*dep*i,at+out*dep*(i+1),s-.08,s+.08),z=z0+dz*i;l.box((q[0]+q[2])/2,(q[1]+q[3])/2,zb,q[2]-q[0],q[3]-q[1],z-zb+.02,'soft');l.solid((q[0]+q[2])/2,(q[1]+q[3])/2,q[2]-q[0],q[3]-q[1],zb,z-.02)}void lo}
 // gangway and corners
 box([O[0],O[1],O[2],I[1]],ZG,.4,'floor');box([O[0],I[3],O[2],O[3]],ZG,.4,'floor');box([O[0],I[1],I[0],I[3]],ZG,.4,'floor');box([I[2],I[1],O[2],I[3]],ZG,.4,'floor')
 for(const u of [[AL,O[0]],[O[2],AR]])for(const v of [[W0+.1,I[1]],[I[3],VE]])box([u[0],v[0],u[1],v[1]],ZG,.4,'floor')
 for(const u of [[I[0],F[0]],[F[2],I[2]]])for(const v of [[I[1],F[1]],[F[3],I[3]]])box([u[0],v[0],u[1],v[1]],ZG,ZG,'soft')
 // lower rows on three sides, the rostrum on the fourth
 const LO=[4,.8,2.6,.35],UP=[12,.85,4.4,.4],EN=[4,.85,4.4,.4],RO=20.2
 tier('u',F[3]+.03,1,F[0],F[2],...LO,{back:-.03});tier('v',F[0]-.03,-1,F[1],F[3],...LO,{back:-.03});tier('v',F[2]+.03,1,F[1],F[3],...LO,{back:-.03})
 for(const [p,q] of [[F[0],uc-RO],[uc+RO,F[2]]]){tier('u',F[1]-.03,-1,p,q,...LO,{aisle:5,back:-.03});box([p,I[1],q,F[1]-3.2],ZG,.5,'floor')}
 // upper rows; openings with doors in the long stands, one way through to the lobby
 const g4=u=>({a:u-1.7,b:u+1.7,n:4}),far=[uc-18.4,uc,uc+18.4],way={a:VOM-1.3,b:VOM+1.3,n:99}
 tier('u',O[3],1,O[0],O[2],...UP,{gaps:far.map(g4),back:VE-O[3]-UP[0]*UP[1]});tier('u',O[1],-1,O[0],O[2],...UP,{gaps:[g4(uc),way],back:O[1]-W0-.1-UP[0]*UP[1]})
 tier('v',O[0],-1,I[1],I[3],...EN,{back:O[0]-AL-3.4});tier('v',O[2],1,I[1],I[3],...EN,{back:AR-O[2]-3.4})
 for(const u of [O[0],O[2]]){cheek('u',O[3],1,u,...UP,ZG);cheek('u',O[1],-1,u,...UP,ZG)}for(const v of [I[1],I[3]]){cheek('v',O[0],-1,v,...EN,ZG);cheek('v',O[2],1,v,...EN,ZG)}
 const mouth=(at,out,u)=>{const v=at+out*3.4;for(const s of S)cheek('u',at,out,u+s*1.7,4,.85,4.4,.4,ZG);box([u-1.7,min(at,v),u+1.7,max(at,v)],ZG,.4,'floor');l.wall('u',v+out*.1,u-1.7,u+1.7,2,{t:.2,z:ZG,col:'soft',open:[{a:u-1.2,b:u+1.2,hi:1.92,t:'shut'}]});l.box(u,v-out*.04,ZG,.03,.06,1.86,'deep');l.box(u,v-out*.03,ZG+1.97,.5,.05,.16,'leaf');l.rail(u-1.7,v,u+1.7,v,6.0,.95);for(const s of S)l.rail(u+s*1.75,at+out*1.7,u+s*1.75,v,5.2,.95)}
 for(const u of far)mouth(O[3],1,u);mouth(O[1],-1,uc)
 box([VOM-1.3,W0-.1,VOM+1.3,O[1]],ZG,.3,'floor');for(const s of S)cheek('u',O[1],-1,VOM+s*1.3,...UP,ZG)
 // wall between lobby and hall
 l.wall('u',W0,AL,AR,ch,{t:.2,k:1,open:[...op,{a:VOM-1.3,b:VOM+1.3,lo:ZG,hi:6.5,t:'gap'},...hw(a,b,6)]});l.solid(VOM,W0,2.6,.2,0,ZG-.03)
 // passages under the stand, with framed photographs
 for(const u of TUN){for(const s of S){l.wall('v',u+s*1.6,v1+.1,F[1]-.2,2.6,{t:.2,col:'soft'});for(let i=0;i<9;i++)for(const z of [.95,1.6]){l.box(u+s*1.485,19.4+i*1.05,z,.03,.86,.56,'rail');l.box(u+s*1.465,19.4+i*1.05,z+.05,.02,.76,.46,(i+s)%3?'paper':'stone')}}l.box(u,(v1+F[1])/2,2.45,3.2,F[1]-v1,.14,'white');for(let i=0;i<5;i++)l.lamp(u,18.8+i*3.4,2.41,.3,1.2);l.shade(u-1.5,v1+.1,u+1.5,F[1]-.2,0,2.44)}
 // ---- walls round the court: long low vents, doors, rail on top
 const vents=(ax,at,f,t,o,skip=[])=>{for(let s=f+1.6;s<t-1;s+=2.7){if(skip.some(([p,q])=>s+.8>p&&s-.8<q))continue;const c=at+o*.02;ax==='u'?l.box(s,c,.42,1.5,.03,.36,'dark').box(s,c+o*.012,.52,1.4,.03,.03,'rail').box(s,c+o*.012,.64,1.4,.03,.03,'rail'):l.box(c,s,.42,.03,1.5,.36,'dark').box(c+o*.012,s,.52,.03,1.4,.03,'rail').box(c+o*.012,s,.64,.03,1.4,.03,'rail')}}
 const dr=[uc-9,uc+9].map(u=>({a:u-.95,b:u+.95,hi:2.15,t:'shut'}));l.wall('u',F[3]+.1,F[0],F[2],2.58,{t:.2,col:'soft',open:dr});for(const s of S)l.wall('v',uc+s*23.1,F[1]-.2,F[3]+.2,2.58,{t:.2,col:'soft'})
 l.wall('u',F[1]-.1,F[0],F[2],2.58,{t:.2,col:'soft',open:[...op,{a:uc-1.1,b:uc+1.1,hi:2.15,t:'shut'}]});for(let i=0;i<13;i++)l.box(uc-7.2+i*1.2,F[1]+.01,2.3,.17,.05,.17,'black')
 vents('u',F[3],F[0],F[2],-1,dr.map(d=>[d.a,d.b]));vents('u',F[1],F[0],F[2],1,[...op.map(d=>[d.a,d.b]),[uc-1.3,uc+1.3],[uc-20.6,uc-12.6],[uc+12.6,uc+20.6]]);vents('v',F[0],F[1],F[3],1);vents('v',F[2],F[1],F[3],-1)
 // upright joints of the wooden panels
 for(let i=1;i<25;i++)for(const s of S)l.box(uc+s*22.99,F[1]+i*1.2,.1,.02,.025,2.46,'deep');for(let i=1;i<38;i++){const u=F[0]+i*46/38;for(const [v,G] of [[F[3]-.01,dr],[F[1]+.01,[...op,{a:uc-1.2,b:uc+1.2}]]])if(!G.some(g=>u>g.a-.05&&u<g.b+.05))l.box(u,v,.1,.025,.02,2.46,'deep')}
 l.rail(F[0],F[3]+.06,F[2],F[3]+.06,2.6,.95);for(const s of S){l.rail(uc+s*23.06,F[1],uc+s*23.06,F[3],2.6,.95);l.rail(uc+s*20.45,F[1]-.06,uc+s*23,F[1]-.06,2.6,.95)}
 // rostrum: two rows of long desks before the gangway
 box([uc-RO,I[1],uc+RO,F[1]-.03],2.6,.4,'floor');box([uc-17.4,I[1],uc+17.4,32.5],3.0,.4,'floor');l.rail(uc-18.9,F[1]-.06,uc+18.9,F[1]-.06,2.6,.95);l.wall('u',I[1]+.05,uc-RO,uc+RO,1.4,{t:.1,z:2.6,col:'soft',skirt:null,open:S.map(s=>({a:uc+s*18.7-.8,b:uc+s*18.7+.8,hi:1.5,t:'gap'}))})
 for(const [v,z] of [[33.75,2.6],[31.95,3.0]]){for(let i=0;i<4;i++){const u=uc-12.3+8.2*i;l.mass(u,v,z,8.1,.5,.74,'wood');l.box(u,v,z+.74,8.16,.56,.05,'deep');for(let k=0;k<8;k++)l.put('chair',u-3.6+k*1.03,v-.7,PI,z)}}
 for(const s of S){const u=uc+s*18.7;l.flight(u-.78,u+.78,32.66,2.34,8,2.6,ZG,-1,true)}
 l.rail(uc-RO,I[1]-.02,uc-19.5,I[1]-.02,ZG,.95);l.rail(uc-17.9,I[1]-.02,uc+17.9,I[1]-.02,ZG,.95);l.rail(uc+19.5,I[1]-.02,uc+RO,I[1]-.02,ZG,.95)
 // two stairs with a landing run down along the front of the rostrum towards the middle
 for(const s of S){const v0=F[1]+.02,v2=F[1]+1.5,q=(p,t)=>[min(uc+s*p,uc+s*t),v0,max(uc+s*p,uc+s*t),v2];box(q(19,RO+.2),2.6,2.6,'soft');box(q(15.4,16.6),1.3,1.3,'soft');l.flightU(v0,v2,uc+s*13,2.4,8,0,1.3,s);l.flightU(v0,v2,uc+s*16.6,2.4,8,1.3,2.6,s)
  const h=(p,zp,t,zt)=>{const A=uc+s*p,B=uc+s*t,v=v2-.05;for(const k of [.98,.6,.3])l.bar([A,v,zp+k],[B,v,zt+k],k>.9?.035:.018,k>.9?'wood':'steel',6);const n=max(1,round(abs(t-p)/1.1));for(let i=0;i<=n;i++)l.box(A+(B-A)*i/n,v,zp+(zt-zp)*i/n,.045,.045,.98,'steel');for(let i=0;i<4;i++){const e=(i+.5)/4;l.solid(A+(B-A)*e,v,abs(B-A)/4,.07,min(zp,zt)-.1,zp+(zt-zp)*e+1)}};h(13,0,15.4,1.3);h(15.4,1.3,16.6,1.3);h(16.6,1.3,19,2.6);h(19,2.6,RO+.2,2.6);l.rail(uc+s*(RO+.2),v0,uc+s*(RO+.2),v2,2.6,.95)}
 // ---- upper walls: folded panels between broad pilasters
 const fold=(ax,at,o,f,t,n,zb)=>{const B=(t-f)/n;for(let i=0;i<=n;i++){const s=min(t-.5,max(f+.5,f+B*i)),c=at+o*.2;ax==='u'?l.box(s,c,zb,.95,.4,ch-zb,'stone',4):l.box(c,s,zb,.4,.95,ch-zb,'stone',4)}
  for(let i=0;i<n;i++){const m=round((B-1)/.92),w=(B-1)/m;for(let k=0;k<m;k++){const s=f+B*i+.5+w*(k+.5),win=abs(s-(f+B*(i+.5)))<1.35+w/2,an=(k%2?.17:-.17);for(const [p,q] of win?[[zb,9.95],[11.75,12.0]]:[[zb,12.0]])if(q>p)ax==='u'?l.box(s,at+o*.14,p,w*1.01,.05,q-p,'white',0,an):l.box(at+o*.14,s,p,w*1.01,.05,q-p,'white',0,PI/2+an)}}}
 fold('u',VE,-1,a,b,6,8.9);fold('u',W0+.1,1,a,b,6,8.9);fold('v',AL,1,W0,D,6,6);fold('v',AR,-1,W0,D,6,6)
 for(let i=0;i<6;i++){const u=a+(b-a)*(i+.5)/6;l.lamp(u,VE-.6,12.2,7.4,.16);l.lamp(u,W0+.7,12.2,7.4,.16)}
 // steel space frame
 for(let i=0;i<=11;i++){const v=W0+1.6+(VE-W0-3.2)*i/11;l.bar([AL,v,ch-.1],[AR,v,ch-.1],.05,'rail',4);l.bar([AL,v,ch-1.15],[AR,v,ch-1.15],.05,'rail',4);const m=28;for(let j=0;j<m;j++){const p=AL+(AR-AL)*j/m,q=AL+(AR-AL)*(j+1)/m;l.bar([p,v,j%2?ch-.1:ch-1.15],[q,v,j%2?ch-1.15:ch-.1],.028,'rail',4)}}
 for(let j=1;j<14;j++){const u=AL+(AR-AL)*j/14;l.bar([u,W0+.3,ch-1.15],[u,VE-.2,ch-1.15],.04,'rail',4)}for(let i=0;i<5;i++)for(let j=0;j<6;j++)l.lamp(uc-20+i*10,30.4+j*7.7,ch-1.3,2.4,.4)
 // ---- court: basketball in the middle, badminton at one end
 l.box(uc,49.7,.001,46,30,.02,'court',0);l.box(uc,49.7,.02,28.6,15.6,.012,'courtwood',16);const Z=.034,line=(p,q,r,s,w=.06)=>l.box((p+r)/2,(q+s)/2,Z,abs(r-p)+w,abs(s-q)+w,.004,'white'),ring=(u,v,r,A=0,B=2*PI)=>{const n=max(8,round(r*abs(B-A)*2.2));for(let i=0;i<n;i++){const p=A+(B-A)*(i+.5)/n;l.box(u+r*cos(p),v+r*sin(p),Z,abs(B-A)*r/n+.02,.06,.004,'white',0,p+PI/2)}},c=49.7
 line(uc-14,c-7.5,uc+14,c-7.5);line(uc-14,c+7.5,uc+14,c+7.5);for(const x of [-14,0,14])line(uc+x,c-7.5,uc+x,c+7.5);ring(uc,c,1.8)
 for(const s of S){line(uc+s*14,c-2.45,uc+s*8.2,c-2.45);line(uc+s*14,c+2.45,uc+s*8.2,c+2.45);line(uc+s*8.2,c-2.45,uc+s*8.2,c+2.45);ring(uc+s*8.2,c,1.8,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2);ring(uc+s*12.4,c,6.75,s>0?PI/2:-PI/2,s>0?PI*1.5:PI/2);l.put('hoop',uc+s*12.8,c,s>0?-PI/2:PI/2,.03)}
 for(const v of [43.2,56.8]){const u=F[0]+4.3;for(const x of [-3.05,-2.59,0,2.59,3.05])line(u+x,v-6.7,u+x,v+6.7,.04);for(const y of [-6.7,-5.94,-1.98,1.98,5.94,6.7])line(u-3.05,v+y,u+3.05,v+y,.04);for(const s of S)l.mass(u+s*3.1,v,0,.07,.07,1.55,'steel');for(const z of [.8,.95,1.1,1.25,1.4])l.box(u,v,z,6.1,.012,.02,'rail');for(let i=1;i<24;i++)l.box(u-3.05+i*6.1/24,v,.8,.014,.012,.7,'rail');l.box(u,v,1.48,6.1,.03,.06,'white');l.solid(u,v,6.1,.1,.6,1.55)}
 // ---- hangings with words that can be read on the film
 for(const s of S){const u=s<0?AL+.75:AR-.75,A=s<0?PI/2:-PI/2;l.box(u,75,7.7,.05,4.6,2.7,'banner');l.say('为党育人',u-s*.04,75,9.25,.86,{f:'x',a:A,col:'white'});l.say('为国育才',u-s*.04,75,8.15,.86,{f:'x',a:A,col:'white'})}
 l.box(F[0]+.03,c,1.45,.04,6.2,.86,'banner');l.say('从诚毅校园出发',F[0]+.06,c,1.62,.52,{f:'h',a:PI/2,col:'white'})
 l.shade(F[0],F[1],F[2],F[3],.03,ch,1.1);l.folk.push([uc-3,c+2,1,2,false],[uc+2.4,c-3,4,0,false],[uc+4,c+4,3,5,false],[F[0]+4,45.4,PI,6,false],[F[0]+4.8,40.6,0,4,false],[uc-6,72.25,PI,7,true,5.2],[uc+7,75.6,PI,3,true,6.8])
 return {ground:l}}
