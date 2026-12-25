// 陈延奎图书馆 inside. Five storeys; the street door leads into the second one, as the library's own floor list says. After the panorama of the
// hall: a block with tall lattice windows over the entrance, one straight granite stair from the 2nd by way of the 3rd to the platform on the 4th
// floor, planted granite tiers beside it, rough stone piers with galleries between them, and a glass hip roof on trusses.
import {Layout} from './layout.mjs'
import {shell,lamps,well,flights,dice,FILL,T} from './rooms.mjs'
import {plates,lids,stacks,tables} from './halls.mjs'
const {PI,sin,cos,abs,max,min,floor,round,hypot}=Math
const glazed=(l,p,q,r,s,z=0,h=1.04)=>{const L=hypot(r-p,s-q),n=max(1,round(L/1.5)),a=Math.atan2(s-q,r-p),m=[(p+r)/2,(q+s)/2];l.bar([p,q,z+h],[r,s,z+h],.032,'steel',6);l.bar([p,q,z+h-.13],[r,s,z+h-.13],.014,'steel',5);for(let i=0;i<=n;i++)l.box(p+(r-p)*i/n,q+(s-q)*i/n,z,.05,.05,h,'steel');abs(a)<.1||abs(abs(a)-PI)<.1?l.glass(...m,z+.08,L-.06,.015,h-.28):l.glass(...m,z+.08,.015,L-.06,h-.28);l.solid(...m,L,.08,z,z+h,a)}
const plate=(l,text,u,v,z,a,s=.21)=>{const w=text.length*s*1.07+.3,c=cos(a),d=sin(a);l.box(u,v,z,w,.05,s*1.75,'dark',0,a);for(const e of [1,-1])l.say(text,u+e*d*.03,v-e*c*.03,z+s*.42,s,{col:'paper',a:e>0?a:a+PI})}
const round4=(l,u,v,a=0)=>{l.put('cafe',u,v);for(let i=0;i<3;i++){const b=a+i*2.094;l.put('tub',u+.82*sin(b),v-.82*cos(b),b+PI)}l.pool(u,v,1.5,1.5,0,.14)}
export function yankui(R){
 const {a,b,D,H}=R,ch=H-.26,d=dice(77),n=4,t=.32,N=26,w=5.4,hw=8.6,v0=8.4,vb=v0+2.2,vs=13.2,L0=vs+N*t,L1=L0+3,e=L1+N*t,v5=e+3.6,Q=well(R,{u:a+T+.4,v:2,w:4.2,d:6.3}),levels=[]
 const block=[-w,v0,w,vb],HOLE=[null,[-hw,v0,hw,L0],[-hw,v0,hw,e],[-hw,v0,hw,v5],[-hw,v0,hw,v5]],P=[12.6,L0-.75,e-2.4]
 const bays=[[v0+.1,P[0]-.7],[P[0]+.7,P[1]-.7],[P[1]+.7,P[2]-.7],[P[2]+.7,v5-.1]]
 /** gallery edge on side s between v p and q: brick course, stepped plaster below, glass rail with a carved stone box in the middle */
 const band=(l,s,p,q,box=true)=>{const m=(p+q)/2,L=q-p,E=(o,i,z,h,c,k=0)=>l.box(s*(o+i)/2,m,z,o-i,L,h,c,k);E(hw+.12,hw-.55,-.62,.7,'soft',1);E(hw+.12,hw-.62,.08,.07,'white');E(hw+.12,hw-.42,-.86,.24,'white');E(hw+.12,hw-.22,-1.1,.24,'white');l.solid(s*(hw-.2),m,.62,L,-1.1,.15)
  if(box&&L>4){l.mass(s*(hw-.24),m,.15,.5,1.9,.98,'stone');l.box(s*(hw-.24),m,1.13,.58,2,.06,'white');const f=s*(hw-.5);for(const e of [-1,1])for(let i=0;i<3;i++)l.bar([f,m+e*(.14+i*.24),.98-i*.0],[f,m+e*(.62+i*.12),.36+i*.12],.012,'white',4);l.bar([f,m-.16,.55],[f,m+.16,.55],.012,'dark',3);l.bar([f,m-.16,.55],[f,m,.76],.012,'dark',3);l.bar([f,m+.16,.55],[f,m,.76],.012,'dark',3);glazed(l,s*(hw-.24),p,s*(hw-.24),m-.98,.15);glazed(l,s*(hw-.24),m+.98,s*(hw-.24),q,.15)}else glazed(l,s*(hw-.24),p,s*(hw-.24),q,.15)}
 /** the same across the court, between u p and q at v; f: the side that faces the court */
 const cross=(l,p,q,v,f)=>{const m=(p+q)/2,L=q-p;l.box(m,v-f*.2,-.62,L,.6,.7,'soft',1);l.box(m,v-f*.17,.08,L,.68,.07,'white');l.box(m,v-f*.22,-.9,L,.4,.28,'white');l.solid(m,v-f*.2,L,.6,-.9,.15);glazed(l,p,v-f*.2,q,v-f*.2,.15)}
 const pier=(l,s,v,h,cap)=>{l.box(s*(hw-.12),v,0,1.2,1.2,h,'stone',2);l.box(s*(hw-.735),v,0,.03,.16,h-.02,'soft');l.solid(s*(hw-.12),v,1.2,1.2,0,h);if(cap){l.box(s*(hw-.12),v,h-.28,1.34,1.34,.16,'white');l.box(s*(hw-.12),v,h,1.34,1.34,.1,'white')}}
 const inner=(l,list)=>{for(const s of [-1,1])for(const v of list){l.box(s*17.2,v,0,.62,.62,ch,'white');l.solid(s*17.2,v,.62,.62,0,ch);l.box(s*17.2,v,0,.7,.7,.14,'deep')}}
 /** granite tiers with plants beside a flight that starts at v */
 const tiers=(l,v)=>{for(const s of [-1,1]){for(let i=0;i<3;i++){const f=v+i*N*t/3,g=v+(i+1)*N*t/3,z=H*(i+1)/3+.42;l.mass(s*(w+.75),(f+g)/2,0,1.5,g-f-.02,z,'stone',2);l.box(s*(w+.75),(f+g)/2,z,1.56,g-f+.02,.06,'white');l.mass(s*(w+2.26),(f+g)/2,0,1.5,g-f-.02,min(z+.62,H+.42),'stone',2);for(const x of [-.75,.75]){l.put('pots',s*(w+2.26),(f+g)/2+x,PI/2,min(z+.62,H+.42));l.put(i%2?'pots':'urn',s*(w+.75),(f+g)/2+x*.9,PI/2,z+.06)}}l.put('andon',s*(w+.45),v-.45,0,0);l.put('urn',s*(w+1.6),v-.5,0,0)}}
 const LAMP=(l,z)=>{for(const s of [-1,1])lamps(l,s<0?a+T:hw+.8,T+.3,s<0?-hw-.8:b-T,D-T,ch,3.4,3.2)}
 for(let k=-1;k<4;k++){
  const l=new Layout,here=HOLE[max(0,k)],over=HOLE[k+1]
  if(k<0){plates(l,[a,0,b,D],[],0,.224,'floor',15);lids(l,[a,0,b,D],[Q.hole],H-.226);shell(l,R,0,{no:['front'],win:{w:2.2,lo:1.1,hi:ch-.8,gap:1.3}})}
  else{plates(l,[a,0,b,D],[...(here?[here]:[]),Q.hole],0,.224,k?'floor':'stone',k?15:4);if(k)l.floor(...block,0,.224,'floor',15);lids(l,[a,0,b,D],[over,...(k<3?[Q.hole]:[])],H-.226);if(k<3)lids(l,block,[],H-.226);shell(l,R,0,{ground:k===0,win:{w:2.6,lo:k?.6:.9,hi:ch-.55,gap:.9}})}
  // enclosure of the corner stair
  l.wall('v',Q.u+Q.w+.1,Q.v+1.2,Q.v+Q.d+.1,ch,{t:.16});l.wall('u',Q.v+Q.d+.09,a+T,Q.u+Q.w+.18,ch,{t:.16});plate(l,(k+2)+'楼',Q.u+Q.w+.6,Q.v+1.5,2.62,PI/2,.24)
  for(const s of [-1,1])l.shade(s<0?a+T:hw+.8,T,s<0?-hw-.8:b-T,D-T,0,ch,.8)
  if(k<0){ // nobody has published what is down here: a plain columned floor
   LAMP(l);lamps(l,-hw,T+.3,hw,D-T,ch,3.4,3.2);for(const u of [-17.2,-hw,hw,17.2])for(const v of [12.6,21,29.4,37.8,46.2]){l.box(u,v,0,.7,.7,ch,'white');l.solid(u,v,.7,.7,0,ch);l.box(u,v,0,.78,.78,.14,'deep')}for(const v of [16.8,33.6])for(const u of [-12.9,12.9])l.put('bench',u,v,PI/2)}
  if(k===0){ // hall behind the door
   LAMP(l);lamps(l,-w,T+.3,w,v0+1.4,ch,3.2,2.6);for(const u of [-2.4,-1.2,0,1.2,2.4])l.put('gate',u,3.9);for(const s of [-1,1])l.rail(s*2.55,3.9,s*4.8,3.9,0,.96)
   l.put('desk',9.8,3.4,-PI/2);l.folk.push([10.5,3.4,-PI/2,3,false]);for(const u of [-7.2,-8.3])l.put('kiosk',u,.62,PI);for(const u of [13.2,15.4,17.6])l.put('sofa',u,.75,PI)
   for(const s of [-1,1]){l.box(s*4.7,vb-.75,0,1.0,1.0,.55,'deep');l.box(s*4.7,vb-.75,.55,1.0,1.0,H-1.1,'stone');l.solid(s*4.7,vb-.75,1,1,0,H)}
   for(let i=0;i<3;i++){const v=5.9+i*2.1;for(const [x,y,A] of [[-.7,-.7,-PI/4],[.7,-.7,PI/4],[.7,.7,-PI/4],[-.7,.7,PI/4]])l.box(x*.72,v+y*.72,.001,1.5,.09,.006,'deep',0,A+PI/2)}for(const u of [-2,2])l.box(u,7.4,.001,.1,8.2,.006,'deep')
   for(const s of [-1,1]){for(const v of P)pier(l,s,v,H);pier(l,s,v0,H);for(let i=0;i<3;i++)l.put('seat',s*(hw-.9),v0+1.5+i*.62,s>0?-PI/2:PI/2);l.mass(s*7.3,12.7,0,1.7,.5,.42,'stone');for(const x of [-.4,.4])l.put('pots',s*7.3+x,12.7,0,.42)}
   l.flight(-w,w,vs,N*t,N,0,H,1,true);tiers(l,vs)
   // closed core under the landing and the upper flight
   for(const s of [-1,1])l.wall('v',s*(hw-.1),L0-.1,D-9.5,ch,{t:.2,open:[{a:e,b:e+.95,t:'shut'}]});l.wall('u',D-9.5,-hw,hw,ch,{t:.2});lamps(l,-hw,D-9,hw,D-T,ch,3.4,3)
   // rooms on the south side (u>0) and on the north side
   const X=hw+3.3,rooms=[[1,9.6,21,'多媒体培训教室','class'],[1,21,30,'特藏室','rare'],[1,30,42,'华侨华人资料中心','books'],[1,42,D-T,'社科报刊阅览厅','press'],[-1,9.6,17,'自助文印系统','copy'],[-1,17,42,'电子阅览厅','pc'],[-1,42,D-T,'教师检索室','pc']]
   for(const s of [-1,1]){const Rm=rooms.filter(r=>r[0]===s),door=r=>{const m=r[1]+1.9;return {a:m-.75,b:m+.75,hi:2.4,t:'gap'}};l.wall('v',s*X,9.6,D-T,ch,{t:.18,open:Rm.flatMap(r=>[door(r),...(r[2]-r[1]>6?[{a:r[1]+4,b:r[2]-1,lo:.9,hi:2.6,t:'glass'}]:[])])})
    for(const r of Rm){l.wall('u',r[1],s<0?a+T:X,s<0?-X:b-T,ch,{t:.16});const v=r[1]+1.9,x=s*(X-.12);l.box(x,v,2.62,.05,r[3].length*.25+.3,.4,'dark');l.say(r[3],s*(X-.15),v,2.71,.22,{col:'paper',a:s>0?-PI/2:PI/2})
     const q={u0:s<0?a+T:X+.1,u1:s<0?-X-.1:b-T,v0:r[1]+.1,v1:r[2]-.1,z:0,H,out:-1,door:-99,flip:s>0}
     if(r[4]==='class')FILL.class(l,{...q,u0:q.u0+2.4},d);if(r[4]==='pc'){FILL.pc(l,{...q,u0:q.u0+(s>0?2:0),u1:q.u1-(s<0?2.4:0)});}
     if(r[4]==='rare'){for(let i=0;i<9;i++)l.put('cabinet',s*(X+3.4+i*1.0),r[1]+.42,PI);tables(l,X+3.4,b-1.4,r[1]+2.2,r[2]-1,d,.06)}
     if(r[4]==='books'){stacks(l,X+7.4,b-.9,r[1]+.6,r[2]-.8);tables(l,X+2.2,X+7,r[1]+3.4,r[2]-1,d,.12)}
     if(r[4]==='press'){tables(l,X+2.4,b-6,r[1]+2.6,r[2]-1,d,.18);for(let i=0;i<5;i++)l.put('stack',b-3.2,r[1]+1.3+i*2.3,0)}
     if(r[4]==='copy'){for(let i=0;i<5;i++)l.put('copier',-X-3-i*2.4,r[1]+.75,PI);l.put('work',-X-6,r[2]-1.7,0);l.put('work',-X-9,r[2]-1.7,0)}}}
   for(const u of [-5.4,0,5.4])l.put('sofa',u,D-1.0,0);for(const s of [-1,1])l.put('plant',s*7.6,D-1);l.folk.push([1.4,7.2,.4,5,false],[-3.2,11.6,2.6,1,false],[hw+1.6,26,PI,6,false])}
  if(k>0){
   LAMP(l);if(k<3)lamps(l,-hw+.4,(k===1?e+1:v5+.4),hw-.4,D-T,ch,3.4,3);else lamps(l,-hw+.4,v5+.5,hw-.4,D-T,ch,3.4,3);lamps(l,-hw+.4,.4,hw-.4,v0-.4,ch,3.4,3)
   const end=[0,L0,e,v5][k];inner(l,[12.6,21,29.4,37.8,46.2])
   for(const s of [-1,1]){
    for(const v of [v0,...P])pier(l,s,v,k<3?H:1.3,k===3);for(const [p,q] of bays){if(k===1&&p>P[1])continue;if(p<end)band(l,s,p,q)}
    if(k===1&&P[2]<v5)band(l,s,e+.6>P[2]?P[2]+.7:P[2],P[2]+.75,false)
    // over the entrance: galleries beside the block
    cross(l,s>0?w+.4:-hw+.5,s>0?hw-.5:-w-.4,v0,-1)}
   if(k===1)for(const s of [-1,1])for(const v of [L0+.16])l.mass(s*(w+1.6),v,0,3.1,.3,.62,'stone')
   // the block over the entrance
   const open=[0,1,2,3].map(i=>({a:-4.1+i*2.05+.16,b:-4.1+(i+1)*2.05-.16,lo:k===1?.75:.15,hi:k===1?H-.5:H-1.0,t:'glass'}))
   if(k<3){l.wall('u',vb-.12,-w,w,H-.02,{t:.24,col:'soft',k:0,skirt:null,open});for(const s of [-1,1]){l.box(s*(w-.45),vb+.06,k===1?-.62:0,1.15,.36,H+(k===1?.62:0),'stone',2);l.wall('v',s*w,T,vb-.24,ch,{t:.18,open:[{a:3.2,b:4.7,hi:2.4,t:'gap'}]})}
    for(const o of open){const m=(o.a+o.b)/2;for(let i=1;i<6;i++)l.box(m,vb+.02,o.lo+(o.hi-o.lo)*i/6,o.b-o.a,.03,.03,'dark');for(const x of [-.55,-.2,.2,.55])l.box(m+x,vb+.02,o.lo,.03,.03,o.hi-o.lo,'dark')}
    if(k===1)l.box(0,vb+.02,-.62,2*w,.34,.7,'soft',1);else for(let i=0;i<4;i++)l.box(-3.075+i*2.05,vb+.02,-.62,1.5,.05,.5,'white')
    if(k===1)l.box(0,vb+.02,H-.5,2*w-1.2,.3,.16,'soft',1);tables(l,-4.4,4.4,1.2,vb-.8,d,.1)}
   else{for(let i=0;i<9;i++)l.box(-4.2+i*1.05,vb-.14,.35,.5,.3,.6,'soft',1);l.box(0,vb-.14,-.5,2*w,.34,.85,'soft',1);l.box(0,vb-.14,.95,2*w,.36,.14,'soft',1);l.solid(0,vb-.14,2*w,.34,-.5,1.1);for(const s of [-1,1]){l.box(s*(w-.45),vb-.1,-.5,1.15,.44,1.9,'stone',2);glazed(l,s*w,v0,s*w,vb-.3,0);l.solid(s*(w-.45),vb-.1,1.15,.44,-.5,1.4)}for(const u of [-3.4,-1.2,1.2,3.4])l.put('pots',u,vb-.6);round4(l,-2.3,v0-1.6);round4(l,2.3,v0-1.6,1)}
   // galleries: a place to sit
   for(const s of [-1,1])if(k===1){l.put('sofa',s*7.1,2.2,PI);l.put('tea',s*7.1,3.4);l.put('sofa',s*7.1,4.7,0)}else for(const v of [2.6,5.4])round4(l,s*7.1,v,v)
   // reading rooms along both sides, shelves towards the windows
   for(const s of [-1,1]){const A=s<0?-hw-9:hw+2.2,B=s<0?-hw-2.2:hw+9,from=k===1?9.6:12
    if(k===1)tables(l,s<0?A+1:A,s<0?B:B-1,from,D-2,d,.16);else{for(const [p,q] of bays)if(q-p>4)for(const o of [-1.9,1.9])round4(l,s*(hw+1.5),(p+q)/2+o,o);tables(l,s<0?A:A+1.2,s<0?B-1.2:B,v5+2,D-2,d,.12)}
    stacks(l,s<0?a+.9:hw+9.4,s<0?-hw-9.4:b-.9,9.4,D-1.6);if(k!==1)stacks(l,s<0?-17:hw+3.6,s<0?-hw-3.6:17,12,v5)}
   if(k===1){l.flight(-w,w,L1,N*t,N,0,H,1,true);tiers(l,L1);l.wall('u',e+.12,-hw+.4,hw-.4,ch,{t:.2,col:'soft',skirt:null});stacks(l,-hw+.8,hw-.8,e+2.2,D-1.2);for(const s of [-1,1])plate(l,'社科书库',s*(hw+1.9),L0+1.5,2.75,s>0?-PI/2:PI/2,.3)}
   if(k===2){ // platform at the head of the stair, the edge of the fifth floor above it
    for(const s of [-1,1])l.mass(s*(w+1.6),e+.16,0,3.1,.3,.62,'stone');for(const u of [-3.1,3.1]){l.box(u,v5+.3,0,.6,.6,ch,'white');l.solid(u,v5+.3,.6,.6,0,ch);l.box(u,(v5+D)/2,H-.6,.5,D-v5-.6,.36,'white')}
    plate(l,'工具书区',0,v5+3.2,2.75,0,.32);stacks(l,-hw+.8,hw-.8,v5+4.2,D-6);tables(l,-hw+1,hw-1,D-5.4,D-1.2,d,.16);for(const s of [-1,1])plate(l,'社科书库',s*(hw+1.9),e+1.9,2.75,s>0?-PI/2:PI/2,.3)}
   if(k===3){
    // lettered band, opening in three bays
    l.box(0,v5+.05,-1.5,2*hw-.9,.5,1.62,'white');l.box(0,v5+.02,.12,2*hw-.9,.62,.07,'white');l.solid(0,v5+.05,2*hw-.9,.5,-1.5,.19);const V=v5-.22
    l.box(-6.35,V+.01,-1.18,1.12,.03,.05,'deep');l.box(-6.35,V+.01,-.11,1.12,.03,.05,'deep');for(const x of [-6.89,-5.81])l.box(x,V+.01,-1.18,.05,.03,1.12,'deep');l.say('書',-6.35,V-.01,-1.0,.86,{f:'h',col:'deep'});l.say('tuān',-5.3,V-.01,-1.12,.2,{f:'h',col:'dark'})
    l.say('书籍',-3.75,V-.01,-.92,.86,{f:'x',col:'dark'});l.say('是人类进步的阶梯',1.75,V-.01,-.98,.38,{f:'h',col:'dark',gap:1.5});l.say('BOOKS ARE THE LADDER OF HUMAN PROGRESS',1.95,V-.01,-.42,.17,{f:'h',col:'dark'})
    for(const u of [-2.75,2.75]){l.box(u,v5+.1,0,.6,.6,ch,'white');l.solid(u,v5+.1,.6,.6,0,ch)}for(const [p,q] of [[-hw+.5,-3.05],[-2.45,2.45],[3.05,hw-.5]])glazed(l,p,v5+.05,q,v5+.05,.19)
    // brick posts and shallow arches all round, brick course on top
    for(const s of [-1,1]){const M=[v0+.2,...bays.flatMap(([p,q])=>q-p>4?[(p+q)/2]:[]),...P,v5-.2].sort((x,y)=>x-y);for(const v of M){l.box(s*(hw+.35),v,.02,.62,.62,H-.5,'soft',1);l.solid(s*(hw+.35),v,.62,.62,0,H)}
     for(let i=0;i+1<M.length;i++){const p=M[i]+.4,q=M[i+1]-.4;if(q-p<1)continue;for(let j=0;j<8;j++){const x=(j+.5)/8,y=.42*sin(PI*x);l.box(s*(hw+.2),p+(q-p)*x,H-1.35+y,.75,(q-p)/8+.01,.1,'white')}}
     l.box(s*(hw+.35),(v0+v5)/2,H-.62,.7,v5-v0+.6,1.0,'soft',1)}
    l.box(0,v0-.35,H-.62,2*hw+1.4,.7,1.0,'soft',1);l.box(0,v5+.35,H-.62,2*hw+1.4,.7,1.0,'soft',1)
    // glass hip roof
    const z0=H+.36,z1=H+2.7,r0=v0+6.5,r1=v5-6.5,G=(...p)=>{l.G.quad(p[0],p[1],p[2],p[3],0xbcd2d6,0)};G([-hw,v0,z0],[0,r0,z1],[0,r1,z1],[-hw,v5,z0]);G([hw,v5,z0],[0,r1,z1],[0,r0,z1],[hw,v0,z0]);G([hw,v0,z0],[0,r0,z1],[0,r0,z1],[-hw,v0,z0]);G([-hw,v5,z0],[0,r1,z1],[0,r1,z1],[hw,v5,z0])
    const c=round((v5-v0)/.75);for(let i=1;i<c;i++){const v=v0+(v5-v0)*i/c,q=min(1,(v-v0)/6.5,(v5-v)/6.5);for(const s of [-1,1])l.bar([s*hw,v,z0-.03],[s*hw*(1-q),v,z0+(z1-z0)*q-.03],.022,'white',3)}for(let i=1;i<12;i++){const u=-hw+2*hw*i/12,q=1-abs(u)/hw;l.bar([u,v0,z0-.03],[u,v0+6.5*q,z0+(z1-z0)*q-.03],.022,'white',3);l.bar([u,v5,z0-.03],[u,v5-6.5*q,z0+(z1-z0)*q-.03],.022,'white',3)}
    const A=(p,q,r=.09)=>l.bar(p,q,r,'rail',6);A([0,r0,z1-.1],[0,r1,z1-.1],.11);for(const s of [-1,1]){A([s*hw,v0,z0-.1],[0,r0,z1-.1],.11);A([s*hw,v5,z0-.1],[0,r1,z1-.1],.11)}
    const m=3;for(let i=0;i<=m;i++){const v=r0+(r1-r0)*i/m;for(const s of [-1,1]){A([s*hw,v,z0-.1],[0,v,z1-.1]);A([s*hw*.5,v,(z0+z1)/2-.1],[0,v,z0-.2],.05)}A([-hw,v,z0-.2],[hw,v,z0-.2],.06);if(i<m)for(const s of [-1,1])A([s*hw,v,z0-.1],[0,r0+(r1-r0)*(i+1)/m,z1-.1],.05)}
    l.box(0,v0,z0-.26,2*hw+.5,.3,.3,'white');l.box(0,v5,z0-.26,2*hw+.5,.3,.3,'white');for(const s of [-1,1])l.box(s*hw,(v0+v5)/2,z0-.26,.3,v5-v0,.3,'white')
    // study rooms along the east wall, foreign books on the south side
    const y=D-4.6;l.wall('u',y,-15.4,15.4,ch,{t:.12,col:'white',skirt:null,open:[0,1,2,3,4,5].flatMap(i=>{const p=-15.4+i*5.133;return [{a:p+.3,b:p+1.3,hi:2.3,t:'gap'},{a:p+1.5,b:p+4.85,lo:.1,hi:2.7,t:'glass'}]})});for(let i=0;i<7;i++)l.wall('v',-15.4+i*5.133,y,D-T,ch,{t:.12});for(let i=0;i<6;i++){const m=-15.4+(i+.5)*5.133;l.put('table4',m+.3,D-2.2);for(const x of [-.6,.6])for(const q of [-1,1])l.put('chair',m+.3+x,D-2.2+q*.86,q<0?PI:0)}
    plate(l,'研讨间',0,y-.2,2.85,0,.3);plate(l,'外文书库',hw+1.9,v5+1.6,2.75,-PI/2,.3);plate(l,'社科书库',-hw-1.9,v5+1.6,2.75,PI/2,.3);stacks(l,-hw+.8,hw-.8,v5+2.6,y-2)
    l.rail(Q.u,Q.v1-.04,Q.u+Q.w/2,Q.v1-.04);const [x0,y0,X0,Y0]=Q.hole;l.box((x0+X0)/2,(y0+Y0)/2,H-.258,X0-x0+.1,Y0-y0+.1,.03,'white')}
   l.folk.push([-hw-1.7,L0+1.4,PI/2,k*2+1,false],[hw+4,14+k*5,-PI/2,k*3,false])}
  levels.push([l,k])}
 const f=[flights(R,Q,true),flights(R,Q,false)];for(let k=-1;k<3;k++)levels.push([f[k<0?0:1],k])
 // the lowest storey is only drawn for somebody on it or on the stair to it
 return {levels,n,all:true,well:Q,base:-H,see:(i,k)=>i>=0?k>-.45||i<1:k<.3}}
