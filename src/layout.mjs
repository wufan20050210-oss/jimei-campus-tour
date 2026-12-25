// A small drawing board for the inside of buildings. Plan coordinates: u to the right and v inwards when you look in through the door,
// z up from the floor of the entrance. Everything drawn here also knows what the frog may stand on and what is in the way.
import * as T from 'three'
import {cladding,pane} from './surface.mjs'
import {person,seated,sitAt,hold,LOOK,TEACHERS,GUARD} from './body.mjs'
import LETTERS from './letters_in.json'
// colours of the rooms; what the films and photographs show of single houses stands in THEME, the rest is the same sort of finish as seen there
export const TONE={wall:0xf0ece3,white:0xf8f6f1,floor:0xd9d3c7,stone:0xc0b8ab,dark:0x474d50,black:0x2a2e30,steel:0xb2babd,wood:0xc89c68,deep:0x8d745a,soft:0xe0dcd3,paper:0xfbfaf6,board:0x2c5a46,screen:0x34424a,rail:0x818a8f,slat:0xb98552,earth:0x9c6a58,lawn:0x7fae58,leaf:0x5d9148,trunk:0x8a7458,
 pink:0xe3c0ae,court:0x3d9f84,courtwood:0xdf9a5f,panel:0xc4836d,carpet:0xb3243f,seat:0x3f6fae,sofa:0x7d8c96,baize:0x2f8a5c,pong:0x2d6f9c,banner:0xc4262e,b1:0x9c4a3c,b2:0x3f6486,b3:0xc9a24d,b4:0x4d7a5c,b5:0xe6dfd0,b6:0x7a5a78,b7:0x2f3d4c,s1:0x3f79b8,s2:0xe0b63c,s3:0xc94f3f,s4:0x4f9a5e,g1:0xd9473c,g2:0xefc23e,g3:0x4d9bd0,g4:0x64ab5a,g5:0xf3efe6,g6:0xe88a3a,
 dado:0xc9d8cf,dline:0x8fb3a2,door:0xa8703f,frame:0x6f8fa8,cab:0xc4d0d5,part:0x8fb8d0,mesh:0x3f6f96,labtop:0x4fa6d2,labside:0x8cc3dc,column:0xe0dcd3,counter:0xe07a3c,mat:0x3f7fb5,mat2:0xd98a3c,curtain:0x6b9cc4,drape:0x8c2430,seat2:0xe8622c,seat3:0xe9c52f,epoxy:0x8fb0ac,rug:0x9c6455,cloth1:0x7ea6cc,cloth2:0xe2a9a4,cloth3:0x9dbf94,cloth4:0xe6cf8e,board2:0x3f8f8a,red:0xc8322f,sun:0xf2c14a,sky:0x6fb3dc,grass:0x7cb56a}
// every sort of house has its own paint: a coloured band along the foot of the walls, doors, curtains, furniture. Bench tops, computer desks, the exercise
// floor, the seats of the arena and the hall follow the pictures the colleges show of them; the paint of ordinary rooms is a guess.
const PAINT={teaching:{dado:0xb5d2c2,dline:0x6fa38c,door:0xa66a3c,curtain:0x6b9cc4,floor:0xd8d2c4},dorm:{wall:0xf6efe0,dado:0xf0cfa4,dline:0xd79a5c,door:0x5f8fa3,curtain:0x7fb0a6,frame:0x4f7fa6},office:{wall:0xf3ede2,dado:0xd2ab7c,dline:0x94693f,door:0x8a5531,curtain:0xb9c7bd,column:0xe6d6bd},
 hotel:{wall:0xf4e8d4,dado:0xb98a5e,dline:0x7d5433,door:0x7b4a2c,curtain:0xa65a4a,floor:0xdcc9a8,sofa:0x4f7f86},library:{wall:0xf4eee2,dado:0xc79a6b,dline:0x8a6240,door:0x8f5d38,curtain:0x9fb8a4,seat:0x5a8a86},canteen:{wall:0xfaf1df,dado:0xf2b56b,dline:0xd9702f,door:0xc9622e,column:0xf0a45a},
 gym:{dado:0x5a93c4,dline:0xf0c04a,door:0x3f6f96,seat:0x3576b8,cab:0xaec4d2},theatre:{wall:0xe3b88a,soft:0xd9a876,dado:0x8a5636,dline:0x5e3823,door:0x6e3f27,stone:0xb98f6b},shop:{dado:0xf6d9a0,dline:0xe2622e,door:0xc9622e,counter:0xe0512e},memorial:{wall:0xf3e8d4,dado:0x9a5a42,dline:0x6e3b2a,door:0x7b4430,curtain:0x9b3a35},
 pool:{wall:0xeaf5f6,dado:0x55b7d0,dline:0x2f86b0,door:0x3f7fa6},lodge:{dado:0xaac6d4,dline:0x5f8fa3,door:0x5f7f94,curtain:0x8fb0c4},activity:{wall:0xf8f0e2,dado:0x86c5bd,dline:0x3f9a92,door:0xd9803c,curtain:0xf0cf9c,column:0xf2c684},workshop:{wall:0xeef0ea,dado:0x7db28c,dline:0xf0c04a,door:0x4f7f94}}
const THEME=[[/陈企标体育馆/,{dado:0xe3c0ae,dline:0x8a5a4a,floor:0xc3c6c6,deep:0x8a5a4a,soft:0xe1ddd5,white:0xf1f0ec}],[/陈延奎图书馆/,{floor:0xdaccb2,deep:0x7f8d8f,stone:0xc6b9a4,soft:0xe6ddcd}],[/图书馆/,{floor:0xdcd3c0,seat:0x8a6a4c}],[/宿舍|学生公寓|留学生/,{floor:0xe2ddd1}],[/食堂|餐厅|膳厅/,{floor:0xe0d6c4}],[/影剧院/,{floor:0xd3c2aa,seat:0xa8392f,soft:0xd2ab80,slat:0xa8794c,wood:0xb98a5c}],[/游泳馆/,{floor:0xc4dfe6,stone:0xa9cdd6}],[/超市|书店|玻璃房/,{floor:0xe6e3dc}],[/光前体育馆/,{floor:0xd6c7ae,soft:0xd8b48a,slat:0xb58a5c,wall:0xe9d2ae,dado:0xc08e5a,dline:0x8a5f38,rail:0xc9ccca}],[/中山|庄重文/,{floor:0xcfc5b4}],[/工程|训练中心|印刷/,{floor:0xa9b3a8}]]
let theme={},style='';export const dress=(name,kind)=>{const t=THEME.findIndex(([r])=>r.test(name));theme={...PAINT[kind],...t<0?{}:THEME[t][1]};style=(kind||'')+t+':'}
const {PI,sin,cos,abs,max,min,ceil,floor,round,hypot}=Math
let M=null;const mats=()=>M??={solid:cladding(true),glass:pane(true),glow:new T.MeshBasicMaterial({color:0xfffaf0}),ao:new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
class Shape{
 constructor(){this.P=[];this.N=[];this.C=[];this.K=[]}
 tri(a,b,c,col,k){const s=new T.Vector3(b[0]-a[0],b[2]-a[2],a[1]-b[1]),t=new T.Vector3(c[0]-a[0],c[2]-a[2],a[1]-c[1]),n=s.cross(t).normalize(),q=tint(col);for(const p of [a,b,c]){this.P.push(p[0],p[2],-p[1]);this.N.push(n.x,n.y,n.z);this.C.push(q.r,q.g,q.b);this.K.push(!k&&col==='wood'?16.3:k)}}
 quad(a,b,c,d,col,k=0){this.tri(a,b,c,col,k);this.tri(a,c,d,col,k)}
 /** centre u,v; z is the underside; a turns it counterclockwise */
 box(u,v,z,w,d,h,col='wall',k=0,a=0){const c=cos(a),s=sin(a),p=(x,y,q)=>[u+x*c-y*s,v+x*s+y*c,z+q],x=w/2,y=d/2
  this.quad(p(-x,-y,0),p(x,-y,0),p(x,-y,h),p(-x,-y,h),col,k);this.quad(p(x,y,0),p(-x,y,0),p(-x,y,h),p(x,y,h),col,k);this.quad(p(x,-y,0),p(x,y,0),p(x,y,h),p(x,-y,h),col,k);this.quad(p(-x,y,0),p(-x,-y,0),p(-x,-y,h),p(-x,y,h),col,k)
  this.quad(p(-x,-y,h),p(x,-y,h),p(x,y,h),p(-x,y,h),col,k);this.quad(p(-x,y,0),p(x,y,0),p(x,-y,0),p(-x,-y,0),col,k);return this}
 cyl(u,v,z,r,h,col='stone',k=0,n=14,r2=r){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,A=[u+r*cos(a),v+r*sin(a),z],B=[u+r*cos(b),v+r*sin(b),z],C=[u+r2*cos(b),v+r2*sin(b),z+h],D=[u+r2*cos(a),v+r2*sin(a),z+h];this.quad(A,B,C,D,col,k);if(r2>.001)this.tri(D,C,[u,v,z+h],col,k)}return this}
 bar(p,q,r,col='steel',n=5){const d=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),a=(abs(d.z)>.9?new T.Vector3(1,0,0):new T.Vector3(0,0,1)).cross(d).normalize(),b=d.clone().cross(a);for(let i=0;i<n;i++){const e=t=>[cos(t*2*PI/n)*r,sin(t*2*PI/n)*r],f=(o,[x,y])=>[o[0]+a.x*x+b.x*y,o[1]+a.y*x+b.y*y,o[2]+a.z*x+b.z*y];this.quad(f(p,e(i)),f(p,e(i+1)),f(q,e(i+1)),f(q,e(i)),col)}return this}
 geo(){const g=new T.BufferGeometry(),f=(a,n)=>new T.Float32BufferAttribute(a,n);g.setAttribute('position',f(this.P,3));g.setAttribute('normal',f(this.N,3));g.setAttribute('color',f(this.C,3));g.setAttribute('kind',f(this.K,1));return g}
}
const tints={},tint=c=>{if(typeof c==='string')c=theme[c]??TONE[c]??0xff00ff;return tints[c]??=new T.Color(c)}
// ---- furniture: [draw, footprint width, depth, height] ; the front looks towards -v
const F={
 desk2:[s=>{s.box(0,.1,.68,1.2,.42,.04,'wood').box(0,.12,.5,1.12,.34,.02,'frame');for(const x of [-.52,.52])s.box(x,.12,0,.05,.4,.68,'frame');s.box(0,-.38,.42,1.15,.32,.035,'wood').box(0,-.56,.62,1.15,.03,.24,'wood');for(const x of [-.45,.45])s.box(x,-.44,0,.04,.3,.85,'frame')},1.2,.95,.8],
 lectern:[s=>s.box(0,0,0,1.0,.62,.95,'deep').box(0,0,.95,1.1,.7,.05,'wood').box(-.2,.05,1.0,.42,.04,.3,'screen'),1.1,.7,1.1],
 chair:[s=>{s.box(0,0,.43,.42,.42,.04,'wood').box(0,.2,.62,.4,.03,.26,'wood');for(const x of [-.18,.18])for(const y of [-.18,.18])s.box(x,y,0,.035,.035,y>0?.86:.43,'steel')},.42,.44,.85],
 stool:[s=>s.cyl(0,0,.42,.16,.04,'mesh',0,12).box(0,0,0,.05,.05,.42,'black').cyl(0,0,0,.14,.02,'black',0,10),.34,.34,.46],
 work:[s=>{s.box(0,0,.7,1.4,.7,.04,'part').box(0,.34,.74,1.4,.03,.34,'part').box(.45,0,0,.42,.6,.7,'cab').box(-.66,0,0,.05,.66,.7,'steel').box(-.1,.12,.95,.55,.035,.33,'black').box(-.1,.12,.74,.06,.06,.22,'steel').box(-.1,-.12,.745,.44,.15,.02,'dark').box(-.1,-.72,.42,.46,.44,.06,'mesh').box(-.1,-.94,.52,.44,.05,.5,'mesh').cyl(-.1,-.72,.06,.04,.36,'steel',0,8).cyl(-.1,-.72,.02,.26,.05,'dark',0,10)},1.4,1.1,1.1],
 cabinet:[s=>s.box(0,0,0,.9,.42,1.85,'cab').box(0,-.215,.05,.02,.01,1.75,'steel').box(-.07,-.22,.95,.02,.02,.14,'steel').box(.07,-.22,.95,.02,.02,.14,'steel'),.9,.42,1.85],
 loft:[s=>{for(const x of [-1,1])for(const y of [-.45,.45])s.box(x,y,0,.05,.05,2.15,'frame');s.box(0,0,1.72,2.0,.92,.12,'wood').box(0,0,1.84,1.9,.84,.1,'paper').box(.22,0,1.93,1.42,.86,.045,'cloth1').box(-.72,0,1.94,.36,.6,.09,'white').box(0,-.46,2.02,1.6,.03,.05,'frame').box(-.25,.12,.72,1.4,.6,.04,'wood').box(-.25,.4,1.1,1.4,.2,.03,'wood').box(-.25,.4,1.4,1.4,.2,.03,'wood').box(.72,.05,0,.5,.8,1.7,'cab').box(-.55,.3,.76,.4,.03,.27,'black');for(let i=0;i<4;i++)s.box(1.06,0,.4+i*.4,.03,.4,.04,'frame')},2.1,1.0,2.15],
 loft2:[s=>{for(const x of [-1,1])for(const y of [-.45,.45])s.box(x,y,0,.05,.05,2.15,'frame');s.box(0,0,1.72,2.0,.92,.12,'wood').box(0,0,1.84,1.9,.84,.1,'paper').box(.22,0,1.93,1.42,.86,.045,'cloth2').box(-.72,0,1.94,.36,.6,.09,'white').box(0,-.46,2.02,1.6,.03,.05,'frame').box(-.25,.12,.72,1.4,.6,.04,'wood').box(-.25,.4,1.1,1.4,.2,.03,'wood').box(-.25,.4,1.4,1.4,.2,.03,'wood').box(.72,.05,0,.5,.8,1.7,'cab').box(-.55,.3,.76,.4,.03,.27,'black');for(let i=0;i<4;i++)s.box(1.06,0,.4+i*.4,.03,.4,.04,'frame')},2.1,1.0,2.15],
 loft3:[s=>{for(const x of [-1,1])for(const y of [-.45,.45])s.box(x,y,0,.05,.05,2.15,'frame');s.box(0,0,1.72,2.0,.92,.12,'wood').box(0,0,1.84,1.9,.84,.1,'paper').box(.22,0,1.93,1.42,.86,.045,'cloth3').box(-.72,0,1.94,.36,.6,.09,'white').box(0,-.46,2.02,1.6,.03,.05,'frame').box(-.25,.12,.72,1.4,.6,.04,'wood').box(-.25,.4,1.1,1.4,.2,.03,'wood').box(-.25,.4,1.4,1.4,.2,.03,'wood').box(.72,.05,0,.5,.8,1.7,'cab').box(-.55,.3,.76,.4,.03,.27,'black');for(let i=0;i<4;i++)s.box(1.06,0,.4+i*.4,.03,.4,.04,'frame')},2.1,1.0,2.15],
 loft4:[s=>{for(const x of [-1,1])for(const y of [-.45,.45])s.box(x,y,0,.05,.05,2.15,'frame');s.box(0,0,1.72,2.0,.92,.12,'wood').box(0,0,1.84,1.9,.84,.1,'paper').box(.22,0,1.93,1.42,.86,.045,'cloth4').box(-.72,0,1.94,.36,.6,.09,'white').box(0,-.46,2.02,1.6,.03,.05,'frame').box(-.25,.12,.72,1.4,.6,.04,'wood').box(-.25,.4,1.1,1.4,.2,.03,'wood').box(-.25,.4,1.4,1.4,.2,.03,'wood').box(.72,.05,0,.5,.8,1.7,'cab').box(-.55,.3,.76,.4,.03,.27,'black');for(let i=0;i<4;i++)s.box(1.06,0,.4+i*.4,.03,.4,.04,'frame')},2.1,1.0,2.15],
 bed:[s=>s.box(0,0,0,1.6,2.05,.32,'deep').box(0,-.02,.32,1.55,1.95,.2,'paper').box(0,-.3,.5,1.6,1.3,.04,'sofa').box(-.4,.75,.52,.6,.36,.1,'white').box(.4,.75,.52,.6,.36,.1,'white').box(0,1.05,0,1.9,.06,1.1,'wood'),1.9,2.1,.6],
 stack:[s=>{s.box(0,0,0,3.6,.06,2.1,'soft').box(0,0,0,3.6,.56,.1,'dark');for(const x of [-1.8,-.6,.6,1.8])s.box(x,0,0,.04,.56,2.12,abs(x)>1?'wood':'soft');let r=7;const R=()=>(r=r*16807%2147483647)/2147483647;for(let l=0;l<5;l++){s.box(0,0,.1+l*.4,3.6,.52,.025,'soft');for(const e of [-1,1]){let x=-1.76;while(x<1.5){const w=.22+R()*.42;if(R()>.1){const a=x,b=min(1.76,x+w*.97),z=.125+l*.4,h=z+.2+R()*.12,y=e*.23,c='b'+(1+floor(R()*7));e<0?s.quad([a,y,z],[b,y,z],[b,y,h],[a,y,h],c):s.quad([b,y,z],[a,y,z],[a,y,h],[b,y,h],c);s.quad(e<0?[a,y,h]:[b,y,h],e<0?[b,y,h]:[a,y,h],e<0?[b,0,h]:[a,0,h],e<0?[a,0,h]:[b,0,h],c)}x+=w}}}},3.62,.58,2.12],
 shell:[s=>s.box(0,-.02,.36,.44,.4,.06,'seat').box(0,.19,.42,.44,.05,.36,'seat'),0,0,.8],
 shell2:[s=>s.box(0,-.02,.36,.44,.4,.06,'seat2').box(0,.19,.42,.44,.05,.36,'seat2'),0,0,.8],
 shell3:[s=>s.box(0,-.02,.36,.44,.4,.06,'seat3').box(0,.19,.42,.44,.05,.36,'seat3'),0,0,.8],
 pots:[s=>{s.box(0,0,0,1.1,.5,.46,'stone',2);let r=11;const R=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<22;i++){const a=R()*6.28,x=(R()-.5)*.9,y=(R()-.5)*.3,h=.7+R()*.55,q=.16+R()*.24;s.tri([x,y,.45],[x+cos(a+.5)*q*.6,y+sin(a+.5)*q*.6,h*.85],[x+cos(a)*q*1.5,y+sin(a)*q*1.5,h],'leaf',14);s.tri([x,y,.45],[x+cos(a-.5)*q*.6,y+sin(a-.5)*q*.6,h*.85],[x+cos(a)*q*1.5,y+sin(a)*q*1.5,h],'leaf',14)}},1.1,.5,.5],
 tree:[s=>{s.cyl(0,0,-.1,.17,4.4,'trunk',0,8,.1);for(const [x,y,z,r] of [[0,0,5.6,2.1],[1.1,.5,4.7,1.5],[-1,.7,4.9,1.6],[.2,-1.2,4.6,1.5],[-.5,-.3,6.8,1.4],[.8,-.5,6.3,1.3]]){const n=9,m=6,P=(i,j)=>{const a=i/n*2*PI,b=(j/m-.5)*PI,q=r*(1+.13*sin(i*5.3+j*3.1+x*9));return [x+q*cos(a)*cos(b),y+q*sin(a)*cos(b),z+q*.82*sin(b)]};for(let i=0;i<n;i++)for(let j=0;j<m;j++)s.quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),'leaf',14)}s.bar([0,0,3.4],[1,.5,4.6],.07,'trunk').bar([0,0,3.3],[-.9,.6,4.7],.07,'trunk')},.5,.5,4],
 cafe:[s=>s.cyl(0,0,.7,.46,.035,'white',0,20).cyl(0,0,.02,.04,.68,'steel').cyl(0,0,0,.24,.03,'dark',0,14),.9,.9,.74],
 tub:[s=>{s.box(0,0,.42,.46,.44,.05,'wood');for(let i=0;i<7;i++){const a=(i-3)*.42;s.box(.24*sin(a),.03+.2*cos(a),.46,.13,.04,.32,'wood',0,-a)}for(const x of [-.17,.17])for(const y of [-.15,.15])s.box(x,y,0,.035,.035,.42,'steel')},.5,.5,.78],
 urn:[s=>{s.cyl(0,0,0,.2,.34,'deep',0,14,.29).cyl(0,0,.34,.31,.05,'deep',0,14);let r=5;const R=()=>(r=r*16807%2147483647)/2147483647;for(let i=0;i<18;i++){const a=R()*6.28,q=.12+R()*.3,h=.5+R()*.4;for(const e of [-.5,.5])s.tri([0,0,.36],[cos(a+e)*q*.6,sin(a+e)*q*.6,h*.9],[cos(a)*q*1.3,sin(a)*q*1.3,h],'leaf',14)}},.6,.6,.45],
 andon:[s=>{s.box(0,0,0,.36,.36,.04,'black');for(const x of [-.16,.16])for(const y of [-.16,.16])s.box(x,y,.04,.03,.03,1.1,'black');s.box(0,0,.06,.28,.28,1.06,'paper').box(0,0,1.14,.36,.36,.03,'black');for(const [u,v,w,d] of [[0,-.155,.3,.012],[0,.155,.3,.012],[-.155,0,.012,.3],[.155,0,.012,.3]]){for(let i=0;i<9;i++)s.box(u,v,.1+i*.065,w,d,.022,'black');s.box(u,v,.7,w,d,.02,'black')}for(const [y,q] of [[-.158,1],[.158,1]])for(const [p,r] of [[[-.14,.92],[0,1.08]],[[0,1.08],[.14,.92]],[[.14,.92],[0,.76]],[[0,.76],[-.14,.92]]])s.bar([p[0],y,p[1]],[r[0],y,r[1]],.01,'black',3)},.36,.36,1.15],
 copier:[s=>s.box(0,0,0,.95,.68,.62,'soft').box(0,0,.62,1.05,.7,.34,'white').box(0,0,.96,1.0,.66,.08,'dark').box(-.62,0,.62,.24,.5,.04,'steel').box(.3,-.34,.98,.3,.2,.06,'screen').box(0,-.345,.1,.85,.012,.2,'rail').box(0,-.345,.34,.85,.012,.2,'rail'),1.3,.75,1.1],
 kiosk:[s=>s.box(0,0,0,.62,.42,.95,'soft').box(0,.06,.95,.66,.26,.72,'dark').box(0,-.075,1.06,.54,.012,.48,'screen').box(0,-.21,.7,.4,.03,.16,'black'),.7,.5,1.7],
 sago:[s=>{s.cyl(0,0,0,.2,.7,'trunk',0,9,.17);for(let i=0;i<26;i++){const a=i*2.4,l=.7+.5*((i*7%9)/9),h=.75+.75*(1-((i*7%9)/9)),c=cos(a),d=sin(a);s.tri([c*.05,d*.05,.72],[c*l*.6-d*.13,d*l*.6+c*.13,h+.25],[c*l*1.25,d*l*1.25,h-.12],'leaf',0);s.tri([c*.05,d*.05,.72],[c*l*.6+d*.13,d*l*.6-c*.13,h+.25],[c*l*1.25,d*l*1.25,h-.12],'leaf',0)}},.5,.5,.8],
 press:[s=>{s.box(0,-.2,.38,.34,1.25,.09,'deep');for(const y of [-.7,.25])s.box(0,y,0,.5,.06,.38,'dark');for(const x of [-.55,.55])s.box(x,.42,0,.07,.07,1.35,'rail').box(x,.3,0,.07,.7,.06,'rail');s.bar([-1.05,.36,1.2],[1.05,.36,1.2],.018,'steel',6);for(const x of [-.86,.86])s.bar([x-.05,.36,1.2],[x+.05,.36,1.2],.2,'black',14)},1.4,1.5,1.3],
 bells:[s=>{for(const x of [-1.1,1.1])s.box(x,0,0,.07,.55,.95,'rail');for(const [z,y] of [[.38,-.12],[.8,.1]]){s.box(0,y,z,2.2,.3,.04,'rail');for(let i=0;i<8;i++){const x=-.95+i*.27;s.bar([x,y-.13,z+.14],[x,y+.13,z+.14],.02,'steel',5);for(const e of [-.12,.12])s.bar([x,y+e-.035,z+.14],[x,y+e+.035,z+.14],.09,'black',8)}}},2.3,.6,1.05],
 rack:[s=>{for(const x of [-.6,.6]){s.box(x,-.35,0,.08,.08,2.25,'rail').box(x,.35,0,.08,.08,2.25,'rail').box(x,0,2.2,.08,.78,.08,'rail').box(x,0,0,.08,1.2,.07,'rail')}s.box(0,.35,2.2,1.2,.08,.08,'rail').bar([-1.05,-.42,1.35],[1.05,-.42,1.35],.018,'steel',6);for(const x of [-.84,.84])s.bar([x-.05,-.42,1.35],[x+.05,-.42,1.35],.22,'black',14)},1.4,1.2,2.25],
 vault:[s=>{for(let i=0;i<5;i++)s.box(0,0,.02+i*.22,.62-.05*i,1.5-.07*i,.2,'wood');s.box(0,0,1.12,.42,1.24,.12,'b1')},.62,1.5,1.24],
 beam:[s=>s.box(0,0,1.08,.12,5,.14,'wood').box(0,-2,0,.7,.1,.06,'rail').box(0,2,0,.7,.1,.06,'rail').box(0,-2,0,.1,.1,1.08,'rail').box(0,2,0,.1,.1,1.08,'rail'),.4,5,1.25],
 chairs:[s=>{for(let i=0;i<5;i++)s.box(0,0,.43+i*.1,.42,.42,.04,'wood');for(const x of [-.18,.18])for(const y of [-.18,.18])s.box(x,y,0,.035,.035,.5,'steel');s.box(0,.2,.7,.4,.03,.6,'wood')},.45,.45,1.3],
 table4:[s=>{s.box(0,0,.72,2.4,1.2,.045,'wood');for(const x of [-1.1,1.1])s.box(x,0,0,.06,1.0,.72,'black');s.box(0,0,.765,2.2,.03,.3,'soft').box(0,0,1.09,1.6,.1,.03,'white')},2.4,1.2,1.0],
 mess:[s=>{s.box(0,0,.72,1.6,.7,.04,'white').box(0,0,.7,1.62,.72,.02,'steel').box(0,0,.3,1.5,.06,.05,'black');for(const x of [-.6,.6]){s.box(x,0,0,.07,.07,.7,'black').box(x*.65,0,.2,.05,1.2,.05,'black');}for(const x of [-.4,.4])for(const y of [-.62,.62])s.cyl(x,y,.42,.17,.05,['s1','s2','s3','s4'][(x>0)*2+(y>0)],0,12).box(x,y,0,.05,.05,.42,'black').box(x,y*.8,.2,.04,.3,.04,'black')},1.6,1.5,.75],
 sofa:[s=>s.box(0,0,.08,2.0,.8,.34,'sofa').box(0,.32,.42,2.0,.2,.42,'sofa').box(-.95,0,.42,.14,.8,.2,'sofa').box(.95,0,.42,.14,.8,.2,'sofa').box(-.45,-.05,.42,.86,.6,.08,'b5').box(.45,-.05,.42,.86,.6,.08,'b5'),2.0,.8,.8],
 tea:[s=>s.box(0,0,.38,1.1,.6,.04,'wood').box(0,0,0,.9,.4,.38,'dark'),1.1,.6,.42],
 plant:[null,.5,.5,1.2],
 desk:[s=>s.box(0,0,0,3.2,.6,1.02,'wood').box(0,-.05,1.02,3.4,.75,.06,'stone').box(0,-.31,.1,3.0,.02,.8,'dado').box(-.8,.12,1.08,.5,.04,.3,'black').box(.8,.12,1.08,.5,.04,.3,'black'),3.4,.75,1.1],
 guard:[s=>s.box(0,0,0,1.5,.55,1.0,'wood').box(0,-.03,1.0,1.6,.66,.05,'stone').box(.3,.1,1.05,.42,.04,.3,'black'),1.6,.66,1.1],
 gate:[s=>s.box(0,0,0,.24,1.2,.96,'steel').box(0,0,.96,.26,1.24,.05,'dark').box(0,-.4,1.01,.16,.22,.12,'black'),.26,1.24,1.05],
 vend:[s=>{s.box(0,0,0,1.0,.8,1.85,'g1').box(-.1,-.405,.55,.7,.01,1.15,'screen').box(.38,-.405,.7,.14,.01,.6,'dark').box(-.1,-.41,.2,.6,.01,.2,'black');for(let l=0;l<4;l++)for(let i=0;i<5;i++)s.box(-.38+i*.14,-.415,.62+l*.28,.08,.01,.16,['g1','g2','g3','g4'][(i+l)%4])},1.0,.8,1.85],
 fridge:[s=>{s.box(0,.05,0,1.25,.65,2.0,'white').box(0,-.285,.35,1.1,.01,1.5,'screen').box(0,-.29,.35,.03,.02,1.5,'steel');for(let l=0;l<5;l++)for(let i=0;i<9;i++)s.box(-.48+i*.12,-.296,.4+l*.29,.07,.01,.2,['g1','g2','g3','g4'][(i*3+l)%4])},1.25,.75,2.0],
 goods:[s=>{s.box(0,0,0,2.4,.9,.12,'dark').box(0,0,0,2.4,.04,1.5,'soft');let r=11;const R=()=>(r=r*16807%2147483647)/2147483647;for(let l=0;l<4;l++){s.box(0,0,.12+l*.36,2.4,.8,.025,'soft');for(const e of [-1,1]){let x=-1.15;while(x<1.05){const w=.12+R()*.2;s.box(x+w/2,e*.23,.145+l*.36,w*.92,.28,.16+R()*.12,'g'+(1+floor(R()*6)));x+=w}}}},2.4,.9,1.5],
 parcels:[s=>{s.box(-1.2,0,0,.04,.6,2.1,'steel').box(1.2,0,0,.04,.6,2.1,'steel');let r=5;const R=()=>(r=r*16807%2147483647)/2147483647;for(let l=0;l<5;l++){s.box(0,0,.12+l*.42,2.4,.6,.03,'steel');let x=-1.1;while(x<.95){const w=.2+R()*.25;if(R()>.15)s.box(x+w/2,0,.15+l*.42,w*.9,.25+R()*.25,.14+R()*.2,['wood','deep','soft','paper'][floor(R()*4)]);x+=w}}},2.4,.6,2.1],
 till:[s=>s.box(0,0,0,1.8,.6,.88,'counter').box(0,0,.88,1.9,.68,.05,'dark').box(-.5,.08,.93,.4,.05,.34,'black').box(.3,0,.93,.3,.3,.12,'soft'),1.9,.68,1.2],
 serve:[s=>{s.box(0,0,0,2.4,.75,.86,'counter').box(0,-.08,.86,2.4,.95,.05,'steel');for(let i=0;i<4;i++)s.box(-.9+i*.6,.05,.89,.5,.4,.035,['deep','stone','wood','rail'][i]);s.box(0,-.32,1.35,2.4,.42,.015,'soft').box(-1.18,-.2,.9,.03,.03,.46,'steel').box(1.18,-.2,.9,.03,.03,.46,'steel').box(0,-.62,.8,2.4,.25,.03,'steel')},2.4,1.2,1.35],
 trays:[s=>{s.box(0,0,0,1.1,.7,.8,'steel');for(let i=0;i<6;i++)s.box(-.25,0,.8+i*.03,.42,.3,.022,'soft');for(let i=0;i<4;i++)s.cyl(.3,0,.8+i*.05,.12,.04,'white',0,10)},1.1,.7,1.0],
 pingpong:[s=>{s.box(0,0,.72,1.525,2.74,.04,'pong').box(0,0,.762,1.525,.02,.004,'white').box(0,0,.762,.02,2.74,.004,'white').box(0,0,.76,1.7,.015,.15,'paper');for(const x of [-.6,.6])for(const y of [-1,1])s.box(x,y,0,.05,.05,.72,'steel')},1.55,2.76,.9],
 pool:[s=>{s.box(0,0,.62,1.5,2.75,.18,'deep').box(0,0,.79,1.27,2.5,.015,'baize');for(const x of [-.6,.6])for(const y of [-1.15,1.15])s.box(x,y,0,.14,.14,.62,'dark');[[0,.5],[.06,.6],[-.06,.6],[.12,.7],[0,.7],[-.12,.7],[0,-.7]].forEach(([x,y],i)=>s.cyl(x,y,.805,.029,.055,i<6?['g1','g2','g3'][i%3]:'paper',0,8,.012))},1.5,2.75,.85],
 piano:[s=>{s.box(0,.12,0,1.5,.42,1.2,'black').box(0,-.2,.62,1.5,.32,.1,'black').box(0,-.24,.72,1.3,.18,.02,'paper').box(0,-.09,.9,.9,.02,.25,'paper').box(0,-.78,0,.7,.34,.5,'dark');for(let i=0;i<22;i++)if(i%7!==2&&i%7!==6)s.box(-.6+i*.057,-.2,.74,.02,.1,.015,'black')},1.5,1.3,1.2],
 lathe:[s=>s.box(0,0,0,2.4,.7,.7,'b4').box(0,0,.7,2.4,.45,.12,'dark').box(-.95,0,.82,.55,.6,.5,'b4').cyl(-.6,0,.95,.02,.2,'steel').box(.2,0,.82,.35,.5,.2,'steel').box(.9,0,.82,.35,.35,.32,'b4').box(0,.42,.6,2.3,.03,.9,'rail').box(-.95,-.31,1.0,.3,.02,.2,'black').box(0,-.6,.0,2.0,.5,.06,'wood'),2.4,1.2,1.5],
 cnc:[s=>s.box(0,0,0,2.2,1.6,.62,'b2').box(0,0,.62,2.2,1.6,1.38,'white').box(-.2,-.805,.8,1.2,.01,.9,'screen').box(.8,-.86,.95,.4,.12,.6,'dark').box(.8,-.925,1.2,.3,.01,.24,'steel').box(0,0,2.0,1.4,1.0,.25,'soft'),2.2,1.7,2.2],
 mill:[s=>s.box(0,.2,0,.8,.8,1.0,'b2').box(0,.35,1.0,.5,.5,.9,'b2').box(0,-.1,1.55,.42,.7,.42,'b2').cyl(0,-.3,1.2,.05,.35,'steel').box(0,-.2,.95,1.3,.4,.1,'steel'),1.3,1.2,2.0],
 bench:[s=>s.box(0,0,.42,1.6,.4,.05,'wood').box(-.6,0,0,.06,.34,.42,'steel').box(.6,0,0,.06,.34,.42,'steel'),1.6,.4,.47],
 bin:[s=>s.box(-.21,0,0,.38,.4,.72,'s1').box(.21,0,0,.38,.4,.72,'rail').box(-.21,0,.72,.4,.42,.05,'dark').box(.21,0,.72,.4,.42,.05,'dark'),.82,.42,.78],
 fire:[s=>s.box(0,0,.3,.7,.16,.9,'red').box(0,-.085,.36,.62,.01,.78,'white').box(.2,-.095,.7,.03,.01,.12,'steel'),.7,.2,1.2],
 seat:[s=>s.box(0,0,.38,.5,.46,.1,'seat').box(0,.24,.42,.48,.09,.6,'seat').box(-.27,.02,0,.045,.42,.62,'dark').box(.27,.02,0,.045,.42,.62,'dark'),.56,.6,1.0],
 tread:[s=>s.box(0,0,.05,.75,1.7,.18,'dark').box(-.33,0,.23,.06,1.6,.02,'sun').box(.33,0,.23,.06,1.6,.02,'sun').box(-.36,.7,.2,.06,.06,1.1,'steel').box(.36,.7,.2,.06,.06,1.1,'steel').box(0,.72,1.2,.8,.1,.3,'black').box(-.36,.4,1.0,.05,.6,.05,'steel').box(.36,.4,1.0,.05,.6,.05,'steel'),.85,1.75,1.4],
 hoop:[s=>{s.box(0,1.6,0,1.1,1.2,.35,'dark').box(0,1.5,.3,.22,.22,2.5,'rail').bar([0,1.5,2.75],[0,.15,3.1],.08,'rail').bar([0,1.6,1.4],[0,.2,2.95],.05,'rail').box(0,.05,2.9,1.8,.04,1.05,'white').box(0,.025,3.02,.6,.01,.03,'dark').box(0,.025,3.45,.6,.01,.03,'dark').box(-.29,.025,3.02,.03,.01,.45,'dark').box(.29,.025,3.02,.03,.01,.45,'dark');for(let i=0;i<14;i++){const a=i/14*2*PI,b=(i+1)/14*2*PI;s.bar([.225*cos(a),-.35+.225*sin(a),3.05],[.225*cos(b),-.35+.225*sin(b),3.05],.012,'deep',4);if(i%2)s.bar([.225*cos(a),-.35+.225*sin(a),3.04],[.12*cos(a+.4),-.35+.12*sin(a+.4),2.62],.006,'paper',3)}},1.1,2.2,2.6],
 /* a plain round wall clock, its face towards -v; the hands are moved by handsAt() */
 clock:[s=>{const r=.165,e=.035,N=28,p=(k,q,v)=>[q*sin(k/N*2*PI),v,q*cos(k/N*2*PI)];for(let i=0;i<N;i++){const j=i+1;s.tri([0,-e,0],p(j,r-.014,-e),p(i,r-.014,-e),'paper',0);s.quad(p(j,r-.014,-e-.006),p(j,r,-e-.006),p(i,r,-e-.006),p(i,r-.014,-e-.006),'dark',0);s.quad(p(j,r,-e-.006),p(j,r,0),p(i,r,0),p(i,r,-e-.006),'dark',0)}
  for(let i=0;i<12;i++){const a=i/12*2*PI,c=cos(a),t=sin(a),w=i%3?.0035:.006,q0=i%3?.128:.118,q1=.144,P=(x,z)=>[x*c+z*t,-e-.002,-x*t+z*c];s.quad(P(-w,q0),P(w,q0),P(w,q1),P(-w,q1),'black',0)}},0,0,0],
 fan:[s=>{s.box(0,0,-.45,.04,.04,.45,'steel').cyl(0,0,-.55,.1,.12,'soft',0,10);for(let i=0;i<3;i++)s.box(cos(i*2.094)*.42,sin(i*2.094)*.42,-.5,.62,.13,.012,'soft',0,i*2.094)},0,0,0],
 table8:[s=>s.cyl(0,0,.72,.8,.04,'b5',0,24).cyl(0,0,.02,.06,.7,'steel').cyl(0,0,0,.35,.03,'dark',0,14),1.5,1.5,.76],
 washer:[s=>s.box(0,0,0,.6,.6,.9,'white').cyl(0,0,.9,.22,.015,'dark',0,16),.6,.6,.9]}
F.plant[0]=s=>{s.cyl(0,0,0,.2,.42,'b1',0,12,.25);for(let i=0;i<13;i++){const a=i*2.4,r=.16+.28*((i*7%5)/5),h=.8+.5*((i*3%7)/7);s.tri([cos(a)*.03,sin(a)*.03,.4],[cos(a+.35)*r,sin(a+.35)*r,h*.75],[cos(a)*r*1.6,sin(a)*r*1.6,h],'leaf',14);s.tri([cos(a)*.03,sin(a)*.03,.4],[cos(a-.35)*r,sin(a-.35)*r,h*.75],[cos(a)*r*1.6,sin(a)*r*1.6,h],'b4',14)}}
const geos={},shape=k=>geos[style+k]??=(()=>{const s=new Shape;F[k][0](s);return s.geo()})()
/** how deep two convex outlines stand in each other */
function sunk(A,B){let best=9;for(const P of [A,B])for(let i=0;i<4;i++){const [x0,y0]=P[i],[x1,y1]=P[(i+1)%4],l=hypot(x1-x0,y1-y0)||1,nx=(y1-y0)/l,ny=(x0-x1)/l;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const [x,y] of A){const d=x*nx+y*ny;a0=min(a0,d);a1=max(a1,d)}for(const [x,y] of B){const d=x*nx+y*ny;b0=min(b0,d);b1=max(b1,d)}best=min(best,min(a1,b1)-max(a0,b0));if(best<=0)return 0}return best}
export class Layout extends Shape{
 constructor(){super();this.G=new Shape;this.L=[];this.A=[];this.I={};this.low=[];this.decks=[];this.steps=[];this.folk=[]}
 solid(u,v,w,d,lo,hi,a=0){const c=cos(a),s=sin(a);this.low.push({q:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,y])=>[u+x*c-y*s,v+x*s+y*c]),lo,hi})}
 /** box that is also in the way */
 mass(u,v,z,w,d,h,col,k=0,a=0){this.box(u,v,z,w,d,h,col,k,a);this.solid(u,v,w,d,z,z+h,a);this.low.at(-1).f='mass'}
 put(type,u,v,a=0,z=0){const it=[u,v,z,a];(this.I[type]??=[]).push(it);const [,w,d,h]=F[type];if(w){this.solid(u,v,w,d,z,z+h,a);const s=this.low.at(-1);s.f=type;s.it=it}}
 /** nothing may stand in a wall, a column or another piece: what comes later gives way. Chairs belong under tables. */
 tidy(){
  const G=new Map,c=2.5,gone=new Set,SEAT=/chair|stool|bench/,TOP=/desk|table|counter|round|mass|mess|lectern|piano|loft/
  for(const s of this.low){const X=s.q.map(p=>p[0]),Y=s.q.map(p=>p[1]);s.b=[min(...X),min(...Y),max(...X),max(...Y)]}
  const each=(b,f)=>{for(let x=floor(b[0]/c);x<=floor(b[2]/c);x++)for(let y=floor(b[1]/c);y<=floor(b[3]/c);y++)f(x*4099+y)},put=s=>each(s.b,k=>{const g=G.get(k);g?g.push(s):G.set(k,[s])})
  for(const s of this.low)if(!s.it)put(s)
  for(const s of this.low)if(s.it){let bad=false;each(s.b,k=>{for(const q of bad?[]:G.get(k)||[]){if(min(s.hi,q.hi)-max(s.lo,q.lo)<.04||q.f&&(SEAT.test(s.f)&&TOP.test(q.f)||SEAT.test(q.f)&&TOP.test(s.f)))continue;if(sunk(s.q,q.q)>(s.f==='serve'?.17:.05)){bad=true;break}}});bad?gone.add(s):put(s)}
  if(gone.size){for(const s of gone)this.I[s.f].splice(this.I[s.f].indexOf(s.it),1);this.low=this.low.filter(s=>!gone.has(s))}this.gone=[...gone].map(s=>s.f)}
 glass(u,v,z,w,d,h){this.G.box(u,v,z,w,d,h,0xbcd2d6)}
 lamp(u,v,z,w=1.2,d=.3){this.L.push([u,v,z,w,d]);this.box(u,v,z,w+.06,d+.06,.05,'steel')}
 floor(u0,v0,u1,v1,z=0,th=.26,col='floor',k=15){this.box((u0+u1)/2,(v0+v1)/2,z-th,u1-u0,v1-v0,th,col,k);this.decks.push({q:[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],z});this.solid((u0+u1)/2,(v0+v1)/2,u1-u0,v1-v0,z-th,z-.02)}
 /** slab with a rectangular hole */
 slab(u0,v0,u1,v1,z,hole,col,k){if(!hole)return this.floor(u0,v0,u1,v1,z,.224,col,k);const [a,b,c,d]=hole;for(const r of [[u0,v0,u1,b],[u0,d,u1,v1],[u0,b,a,d],[c,b,u1,d]])if(r[2]-r[0]>.02&&r[3]-r[1]>.02)this.floor(...r,z,.224,col,k)}
 /** wall along u ('u', at v) or along v ('v', at u) with openings [{a,b,lo,hi,t}] ; t: door shut open gap win glass */
 wall(ax,at,from,to,h,{open=[],t=.18,col='wall',k=0,z=0,skirt='deep',col2=col,inn=0}={}){
  const FOOT=1.05,bx=(a,b,z0,z1,c,kk=k,tt=t)=>{if(b-a<.005||z1-z0<.005)return;if(c==='wall'&&!kk&&z0<FOOT-.02){const y=min(z1,FOOT);bx(a,b,z0,y,'dado');if(z1>FOOT-.12)bx(a,b,y-.035,y+.015,'dline',0,tt+.02);if(z1>FOOT+.02)bx(a,b,FOOT,z1,'wall+');return}if(c==='wall+')c='wall';ax==='u'?this.box((a+b)/2,at,z+z0,b-a,tt,z1-z0,c,kk):this.box(at,(a+b)/2,z+z0,tt,b-a,z1-z0,c,kk)}
  const sd=(a,b,z0,z1,tt=t)=>{if(b-a>.02)ax==='u'?this.solid((a+b)/2,at,b-a,tt,z+z0,z+z1):this.solid(at,(a+b)/2,tt,b-a,z+z0,z+z1)}
  const full=(a,b)=>{bx(a,b,0,h,col);sd(a,b,0,h);if(skirt)bx(a,b,.0,.1,skirt,0,t+.03)}
  let p=from;for(const o of open.filter(o=>o.b>from&&o.a<to).sort((x,y)=>x.a-y.a)){const a=max(o.a,from),b=min(o.b,to),lo=o.lo||0,hi=min(o.hi??2.15,h);full(p,a);p=b;if(lo>0){bx(a,b,0,lo,col);if(skirt)bx(a,b,0,.1,skirt,0,t+.03)}if(hi<h){bx(a,b,hi,h,col);sd(a,b,hi,h)}
   const pt=(c,z0,w,hh,cc,tt)=>ax==='u'?this.box(c,at,z+z0,w,tt,hh,cc):this.box(at,c,z+z0,tt,w,hh,cc),m=(a+b)/2,w=b-a
   if(o.t==='win'||o.t==='glass'){sd(a,b,0,hi);const f=o.t==='win'?'white':'rail',n=max(1,round(w/1.1)),q=.055;ax==='u'?this.glass(m,at,z+lo,w,.02,hi-lo):this.glass(at,m,z+lo,.02,w,hi-lo);pt(m,lo,w,q,f,t*.7);pt(m,hi-q,w,q,f,t*.7);for(let i=0;i<=n;i++)pt(a+q/2+(w-q)*i/n,lo,q,hi-lo,f,.07);if(hi-lo>1.6)pt(m,lo+(hi-lo)*.68,w,.045,f,.06);if(inn&&theme.curtain){const c=at+inn*(t/2+.055),q=min(.42,w*.2),B=(x,z0,W,H,cc,d,e)=>ax==='u'?this.box(x,c+inn*e,z+z0,W,d,H,cc):this.box(c+inn*e,x,z+z0,d,W,H,cc);B(m,hi+.1,w+.3,.035,'deep',.035,0);for(const e of [a,b])for(let i=0;i<3;i++)B(e+(e===a?1:-1)*(i-.35)*q/3,max(.12,lo-.22),q/3+.004,hi+.1-max(.12,lo-.22),'curtain',.045,i%2*.03-.01)}}
   else if(o.t!=='gap'){pt(a+.03,lo,.06,hi-lo,'deep',t+.05);pt(b-.03,lo,.06,hi-lo,'deep',t+.05);pt(m,hi-.05,w,.06,'deep',t+.05)
    if(o.t==='shut'){pt(m,.01,w-.12,hi-.07,'door',.05);pt(a+w*.82,1.0,.1,.035,'steel',.13);sd(a,b,0,hi)}
    else if(o.t==='door'){const W=w-.12,s=o.s??1,e=o.hinge??-1,A=1.72,H=e<0?a+.07:b-.07;const du=-e*cos(A),dn=s*sin(A),cu=H+du*W/2,cn=at+dn*(W/2)+s*t*.5;const [u,v,an]=ax==='u'?[cu,cn,Math.atan2(dn,du)]:[cn,cu,Math.atan2(du,dn)];this.box(u,v,z+.01,W,.045,hi-.07,'door',0,an);this.solid(u,v,W,.05,z,z+hi,an)}}}
  full(p,to)}
 rail(u0,v0,u1,v1,z=0,h=1.06){const l=hypot(u1-u0,v1-v0),n=max(1,round(l/1.2)),a=Math.atan2(v1-v0,u1-u0),m=[(u0+u1)/2,(v0+v1)/2];this.box(...m,z+h-.05,l,.06,.05,'wood',0,a).box(...m,z+.1,l,.03,.03,'steel',0,a);for(let i=0;i<=n;i++)this.box(u0+(u1-u0)*i/n,v0+(v1-v0)*i/n,z,.045,.045,h-.04,'steel');const g=round(l/.13);for(let i=1;i<g;i++)this.box(u0+(u1-u0)*i/g,v0+(v1-v0)*i/g,z+.12,.014,.014,h-.18,'steel',0,a);this.solid(...m,l,.08,z,z+h,a)}
 /** soft shade in the corners of a clear rectangle */
 shade(u0,v0,u1,v1,z,H,s=1){const e=.012,A=(p,q,r,t,a)=>{for(const [x,al] of [[p,a],[q,a],[r,0],[p,a],[r,0],[t,0]])this.A.push(x[0],x[2],-x[1],al)},f=min(1.5,(u1-u0)/2,(v1-v0)/2),g=.5*s,c=.46*s,w=min(1.1,H*.3)
  A([u0,v0,z+e],[u1,v0,z+e],[u1-f,v0+f,z+e],[u0+f,v0+f,z+e],g);A([u1,v1,z+e],[u0,v1,z+e],[u0+f,v1-f,z+e],[u1-f,v1-f,z+e],g);A([u1,v0,z+e],[u1,v1,z+e],[u1-f,v1-f,z+e],[u1-f,v0+f,z+e],g);A([u0,v1,z+e],[u0,v0,z+e],[u0+f,v0+f,z+e],[u0+f,v1-f,z+e],g)
  const t=z+H-.012;A([u0,v0,t],[u1,v0,t],[u1-f,v0+f,t],[u0+f,v0+f,t],c);A([u1,v1,t],[u0,v1,t],[u0+f,v1-f,t],[u1-f,v1-f,t],c);A([u1,v0,t],[u1,v1,t],[u1-f,v1-f,t],[u1-f,v0+f,t],c);A([u0,v1,t],[u0,v0,t],[u0+f,v0+f,t],[u0+f,v1-f,t],c)
  for(const [p,q] of [[[u0,v0+e],[u1,v0+e]],[[u1-e,v0],[u1-e,v1]],[[u1,v1-e],[u0,v1-e]],[[u0+e,v1],[u0+e,v0]]]){A([...p,t],[...q,t],[...q,t-w],[...p,t-w],c*.62);A([...p,z+e],[...q,z+e],[...q,z+w*.6],[...p,z+w*.6],g*.5)}}
 /** dark pool under a piece of furniture group */
 pool(u,v,w,d,z=0,a=.22){const e=z+.014,x=w/2,y=d/2,r=.35;const P=(i,j)=>[u+i*(x+(abs(i)>1?0:0)),v+j*y,e];const c=[[-x,-y],[x,-y],[x,y],[-x,y]],o=[[-x-r,-y-r],[x+r,-y-r],[x+r,y+r],[-x-r,y+r]];const V=(p,al)=>this.A.push(u+p[0],e,-(v+p[1]),al);for(const i of [0,1,2,0,2,3])V(c[i],a);for(let i=0;i<4;i++){const j=(i+1)%4;V(c[i],a);V(c[j],a);V(o[j],0);V(c[i],a);V(o[j],0);V(o[i],0)}}
 /** writing on a wall. a: 0 is read by somebody looking in (+v); f: 'x' the college hand, 'h' plain */
 say(text,u,v,z,size,{f='h',a=0,col='dark',center=true,down=false,gap=1.06}={}){
  let x=0;const L=[];for(const ch of text){const g=LETTERS[f+ch];if(!g){x+=.45;continue}const w=g.w+(down?0:.09+(gap-1.06));L.push([g,x]);x+=down?0:w}
  const W=x-.09;let i=0;for(const [g,o] of L){const c=cos(a),s=sin(a);for(let k=0;k<g.f.length;k+=3){const t=[0,1,2].map(q=>{const n=g.f[k+q],px=((down?-g.w/2:o-(center?W/2:0))+g.p[n*2])*size,pz=g.p[n*2+1]*size-(down?i*size*1.18:0);return [u+px*c,v+px*s,z+pz]});this.tri(t[0],t[1],t[2],col,0)}i++}
  return W*size}
 /** straight flight; dir +1 climbs inwards (+v), -1 outwards */
 flight(u0,u1,v0,run,n,z0,z1,dir=1,solid=false,col='stone'){const t=run/n,r=(z1-z0)/n;for(let i=0;i<n;i++){const v=v0+dir*t*(i+.5),z=z0+r*(i+1);solid?this.box((u0+u1)/2,v,z0,u1-u0,t,z-z0,col):this.box((u0+u1)/2,v,z-r-.14,u1-u0,t,r+.14,col);this.box((u0+u1)/2,v-dir*(t/2-.025),z,u1-u0,.05,.008,'dark')}
  const e=v0+dir*run,lo=min(v0,e),hi=max(v0,e);this.steps.push({q:[[u0,lo],[u1,lo],[u1,hi],[u0,hi]],o:[(u0+u1)/2,v0],d:dir,run,n,z0,z1})
  for(let i=0;i<n;i+=2){const m=min(2,n-i),z=z0+r*i;this.solid((u0+u1)/2,v0+dir*t*(i+m/2),u1-u0,m*t,solid?z0-.05:z-.3,z-.02)}}
 /** the same along u, between v0 and v1, solid underneath */
 flightU(v0,v1,u0,run,n,z0,z1,dir=1){const t=run/n,r=(z1-z0)/n,m=(v0+v1)/2,w=v1-v0;for(let i=0;i<n;i++){const u=u0+dir*t*(i+.5),z=z0+r*(i+1);this.box(u,m,0,t,w,z,'stone');this.box(u-dir*(t/2-.025),m,z,.05,w,.008,'dark')}
  const e=u0+dir*run,lo=min(u0,e),hi=max(u0,e);this.steps.push({q:[[lo,v0],[hi,v0],[hi,v1],[lo,v1]],o:[u0,m],du:dir,run,n,z0,z1});for(let i=0;i<n;i+=2){const k=min(2,n-i),z=z0+r*i;this.solid(u0+dir*t*(i+k/2),m,k*t,w,-.05,z-.02)}}
}
// the three hands of every wall clock in a drawing: width, length, tail, how far in front of the face
const HANDS=[[.011,.088,.02,.042],[.0075,.128,.024,.045],[.0032,.134,.034,.048]]
function handsOf(L){const ink=[0x22272b,0x22272b,0xc4372b];return HANDS.map(([w,len,tail],i)=>{const geo=new T.PlaneGeometry(w,len+tail).translate(0,(len-tail)/2,0),q=new T.InstancedMesh(geo,new T.MeshBasicMaterial({color:ink[i]}),L.length);q.userData.hand={i,at:L};q.frustumCulled=false;return q})}
const hm=new T.Matrix4,hr=new T.Matrix4
/** set the hands to a moment {h,m,s} */
export function handsAt(q,{h,m,s}){
 const {i,at}=q.userData.hand,t=i===2?s/60:i===1?(m+s/60)/60:(h%12+m/60)/12
 at.forEach(([u,v,z,a],k)=>{hm.makeRotationY(a).setPosition(u,z,-v);hm.multiply(hr.makeRotationZ(-t*2*PI).setPosition(0,0,HANDS[i][3]));q.setMatrixAt(k,hm)});q.instanceMatrix.needsUpdate=true}
/** the two drawings of everybody indoors, close by and further off */
export const NEAR=new Map()
/** turn the drawings into meshes: one group per storey, storeys share their geometry */
export function meshes(l){
 l.tidy()
 const g=new T.Group(),m=mats(),add=(geo,mat,o={})=>{const q=new T.Mesh(geo,mat);Object.assign(q,o);g.add(q);return q}
 if(l.P.length)add(l.geo(),m.solid,{castShadow:true,receiveShadow:true});if(l.G.P.length)add(l.G.geo(),m.glass,{renderOrder:2})
 if(l.L.length){const p=[];for(const [u,v,z,w,d] of l.L){const c=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([x,y])=>[u+x,z-.004,-(v+y)]);for(const i of [0,2,1,0,3,2])p.push(...c[i])}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));add(q,m.glow).material.side=T.DoubleSide}
 if(l.A.length){const n=l.A.length/4,p=new Float32Array(n*3),c=new Float32Array(n*4);for(let i=0;i<n;i++){p.set(l.A.slice(i*4,i*4+3),i*3);c.set([.16,.14,.12,l.A[i*4+3]],i*4)}const q=new T.BufferGeometry();q.setAttribute('position',new T.BufferAttribute(p,3));q.setAttribute('color',new T.BufferAttribute(c,4));add(q,m.ao,{renderOrder:1})}
 const o=new T.Object3D();for(const k in l.I){const L=l.I[k],q=new T.InstancedMesh(shape(k),m.solid,L.length);L.forEach(([u,v,z,a],i)=>{o.position.set(u,z,-v);o.rotation.set(0,a,0);o.updateMatrix();q.setMatrixAt(i,o.matrix)});q.castShadow=q.receiveShadow=true;q.computeBoundingSphere();g.add(q)}
 if(l.I.clock)for(const h of handsOf(l.I.clock))g.add(h)
 const by=(n,u,v,z,r=1.35)=>l.I[n]?.some(([x,y,h])=>abs(h-z)<.6&&hypot(x-u,y-v)<r)
 for(const [u,v,a,k,sit,z=0,who] of l.folk){ // who it is: the guard at his booth, teachers at desks, students everywhere else
  const L=who==='guard'||!sit&&by('guard',u,v,z)?GUARD:(sit?by('work',u,v,z,1):by('desk',u,v,z)||by('lectern',u,v,z)||(k*3+l.folk.length)%6===0)?TEACHERS[(k+l.folk.length)%4]:LOOK[(k*3+l.folk.length)%LOOK.length],ph=!sit&&k%2===1&&!L.kit&&L!==GUARD,p=person(k,ph,L);p.g.rotation.y=a
  if(sit){seated(p,-1.46,1.46);sitAt(p,u,z+.49,-v);for(const q of p.arms)q.rotation.x=-.62;for(const q of p.fore)q.rotation.x=-.82}
  else{p.g.position.set(u,z,-v);const e=p.build.splay;p.arms.forEach((q,i)=>{q.rotation.set(i&&ph?-.62:-.04,0,(i?1:-1)*(.09+e));p.fore[i].rotation.x=i&&ph?-1.35:-.16});if(ph)p.head.rotation.x=.3;if(p.carry(!!L.teacher||!!L.kit))hold(p)}
  p.away(false);const fine=p.mesh.geometry;p.away(true);const plain=p.mesh.geometry;NEAR.set(fine,[fine,plain]);NEAR.set(plain,[fine,plain])      // inside.mjs draws the closest ones finely
  p.mesh.userData.who={head:L.head||null,face:L.face,size:L.size||1,teacher:!!L.teacher,sit:!!sit,tone:k};g.add(p.g);if(!sit){l.solid(u,v,.4,.4,z,z+1.5);l.low.at(-1).f='who'}}
 return g
}
