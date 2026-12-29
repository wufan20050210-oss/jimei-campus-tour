// Who walks about on campus, after the four pictures: two pairs of students in school uniform, the guard, four teachers; and the driver of the bus.
// Each has his own proportions (BUILD), a painted face and painted cloth (one sheet of 32 squares for all), and hair made of locks.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {FOLK,folkBody} from './folk.mjs'
const {PI,sin,cos,abs,max,min,hypot,sqrt,atan2,round}=Math
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>max(a,min(b,v)),ease=k=>{k=clamp(k,0,1);return k*k*(3-2*k)},lerp=(a,b,k)=>a+(b-a)*k
export const B={hips:0,spine:1,head:2,armR:3,armL:4,foreR:5,foreL:6,legR:7,legL:8,shinR:9,shinL:10,eyes:11,lips:12,say:13,glee:14}
// ---- proportions, measured on the pictures; lengths before `size`
const form=o=>{const rl=o.HIP/.7,b={OX:.03,splay:0,headR:.12,...o,rl,THIGH:.335*rl,SHIN:.335*rl},{HIP,SPINE,NECK,SX,OX,SHO,UP,FORE,HX,THIGH,SHIN}=b,S=[-1,1]
 b.AT=[[0,HIP,0],[0,SPINE,0],[0,NECK,0],[-SX,SHO,0],[SX,SHO,0],[-SX-OX,SHO-UP,0],[SX+OX,SHO-UP,0],[-HX,HIP,0],[HX,HIP,0],[-HX,HIP-THIGH,.004],[HX,HIP-THIGH,.004],[0,b.eyeY??b.headY,0],[0,b.lipY??b.headY,0],[0,b.lipY??b.headY,0],[0,b.eyeY??b.headY,0]]
 b.arm=S.map(s=>V(s*OX,-UP,0));b.fore=S.map(s=>V(s*.008,-FORE,.012));b.leg=S.map(()=>V(0,-THIGH,.004));b.shin=S.map(()=>V(0,-SHIN,-.004));return b}
export const BUILD={
 boy:form({HIP:.7,SPINE:.8,NECK:1.165,SHO:1.082,SX:.119,HX:.0605,UP:.187,FORE:.190,size:1.27,tall:1.385,headY:1.262,headR:.1}),
 girl:form({HIP:.7,SPINE:.81,NECK:1.17,SHO:1.084,SX:.102,HX:.0535,UP:.182,FORE:.180,size:1.2,tall:1.375,headY:1.264,headR:.1}),
 teach:form({HIP:.635,SPINE:.76,NECK:1.115,SHO:1.030,SX:.146,HX:.074,UP:.180,FORE:.178,size:1.03,tall:1.6,headY:1.345,headR:.19}),
 guard:form({HIP:.3,SPINE:.375,NECK:.665,SHO:.578,SX:.205,OX:.045,HX:.116,UP:.15,FORE:.12,size:1,tall:1.5,headY:.93,headR:.31,splay:.27})}
// ---- how finely things are drawn: 1 close by, less for people further off
let fine=1
// ---- the painted sheet
const COLS=8,ROWS=1.25,CELL=512;let sheet=null,Q_=1,SH=ROWS*CELL;const squares={}
const css=c=>'#'+c.toString(16).padStart(6,'0')
let seed=5;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647}
export function wardrobeSheet(){
 if(sheet)return sheet;Q_=typeof innerWidth!=='undefined'&&min(innerWidth,innerHeight)<600?.5:1
 SH=ROWS*CELL+(FOLK.image?FOLK.H:0);const c=document.createElement('canvas');c.width=COLS*CELL*Q_;c.height=SH*Q_;const g=c.getContext('2d');g.scale(Q_,Q_);g.fillStyle='#fff';g.fillRect(0,0,COLS*CELL,ROWS*CELL);if(FOLK.image){g.imageSmoothingQuality='high';g.drawImage(FOLK.image,0,ROWS*CELL,FOLK.W,FOLK.H)}
 WHITE[1]=1-1.125*CELL/SH;let i=0;for(const [k,f] of Object.entries(PAINT)){const low=k==='toon2',x=low?0:i,y=low?1:0;squares[k]=[x,y];if(!low)i++;if(i>COLS)throw Error('sheet');const h=low?CELL/4:CELL;g.save();g.translate(x*CELL,y*CELL);if(k==='hair'||k.startsWith('toon'))g.clearRect(0,0,CELL,h);g.beginPath();g.rect(0,0,CELL,h);g.clip();g.lineCap=g.lineJoin='round';f(g);g.restore()} // eight squares, below them a low row: toon2 and plain white
 sheet=new T.CanvasTexture(c);sheet.colorSpace=T.SRGBColorSpace;sheet.anisotropy=8;return sheet}
const at_=(k,u,v)=>{const [x,y]=squares[k],e=.004;return [(x+clamp(u,e,1-e))/COLS,1-(y+1-clamp(v,e,1-e))*CELL/SH]},WHITE=[1.5/COLS,.9]
/** where the sculpted people have their colours: their own part of the sheet, plain white, or the strands of hair */
const place=(t,u,v)=>t===0?[u,1-(ROWS*CELL+v*FOLK.H)/SH]:t===1?WHITE:at_('hair',u,1-v)
// ---- drawing: everything carries its colour, its place on the sheet and the bones that move it
const col=new T.Color()
function dye(g,c,bones,uv){ if(uv==='own')return dyed(g,c,bones); // uv: (centre of a triangle) => (x,y,z)=>[u,v] or null
 g=g.index?g.toNonIndexed():g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k)
 const p=g.attributes.position,n=p.count,C=new Float32Array(n*3),U=new Float32Array(n*2),I=new Uint16Array(n*4),W=new Float32Array(n*4)
 for(let i=0;i<n;i+=3){const cx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3,cy=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,cz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3,m=uv?.(cx,cy,cz)
  if(m)col.set(uv.tint??0xffffff);else if(typeof c!=='function')col.set(c);else if(!c.fine)col.set(c(cx,cy,cz))
  for(let j=i;j<i+3;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j);if(!m&&c.fine)col.set(c(x,y,z));C.set([col.r,col.g,col.b],j*3);U.set(m?m(x,y,z):WHITE,j*2);const b=typeof bones==='function'?bones(x,y,z):[bones,0,0];const r=1-(b[4]||0);I[j*4]=b[0];I[j*4+1]=b[1];I[j*4+2]=b[3]||0;W[j*4]=(1-b[2])*r;W[j*4+1]=b[2]*r;W[j*4+2]=1-r}}
 for(const [k,a,s] of [['color',C,3],['uv',U,2],['skinIndex',I,4],['skinWeight',W,4]])g.setAttribute(k,new T.BufferAttribute(a,s));return g}
const wide=a=>{const t=abs(a)/PI;return .5+.5*(a<0?-1:1)*(t<.5?1.5*t:.75+.5*(t-.5))}
const dyed=(g,c,bones)=>{const u=g.attributes.uv.clone(),ix=g.index;g=dye(g,c,bones);const q=g.attributes.uv;for(let i=0;i<ix.count;i++)q.setXY(i,u.getX(ix.getX(i)),u.getY(ix.getX(i)));return g}
/** cloth wrapped round: ang(x,z) is 0 in the middle of the square */
const around=(k,y0,y1,ang,tint)=>Object.assign((X,Y,Z)=>{const A=ang(X,Z);return (x,y,z)=>{let a=ang(x,z);if(hypot(x-X,z-Z)<1e-6)a=A;if(a-A>PI)a-=2*PI;if(A-a>PI)a+=2*PI;return at_(k,wide(a),(y-y0)/(y1-y0))}},{tint})
const front=(x,z)=>atan2(x,z),outer=(s,cx,cz=0)=>(x,z)=>atan2(z-cz,s*(x-cx))
/** the same rings with more in between, never bulging over them */
function sm(R,k=3){if(fine<1)k=1;const N=R.length,q=R.map(r=>[r[0],r[1],r[2]??r[1],r[3]||0,r[4]||0]),t=[0];for(let i=1;i<N;i++)t.push(t[i-1]+hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1],q[i][2]-q[i-1][2])+1e-6)
 const sl=[0,1,2,3,4].map(c=>{const d=[],m=[];for(let i=0;i<N-1;i++)d.push((q[i+1][c]-q[i][c])/(t[i+1]-t[i]));for(let i=0;i<N;i++){const a=d[i-1],b=d[i];m.push(a===undefined?b:b===undefined?a:a*b<=0?0:2*a*b/(a+b))}return m}),o=[]
 for(let i=0;i<N-1;i++){const h=t[i+1]-t[i],n=h<.012?1:k;for(let j=0;j<n;j++){const u=j/n,u2=u*u,u3=u2*u;o.push(q[i].map((v,c)=>(2*u3-3*u2+1)*v+(u3-2*u2+u)*h*sl[c][i]+(3*u2-2*u3)*q[i+1][c]+(u3-u2)*h*sl[c][i+1]))}}o.push(q[N-1]);return o}
/** where such a body has its skin: direction a (0 front), height y */
const surf=(R,a,y,pow=2.15)=>{let j=0;while(j<R.length-2&&R[j+1][0]<y)j++;const p=R[j],q=R[j+1],k=clamp((y-p[0])/(q[0]-p[0]),0,1),A=lerp(p[1],q[1],k),C=lerp(p[2],q[2],k),s=sin(a),c=cos(a),r=1/((abs(s)/A)**pow+(abs(c)/C)**pow)**(1/pow);return [s*r,c*r+lerp(p[3]||0,q[3]||0,k)]}
/** rings of [y, half width, half depth, z, x] skinned over; ends closed */
function loft(R,n=16,pow=2){n=max(7,round(n*fine));
 const p=[],ix=[];for(const [y,a,b,z=0,x=0] of R)for(let i=0;i<n;i++){const t=i/n*2*PI,c=cos(t),s=sin(t),k=pow===2?1:1/((abs(c)**pow+abs(s)**pow)**(1/pow));p.push(x+a*c*k,y,z+b*s*k)}
 const down=R[0][0]>R.at(-1)[0];for(let j=0;j<R.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c=a+n,d=b+n;down?ix.push(a,b,c,b,d,c):ix.push(a,c,b,b,c,d)}
 for(const [j,f] of [[0,down],[R.length-1,!down]]){const m=p.length/3,r=R[j];p.push(r[4]||0,r[0],r[3]||0);for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;f?ix.push(m,b,a):ix.push(m,a,b)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const egg=(x,y,z,a,b,c,n=12)=>{n=max(5,round(n*fine));const g=new T.SphereGeometry(1,n,max(6,n*.7|0));g.scale(a,b,c);g.translate(x,y,z);return g}
const rod=(a,b,r,r2=r,n=6)=>{if(fine<1)n=3;a=V(...a);b=V(...b);const d=b.clone().sub(a),g=new T.CylinderGeometry(r2,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g}
const slab=(x,y,z,w,h,d,r=.02)=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-b);s.lineTo(w/2,b);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,b);s.lineTo(-w/2,-b);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);const e=min(.004,d*.3),g=new T.ExtrudeGeometry(s,{depth:d-2*e,bevelEnabled:true,bevelSize:e,bevelThickness:e,bevelSegments:1,curveSegments:3});g.translate(x,y,z-d/2+e);return g}
const pipe=(pts,r,n=14,m=5,closed=false)=>(n=max(4,round(n*fine)),m=fine<1?3:m,0)||new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p)),closed),n,r,m,closed)
/** a sheet of cloth seen from both sides: f(s,t) for s,t in 0…1 */
function cloth2(f,n,m){if(fine<1){n=max(4,round(n*.5));m=max(1,round(m*.6))}const p=[],ix=[];for(const e of [0,1])for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)p.push(...f(i/n,j/m,e));const w=n+1,N=w*(m+1);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;ix.push(a,b,c,b,d,c,N+a,N+c,N+b,N+b,N+c,N+d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
const times=(c,k)=>{const q=new T.Color(c).multiplyScalar(k);q.r=min(1,q.r);q.g=min(1,q.g);q.b=min(1,q.b);return q.getHex()}
const shade=(c,k)=>{const q=new T.Color(c);k<1?q.multiplyScalar(k):q.lerp(new T.Color(0xffffff),k-1);return q.getHex()}
// ---- faces. Unit: half the height of the head; the chin at -1, the top of the skull at 1
const FR=1.22
const face=(skin,f)=>g=>{g.fillStyle=css(skin);g.fillRect(0,0,512,512);g.translate(256,256);g.scale(256/FR,-256/FR);f(g)}
const glow=(g,x,y,rx,ry,c,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,`rgba(${c},${a})`);q.addColorStop(.55,`rgba(${c},${a*.5})`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()}
const stroke=(g,c,w,f)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();f(g);g.stroke()},fill=(g,c,f)=>{g.fillStyle=c;g.beginPath();f(g);g.fill()}
const both=(g,f)=>{for(const s of [-1,1]){g.save();g.scale(s,1);f(s);g.restore()}}
/** the drawn eye of the students: inner corner towards the nose */
function eye(g,{x,y,w,h,tilt=.08,iris,dark,lid=1,lash='#1b1413',long=0}){
 g.save();g.translate(x,y);g.rotate(tilt);const up=q=>{q.moveTo(-w*.5,-h*.22);q.bezierCurveTo(-w*.3,h*.5*lid,w*.16,h*.66*lid,w*.5,h*.1)},low=q=>q.bezierCurveTo(w*.34,-h*.42,-w*.12,-h*.58,-w*.5,-h*.22)
 glow(g,0,h*.25,w*.8,h*1.05,'150,84,72',.30);g.save();g.beginPath();up(g);low(g);g.closePath();g.fillStyle='#f3ecea';g.fill();g.clip()
 const r=h*.56,q=g.createRadialGradient(0,-r*.35,r*.1,0,0,r);q.addColorStop(0,iris);q.addColorStop(.72,iris);q.addColorStop(1,dark);g.fillStyle=q;g.beginPath();g.arc(0,h*.02,r,0,7);g.fill();fill(g,'#0f0c0d',q=>q.arc(0,h*.04,r*.42,0,7));g.fillStyle='rgba(40,20,20,.36)';g.fillRect(-w,h*.16*lid,w*2,h)
 fill(g,'rgba(255,255,255,.95)',q=>q.ellipse(-r*.32,r*.38,r*.22,r*.26,0,0,7));fill(g,'rgba(255,255,255,.55)',q=>q.ellipse(r*.36,-r*.42,r*.16,r*.13,0,0,7));g.restore()
 stroke(g,lash,h*.15,up);fill(g,lash,q=>{q.moveTo(w*.1,h*.52*lid);q.quadraticCurveTo(w*.42,h*.42,w*(.60+long*.1),h*(.22+long*.2));q.quadraticCurveTo(w*.46,h*.12,w*.5,h*.02);q.quadraticCurveTo(w*.34,h*.4,w*.1,h*.44*lid)});if(long)for(const [a,b] of [[.16,.2],[.3,.22],[.42,.2]])stroke(g,lash,h*.05,q=>{q.moveTo(w*a,h*(.56-a*.5));q.lineTo(w*(a+.09),h*(.56-a*.5+b))})
 stroke(g,'rgba(110,62,52,.55)',h*.05,q=>{q.moveTo(-w*.42,h*.16);q.bezierCurveTo(-w*.22,h*.86*lid,w*.2,h*.98*lid,w*.52,h*.42)});stroke(g,'rgba(110,60,52,.42)',h*.045,q=>{q.moveTo(w*.46,0);low(q)});g.restore()}
function nose(g,y,k=1){glow(g,0,y+.05,.11*k,.10,'166,96,80',.16);both(g,()=>{glow(g,.075*k,y+.16,.045,.24,'150,90,78',.17);fill(g,'rgba(110,52,46,.62)',q=>q.ellipse(.044*k,y-.045,.024,.012,.3,0,7));stroke(g,'rgba(150,84,72,.38)',.012,q=>{q.moveTo(.085*k,y-.02);q.quadraticCurveTo(.098*k,y+.03,.075*k,y+.06)})});glow(g,.0,y+.05,.035,.05,'255,255,255',.42)}
function lips(g,y,w,{c='206,112,108',smile=.02,full=.06,teeth=false}={}){glow(g,0,y-.11,.14,.05,'150,86,72',.22);fill(g,`rgba(${c},.92)`,q=>{q.moveTo(-w,y+smile);q.quadraticCurveTo(-w*.4,y+full*.95,0,y+full*.55);q.quadraticCurveTo(w*.4,y+full*.95,w,y+smile);q.quadraticCurveTo(0,y-full*2.1,-w,y+smile)})
 if(teeth)fill(g,'#fbf6f3',q=>{q.moveTo(-w*.82,y+smile*.85);q.quadraticCurveTo(0,y+full*.35,w*.82,y+smile*.85);q.quadraticCurveTo(0,y-full*.95,-w*.82,y+smile*.85)});stroke(g,'rgba(120,42,44,.8)',.014,q=>{q.moveTo(-w*1.02,y+smile);q.quadraticCurveTo(0,y+(teeth?full*.35:-full*.15),w*1.02,y+smile)});glow(g,0,y-full*.75,w*.45,full*.42,'255,232,226',.6)}
const brow=(g,c,p,w)=>{g.fillStyle=c;const [a,b,d]=p;g.beginPath();g.moveTo(a[0],a[1]-w*.5);g.quadraticCurveTo(b[0],b[1]-w*.55,d[0],d[1]);g.quadraticCurveTo(b[0],b[1]+w*.6,a[0],a[1]+w*.45);g.closePath();g.fill()}
/** the drawn faces of teachers: dots for eyes */
const toon=(g,{ex=.35,ey=-.31,r=.115,brows,bw=.05,bc='#1d1512',mouth='smile',blushY=-.55})=>{both(g,()=>{glow(g,.52,blushY,.20,.17,'240,120,92',.62);fill(g,'#17110f',q=>q.ellipse(ex,ey,r*.92,r*1.06,0,0,7));fill(g,'#fff',q=>q.arc(ex-.0,ey+r*.42,r*.30,0,7));if(brows)stroke(g,bc,bw,q=>{q.moveTo(brows[0],brows[1]);q.quadraticCurveTo(brows[2],brows[3],brows[4],brows[5])})})
 stroke(g,'rgba(226,110,84,.9)',.024,q=>{q.moveTo(-.03,-.42);q.quadraticCurveTo(.045,-.44,.028,-.375)})
 if(mouth==='open'){fill(g,'#c8413a',q=>{q.moveTo(-.12,-.57);q.quadraticCurveTo(0,-.61,.12,-.57);q.quadraticCurveTo(.09,-.76,0,-.77);q.quadraticCurveTo(-.09,-.76,-.12,-.57)});fill(g,'#f39a90',q=>q.ellipse(0,-.72,.055,.035,0,0,7));stroke(g,'#2a1714',.02,q=>{q.moveTo(-.135,-.565);q.quadraticCurveTo(0,-.615,.135,-.565)})}else stroke(g,'#2a1714',.026,q=>{q.moveTo(-.115,-.575);q.quadraticCurveTo(0,-.675,.125,-.565)})}
// ---- cloth. a: angle from the front (towards his left +), y: height
let asp=.8;const panel=(y0,y1,base,f,round=.12)=>g=>{asp=(y1-y0)/(2*PI*round)*1.5;g.fillStyle=css(base);g.fillRect(0,0,512,512);const X=a=>wide(a)*512,Y=y=>(1-(y-y0)/(y1-y0))*512;f(g,X,Y,(c,p)=>fill(g,c,q=>p.forEach(([a,y],i)=>i?q.lineTo(X(a),Y(y)):q.moveTo(X(a),Y(y)))),(c,w,p)=>stroke(g,c,w,q=>p.forEach(([a,y],i)=>i?q.lineTo(X(a),Y(y)):q.moveTo(X(a),Y(y)))))}
/** soft folds: light and dark strokes */
const folds=(g,list,k=1)=>{g.save();g.filter='blur(5px)';for(const [x,y,x2,y2,w=14,a=.10] of list){stroke(g,`rgba(20,24,50,${a*k})`,w,q=>{q.moveTo(x,y);q.quadraticCurveTo((x+x2)/2+8,(y+y2)/2-6,x2,y2)});stroke(g,`rgba(255,255,255,${a*1.3*k})`,w*.6,q=>{q.moveTo(x+w*.7,y+2);q.quadraticCurveTo((x+x2)/2+8+w*.7,(y+y2)/2-4,x2+w*.7,y2+2)})}g.restore()}
const weave=(g,a=.05)=>{a*=.45;for(let i=0;i<900;i++){g.fillStyle=`rgba(${rnd()<.5?'0,0,20':'255,255,255'},${rnd(0,a)})`;g.fillRect(rnd(0,512),rnd(0,512),rnd(2,26),1.2)}}
const torsoFolds=(k=1)=>[[150,300,215,360],[362,300,297,362],[205,420,250,470],[310,420,262,474],[60,330,110,400],[452,330,402,400],[176,210,214,250,12],[336,210,298,250,12],[20,440,70,480],[492,440,442,480]].map(q=>[...q,...(q.length>4?[]:[16]),.09*k])
const legFolds=[[70,268,190,300,16,.05],[330,262,450,300,16,.05],[60,420,170,452,16,.07],[340,424,470,456,16,.07],[90,452,200,476,14,.08],[300,458,430,480,14,.08],[20,486,190,494,12,.09],[320,488,500,496,12,.09],[244,30,262,200,20,.05]]
const button=(g,x,y,r,c='#fbfaf6',rim='rgba(40,50,80,.45)',plain=false)=>{g.save();g.translate(x,y);g.scale(asp,1);fill(g,rim,q=>q.arc(1,1.4,r*1.12,0,7));fill(g,c,q=>q.arc(0,0,r,0,7));if(!plain)for(const [a,b] of [[-1,-1],[1,1],[1,-1],[-1,1]])fill(g,'rgba(70,70,80,.6)',q=>q.arc(a*r*.28,b*r*.28,r*.14,0,7));g.restore()}
const ROYAL=0x2f4a92,NAVY=0x1f2b52,PAPER=0xf3f6fc,BOY=0xf3d6c8,GIRL=0xf8ddd3,TEACH=0xfccfae,GUARDS=0xfcc4b0,POLICE=0x1f4a94,SKY=0x9fc3ea
const Y0=.66,Y1=1.18,tee=a=>1.150-.038*((1+cos(a))/2)**2
const PAINT={ // the guard, the driver, things in the hand, strands of hair; everybody else brings colours along (Folk.glb)
 guard:face(GUARDS,g=>{both(g,s=>{glow(g,.60,-.33,.30,.27,'252,82,92',.95);for(const i of [0,1,2])stroke(g,'#e0455a',.026,q=>{q.moveTo(.50+i*.10+s*.03,-.40);q.lineTo(.53+i*.10+s*.03+.02*s,-.27)})
  fill(g,'#0c0a0b',q=>q.ellipse(.285,-.055,.185,.178,0,0,7));fill(g,'#fff',q=>q.ellipse(.285+.012*s,-.04,.055,.07,.3*s,0,7));stroke(g,'#141011',.030,q=>{q.moveTo(.06,.10);q.quadraticCurveTo(.30,.34,.55,.06)})
  stroke(g,'#0c0a0b',.150,q=>{q.moveTo(.14,.345);q.lineTo(.36,.47);q.lineTo(.62,.36)})})
  fill(g,'#b9404e',q=>q.ellipse(0,-.80,.105,.125,.2,0,7));stroke(g,'#141011',.032,q=>q.ellipse(0,-.80,.105,.125,.2,0,7))}),
 driver:face(0xf0c29c,g=>toon(g,{ex:.35,ey:-.22,r:.10,brows:[.20,.09,.36,.17,.55,.09],bw:.07,bc:'#1a1412'})),
 sleeves:g=>{ // four sleeves side by side; u of each: outside in the middle, v: from the hem up
  const S=(i,base,f)=>{g.save();g.translate(i*128,0);g.beginPath();g.rect(0,0,128,512);g.clip();g.fillStyle=css(base);g.fillRect(0,0,128,512);folds(g,[[20,150,60,200,10,.12],[104,170,72,230,10,.12],[30,330,66,300,10,.12],[100,360,70,400,9,.12]],1.2);f();g.restore()},H=(c,y,h)=>{g.fillStyle=c;g.fillRect(0,y,128,h)}
  S(0,ROYAL,()=>{H('#f4f5f8',470,8);H('#f4f5f8',486,8);g.fillStyle='#f4f5f8';g.fillRect(62,0,4,462)});S(1,PAPER,()=>{H(css(ROYAL),452,60);H('#f4f5f8',470,9);H('#f4f5f8',488,7)});S(2,PAPER,()=>{g.fillStyle=css(NAVY);g.fillRect(50,0,28,470);for(let i=0;i<64;i++){g.fillStyle=i%2?'rgba(120,126,146,.4)':'rgba(255,255,255,.5)';g.fillRect(i*2,478,1.2,34)}H('rgba(90,96,120,.5)',474,3)});S(3,POLICE,()=>{H(css(SKY),372,15);H(css(SKY),402,15);H('rgba(10,20,50,.6)',496,4)})},
 police:panel(.28,.68,POLICE,(g,X,Y,poly,line)=>{folds(g,torsoFolds(.9));const k='#0d1524';poly('#fbfbfb',[[-.62,.70],[.62,.70],[.02,.53],[-.02,.53]]);poly('#0c0d10',[[-.12,.67],[.12,.67],[.07,.635],[.15,.565],[0,.535],[-.15,.565],[-.07,.635]]);for(const s of [-1,1]){line('#0c0d10',3,[[s*.10,.665],[s*.36,.625],[s*.42,.66]]);poly(css(shade(POLICE,.93)),[[s*.64,.70],[s*.95,.70],[s*.98,.635],[s*.72,.625],[s*.80,.595],[s*.30,.55],[s*.0,.525]]);line(k,4,[[s*.64,.70],[s*.0,.525]]);line(k,4,[[s*.95,.70],[s*.98,.635],[s*.72,.625],[s*.80,.595],[s*.30,.55],[0,.525]])
   poly(css(shade(POLICE,.95)),[[s*.38,.50],[s*.98,.50],[s*.98,.465],[s*.68,.448],[s*.38,.465]]);line(k,4,[[s*.38,.50],[s*.98,.50],[s*.98,.465],[s*.68,.448],[s*.38,.465],[s*.38,.50]]);button(g,X(s*.68),Y(.474),10,css(SKY),k,true)}line(k,4,[[.02,.525],[-.05,.46],[-.04,.30]]);line(k,5,[[-PI,.297],[PI,.297]]);for(const y of [.462,.388]){button(g,X(.05),Y(y),17,'#f1b63c',k,true);button(g,X(.05)-2,Y(y)-5,5,'#ffe08c','#ffe08c',true)}weave(g,.03)},.25),
 uniform:panel(.70,1.12,0x9fc0d6,(g,X,Y,poly,line)=>{folds(g,torsoFolds(1));poly('#f0c29c',[[-.24,1.13],[.24,1.13],[0,1.055]]);line('rgba(40,70,96,.55)',2.6,[[-.10,1.055],[-.10,.7]]);line('rgba(40,70,96,.55)',2.6,[[.10,1.055],[.10,.7]]);for(const y of [1.02,.95,.88,.81,.745])button(g,X(0),Y(y),4.6,'#eaf3f8','rgba(40,70,96,.6)');for(const s of [-1,1])line('rgba(40,70,96,.6)',2.6,[[s*.40,.95],[s*.84,.95],[s*.84,.87],[s*.62,.85],[s*.40,.87],[s*.40,.95]])}),
 bits:g=>{ // covers and small things: 4 x 4 squares of 128
  const S=(i,j,base,f)=>{g.save();g.translate(i*128,j*128);g.beginPath();g.rect(0,0,128,128);g.clip();g.fillStyle=base;g.fillRect(0,0,128,128);f();g.restore()},word=(t,x,y,s,c)=>{g.fillStyle=c;g.font=`600 ${s}px "Kaiti SC","KaiTi","STKaiti","PingFang SC",serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)}
  S(0,0,'#c9804f',()=>{word('作文',64,50,40,'#2c1a10');g.fillStyle='rgba(60,30,14,.5)';g.fillRect(26,86,76,2);g.fillRect(26,100,76,2)});S(1,0,'#a8e0b4',()=>word('数学',64,56,40,'#1c3324'));S(2,0,'#26335c',()=>{g.strokeStyle='#8f9cc4';g.lineWidth=2;g.strokeRect(12,10,104,108);fill(g,'#aab6da',q=>q.arc(64,54,13,0,7));fill(g,'#26335c',q=>q.arc(64,54,9,0,7))})
  S(3,0,css(POLICE),()=>{fill(g,'#0d1524',q=>q.ellipse(64,66,52,54,0,0,7));fill(g,'#f1b63c',q=>q.ellipse(64,66,47,49,0,0,7));fill(g,css(POLICE),q=>q.ellipse(64,58,31,33,0,0,7));fill(g,'#f7cf6a',q=>q.ellipse(64,60,27,28,0,0,7));fill(g,'#c33a34',q=>{for(let i=0;i<10;i++){const a=-PI/2+i*PI/5,r=i%2?8.5:21;q.lineTo(64+r*cos(a),60+r*sin(a))}});for(const s of [-1,1])for(let i=0;i<4;i++)stroke(g,'#b97d1c',3,q=>{q.moveTo(64+s*(30+i*3),98-i*17);q.lineTo(64+s*(42+i*1.5),86-i*17)})})
  S(0,1,'#f6e6cb',()=>{const P=[['#e8742c',40,26],['#2b3a9c',72,24],['#7a3b8f',98,44],['#e9c62c',100,76],['#c9302c',72,96],['#1f8f86',38,92]];for(const [c,x,y] of P){fill(g,c,q=>q.ellipse(x,y,13,10,x,0,7));fill(g,'rgba(255,255,255,.3)',q=>q.ellipse(x-4,y-3,4,2.5,.5,0,7))}});S(1,1,'#fbfaf5',()=>{for(let i=0;i<9;i++){g.fillStyle='rgba(60,70,90,.45)';g.fillRect(14,16+i*12,100-(i*37%30),2)}});S(2,1,'#efe4bc',()=>{g.strokeStyle='#6a5a30';for(let i=0;i<32;i++){g.lineWidth=i%5?1:2;g.beginPath();g.moveTo(i*4+1,0);g.lineTo(i*4+1,i%5?8:15);g.stroke()}})},
 hair:g=>{ // four locks: closed at the root, ending in a few points
  for(let k=0;k<4;k++){g.save();g.beginPath();g.rect(k*128,0,128,512);g.clip();g.translate(k*128,0);const tips=[[22,.86],[45,.97],[68,1],[90,.93],[110,.80]].map(([x,l])=>[x+rnd(-7,7),l*rnd(.93,1.)*508]),near=x=>tips.reduce((a,b)=>abs(b[0]-x)<abs(a[0]-x)?b:a)
   const q=(x0,w,c,free=0)=>{const [tx,tl]=near(x0+rnd(-6,6)),x1=lerp(tx,x0,.12+free)+rnd(-3,3),l=tl*rnd(.86,1),b=rnd(-7,7);g.fillStyle=`rgb(${c},${c},${c})`;g.beginPath();g.moveTo(x0-w,-4);g.bezierCurveTo(x0-w+b,l*.40,lerp(x0,x1,.35)-w*.95-b,l*.72,x1,l);g.bezierCurveTo(lerp(x0,x1,.35)+w*.95-b,l*.72,x0+w+b,l*.40,x0+w,-4);g.fill()}
   for(let i=0;i<17;i++)q(5+i*7.4,rnd(8,11),108+rnd(0,24)|0);for(let i=0;i<46;i++)q(rnd(5,123),rnd(2,5),rnd()<.32?rnd(140,178)|0:rnd(92,134)|0,rnd(0,.15));for(let i=0;i<30;i++)q(rnd(5,123),rnd(.7,1.4),rnd()<.5?rnd(165,205)|0:rnd(70,92)|0,rnd(0,.2));g.restore()}}
}
const sleeve=(i,y0,y1,s,b)=>{const ang=(x,z,y)=>atan2(z,s*(x-axis(b,s,y)));return (X,Y,Z)=>{const A=ang(X,Z,Y);return (x,y,z)=>{let a=ang(x,z,y);if(a-A>PI)a-=2*PI;if(A-a>PI)a+=2*PI;return at_('sleeves',(i+clamp(.5+a/(2*PI),.012,.988))/4,(y-y0)/(y1-y0))}}}
const flat=(i,j,x0,x1,y0,y1)=>()=>(x,y)=>at_('bits',(i+clamp((x-x0)/(x1-x0),.01,.99))/4,1-(j+1-clamp((y-y0)/(y1-y0),.01,.99))/4)
const axis=(b,s,y)=>s*(b.SX+b.OX*clamp((b.SHO-y)/b.UP,0,1)+.008*clamp((b.SHO-b.UP-y)/b.FORE,0,1))
// ---- heads
function skull(b,h,w,d,{jaw=0,nose:N=0,chin=.3,wide=0,flat:F=0,boxy=0}={}){
 const g=fine<1?new T.SphereGeometry(1,22,16):new T.SphereGeometry(1,44,30),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const r=hypot(x,z);if(r>1e-5){let a=atan2(x,z);a-=.5*sin(a);let q=r;if(boxy&&y<.2){const e=2+boxy*ease((.2-y)/.5),m=(abs(y)**e+r**e)**(1/e);q=r/m;y/=m}x=q*sin(a);z=q*cos(a)}
  const low=ease((-y-.2)/.8),kx=1-jaw*low+wide*ease((.35-y)/.9)*(1-low*.4),X=x*kx;let Z=z*(z>0?1-F*x*x:1)+chin*low*(1-.2*low)*(z>-.2?1:.35);if(N&&z>0){const u=X*w/d;Z+=N*Math.exp(-((u/.085)**2))*(y<.12&&y>-.44?.22+.78*ease((.1-y)/.5):y<=-.44?1-ease((-.44-y)/.10):0);Z-=N*.42*Math.exp(-(((abs(u)-.30)/.15)**2)-(((y+.1)/.13)**2));Z+=N*.22*Math.exp(-((u/.16)**2)-(((y+.68)/.075)**2))}
  p.setXYZ(i,X*w,y*h,Z*d)}
 g.computeVertexNormals();g.translate(0,b.headY,0);return g}
/** a point on the skin of the head: angle from the top, direction (0 front, his left +), distance; below the middle it hangs */
const scalp=(b,h,w,d,th,ph,r=1,hang=.86)=>{const k=th<PI/2?sin(th):lerp(1,hang,min(1,(th-PI/2)/1.1)),y=th<PI/2?cos(th):-(th-PI/2);return V(w*k*sin(ph)*r,b.headY+h*y*(th<PI/2?r:1),d*k*cos(ph)*r)}
/** normals of a round head of hair rather than of every single lock */
const soften=(g,mid,k)=>{const p=g.attributes.position,q=g.attributes.normal,a=V(),b=V();for(let i=0;i<p.count;i++){a.set(p.getX(i)-mid.x,clamp(p.getY(i)-mid.y,-.03,1),p.getZ(i)-mid.z).normalize();b.set(q.getX(i),q.getY(i),q.getZ(i)).lerp(a,k).normalize();q.setXYZ(i,b.x,b.y,b.z)}return g}
function lock(P,w,th,mid,n=7,tip=1.7){if(fine<1)n=max(3,round(n*.45));const C=new T.CatmullRomCurve3(P),p=[],ix=[],m=fine<1?4:6,t=V(),s=V(),o=V();for(let j=0;j<=n;j++){const u=j/n,c=C.getPoint(u);C.getTangent(u,t);o.copy(c).sub(mid);o.y*=.35;o.addScaledVector(t,-o.dot(t)).normalize();s.crossVectors(t,o);const k=(u<.22?.55+.45*u/.22:1)*(1-max(0,(u-.3)/.7)**tip)+.02;for(let i=0;i<m;i++){const a=i/m*2*PI,x=cos(a)*w*k,y=sin(a)*th*k;p.push(c.x+s.x*x+o.x*y,c.y+s.y*x+o.y*y,c.z+s.z*x+o.z*y)}}
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*m+i,b=j*m+(i+1)%m;ix.push(a,b,a+m,b,b+m,a+m)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return soften(g,mid,.55)}
/** a flat tuft of hair, seen from both sides; its strands are painted (square 'hair', one of four columns) */
function tuft(P,w,mid,n=6,lean=0){if(fine<1)n=max(3,round(n*.5));const C=new T.CatmullRomCurve3(P),p=[],q=[],uv=[],ix=[],t=V(),s=V(),o=V(),N=V(),k=min(3,rnd(0,4)|0),[X,Y]=squares.hair;for(let j=0;j<=n;j++){const u=j/n,c=C.getPoint(u);C.getTangent(u,t);o.copy(c).sub(mid);o.y=clamp(o.y,-.04,1);o.addScaledVector(t,-o.dot(t)).normalize();s.crossVectors(t,o);const W=w*(.80+.35*sin(PI*min(1,u*1.2)));for(const e of [-1,0,1]){const b=e?0:w*.22;p.push(c.x+s.x*e*W+o.x*b,c.y+s.y*e*W+o.y*b,c.z+s.z*e*W+o.z*b);N.set(c.x-mid.x,clamp(c.y-mid.y,-.03,1),c.z-mid.z).normalize().addScaledVector(s,e*.35+lean).normalize();q.push(N.x,N.y,N.z);uv.push((X+(k+.5+e*.47)/4)/COLS,1-(Y+clamp(u,.004,.996))/ROWS)}}
 for(let j=0;j<n;j++)for(const i of [0,1]){const a=j*3+i,b=a+1,c=a+3,d=a+4;ix.push(a,b,c,b,d,c,a,c,b,b,c,d)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(q,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);return g}
/** the hair close to the skull; line(angle) is its lower edge as a height on the head */
function cap(b,h,w,d,line,thick=1.07,n=40,m=11){if(fine<1){n=20;m=6}const p=[],ix=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const ph=i/n*2*PI,a=abs(atan2(sin(ph),cos(ph))),e=Math.acos(clamp(line(a),-.999,.999)),t=j/m,th=e*t,k=t>.86?lerp(thick,.985,(t-.86)/.14):thick;p.push(sin(th)*sin(ph)*w*k,b.headY+cos(th)*h*k,sin(th)*cos(ph)*d*k)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,c=a+n+1;ix.push(a,c,a+1,a+1,c,c+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g}
// ---- what they wear
// The class: the two leads (people/p5.jpg) and the nineteen of the group picture (people/p6.jpg). One tracksuit, one face; hair, eyes, mouth, bag and what they carry are each one's own.
const K=(head,face,o={})=>({build:'kid',folk:'kid',head,face,hair:0xffffff,...o}),GREY=0x5e6066,BLACK=0x3a3b40,ASH=0x9c989a
const LEAD_B={build:'kid',folk:'lead',head:'nan',face:'lead',bag:'bagy',hair:0xffffff,size:1.055},LEAD_G={build:'kid',folk:'lead',head:'nv',face:'lead',bag:'bagr',hair:0xffffff}
export const CLASS=[
 K('h1','open',{bag:GREY,size:1.05}),K('h2','small',{bag:0x7f8574}),K('h3','open',{bag:ASH,size:1.05}),K('h4','joy',{bag:0xa08b84}),K('h5','small',{size:1.05,worn:['x1'],kit:'x5'}),K('h6','open',{bag:ASH}),
 K('h7','winkR',{bag:BLACK,size:1.05,worn:['x2']}),K('h8','small',{bag:'bagr',worn:['x1'],kit:'x6'}),K('h9','line',{size:1.06,worn:['x4']}),K('h10','open',{bag:'bagr'}),K('h11','open',{bag:0xdcc48c,size:1.045,worn:['x3']}),K('h12','open',{bag:'bagy'}),K('h13','open',{bag:0x4c6d5b,strap:0x8a5c43,size:1.06}),
 K('h14','joy'),K('h15','open',{bag:0x66736c,size:1.05,kit:'x8'}),K('h16','open',{kit:'x7'}),K('h17','laugh',{size:1.04}),K('h18','small',{kit:'x9'}),K('h19','winkL',{bag:0xb3aca3,strap:GREY,size:1.05,worn:['x3'],kit:'camera'})]
export const LOOK=[LEAD_B,LEAD_G,...CLASS]
const TINT=0xffe6d0
export const TEACHERS=[                                            // Chinese, maths, chemistry, art
 {build:'teach',folk:'t1',teacher:true,head:'h21',face:'t1',tint:TINT,hair:0xffffff,kit:'essays'},
 {build:'teach',folk:'t2',teacher:true,head:'h22',face:'t2',tint:TINT,hair:0xffffff,kit:'square'},
 {build:'teach',folk:'t3',teacher:true,head:'h23',face:'t3',tint:TINT,worn:['x10'],hair:0xffffff,kit:'tube'},
 {build:'teach',folk:'t4',teacher:true,head:'h24',face:'t4',tint:TINT,worn:['x1'],hair:0xffffff,kit:'palette'}]
export const GUARD={build:'guard',face:'guard',skin:GUARDS,hair:0x0f0d0e,cut:'guard',wear:'police',coat:'police',arm:3,pants:POLICE,badge:true}
export const DRIVER={build:'teach',folk:'t2',head:'h25',face:'t2',tint:TINT,hair:0xffffff,dye:0x8d9fb4}
/** the same kinds of numbers everywhere, so that things in the hand can join a sculpted body */
const alike=g=>{const o=new T.BufferGeometry(),n=g.attributes.position.count;for(const [k,z,K] of [['position',3],['normal',3],['color',3],['uv',2],['skinIndex',4,Uint16Array],['skinWeight',4]]){const a=g.attributes[k],b=new (K||Float32Array)(n*z);for(let i=0;i<n;i++)for(let j=0;j<z;j++)b[i*z+j]=j<a.itemSize?a.getComponent(i,j):0;o.setAttribute(k,new T.BufferAttribute(b,z))}o.setIndex(new T.BufferAttribute(g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:n},(_,i)=>i),1));return o}
/** the measures of a sculpted person, before `size` */
/** size of the head against the drawn one, and the height that y=.985 of it comes to */
export const HEAD_K={kid:.93,t1:.80,t2:.90,t3:.82,t4:.76},HEAD_Y={t1:1.192,t2:1.117,t3:1.116,t4:1.183}
const folkBuild=(J,k=1,y0=.985)=>{const z=J.size,n=k=>J[k]/z;return form({HIP:n('HIP'),SPINE:n('SPINE'),NECK:n('NECK'),SHO:n('SHO'),SX:n('SX'),OX:n('OX'),HX:n('HX'),UP:n('UP'),FORE:n('FORE'),size:z,tall:n('tall'),headY:n('headY'),headR:n('headR')*k,eyeY:y0+(EYE_Y-.985)*k,lipY:y0+(LIP_Y-.985)*k})}
export const buildOf=L=>{if(!L.folk)return BUILD[L.build];const e=FOLK.people[L.folk];return e.build??=folkBuild(e.J,HEAD_K[L.folk],HEAD_Y[L.folk])}
// ---- the drawn body of one look; shared by everybody who wears it
const store=new Map()
/** cloth that hangs from the waist, once its owner sits: the skirt lies round both thighs and falls over the knees, the tails of a jacket lie under and beside them.
 The bones alone cannot do that: they would stretch the cloth and hang half of it through the seat. */
const LAP={t1:{tube:true},b2:{}},SITS=1.42
/** more points where the cloth has to bend: every long edge of a hanging triangle is halved, in both triangles that share it */
function finer(g,hangs,L=.032){
 const A=['position','normal','color','uv','skinIndex','skinWeight'],K=A.map(k=>g.attributes[k].itemSize),D=A.map((k,j)=>{const a=g.attributes[k],o=[];for(let i=0;i<a.count;i++)for(let c=0;c<K[j];c++)o.push(a.getComponent(i,c));return o});let ix=[...g.index.array],n=g.attributes.position.count
 const P=D[0],H=[];for(let i=0;i<n;i++)H.push(hangs(i))
 for(let pass=0;pass<4;pass++){const mid=new Map(),out=[],half=(a,b)=>{if(!H[a]||!H[b]||hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2])<L)return -1;const key=a<b?a*1e6+b:b*1e6+a;let m=mid.get(key);if(m==null){m=n++;mid.set(key,m);H.push(true);A.forEach((k,j)=>{for(let c=0;c<K[j];c++)D[j].push(k==='skinIndex'?D[j][a*K[j]+c]:(D[j][a*K[j]+c]+D[j][b*K[j]+c])/2)})}return m}
  for(let i=0;i<ix.length;i+=3){let t=[ix[i],ix[i+1],ix[i+2]],h=[half(t[0],t[1]),half(t[1],t[2]),half(t[2],t[0])];const k=h.filter(v=>v>=0).length
   if(!k){out.push(...t);continue}if(k===3){out.push(t[0],h[0],h[2],h[0],t[1],h[1],h[2],h[1],t[2],h[0],h[1],h[2]);continue}
   while(k===1?h[0]<0:h[2]>=0){t=[t[1],t[2],t[0]];h=[h[1],h[2],h[0]]}
   if(k===1)out.push(t[0],h[0],t[2],h[0],t[1],t[2]);else out.push(h[0],t[1],h[1],t[0],h[0],h[1],t[0],h[1],t[2])}
  if(!mid.size)break;ix=out}
 const o=new T.BufferGeometry();A.forEach((k,j)=>o.setAttribute(k,new T.BufferAttribute(k==='skinIndex'?new Uint16Array(D[j]):new Float32Array(D[j]),K[j])));o.setIndex(new T.BufferAttribute(new Uint32Array(ix),1));o.boundingSphere=g.boundingSphere;return o}
function lap(g,b,{tube}){
 if(tube){const I=g.attributes.skinIndex;g=finer(g,i=>I.getX(i)===B.legR&&I.getY(i)===B.legL)}
 const P=g.attributes.position,M=g.attributes.normal,I=g.attributes.skinIndex,W=g.attributes.skinWeight,n=P.count,{HIP,THIGH}=b,Z=b.size||1,ss=(a,c,x)=>ease((x-a)/(c-a)),hangs=i=>I.getX(i)===B.legR&&I.getY(i)===B.legL
 // how thick the thighs are, and how far the cloth stands off in every ring
 let top=0,bot=0,out=0;for(let i=0;i<n;i++){const j=I.getX(i),y=P.getY(i);if((j===B.legR||j===B.legL)&&!hangs(i)&&y<HIP-.05&&y>HIP-THIGH*(tube?1:.7)){top=max(top,P.getZ(i));bot=max(bot,-P.getZ(i));out=max(out,abs(P.getX(i)))}}
 top+=tube?.020:.012;out+=tube?.022:.014;bot=min(bot+.004,.066/Z);const RING=.03,R=[];for(let i=0;i<n;i++)if(hangs(i)){const k=max(0,(HIP+.02-P.getY(i))/RING|0),q=R[k]??=[.02,.02,.02],z=P.getZ(i);q[0]=max(q[0],abs(P.getX(i)));q[1]=max(q[1],z);q[2]=max(q[2],-z)}
 const ring=s=>{const a=clamp(s/RING-.5,0,R.length-1),i=a|0,j=min(i+1,R.length-1),p=R[i]||R[j],q=R[j]||p;return p.map((v,k)=>lerp(v,q[k],a-i))}
 const D=.004,C=[[HIP,0,SITS]];for(let t=D;t<.7;t+=D){const [y,z]=C.at(-1),th=SITS-(SITS-.22)*ss(THIGH-.03,THIGH+.105,t);C.push([y-cos(th)*D,z+sin(th)*D,th])}
 const p=P.array.slice(),m=new Float32Array(n*3),ii=I.array.slice(),w=W.array.slice(),v=V(),X=V(1,0,0)
 for(let i=0;i<n;i++){v.set(M.getX(i),M.getY(i),M.getZ(i));if(hangs(i)){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),s=HIP+.02-y,t=max(0,s-.02),k=ss(0,.12,s),[cy,cz,th]=C[min(C.length-1,round(t/D))],q=ring(s);let o=z>0?z*top/q[1]:z*bot/q[2],xx=x
   if(tube){const u=x/q[0],e=z>0?z/q[1]:z/q[2],l=hypot(u,e)||1e-6,rho=(abs(u)**2.2+abs(e)**2.2)**(1/2.2),inner=M.getX(i)*x+M.getZ(i)*z<0,f=(inner?.90:lerp(1,rho,.3))*(1/l)/(abs(u/l)**3.4+abs(e/l)**3.4)**(1/3.4),wide=lerp(q[0],out,k*.85);xx=u*f*wide;o*=f}
   else xx=x*lerp(1,max(1,(out+.006)/q[0]),k)
   let Y=lerp(y,cy+sin(th)*o,k),Zz=lerp(z,cz+cos(th)*o,k);if(Zz<THIGH*.8)Y=max(Y,HIP-bot);p[i*3]=xx;p[i*3+1]=Y;p[i*3+2]=Zz;v.applyAxisAngle(X,-th*k)
   ii[i*4]=B.hips;ii[i*4+1]=ii[i*4+2]=ii[i*4+3]=0;w[i*4]=1;w[i*4+1]=w[i*4+2]=w[i*4+3]=0}m[i*3]=v.x;m[i*3+1]=v.y;m[i*3+2]=v.z}
 const h=new T.BufferGeometry();for(const k of ['color','uv'])h.setAttribute(k,g.attributes[k]);h.setAttribute('position',new T.BufferAttribute(p,3));h.setAttribute('normal',new T.BufferAttribute(m,3));h.setAttribute('skinIndex',new T.BufferAttribute(ii,4));h.setAttribute('skinWeight',new T.BufferAttribute(w,4));h.setIndex(g.index);h.boundingSphere=g.boundingSphere;return h}
export function cut(L,{phone=false,kit=false,far=false,sit=false}={}){
 const key=JSON.stringify([L,phone,far,!far&&FOLK.revision]);let S=store.get(key);fine=far?.5:1;if(!S)store.set(key,S=make(L,phone));if(sit&&LAP[L.folk]){fine=1;return S.lap??=lap(S.bare,buildOf(L),LAP[L.folk])}if(sit&&L.head){const g=S.lap??=people(L,phone,true);fine=1;return g}if(!kit||!L.kit){fine=1;return S.bare}
 if(!S.full&&L.head&&(!L.kit||FOLK.people[L.kit]||!L.teacher)){S.full=FOLK.people[L.kit]?mergeGeometries([S.bare,alike(folkBody(L.kit,far,0xffffff,place))]):S.bare;S.full.boundingSphere=S.bare.boundingSphere}
 if(!S.full){const l=[S.bare],b=buildOf(L);props(L,b,(g,c,uv)=>l.push(dye(g,c,B.spine,uv)));S.full=mergeGeometries(L.folk?l.map(alike):l);S.full.boundingSphere=S.bare.boundingSphere}fine=1;return S.full}
// ---- eyes and mouths: little pictures with holes round them, laid on the face; the bones `eyes` and `lips` squash and open them
const EYE_Y=1.178,LIP_Y=1.095,CELLS={}
/** cell (i,j) of the square 'toon' shows w x h metres; f draws in millimetres, y up */
const feature=(k,i,j,w,h,f)=>CELLS[k]={i,j,w,h,f}
const ink='#15100f',dot=(g,c,x,y,a,b=a,t=0)=>fill(g,c,q=>q.ellipse(x,y,a,b,t,0,7))
feature('eye',0,0,.058,.080,g=>{dot(g,ink,0,0,22.5,33);dot(g,'#fff',5,14.5,5.6,7.2)})
feature('leadB',1,0,.120,.120,g=>{dot(g,ink,-2,-18,22,35);dot(g,'#fff',3,-3,6.2,8);stroke(g,ink,5.6,q=>{q.moveTo(-33,20);q.bezierCurveTo(-24,38,-8,47,4,45);q.bezierCurveTo(26,41,44,18,49,-12)})})
feature('leadG',2,0,.120,.120,g=>{dot(g,ink,-2,-18,24,35);dot(g,'#fff',4,-3,6.4,8);stroke(g,ink,5.6,q=>{q.moveTo(-36,21);q.bezierCurveTo(-26,40,-8,49,4,47);q.bezierCurveTo(26,43,44,20,49,-12)})})
feature('shut',3,0,.076,.044,g=>stroke(g,ink,11.5,q=>{q.moveTo(-28,-11);q.quadraticCurveTo(-1,25,28,-9)}))
const jaw=(g,w,t,b,o={})=>{const p=q=>{q.moveTo(-w,t);q.quadraticCurveTo(0,t-(o.sag??7),w,t);q.bezierCurveTo(w*.96,t-(t-b)*.62,w*.52,b,0,b);q.bezierCurveTo(-w*.52,b,-w*.96,t-(t-b)*.62,-w,t);q.closePath()};fill(g,o.in||'#cf5450',p);g.save();g.beginPath();p(g);g.clip();dot(g,o.tongue||'#f8a79c',0,b+(t-b)*.10,w*.80,(t-b)*.50);g.restore();stroke(g,o.edge||'#2c1512',o.w||4.6,p)}
feature('open',0,1,.100,.062,g=>jaw(g,41,21,-24))
feature('small',1,1,.084,.050,g=>jaw(g,32,12,-13,{sag:11,w:4.2}))
feature('laugh',2,1,.136,.084,g=>jaw(g,58,30,-34,{sag:3,w:5}))
feature('leadM',3,1,.100,.074,g=>jaw(g,39,27,-29,{sag:8,w:5,in:'#c9484c',tongue:'#f7a9ab',edge:'#1a1213'}))
feature('line',0,2,.074,.034,g=>stroke(g,'#2c1512',6.8,q=>{q.moveTo(-28,9);q.quadraticCurveTo(0,-17,28,9)}))
feature('hatch',1,2,.074,.044,g=>{for(let i=0;i<5;i++)stroke(g,'#f0897d',3.4,q=>{q.moveTo(-25+i*12-2,-13);q.lineTo(-25+i*12+2,13)})})
feature('nose',2,2,.030,.018,g=>dot(g,'#f0bda6',0,0,10.5,5.6))
feature('brow',3,2,.062,.030,g=>stroke(g,'#231917',6.4,q=>{q.moveTo(-25,-7);q.quadraticCurveTo(-3,13,25,-4)}))
feature('eyeT',0,4,.062,.080,g=>{dot(g,ink,0,0,25,31);dot(g,'#fff',8,14,6,7)})
feature('smile',1,4,.064,.034,g=>stroke(g,'#2c1512',5.4,q=>{q.moveTo(-24,2);q.bezierCurveTo(-13,-11,10,-11,24,8)}))
feature('bow',2,4,.024,.030,g=>stroke(g,'#c9683f',3.4,q=>{q.moveTo(3,10);q.bezierCurveTo(-7,6,-8,-5,3,-7)}))
feature('eyeW',3,3,.092,.092,g=>{dot(g,'#fffdf8',2,-1,31,33);dot(g,ink,-1,-1,22,28);dot(g,'#fff',6,11,5.6,6.4);stroke(g,ink,4.6,q=>{q.moveTo(-27,15);q.bezierCurveTo(-14,36,14,38,31,16)});stroke(g,ink,3.4,q=>{q.moveTo(22,28);q.lineTo(30,37);q.moveTo(29,20);q.lineTo(40,26)})})
feature('smirk',0,3,.074,.040,g=>{const p=q=>{q.moveTo(-29,3);q.bezierCurveTo(-14,-7,8,-5,29,12);q.bezierCurveTo(22,-10,2,-16,-12,-10);q.bezierCurveTo(-20,-7,-26,-1,-29,3)};fill(g,'#d2605a',p);stroke(g,'#2c1512',3.6,p)})
feature('browT',1,3,.078,.036,g=>{const p=q=>{q.moveTo(-34,-9);q.bezierCurveTo(-24,17,10,22,34,-7);q.bezierCurveTo(16,-1,-14,-3,-34,-9)};fill(g,'#1d1716',p);stroke(g,'#1d1716',3.6,p)})
feature('lines',2,3,.090,.026,g=>{stroke(g,'#d79b78',2.4,q=>{q.moveTo(-38,3);q.quadraticCurveTo(0,9,38,5)});stroke(g,'#d79b78',2.0,q=>{q.moveTo(-22,-6);q.quadraticCurveTo(2,-2,24,-5)})})
const cells=n=>g=>{for(const c of Object.values(CELLS)){if((c.j/4|0)!==n)continue;g.save();g.translate(c.i*128,(c.j%4)*128);g.beginPath();g.rect(0,0,128,128);g.clip();g.translate(64,64);g.scale(.128/c.w,-.128/c.h);c.f(g);g.restore()}}
PAINT.toon=cells(0);PAINT.toon2=cells(1)
/** what a face looks like: [picture, x, y, turn, mirrored, bone] – x to the person's left */
const pair=(k,x,y,b,t=0)=>[[k,x,y,-t,false,b],[k,-x,y,t,true,b]],BROW=(y=1.268,x=.098)=>pair('brow',x,y,B.head),EYES=(x=.097)=>pair('eye',x,EYE_Y,B.eyes)
const FACES={
 t2:()=>[...pair('eyeT',.096,EYE_Y,B.eyes),...pair('browT',.098,1.256,B.head,.06),['smirk',.004,1.100,.04,false,B.lips],['nose',0,1.150,0,false,B.head]],
 t3:()=>[...pair('eyeT',.094,EYE_Y-.004,B.eyes),...pair('browT',.096,1.262,B.head,.02),['smile',.002,1.094,.06,false,B.lips],['bow',.0,1.148,0,false,B.head],['lines',.004,1.312,.05,false,B.head]],
 t4:()=>[...pair('eyeW',.092,EYE_Y,B.eyes),...pair('brow',.088,1.262,B.head,.06),['open',0,1.098,0,false,B.lips],['nose',0,1.146,0,false,B.head]],
 t1:()=>[...pair('eyeT',.088,EYE_Y,B.eyes),...pair('brow',.090,1.262,B.head,.10),['smile',.004,1.104,.10,false,B.lips],['bow',.002,1.150,0,false,B.head]],
 lead:L=>[...pair(L.head==='nan'?'leadB':'leadG',.103,EYE_Y+.018,B.eyes),['leadM',0,LIP_Y,.05,false,B.lips],...pair('hatch',.121,1.103,B.head),['nose',0,1.150,0,false,B.head],...BROW(1.297,.104)],
 open:()=>[...EYES(),...BROW(),['open',0,LIP_Y,0,false,B.lips]],small:()=>[...EYES(),...BROW(),['small',0,LIP_Y,0,false,B.lips]],line:()=>[...EYES(),...BROW(),['line',0,LIP_Y,0,false,B.lips]],
 joy:()=>[...pair('shut',.099,EYE_Y-.004,B.eyes),...BROW(1.262),['open',0,LIP_Y-.002,0,false,B.lips]],laugh:()=>[...pair('shut',.103,EYE_Y-.004,B.eyes),...BROW(1.262),['laugh',0,LIP_Y-.004,0,false,B.lips]],
 winkR:()=>[['eye',.097,EYE_Y,0,false,B.eyes],['shut',-.099,EYE_Y-.004,.06,true,B.eyes],...BROW(),['open',0,LIP_Y,0,false,B.lips]],winkL:()=>[['eye',-.097,EYE_Y,0,true,B.eyes],['shut',.099,EYE_Y-.004,-.06,false,B.eyes],...BROW(),['line',.004,LIP_Y,.10,false,B.lips]]}
/** faces whose own mouth stays shut speak with a second one; laughing eyes for everybody */
export const SHY=new Set(['t1','t2','t3','line','winkL'])
const spare=L=>[...(SHY.has(L.face)?[['open',0,LIP_Y,0,false,B.say]]:[]),...(['joy','laugh'].includes(L.face)?[]:pair('shut',.098,EYE_Y-.002,B.glee))]
/** how far the face stands out in front at (x,y): read off its own triangles once */
let relief=null
function skinZ(){
 if(relief)return relief;const {P,x:ix}=FOLK.people.face.lod[0],D=.0025,X0=-.2,Y0=.99,W=161,H=180,Z=new Float32Array(W*H).fill(-1)
 for(let i=0;i<ix.length;i+=3){const [a,b,c]=[ix[i]*3,ix[i+1]*3,ix[i+2]*3];if(P[a+2]<.02&&P[b+2]<.02)continue;const ax=(P[a]-X0)/D,ay=(P[a+1]-Y0)/D,bx=(P[b]-X0)/D,by=(P[b+1]-Y0)/D,cx=(P[c]-X0)/D,cy=(P[c+1]-Y0)/D,d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(abs(d)<1e-9)continue
  for(let y=max(0,Math.ceil(min(ay,by,cy)));y<=min(H-1,max(ay,by,cy));y++)for(let x=max(0,Math.ceil(min(ax,bx,cx)));x<=min(W-1,max(ax,bx,cx));x++){const u=((x-ax)*(cy-ay)-(cx-ax)*(y-ay))/d,v=((bx-ax)*(y-ay)-(x-ax)*(by-ay))/d;if(u<-1e-4||v<-1e-4||u+v>1.0002)continue;const z=P[a+2]+(P[b+2]-P[a+2])*u+(P[c+2]-P[a+2])*v,k=y*W+x;if(z>Z[k])Z[k]=z}}
 return relief=(x,y)=>{const u=clamp((x-X0)/D,0,W-1.01),v=clamp((y-Y0)/D,0,H-1.01),i=u|0,j=v|0,a=u-i,b=v-j,q=(s,t)=>max(0,Z[t*W+s]);return lerp(lerp(q(i,j),q(i+1,j),a),lerp(q(i,j+1),q(i+1,j+1),a),b)}}
function features(L,far){
 const z=skinZ(),out=[],n=far?3:8,m=far?2:6,up=far?.006:.0022
 for(const [k,cx,cy,t,flip,bone] of [...FACES[L.face](L),...(far?[]:spare(L))]){const C=CELLS[k],p=[],N=[],uv=[],ix=[],c=cos(t),s=sin(t),w=V()
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i/n-.5)*C.w,b=(j/m-.5)*C.h,x=cx+a*c-b*s,y=cy+a*s+b*c,e=.006;w.set(-(z(x+e,y)-z(x-e,y))/(2*e),-(z(x,y+e)-z(x,y-e))/(2*e),1).normalize();p.push(x+w.x*up,y+w.y*up,z(x,y)+w.z*up);N.push(w.x,w.y,w.z);const u=flip?1-i/n:i/n;uv.push(...at_(C.j<4?'toon':'toon2',(C.i+clamp(u,.01,.99))/4,1-(C.j%4+1-clamp(j/m,.01,.99))/4))}
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,d=a+n+1;ix.push(a,b,d,b,d+1,d)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);out.push(dye(g,0xffffff,bone,'own'))}
 return out}
/** a pupil is put together: tracksuit, face, hair, bag on the back, things round the neck. Seated, the bag is off */
function people(L,phone,sit=false){
 const skin=g=>{if(L.tint){const T_=new T.Color(L.tint),B_=new T.Color(0xfff1e4),a=g.attributes.color;for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)*T_.r/B_.r,a.getY(i)*T_.g/B_.g,a.getZ(i)*T_.b/B_.b)}return g}
 const b=buildOf(L),far=fine<1,k=HEAD_K[L.folk]||1,y0=HEAD_Y[L.folk]??.985,part=n=>alike(folkBody(n,far,L.hair,place)),l=[part(L.folk)];if(L.dye){const a=l[0].attributes.color,t=FOLK.people[L.folk].lod[far?1:0].c,q=new T.Color(L.dye);for(let i=0;i<a.count;i++)if(t[i*4+3]===0)a.setXYZ(i,a.getX(i)*q.r,a.getY(i)*q.g,a.getZ(i)*q.b)} // the same cut in another cloth
 const W=(L.worn||[]).filter(w=>!(sit&&w==='x4'));for(const g of [skin(part('face')),part(L.head),...W.filter(w=>w==='x1'||w==='x10').map(part),...features(L,far).map(alike)]){if(k!==1){const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)*k,y0+(p.getY(i)-.985)*k,p.getZ(i)*k)}l.push(g)}
 for(const w of W)if(w!=='x1'&&w!=='x10')l.push(part(w))
 if(L.bag&&!sit){const own=typeof L.bag==='string',g=part(own?L.bag:'bagw');if(!own){const a=g.attributes.color,kind=FOLK.people.bagw.lod[far?1:0].c,A=new T.Color(L.bag),S=new T.Color(L.strap??L.bag);for(let i=0;i<a.count;i++){const c=kind[i*4+3]===0?A:S;a.setXYZ(i,a.getX(i)*c.r,a.getY(i)*c.g,a.getZ(i)*c.b)}}l.push(g)}
 if(phone)l.push(alike(handset(b)));const o=mergeGeometries(l);o.boundingSphere=new T.Sphere(V(0,b.tall/2,0),b.tall*.8);return o}
/** body and bag of one look apart, for the figure the visitor wears */
export const playable=L=>({body:people({...L,bag:undefined}),bag:alike(folkBody(L.bag,false,L.hair,place))})
const handset=b=>{const e=b.AT[B.foreL],w=b.fore[1],q=slab(0,0,0,.042,.086,.009,.006);q.rotateX(-1.15);q.translate(e[0]+w.x-.004,e[1]+w.y-.062,e[2]+w.z+.028);return dye(q,0x1d2126,B.foreL)}
function make(L,phone){
 wardrobeSheet();if(L.head)return {bare:people(L,phone)};if(L.folk){const g=folkBody(L.folk,fine<1,L.hair,place),b=buildOf(L);let o=g;if(phone){const e=b.AT[B.foreL],w=b.fore[1],q=slab(0,0,0,.042,.086,.009,.006);q.rotateX(-1.15);q.translate(e[0]+w.x-.004,e[1]+w.y-.062,e[2]+w.z+.028);o=mergeGeometries([alike(g),alike(dye(q,0x1d2126,B.foreL))])}o.boundingSphere=new T.Sphere(V(0,b.tall/2,0),b.tall*.8);return {bare:o}}seed=11+L.face.length*7
 const b=buildOf(L),l=[],put=(g,c,bones,uv)=>l.push(dye(g,c,bones,uv)),SK=L.skin,{HIP,SPINE,SHO,NECK,HX,THIGH}=b,el=SHO-b.UP,wr=el-b.FORE,kn=HIP-THIGH,rl=b.rl
 /** cloth that hangs over the thighs gives way to them */
 const drapes=(x,y,z,len,front,back)=>[B.legR,B.legL,ease((x+.06)/.12),B.hips,1-lerp(back,front,ease((z+.05)/.1))*ease((HIP+.04-y)/len)],hem=(x,y,z)=>y<HIP+.015?drapes(x,y,z,.10,.92,.85):waist(x,y)
 const waist=(x,y)=>[B.hips,B.spine,ease((y-(SPINE-.06))/.13)],pick=(s,n)=>B[n+(s>0?'L':'R')],teach=L.build==='teach',guard=L.build==='guard',girl=L.build==='girl',pants=L.pants??0xffffff
 const legs=s=>(x,y)=>[pick(s,'leg'),pick(s,'shin'),ease((kn+.05*rl-y)/(.1*rl))],arms=s=>(x,y)=>[pick(s,'arm'),pick(s,'fore'),ease((el+.035-y)/.07)]
 const AX=(s,y)=>axis(b,s,y),ring=(s,q)=>q.map(([y,a,c=a,z=0,o=0])=>[y,a,c,z,AX(s,y)-s*o])
 let trunk=null;const body=(R,n=32,pow=2.15,lo=Y0,hi=Y1)=>put(loft(trunk=sm(R,2),n,pow),L.cloth??0xffffff,R[0][0]<HIP-.02&&!guard?hem:waist,around(L.coat,lo,hi,front))
 /** a collar turned down over the trunk: top of the fold, the neck, how low it hangs (front, side, back), how far open (fold, edge) */
 const collar=(c,{top,neck,low,open=[.10,.62],edge=[]})=>{const f=(t0,t1)=>cloth2((s,t,e)=>{const u=lerp(t0,t1,t),o=lerp(open[0],open[1],max(0,(u-.2)/.8)),a=lerp(o,2*PI-o,s),F=max(0,cos(a)),K=max(0,-cos(a)),ye=low[1]+(low[0]-low[1])*F**1.3+(low[2]-low[1])*K**1.3,nr=hypot(sin(a)*neck[0],cos(a)*neck[1])-(e?.0025:0);if(u<.2)return [sin(a)*(nr+.004*u*5),top-.020*(1-u*5),cos(a)*(nr+.004*u*5)]
  const v=(u-.2)/.8,y=lerp(top,ye,v)+.006*sin(PI*v)*(1-v),E=surf(trunk,a,ye),S=surf(trunk,a,min(y,trunk.at(-1)[0])),re=hypot(...E)+.010,rr=max(lerp(nr+.006,re,v**.85),(y<trunk.at(-1)[0]?hypot(...S):0)+.0055)-(e?.0035:0);return [sin(a)*rr,y,cos(a)*rr]},36,max(1,round((t1-t0)*7)));let t=0;for(const [u,k] of [...edge,[1,c]]){put(f(t,u),k===1?c:k,B.spine);t=u}}
 // ---- legs and feet
 const sneaker=(s,k=1,kh=1,low=1)=>{const [c,sole,mark]=L.shoe,x=s*HX,S_=pick(s,'shin'),w=.043*k,g=loft([[.0,w,.097*k,.026],[.004,w+.004,.104*k,.027],[.026*kh,w+.005,.105*k,.027],[.030*kh,w+.001,.100*k,.027]],20,2.5);g.translate(x,0,0);put(g,sole,S_);const u=loft([[.028*kh,w+.002,.100*k,.027],[.046*kh,w+.002,.096*k,.024],[.064*kh,w-.002,.077*k,.010],[.080*kh*low,w-.004,.056*k,-.006],[.104*kh*low,w-.006,.049*k,-.011],[.106*kh*low,w-.013,.040*k,-.011]],20,2.3);u.translate(x,0,0);put(u,(X,Y,Z)=>Z<-.03*k&&Y<.07*kh||abs(X-x)>w*.72&&Z>-.02&&Z<.045&&Y>.034*kh&&Y<.062*kh?mark:c,S_)
  for(let i=0;i<4;i++)put(rod([x-.021*k,(.060+i*.0095)*kh,(.070-i*.0165)*k],[x+.021*k,(.060+i*.0095)*kh,(.070-i*.0165)*k],.0032*k,.0032*k,4),shade(c,.86),S_)}
 if(guard){
  put(loft([[.262,.12,.08],[.272,.195,.135],[.305,.222,.163],[.36,.20,.15]],24),L.pants,waist)
  for(const s of [-1,1]){const x=s*HX;put(loft(sm([[.355,.075,.10],[.315,.106,.150],[.25,.117,.150],[.16,.117,.138],[.074,.117,.140],[.070,.09,.11]].map(q=>[...q,0,x]),2),24),L.pants,legs(s));const g=egg(0,.0,0,.112,.088,.150,18),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,max(0,p.getY(i)));g.computeVertexNormals();g.translate(x,0,.038);put(g,0x101113,pick(s,'shin'))}
  body([[.298,.2,.16],[.30,.264,.202],[.34,.264,.202],[.42,.256,.196],[.50,.245,.186],[.56,.232,.172],[.598,.215,.158],[.63,.170,.132],[.655,.115,.098],[.672,.08,.075],[.675,.06,.06]],40,2.1,.28,.68)
  if(L.captain){
   // Garnet collar, brass-edged cuirass and gold chevrons, skinned with the
   // uniform so distant and close versions still share a single draw.
   const gold=0xffbf52,ruby=0xa72c26
   put(loft([[.331,.264,.208],[.35,.276,.213],[.44,.271,.209],[.55,.251,.193],[.591,.234,.173]],32),0x243043,waist)
   put(loft([[.332,.277,.214],[.354,.277,.215]],32),gold,waist)
   put(loft([[.584,.246,.183],[.628,.196,.165],[.655,.156,.144]],32),ruby,B.spine)
   for(const s of [-1,1]){
    put(egg(.23*s,.602,0,.087,.056,.106,14),0x84261f,pick(s,'arm'))
    for(const h of [.605,.618])put(rod([.193*s,h,.096],[.271*s,h-.01,.089],.006,.006,6),gold,pick(s,'arm'))
    for(const h of [.458,.510])put(rod([0,h,.218],[.092*s,h+.046,.194],.013,.013,7),gold,B.spine)
   }
  }
 }else if(!teach){
  const R=girl?{hip:.108,d:.078}:{hip:.112,d:.086};put(loft(sm([[.655,R.hip*.55,R.d*.5],[.672,R.hip*.80,R.d*.72],[.70,R.hip*.965,R.d*.93,-.002],[.75,R.hip,R.d*.98,-.002],[.80,R.hip*.92,R.d*.94],[.84,R.hip*.86,R.d*.9]],2),28),0xffffff,waist,around(L.legs,.04,.72,(x,z)=>atan2(z,abs(x)-HX)))
  for(const s of [-1,1]){const x=s*HX,cuffed=L.wear==='jacket',w=girl?.0535:.0605
   const top=[[.752,w*.66,.052],[.725,w*.86,R.d*.82],[.700,w*1.0,R.d*.96],[.68,w*1.05,R.d*1.03],[.655,w*1.05,R.d*1.02]],Q=[...top,...(cuffed?[[.62,w*1.02,.079],[.52,w*1.0,.071],[.40,w*.98,.065,.003],[.33,w*.98,.064,.002],[.22,w*.97,.062,-.002],[.155,w*.97,.062],[.132,w*.76,.049],[.108,w*.74,.048],[.107,w*.5,.034]]:girl?[[.62,w*1.01,.077],[.50,w*.98,.068],[.36,w*.97,.062,.002],[.20,w*1.01,.063],[.09,w*1.07,.070,.004],[.062,w*1.05,.068,.004],[.036,w*1.13,.077,.008],[.034,w*.8,.052,.004]]:[[.62,w*1.02,.086],[.52,w*1.0,.082],[.38,w*1.0,.078,.003],[.22,w*1.02,.077],[.10,w*1.08,.080,.004],[.070,w*1.05,.077,.004],[.036,w*1.13,.087,.008],[.034,w*.8,.058,.004]])]
   put(loft(sm(Q.map(([y,a,c,z=0])=>[y,a,c,z,x]),2),24,2.35),0xffffff,legs(s),around(L.legs,.04,.72,outer(s,x)));if(cuffed)put(loft([[.115,.027,.030,-.002,x],[.06,.029,.033,-.002,x]],12),0xf4f4f6,pick(s,'shin'));sneaker(s,girl?.94:1.04,cuffed||L.sash?1.12:1)}
  if(L.wear==='polo')body(girl?[[.772,.09,.072],[.774,.112,.085],[.80,.110,.083],[.85,.099,.075],[.915,.0915,.069],[.97,.0925,.071,.002],[1.03,.099,.075,.003],[1.075,.106,.071],[1.104,.103,.063,-.002],[1.128,.082,.055,-.005],[1.150,.054,.047,-.004],[1.158,.044,.041,-.003]]:[[.716,.10,.08],[.718,.128,.104,-.002],[.76,.124,.100],[.84,.118,.093],[.92,.116,.090],[1.0,.120,.092,.002],[1.05,.125,.088,.001],[1.085,.124,.079,-.002],[1.116,.104,.066,-.005],[1.142,.070,.054,-.005],[1.160,.048,.045,-.003]])
  if(L.wear==='tee'){body([[.795,.09,.075],[.80,.108,.088],[.86,.114,.092],[.94,.115,.090],[1.01,.120,.092,.002],[1.05,.125,.088,.001],[1.085,.124,.079,-.002],[1.116,.104,.066,-.005],[1.140,.074,.056,-.005],[1.158,.050,.047,-.003]]);put(pipe(Array.from({length:28},(_,i)=>{const a=i/28*2*PI,y=tee(a),[x,z]=surf(trunk,a,y);return [x*1.01,y,z*1.01]}),.0042,56,6,true),0xe6eaf2,B.spine)}
  if(L.wear==='jacket'){body([[.668,.10,.08],[.67,.118,.096],[.705,.120,.098],[.722,.140,.114],[.80,.142,.114],[.90,.134,.106],[1.0,.127,.100],[1.055,.122,.091],[1.092,.116,.079,-.003],[1.118,.096,.066,-.006],[1.140,.070,.056,-.005],[1.158,.050,.047,-.003]]);for(const s of [-1,1])put(pipe([[.60,1.105],[.50,1.075],[.40,1.03],[.36,.95],[.345,.86],[.335,.78],[.33,.72],[.33,.675]].map(([a,y])=>{const [x,z]=surf(trunk,s*a,y);return [x*1.015,y,z*1.015]}),.0036,30,5),0xd3d7e0,waist)}
  if(L.wear==='polo'){const e=[[.80,1],[.845,0xf6f7fb],[.895,1],[.94,0xf6f7fb]];collar(ROYAL,girl?{top:1.176,neck:[.0405,.0405],low:[1.094,1.128,1.112],open:[.16,.66],edge:e}:{top:1.176,neck:[.0465,.046],low:[1.084,1.122,1.104],open:[.16,.64],edge:e})}if(L.wear==='jacket')collar(0xf1f4fb,{top:1.172,neck:[.050,.048],low:[1.066,1.112,1.092],open:[.46,.86],edge:[[.94,1],[.965,0xbfc6d6]]})
  if(L.sash){ // the jacket tied round the waist
   const n=NAVY,hang=(x,y)=>[B.hips,x>0?B.legL:B.legR,.42*ease((.70-y)/.25)*min(1,abs(x)/.05)],edge=a=>.505-.085*Math.exp(-(((abs(a-PI)-1.95)/.36)**2))
   put(loft(sm([[.798,.10,.08],[.803,.127,.104],[.820,.133,.110],[.838,.128,.105],[.856,.132,.109],[.874,.126,.103],[.880,.10,.08]],2),32),n,waist);const f=(t0,t1)=>cloth2((s,t,e)=>{const a=lerp(.80,2*PI-.80,s),u=lerp(t0,t1,t),y=lerp(.862,edge(a),u),r=1.03+.30*u+.16*u*Math.exp(-(((abs(a-PI)-1.75)/.5)**2))+.045*u*sin(a*11)+(e?-.02:0);return [sin(a)*.124*r,y,cos(a)*.104*r-.002]},44,t1-t0>.3?7:1);put(f(0,.86),n,hang);put(f(.86,.89),0xf4f5f8,hang);put(f(.89,.93),n,hang);put(f(.93,.96),0xf4f5f8,hang);put(f(.96,1),n,hang)
   put(egg(0,.836,.115,.031,.027,.021,14),shade(n,1.06),waist);for(const s of [-1,1]){const P=[V(s*.006,.838,.120),V(s*.026,.81,.134),V(s*.040,.745,.136),V(s*.046,.672,.128)];const C=new T.CatmullRomCurve3(P),W=(t0,t1,c)=>{const g=new T.TubeGeometry(new T.CatmullRomCurve3([0,.33,.66,1].map(k=>C.getPoint(lerp(t0,t1,k)))),8,.0205,10);{const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.126+(p.getZ(i)-.126)*.62);g.computeVertexNormals()}put(g,c,(x,y)=>[B.hips,s>0?B.legL:B.legR,.5*ease((.80-y)/.18)])};W(0,.80,n);W(.80,.84,0xf4f5f8);W(.84,.89,n);W(.89,.93,0xf4f5f8);W(.93,1,n)}}
 }else{
  const dress=L.wear==='dress',ankle=dress?.42:L.crop?.17:L.legs==='denim'?.19:.05,c=L.legs?0xffffff:pants
  put(loft([[HIP-.045,.075,.05],[HIP-.030,.108,.078],[HIP,.134,.102,-.002],[HIP+.05,.140,.112,-.003],[HIP+.10,.128,.104],[HIP+.13,.12,.098]],28),dress?SK:c,waist,L.legs&&around(L.legs,.12,.68,(x,z)=>atan2(z,abs(x)-HX)))
  for(const s of [-1,1]){const x=s*HX
   if(dress||L.crop||L.legs)put(loft([[.40,.040,.044],[.28,.036,.041,-.004],[.18,.030,.035,-.003],[.10,.026,.031],[.05,.028,.034]].map(([y,a,d,z=0])=>[y,a,d,z,x]),14),SK,legs(s))
   if(!dress)put(loft(sm([[HIP+.055,.052,.075],[HIP+.025,.066,.102],[HIP-.02,.072,.107],[HIP-.08,.0735,.099],[.44,.071,.088],[kn+.02,.068,.083,.003],[.22,.066,.080],[ankle+.004,.064,.079,.002],[ankle,.064,.079,.002],[ankle-.001,.045,.055,.002]].map(([y,a,d,z=0])=>[y,a,d,z,x]),2),24,2.35),c,legs(s),L.legs&&around(L.legs,.12,.68,outer(s,x)))
   if(L.legs==='denim'){put(loft([[ankle-.012,.058,.072],[ankle-.010,.069,.085],[ankle+.040,.0705,.086],[ankle+.042,.062,.076]].map(q=>[...q,.002,x]),22),0x86abd6,legs(s))}if(L.crop)put(loft([[ankle-.004,.056,.07],[ankle-.003,.0665,.082],[ankle+.024,.0675,.083],[ankle+.026,.06,.074]].map(q=>[...q,.002,x]),22),0xffffff,legs(s))
   if(dress){const S_=pick(s,'shin'),g=loft([[-.075,.012,.014,0],[-.07,.024,.020,.052],[-.02,.032,.024,.050],[.03,.033,.020,.030],[.075,.028,.014,.018],[.105,.016,.010,.014],[.11,.004,.004,.014]].map(([z,a,h,y])=>[z,a,h,y]),14);g.rotateX(PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i);p.setXYZ(i,p.getX(i)+x,max(.001,-y),z)}g.index&&g.setIndex(Array.from(g.index.array).reverse());g.computeVertexNormals();put(g,0xffffff,S_);put(rod([x,.0,-.066],[x,.052,-.058],.0055,.012,8),0xffffff,S_);put(rod([x,.045,-.052],[x,.10,-.012],.026,.028,12),SK,S_)}else if(L.shoe[0]<0x222222){const g=loft([[0,.046,.108,.034],[.004,.052,.116,.034],[.020,.052,.116,.034],[.022,.048,.112,.034]],20,2.4);g.translate(x,0,0);put(g,L.shoe[1],pick(s,'shin'));const u=loft([[.02,.049,.112,.034],[.045,.048,.104,.028],[.066,.043,.078,.008],[.088,.038,.054,-.008],[.10,.034,.046,-.012]],20,2.3);u.translate(x,0,0);put(u,(X,Y,Z)=>Y>.05&&Z>.03?0x2b2b30:L.shoe[0],pick(s,'shin'))}else sneaker(s,1.22,1.30,.86)}
  if(dress){body([[.752,.105,.085],[.757,.122,.099],[.80,.122,.100],[.87,.127,.103],[.94,.136,.106],[.99,.146,.104],[1.028,.144,.095,-.002],[1.060,.118,.080,-.004],[1.086,.080,.064,-.004],[1.108,.054,.052,-.002]],32,2.15,.27,1.13)
   const g=loft([[.80,.10,.08],[.775,.124,.101],[.70,.146,.124],[.58,.164,.144],[.44,.180,.162],[.30,.196,.178],[.294,.190,.172],[.42,.15,.14],[.6,.11,.1]],36),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),a=atan2(p.getZ(i),p.getX(i)),k=1+.035*ease((.72-y)/.3)*cos(a*8);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();put(g,L.cloth,(x,y,z)=>drapes(x,y,z,.20,.97,.55),around('dress',.27,1.13,front))}
  else{const h=L.hem??(L.wear==='hoodie'?.735:.705),W=L.hem?.166:.146;body(L.wear==='hoodie'?[[h,.11,.09],[h+.003,.140,.112],[h+.03,.143,.115],[h+.045,.158,.130],[.86,.158,.130],[.95,.157,.126],[1.0,.156,.115],[1.032,.149,.101,-.002],[1.062,.120,.084,-.005],[1.088,.082,.068,-.004],[1.104,.064,.060,-.002]]:[[h,W*.76,W*.62],[h+.003,W,W*.82],[lerp(h,.95,.5),W*.985,W*.80],[.95,.148,.114],[1.0,.151,.108],[1.030,.146,.097,-.002],[1.060,.116,.081,-.005],[1.086,.078,.065,-.004],[1.106,.056,.054,-.002]],32,2.15,L.coat==='hoodie'?.72:L.coat==='shirt'?.55:.70,1.12)
   if(L.belt){put(loft([[.688,.13,.105],[.690,.1475,.1225],[.716,.1485,.1235],[.718,.13,.105]],30,2.15),0x0f0f11,waist);put(slab(0,.703,.124,.046,.030,.010,.006),0x8d9096,waist)}
   if(L.wear==='hoodie'){const o=[];for(let i=0;i<=16;i++){const a=.42+i/16*(2*PI-.84);o.push([.088*sin(a),1.092+.030*(1-cos(a))/2,.078*cos(a)-.012])}put(pipe(o,.031,40,10),shade(L.cloth,.97),B.spine);put(egg(0,1.05,-.120,.098,.075,.044,14),shade(L.cloth,.95),B.spine);for(const s of [-1,1])put(pipe([[s*.030,1.082,.082],[s*.032,1.03,.114],[s*.034,.955,.129]],.0042,8,5),0xfdf6d8,B.spine)}}
  if(!L.wear.includes('hood'))collar(L.coat==='plaid'?0x8f4d25:shade(L.cloth,1.04),{top:1.128,neck:[.052,.050],low:[1.012,1.064,1.040],open:[.18,.60],edge:[[.93,1],[1,shade(L.cloth,.74)]]})
 }
  // ---- arms and hands
 const nr=guard?.09:teach?.046:girl?.034:.040;put(loft([[NECK-.05,nr*1.12,nr*1.08],[NECK,nr,nr],[guard?NECK+.02:teach?1.19:b.headY-.05,nr*.98,nr*1.0,teach?0:.004]],16),SK,B.head)
 for(const s of [-1,1]){const F=pick(s,'fore'),A=arms(s),k=guard?1.6:teach?1.18:girl?.9:1
  if(!guard)put(loft(ring(s,[[SHO-.05,.033*k],[SHO-.13,.030*k],[el,.027*k],[el-.05,.0275*k],[el-.12,.0215*k],[wr-.012,.0160*k,.0200*k,.011]]),14),SK,A)
  const q_=teach?1.18:1,up=(r,d=r)=>[[SHO+.026*q_,.008,.012,0,.034*q_],[SHO+.021*q_,.026*q_,.034*q_,0,.026*q_],[SHO+.008*q_,r*.84,d*.90,0,.011*q_],[SHO-.016,r*.985,d,0,.002],[SHO-.05,r,d]]
  if(L.wear==='polo'){const h=girl?SHO-.112:SHO-.140,r=girl?.042:.047;put(loft(sm(ring(s,[...up(r,r*1.06),[h+.002,r*1.02,r*1.10],[h,r*.8,r*.86]]),2),18),0xffffff,A,sleeve(L.arm,h,SHO+.036,s,b))}
  if(L.wear==='tee')put(loft(sm(ring(s,[...up(.047,.050),[SHO-.150,.050,.055],[SHO-.152,.038,.042]]),2),18),PAPER,A)
  if(L.wear==='jacket')put(loft(sm(ring(s,[...up(.048,.052),[SHO-.12,.047,.050],[el,.046,.049],[el-.07,.046,.049],[wr+.045,.045,.048,.006],[wr+.028,.031,.035,.008],[wr+.004,.030,.034,.009],[wr+.003,.02,.024,.009]]),2),18),0xffffff,A,sleeve(2,wr+.003,SHO+.036,s,b))
  if(teach){const c=L.cloth,plaid=L.coat==='plaid'?Object.assign((X,Y,Z)=>(x,y,z)=>at_('plaid',.1+.8*((atan2(z,s*(x-AX(s,y)))/(2*PI))+.5)*.5+(Z>0?0:.0),(y-.7)/.42),{}):null
   if(L.short)put(loft(sm(ring(s,[...up(.056,.060),[SHO-.145,.062,.067],[SHO-.147,.045,.05]]),2),18),c,A);else if(L.rolled){put(loft(sm(ring(s,[...up(.056,.060),[SHO-.14,.057,.061],[el-.03,.056,.060],[el-.032,.044,.048]]),2),18),c,A,plaid);put(loft(ring(s,[[el+.018,.055],[el+.016,.063,.067],[el-.036,.065,.069],[el-.038,.046]]),18),shade(c,.82),A)}
   else{const cuff=L.wear==='hoodie';put(loft(sm(ring(s,[...up(.056,.060),[SHO-.12,.055,.059],[el,.056,.060],[wr+.07,.056,.059,.006],[wr+.042,.041,.045,.008],[wr+.012,.040,.044,.009],[wr+.010,.028,.032,.009]]),2),18),(x,y)=>y<wr+.043?shade(c,.90):c,A);void cuff}}
  if(guard){put(loft(ring(s,[[SHO+.052,.015,.02,0,.060],[SHO+.044,.045,.060,0,.046],[SHO+.018,.074,.082,0,.018],[SHO-.02,.083,.087,0,.003],[SHO-.06,.083,.087],[el,.079,.082],[wr+.022,.076,.078,.006],[wr+.02,.055,.055,.008]]),20),0xffffff,A,sleeve(3,wr+.02,SHO+.05,s,b));{const g=slab(0,0,0,.115,.016,.062,.005);g.rotateZ(-s*.22);g.translate(s*(b.SX-.012),SHO+.056,0);put(g,shade(POLICE,.9),pick(s,'arm'));for(const q of [.018,.036]){const h=slab(0,0,0,.009,.019,.064,.002);h.rotateZ(-s*.22);h.translate(s*(b.SX-.012)+s*q*1.0,SHO+.0565-q*.22,0);put(h,SKY,pick(s,'arm'))}}}
  const hx=AX(s,0),hy=wr-.004
  if(guard){put(egg(hx,hy-.034,.014,.052,.062,.056,14),SK,F);for(let i=0;i<3;i++)put(rod([hx+s*.010,hy-.055,.044-i*.030],[hx-s*.006,hy-.100,.046-i*.030],.0195,.017,8),SK,F);put(rod([hx-s*.018,hy-.018,.046],[hx-s*.026,hy-.052,.080],.0195,.017,8),SK,F)}
  else{const t=teach?1.28:girl?.88:1;put(egg(hx,hy-.024*t,.014,.0135*t,.030*t,.026*t,12),SK,F);for(let i=0;i<4;i++){const z=.034-.0148*i,L_=[.036,.042,.040,.032][i];put(rod([hx,hy-.044*t,.014+(z-.012)*t],[hx-s*.003,hy-(.044+L_*.55)*t,.014+(z-.012)*t+.002],.0070*t,.0066*t,6),SK,F);put(rod([hx-s*.003,hy-(.044+L_*.5)*t,.014+(z-.012)*t+.002],[hx-s*.012,hy-(.044+L_)*t,.014+(z-.012)*t],.0066*t,.0050*t,6),SK,F)}put(rod([hx-s*.002,hy-.010*t,.014+.018*t],[hx-s*.010,hy-.046*t,.014+.036*t],.0082*t,.0062*t,6),SK,F)}
  if(L.watch!=null&&s>0||L.band!=null&&s<0){const c=s>0?L.watch:L.band,y=wr+.012,x=AX(s,y);put(loft([[y-.006,.015,.018,.009,x],[y-.005,.0195,.0225,.009,x],[y+.005,.0195,.0225,.009,x],[y+.006,.015,.018,.009,x]],14),c,F);if(s>0){const g=new T.CylinderGeometry(.0135,.0135,.008,16);g.rotateZ(PI/2);g.translate(x+.020,y,.009);put(g,c,F);const h=new T.CylinderGeometry(.0105,.0105,.009,16);h.rotateZ(PI/2);h.translate(x+.0205,y,.009);put(h,c<0x222222?0x3c4650:0xdfe6ee,F)}}
  if(phone&&s>0){const g=slab(0,0,0,.042,.086,.009,.006);g.rotateX(-1.15);g.translate(hx-.006,hy-.040,.050);put(g,0x1d2126,F)}
 }
 heads(L,b,put,phone)
 const g=mergeGeometries(l);g.boundingSphere=new T.Sphere(V(0,b.tall/2,0),1.75);return {bare:g}
}
// ---- heads and hair
function heads(L,b,put){
 const SK=L.skin,H=B.head,cy=b.headY,teach=L.build==='teach',guard=L.build==='guard',girl=L.build==='girl',[h,w,d]=guard?[.262,.312,.280]:teach?[.182,.160,.158]:girl?[.081,.0585,.068]:[.0825,.0595,.0695]
 const uv=(X,Y,Z)=>Z>(guard?.02:.0)?(x,y)=>at_(L.face,(x/h/FR+1)/2,((y-cy)/h/FR+1)/2):null
 const hang=(x,y)=>[B.head,B.spine,.9*ease((b.NECK+.015-y)/.10)],mid=V(0,cy,0),hair=(k=1)=>Object.assign((x,y,z)=>times(L.hair,k*(1+.55*Math.exp(-(((y-cy-h*.62)/(h*.20))**2))*(.7+.3*sin(atan2(x,z)*9)))),{fine:true}),P=(th,ph,r,g)=>scalp(b,h,w,d,th,ph,r,g)
 put(skull(b,h,w,d,guard?{wide:.06,chin:.0,jaw:.02,boxy:.9}:teach?{jaw:.02,chin:.06,wide:.05,boxy:.25}:{jaw:girl?.24:.17,nose:girl?.115:.15,chin:girl?.30:.34,flat:.10}),SK,H,uv)
 for(const s of [-1,1]){if(guard){put(egg(s*.335,cy-.045,-.030,.066,.092,.050,18),SK,H);put(egg(s*.354,cy-.045,.002,.036,.056,.022,14),shade(SK,.88),H)}else if(teach){put(egg(s*.162,cy-.056,-.004,.028,.038,.019,16),SK,H);put(egg(s*.169,cy-.056,.012,.015,.022,.008,10),0xf2a184,H)}else{put(egg(s*(w+.001),cy-.018,-.004,.0065,.0180,.0115,12),SK,H);if(L.ring&&s<0)put(egg(s*(w+.006),cy-.038,.000,.0028,.0028,.0028,8),0xe4e8ee,H)}}
 // hair: tufts for the students, solid locks for the drawn teachers
 const strand=(list,wd,th,k,bones=H,n=7,tip)=>put(lock(list,wd,th,mid,n,tip),hair(k),bones),T_=(list,wd,k=1,bones=H,n=6)=>put(tuft(list,wd,mid,n,rnd(-.25,.25)),Object.assign((x,y,z)=>hair(k*1.9)(x,y,z),{fine:true}),bones,'own')
 if(L.cut==='shag'||L.cut==='spike'){const sp=L.cut==='spike';put(cap(b,h,w,d,a=>a<.9?.32:a<1.35?lerp(.32,-.12,(a-.9)/.45):a<1.75?.0:lerp(.0,-.80,ease((a-1.75)/.5)),1.10),hair(.8),H)
  const whorl=V(.010,0,-.016),W=(ph,r)=>P(.10,ph,r).add(whorl)
  for(const [th,n,e0,e1,r1,r2,wd] of [[.10,13,1.0,1.30,1.50,1.62,.021],[.42,19,1.20,1.60,1.52,1.72,.0205],[.80,23,1.45,1.95,1.45,1.70,.0195],[1.12,23,1.75,2.25,1.36,1.56,.0185]])for(let i=0;i<n;i++){const ph=(i+rnd(-.35,.35))/n*2*PI,a=abs(atan2(sin(ph),cos(ph))),fr=a<.85&&th>.6;if(fr)continue
   let e=rnd(e0,e1),o=(sp?.42:.24)*(ph>PI?-1:1)*rnd(-.3,1.2)+rnd(-.22,.22),tipR=r2*rnd(.93,sp?1.12:1.07);if(a<1)e=min(e,rnd(1.15,1.38));T_([th<.2?W(ph,1.24):P(th,ph,1.10),P(lerp(th,e,.34),ph+o*.25,r1*rnd(.96,1.04)),P(lerp(th,e,.70),ph+o*.65,lerp(r1,r2,.5)),P(e,ph+o,tipR)],wd*rnd(.8,1.15),rnd(.80,1.15))}
  for(let i=0;i<19;i++){const u=i/18*2-1,ph=u*1.16+rnd(-.04,.04),lon=abs(u)>.60,sw=rnd(-.20,.20)+(sp?.14:-.10);T_([P(.34,ph*.6+.1,1.12),P(.80,ph*.85,1.50*rnd(.95,1.05)),P(1.22,ph+sw*.4,1.44),P(1.42,ph+sw*.75,1.32),P(lon?rnd(2.0,2.45):rnd(1.50,1.70),ph*(lon?1.0:.96)+sw*1.3,lon?1.20:1.17)],rnd(.0105,.0155),rnd(.80,1.10),H,8)}
  for(let i=0;i<9;i++){const ph=(i-4)*.17+rnd(-.05,.05),sw=rnd(-.25,.25);T_([P(.7,ph*.8,1.45),P(1.2,ph+sw*.3,1.46),P(1.6,ph+sw*.8,1.28),P(rnd(1.80,2.15),ph+sw*1.2,1.17)],rnd(.0032,.0050),rnd(.8,1.1),H,8)}
  for(const s of [-1,1])for(let i=0;i<4;i++)T_([P(1.0,s*(1.22+.10*i),1.12),P(1.5,s*(1.24+.10*i),1.26),P(1.9,s*(1.26+.10*i),1.20),P(rnd(2.15,2.45),s*(1.24+.12*i),1.10)],.0115,rnd(.8,1.05))
  for(let i=0;i<17;i++){const ph=PI+(-1.35+i*.169);T_([P(1.05,ph,1.12),P(1.55,ph,1.30,.92),P(2.05,ph+rnd(-.08,.08),1.16,.82),P(rnd(2.6,3.05),ph+rnd(-.12,.12),sp?1.12:1.02,.70)],rnd(.0140,.0185),rnd(.78,1.02))}}
 if(L.cut==='long'||L.cut==='pony'){const pony=L.cut==='pony';put(cap(b,h,w,d,a=>a<.8?.36:a<1.3?lerp(.36,-.05,(a-.8)/.5):lerp(-.05,-.92,ease((a-1.5)/.55)),1.09),hair(.8),H)
  for(let i=0;i<40;i++){const ph=(i+rnd(-.2,.2))/40*2*PI,a=abs(atan2(sin(ph),cos(ph)));if(a<.72)continue;T_([P(.04,ph,1.21),P(.55,ph,1.265),P(1.10,ph,1.28),P(a<1.35?1.95:2.4,ph+(a<1.35?.10*(ph>PI?-1:1):0),1.20,.92)],.0165,rnd(.85,1.1),H,7)}
  for(let i=0;i<27;i++){const u=i/26*2-1,ph=u*.96+rnd(-.03,.03);T_([P(.16,ph*.5,1.22),P(.70,ph*.85,1.285),P(1.14,ph,1.24),P(rnd(1.74,1.90)+(abs(u)>.62?1.1*(abs(u)-.55):0),ph*1.05,1.10)],rnd(.0085,.0120),rnd(.9,1.1),H,6)}
  if(!pony){ // down over the shoulders in front and over the back
   for(const [lay,n] of [[0,17],[1,15]])for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,x=u*(.094+.012*lay),end=rnd(.875,.945)+.03*u*u,wv=rnd(-.010,.010),z=-.012*lay;T_([P(1.1,PI+u*1.4,1.16+.05*lay),V(u*.074,1.19,-.070-.012*(1-u*u)+z),V(x*1.03+wv,1.09,-.098-.010*(1-u*u)+z),V(x*1.05-wv,1.00,-.108+z),V(x*.96+wv*1.8,end,-.106+z)],rnd(.0175,.0225),rnd(.82,1.08),hang,10)}
   for(const s of [-1,1])for(let i=0;i<11;i++){const u=i/10,o=rnd(-.008,.008),k=i%2*.006;T_([P(.75,s*(.92+.72*u),1.20),P(1.55,s*(.98+.66*u),1.30,.98),V(s*(.078+.018*u),1.165,.034-.046*u),V(s*(.074+.030*u)+o,1.10,.094-.024*u+k),V(s*(.070+.032*u)-o,1.01,.112-.016*u+k),V(s*(.060+.034*u)+o*2,rnd(.875,.945),.112-.016*u+k)],rnd(.0125,.0170),rnd(.82,1.08),hang,11)}
  }else{ // gathered low on her left, over the shoulder
   const tie=V(.058,1.158,-.030);for(let i=0;i<24;i++){const ph=(i/24)*2*PI,a=atan2(sin(ph),cos(ph));if(abs(a)<1.0)continue;const q=P(2.0,ph,1.16,.92);T_([P(.9,ph,1.20),q,V(lerp(q.x,tie.x,.62),lerp(q.y,tie.y,.55)-.004,min(-.044,lerp(q.z,tie.z,.30))),tie],.0160,rnd(.85,1.08),H,8)}
   put(egg(tie.x+.003,tie.y-.004,tie.z+.004,.0165,.0125,.0165,14),0x0d0d10,H);for(let i=0;i<22;i++){const a=i/22*2*PI*2.4,r=.35+.65*((i*7%22)/22),c=cos(a)*r,e=sin(a)*r;T_([tie,V(.084+.012*c,1.148+.004*e,.010+.012*e),V(.094+.020*c,1.105,.086+.014*e),V(.088+.024*c,1.02,.126+.010*e),V(.080+.022*c+rnd(-.008,.008),rnd(.875,.945),.128+.008*e)],rnd(.0115,.0155),rnd(.82,1.08),hang,10)}
   for(const s of [-1,1])for(let i=0;i<5;i++)T_([P(.95,s*(.86+.08*i),1.18),P(1.45,s*(.95+.08*i),1.24),P(1.95,s*(.98+.07*i),1.20),P(rnd(2.3,2.75),s*(1.00+.05*i),1.10)],.0065,rnd(.9,1.1),H,7)}}
 if(L.cut==='wave'){put(cap(b,h,w,d,a=>a<.55?.50:a<1.25?lerp(.50,.02,(a-.55)/.7):lerp(.02,-.96,ease((a-1.4)/.5)),1.17),hair(1),H);const o=P(.12,-1.2,1.17).add(V(-.012,0,.02));
  for(let i=0;i<7;i++){const u=i/6;strand([o,P(.45,.15+.35*u,1.22),P(.86,.60+.42*u,1.26),P(1.28,.96+.36*u,1.25),P(1.75,1.10+.35*u,1.24)],.036,.016,rnd(.94,1.06),H,10,4)}
  for(let i=0;i<5;i++){const u=i/4;strand([o,P(.55,-.95-.2*u,1.21),P(1.0,-1.00-.24*u,1.24),P(1.6,-1.10-.26*u,1.24)],.036,.016,rnd(.94,1.06),H,9,4)}
  for(const s of [-1,1])for(const [lay,n] of [[0,8],[1,7]])for(let i=0;i<n;i++){const u=(i+.4*lay)/(n-1),ph=s*(1.10+u*1.95),W=j=>.026*sin(j*2.0+i*1.1+lay),y=[1.31,1.23,1.15,1.07,1.0-rnd(0,.05)-.03*lay];strand([P(.95,ph,1.17+.05*lay),...y.map((q,j)=>{const g=1+(.30+.10*lay)*(j/4)**1.1;return V(sin(ph)*(.172*g)+s*W(j)*(.4+.15*j),q,cos(ph)*(j<2?.165:.150)+(j>1?(cos(ph)>0?.034:-.018):0)+.4*W(j+1))})],.040,.027,rnd(.90,1.06),(x,y)=>[B.head,B.spine,.85*ease((1.14-y)/.12)],18,3.6)}}
 if(L.cut==='curl'){put(cap(b,h,w,d,a=>a<1.0?.40:a<1.5?lerp(.40,.0,(a-1.0)/.5):lerp(0,-.60,ease((a-1.6)/.5)),1.14),hair(1),H);const N=fine<1?70:120,R_=fine<1?1.35:1.12;for(let i=0;i<N;i++){const th=Math.acos(1-1.42*(i+.5)/N),ph=i*2.39996,a=abs(atan2(sin(ph),cos(ph)));if(th>1.16&&a<1.05||th>1.46&&a<1.5)continue;const q=P(th,ph,1.20+.07*sin(i*7.3)),r=rnd(.021,.034)*R_,g=egg(0,0,0,r,r*.92,r,8);g.translate(q.x,q.y,q.z);soften(g,mid,.35);put(g,times(L.hair,rnd(.8,1.5)),H);if(i%3===0&&fine===1){const g=new T.TorusGeometry(r*.62,.0035,3,7,4.4);g.rotateZ(i);const n=q.clone().sub(mid).normalize();g.lookAt(n);g.translate(q.x+n.x*r*.86,q.y+n.y*r*.86,q.z+n.z*r*.86);put(g,times(L.hair,5),H)}}}
 if(L.cut==='part'){put(cap(b,h,w,d,a=>a<.75?.56:a<1.25?lerp(.56,.12,(a-.75)/.5):lerp(.08,-.62,ease((a-1.55)/.5)),1.10),hair(1),H);const o=P(.42,-.75,1.10);for(let i=0;i<11;i++){const u=i/10;strand([o.clone().add(V(0,0,-.10*u)),P(.42-.1*u,lerp(.15,1.6,u),1.27),P(.82,lerp(.55,1.75,u),1.29),P(1.22,lerp(.95,2.05,u),1.20),P(1.5,lerp(1.2,2.2,u),1.12)],.036,.020,rnd(.9,1.12),H,10,4)}
  for(let i=0;i<8;i++){const u=i/7;strand([o.clone().add(V(0,0,-.10*u)),P(.70,lerp(-.95,-2.1,u),1.19),P(1.1,lerp(-1.12,-2.3,u),1.17),P(1.52,lerp(-1.28,-2.5,u),1.10)],.032,.017,rnd(.9,1.12),H,8,4)}for(let i=0;i<11;i++){const ph=PI-1.4+i*.28;strand([P(.3,ph,1.12),P(1.0,ph,1.18),P(1.6,ph,1.14,.95),P(2.1,ph,1.02,.9)],.036,.016,rnd(.9,1.1),H,8,4)}}
 if(L.cut==='bob'){put(cap(b,h,w,d,a=>a<.95?.16:a<1.2?lerp(.16,-.5,(a-.95)/.25):-.92,1.13),hair(1),H);for(let i=0;i<30;i++){const ph=1.02+i/29*(2*PI-2.04);strand([P(.1,ph,1.14),P(.8,ph,1.22),V(sin(ph)*.202,cy-.02,cos(ph)*.190),V(sin(ph)*.222,cy-.120,cos(ph)*.208),V(sin(ph)*.206,cy-.196+.006*sin(i*3),cos(ph)*.192)],.031,.016,rnd(.9,1.1),H,11,6)}for(let i=0;i<13;i++){const ph=-.92+i*.153;strand([P(.16,ph*.6,1.14),P(.75,ph*.9,1.21),P(1.10,ph,1.18),P(1.37+.03*sin(i*2.7),ph*1.01,1.12)],.0235,.0095,rnd(.92,1.12),H,8,6)}}
 if(L.cut==='cap'){put(cap(b,h,w,d,a=>a<1.1?.6:lerp(.1,-.62,ease((a-1.4)/.5)),1.05),hair(1),H);put(loft(sm([[cy+.062,.165,.166,-.004],[cy+.066,.172,.173,-.004],[cy+.112,.174,.175,-.004],[cy+.140,.205,.208,-.006],[cy+.166,.212,.215,-.010],[cy+.186,.185,.19,-.012],[cy+.200,.10,.10,-.012],[cy+.203,.01,.01,-.012]],3),32),(x,y)=>y<cy+.112?0x12171d:L.cap,H);const g=new T.CylinderGeometry(.166,.196,.012,26,1,false,-1.12,2.24);g.rotateX(.22);g.translate(0,cy+.070,.046);put(g,0x12171d,H)}
 if(guard){ // short hair round the back, and the big peaked cap: higher in front than behind
  put(cap(b,h,w*1.02,d*1.0,a=>a<1.05?.99:a<1.34?lerp(.72,.05,(a-1.05)/.29):lerp(.05,-.50,ease((a-1.85)/.6)),1.045,60,14),L.hair,H)
  const Y=cy+.172,lift=q=>{const p=q.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),z=p.getZ(i);p.setY(i,y+max(0,y-.045)*(.55*z/.34))}q.computeVertexNormals();return q},tilt=q=>{q.rotateX(-.04);q.translate(0,Y,-.004);return q},R=(l,n=44)=>tilt(loft(l,n))
  put(R([[-.012,.270,.262],[-.006,.287,.278],[.052,.290,.281],[.054,.27,.262]]),0x0e0f12,H);put(R([[.004,.288,.279],[.005,.2925,.2835],[.036,.2935,.2845],[.037,.288,.279]]),L.captain?0xffbd51:SKY,H)
  const dome=sm([[.050,.288,.279,0],[.078,.312,.304,.004],[.112,.345,.336,.009],[.142,.360,.353,.010],[.172,.350,.345,.006],[.204,.305,.306,-.002],[.228,.215,.220,-.008],[.240,.10,.10,-.010],[.242,.01,.01,-.010]],4);put(tilt(lift(loft(dome,48))),L.captain?0x842120:POLICE,H);put(tilt(lift(pipe(Array.from({length:32},(_,i)=>{const a=i/32*2*PI,[x,z]=surf(dome,a,.142,2);return [x,.142,z]}),.0065,72,6,true))),L.captain?0xffc563:shade(POLICE,.70),H)
  const v=cloth2((s,t,e)=>{const a=lerp(-1.22,1.22,s),k=t*(.125*cos(a*.95)+.010);return [sin(a)*(.289+k*.70),.004-k*.62-(e?.009:0),cos(a)*(.280+k)]},30,5);put(tilt(v),0x0b0b0d,H)
  {const g=new T.PlaneGeometry(1,1,10,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i),v=p.getY(i),y=.108+v*.100,a=u*.44,[x,z]=surf(dome,a,max(.05,y),2),k=1+.010/hypot(x,z);p.setXYZ(i,x*k,y,z*k)}g.computeVertexNormals();const q=lift(g),c=q.attributes.position;put(tilt(q),0xffffff,H,(()=>{const f=()=>(x,y,z)=>at_('bits',(3+clamp(atan2(x,z)/.44+.5,.01,.99))/4,1-(0+1-clamp((unlift(y,z)-.108)/.100+.5,.01,.99))/4),unlift=(y,z)=>{const c=cos(.04),s=sin(.04),Y0=y-Y,Z0=z+.004,y1=Y0*c-Z0*s,z1=Y0*s+Z0*c,k=.55*z1/.34;return y1>.045?(y1+.045*k)/(1+k):y1};return f})());void c}
  for(const s of [-1,1])put(tilt(egg(s*.272,.020,.110,.019,.019,.017,14)),0xf1b63c,H)}
 if(L.glasses!=null){const c=L.glasses,[ex,ey,r]=teach?L.square?[.0635,cy-.036,.040]:[.0655,cy-.045,.047]:[.0247,cy-.0135,.0185],Z=x=>teach?.170-1.55*x*x:0.0772-4.1*x*x,t=teach?.0036:.0012;for(const s of [-1,1]){const o=[],n=22;for(let i=0;i<n;i++){const a=i/n*2*PI,m=L.square?1/((abs(cos(a))**5+abs(sin(a))**5)**.2):1,x=s*ex+r*(L.square?1.06:1)*m*cos(a),y=ey+r*(L.square?.80:1)*m*sin(a);o.push([x,y,Z(x)])}put(pipe(o,t,30,5,true),c,H);const x=s*(ex+r*1.02);put(pipe([[x,ey+r*.3,Z(x)],[s*(teach?.150:w*1.06),ey+r*.35,teach?.09:.03],[s*(teach?.166:w*1.09),ey+r*.28,teach?.005:-.004]],t,8,5),c,H)}put(pipe([[-(ex-r*.98),ey+r*.18,Z(ex-r)],[0,ey+r*.34,Z(0)+.002],[ex-r*.98,ey+r*.18,Z(ex-r)]],t,8,5),c,H)}
}
// ---- what they carry; drawn where it is while it is carried, `hold` puts the hands there (right, left; from the feet, before `size`)
export const HOLD={
 x5:{hands:[[-.128,.668,.196],[.132,.690,.190]],pole:[[-1,-.8,-.5],[1,-.8,-.5]]},
 x6:{hands:[[-.150,.690,.186],[.128,.672,.206]],pole:[[-1,-.8,-.5],[1,-.8,-.5]]},
 x7:{hands:[[-.132,.700,.230],[.132,.700,.230]],pole:[[-1,-.9,-.3],[1,-.9,-.3]]},
 x8:{hands:[[-.170,.660,.170],[.176,.690,.176]],pole:[[-1,-.8,-.5],[1,-.8,-.5]]},
 x9:{hands:[null,[.082,.745,.236]],pole:[[-1,-.8,-.5],[1,-.8,-.5]]},
 camera:{hands:[[-.128,.690,.190],[.128,.690,.190]],pole:[[-1,-.8,-.4],[1,-.8,-.4]]},
 books:{hands:[[.040,.928,.190],[-.050,.846,.204]],pole:[[-.9,-.7,-.1],[.9,-.7,-.1]]},
 essays:{hands:[[-.200,.880,.130],[.122,.782,.128]],pole:[[-1,-.5,-.4],[1,.1,-.8]]},
 square:{hands:[[-.215,.765,.165],[.372,.985,.150]],pole:[[-.7,-1,-.9],[.6,-1,-.2]]},
 tube:{hands:[[-.205,.700,.030],[.378,.985,.150]],pole:[[-1,.0,-.45],[.6,-1,-.2]]},
 palette:{hands:[[-.310,1.000,.150],[.222,.848,.150]],pole:[[-.6,-1,-.3],[.9,-.8,-.4]]},
 gun:{hands:[[-.128,.606,.258],[.080,.596,.226]],pole:[[-.8,-1,-.1],[.8,-1,-.1]]},
 salute:{hands:[[-.330,1.020,.115],null],pole:[[-1,-.15,.2],[1,0,0]]}}
function props(L,b,put){
 const book=(w,h,t,c,cell,q)=>{const m=q||new T.Matrix4(),A=(g,k,uv)=>{const f=uv&&(()=>{const inv=m.clone().invert(),p=V();return ()=>(x,y,z)=>{p.set(x,y,z).applyMatrix4(inv);return at_('bits',(cell[0]+clamp(p.x/w+.5,.01,.99))/4,1-(cell[1]+1-clamp(p.y/h+.5,.01,.99))/4)}})();put(g.applyMatrix4(m),k,f||undefined)};A(slab(0,0,0,w*.96,h*.96,t*.82,.003),0xf6f3ea);A(slab(0,0,t*.46,w,h,.004,.003),c);A(slab(0,0,-t*.46,w,h,.004,.003),c);A(slab(-w/2,0,0,.005,h,t,.002),shade(c,.9));if(cell){const g=new T.PlaneGeometry(w*.98,h*.98);g.translate(0,0,t*.46+.0035);A(g,0xffffff,true)}},M=(x,y,z,rx=0,ry=0,rz=0)=>new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z)
 if(L.kit==='books'){book(.150,.196,.024,0x26335c,[2,0],M(.002,.930,.146,-.06,0,-.05));book(.140,.186,.018,0x8a6f52,null,M(-.008,.946,.126,-.06,0,.04))}
 if(L.kit==='essays'){const c=[0xf0e8c8,0xf6f3ea,0xd9693c,0xf6f3ea,0xf2ead8,0xf6f3ea,0xe9e4dc];for(let i=0;i<7;i++)book(.225,.180,.0165,c[i],null,M(-.050+.008*sin(i*2.3),.790+i*.0175,.212+.005*sin(i*1.7),-PI/2+.06,0,.12*sin(i*3.1)+.10));for(let i=0;i<5;i++)book(.190,.200,.010,i%2?0xf6f3ea:0xe9e4dc,null,M(-.040+i*.006,.985-i*.004,.176-i*.0125+.02,-.42,.10,-.03-.05*i));book(.205,.205,.014,0xc9804f,[0,0],M(-.050,.990,.212,-.42,.06,.0))}
 if(L.kit==='square'){for(const s of [-1,1]){const g=M(-.245+s*.090,.880,.262-.016,-.34,s*.40,.10);book(.192,.215,.016,0xa8e0b4,s>0?[1,0]:null,g)}
  const F=new T.Shape();F.moveTo(0,0);F.lineTo(.300,-.030);F.lineTo(.310,.375);F.lineTo(0,0);const Hh=new T.Path();Hh.moveTo(.110,.035);Hh.lineTo(.250,.022);Hh.lineTo(.254,.225);Hh.lineTo(.110,.035);F.holes.push(Hh);const g=new T.ExtrudeGeometry(F,{depth:.007,bevelEnabled:false});g.applyMatrix4(M(.115,1.045,.205,0,-.08,0));put(g,0xf3e6bd);for(let i=0;i<24;i++){put(new T.BoxGeometry(.0016,i%5?.010:.017,.0086).applyMatrix4(M(.130+i*.0108,1.045-.0010*i+(i%5?.007:.010),.2085+.0009*i)),0x6a5626);const k=.04+i*.036;put(new T.BoxGeometry(i%5?.010:.017,.0016,.0086).applyMatrix4(M(.115+.310*k+.004,1.045+.375*k-.012,.2085+.025*k,0,0,-.69)),0x6a5626)}}
 if(L.kit==='tube'){const x=.404,y=.978,z=.258,g=(l,c)=>{const q=loft(l,24);q.translate(x,y,z);put(q,c)};g([[0,.018,.018],[.004,.032,.032],[.014,.040,.040],[.078,.040,.040],[.080,.020,.020]],0xa8543a);g([[.0795,.0385,.0385],[.081,.0405,.0405],[.196,.0405,.0405],[.198,.050,.050],[.207,.050,.050],[.208,.036,.036]],0xdcebf2);g([[.2070,.040,.040],[.2084,.040,.040],[.2085,.002,.002]],0xb4ccd8);for(let i=0;i<5;i++)put(new T.BoxGeometry(.018,.0020,.003).translate(x-.010,y+.096+i*.018,z+.0398),0x6f8796);for(const [a,h] of [[-.012,.030],[.014,.044],[-.004,.058]])put(slab(x+a,y+h,z+.037,.014,.014,.010,.003),0xf4e4dc)}
 if(L.kit==='palette'){const g=new T.CylinderGeometry(.130,.130,.010,34),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=atan2(p.getZ(i),p.getX(i));const k=1-.20*Math.exp(-(((a-2.5)/.35)**2));p.setX(i,p.getX(i)*1.18*k);p.setZ(i,p.getZ(i)*.86*k)}g.computeVertexNormals();const m=M(.330,.900,.268,.48,-.15,.10),inv=m.clone().invert(),q=V();put(g.applyMatrix4(m),0xf6e6cb,(X,Y,Z)=>{q.set(X,Y,Z).applyMatrix4(inv);return q.y>.004?(x,y,z)=>{q.set(x,y,z).applyMatrix4(inv);return at_('bits',(0+clamp(q.x/.31+.5,.02,.98))/4,1-(1+1-clamp(.5-q.z/.23,.02,.98))/4)}:null})
  put(rod([-.215,1.068,.225],[-.420,1.038,.232],.0062,.0046,8),0x8a3c22);put(rod([-.420,1.038,.232],[-.446,1.0342,.2329],.0070,.0062,8),0xc9ced4);const e=egg(0,0,0,.026,.0098,.0098,10);e.applyMatrix4(M(-.466,1.0312,.2336,0,0,.15));put(e,0x5a3a24)}
}
