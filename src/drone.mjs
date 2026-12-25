// The camera drone, flown like a real one: it takes off beside the pilot, hovers on its own, leans into a move and needs a stretch to stop, the gimbal keeps the
// picture level, sensors see walls and trees coming, it finds its way home and lands. Besides that: short automatic shots, following somebody, and one film over
// both campuses. Angles: yaw clockwise from north, pitch of the gimbal below 0 = looking down. Metres, seconds.
import * as T from 'three'
const {sin,cos,tan,hypot,atan2,min,max,exp,floor,PI,round,abs,sign,sqrt}=Math,clamp=(v,a,b)=>min(b,max(a,v)),mix=(a,b,k)=>a+(b-a)*k,wrap=a=>atan2(sin(a),cos(a)),ease=k=>{k=clamp(k,0,1);return k*k*k*(k*(k*6-15)+10)},near=(v,to,k,dt)=>v+(to-v)*(1-exp(-k*dt))
const G=9.81,LOW=-1.55,HIGH=.60,SKY=500
/** the three positions of the switch on the remote: top speed, climb, sink, turn (degrees a second), greatest lean, how softly it follows the stick */
export const GEARS=[{n:'平稳',v:4,up:2,down:2,yaw:24,tilt:13,soft:1.25},{n:'普通',v:10,up:3.6,down:3.4,yaw:42,tilt:21,soft:.9},{n:'运动',v:17,up:6,down:5.5,yaw:72,tilt:29,soft:.62}]
/** how gently it answers: the curve of the sticks (small pushes do little), the seconds a full push takes to arrive and to fade, radians a pixel of a drag, how fast the gimbal follows */
export const TOUCH={curve:1.9,rest:.06,rise:.55,fall:.11,turn:.0021,tilt:.0019,most:1.35,gimbal:4.2,zoom:.65}
export const SHOTS=[['away','渐远'],['rocket','冲天'],['orbit','环绕'],['helix','螺旋']]
/** the film: camera x,y,z – what it looks at x,y,z – caption shown from here on */
export const FILM=[
 [-84,-1345,46,-96,-1190,9,'南大门','集源路上起飞，越过门楼进校'],[-92,-1236,38,-80,-1010,14],
 [-6,-1096,46,-96,-880,40,'尚大楼','湖边的主楼，倒影就在它脚下'],[62,-985,52,-108,-842,52],[78,-862,58,-116,-830,46],
 [30,-756,56,-150,-812,40],[-78,-690,56,-196,-828,14,'陈延奎图书馆','两翼展开，朝着草坪'],[-104,-640,50,-120,-520,14],
 [-104,-584,48,-24,-450,16,'中山纪念楼','金字屋顶和对称的正面'],[-96,-486,50,-10,-372,12],
 [-84,-386,50,4,-318,10,'光前体育馆','椭圆的比赛馆，屋脊像船'],[-58,-286,50,-20,-150,6],
 [-20,-208,48,-86,-116,8,'庄重文夫人体育中心','四百米跑道和白色膜顶看台'],[56,-190,44,74,-92,8,'月明楼','一把扇子似的橙瓦小楼'],
 [138,-172,40,172,-92,8,'材塗膳厅','大家说的万人食堂'],[150,-58,52,40,8,6],
 [72,-46,44,0,34,6,'双门路口','过了马路就是诚毅学院'],[6,-24,36,4,96,8],
 [-34,80,44,34,137,8,'玻璃房','学生活动中心'],[-20,196,44,52,252,9,'诚毅食堂','玻璃大顶下面是大楼梯'],
 [-46,318,42,14,406,5,'陈嘉庚语录碑廊','红砖柱、白梁，一路通到底'],[-22,440,38,6,560,6],
 [-6,556,46,72,640,16,'诚毅教学楼','底层架空，楼和楼都相通'],[-56,640,60,6,752,52,'景祺楼','二十层，一百零七米，全校最高'],
 [-74,776,84,0,772,72],[-8,868,88,0,770,66],[104,858,60,70,770,30,'诚毅学院北大门','门外就是集美大道'],
 [196,812,86,60,640,10],[214,930,150,20,420,0,'集美大学 · 诚毅学院','两个校区，一条校道'],[190,1010,196,10,300,0]]
/** the aircraft itself, for whoever stands beside it */
export function quad(){
 const g=new T.Group(),grey=new T.MeshStandardMaterial({color:0x9ba1a6,roughness:.5,metalness:.15}),dark=new T.MeshStandardMaterial({color:0x2a2e33,roughness:.55}),glass=new T.MeshStandardMaterial({color:0x0c1016,roughness:.12,metalness:.4}),disc=new T.MeshBasicMaterial({color:0x3a4046,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide}),red=new T.MeshBasicMaterial({color:0xff3b2f}),green=new T.MeshBasicMaterial({color:0x37e07b}),blades=[],lamps=[]
 const add=(q,m,x,y,z,p=g)=>{const o=new T.Mesh(q,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o},cap=(r,l)=>new T.CapsuleGeometry(r,l,5,12)
 const hull=add(cap(.055,.12),grey,0,0,0);hull.rotation.x=PI/2;hull.scale.set(1.05,1,.72);const top=add(cap(.034,.11),dark,0,.028,.012);top.rotation.x=PI/2;top.scale.set(1.1,1,.5);add(new T.BoxGeometry(.07,.02,.03),dark,0,-.03,.04)
 const eye=add(new T.SphereGeometry(.026,16,12),dark,0,-.03,-.118);eye.scale.set(1.15,1,1);const lens=add(new T.CylinderGeometry(.014,.014,.014,16),glass,0,-.03,-.142);lens.rotation.x=PI/2;g.userData.eye=[eye,lens]
 for(const x of [-1,1])for(const z of [-1,1]){const px=x*.155,pz=z*.125-(z<0?.012:-.012),a=add(cap(.011,.13),grey,x*.095,.004,pz*.72);a.rotation.set(PI/2,0,0);a.rotation.order='YXZ';a.rotation.y=atan2(px-x*.03,pz*.5);add(new T.CylinderGeometry(.018,.016,.036,14),dark,px,.016,pz);if(z<0)add(new T.CylinderGeometry(.006,.004,.055,8),dark,px,-.028,pz)
  const b=new T.Group();b.position.set(px,.038,pz);for(const s of [-1,1]){const q=add(new T.BoxGeometry(.112,.0025,.013),dark,s*.056,0,0,b);q.rotation.x=.16*s;const tip=add(new T.BoxGeometry(.014,.0028,.013),new T.MeshStandardMaterial({color:0xe9a23b,roughness:.6}),s*.105,0,0,b);tip.rotation.x=.16*s}
  const d=new T.Mesh(new T.CircleGeometry(.115,28),disc);d.rotation.x=-PI/2;b.add(d);b.userData.d=d;b.userData.s=x*z;g.add(b);blades.push(b);const l=add(new T.SphereGeometry(.0085,8,6),z<0?red:green,px,-.004,pz+(z<0?-.016:.016));l.castShadow=false;lamps.push(l)}
 g.scale.setScalar(1.55);g.visible=false
 /** spin 0…1, seconds, nose down, lean to the right */
 g.userData.turn=(spin,t,dt,f=0,r=0)=>{for(const b of blades){b.rotation.y+=b.userData.s*spin*dt*46;b.userData.d.visible=spin>.45;for(const q of b.children)if(q!==b.userData.d)q.visible=spin<.8||floor(t*60)%2===0}for(const [i,l] of lamps.entries())l.visible=i%2?t%1.1<.62:true;g.rotation.x=-f;g.rotation.z=-r}
 return g
}
export function drone({relief:R,length=108}){
 const H=R&&Uint8Array.from(atob(R.d),c=>c.charCodeAt(0))
 const cell=(i,j)=>i<0||j<0||i>=R.w||j>=R.h?0:H[j*R.w+i]*R.k
 /** highest roof within r metres: coarse, but it knows the parts of the campus that are not loaded yet */
 const roof=(x,y,r=8)=>{if(!H)return 0;let h=0;for(let j=floor((y-r-R.y)/R.s);j<=floor((y+r-R.y)/R.s);j++)for(let i=floor((x-r-R.x)/R.s);i<=floor((x+r-R.x)/R.s);i++)h=max(h,cell(i,j));return h}
 // ---- the film as one smooth curve, sampled every metre or so, lifted over whatever stands below it
 const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),pts=[],caps=[]
 {const n=FILM.length,g=i=>FILM[clamp(i,0,n-1)]
  for(let i=0;i<n-1;i++){if(FILM[i][6])caps.push({k:pts.length,name:FILM[i][6],text:FILM[i][7]});const l=max(12,round(hypot(g(i+1)[0]-g(i)[0],g(i+1)[1]-g(i)[1])/1.2));for(let j=0;j<l;j++)pts.push([0,1,2,3,4,5].map(q=>cr(g(i-1)[q],g(i)[q],g(i+1)[q],g(i+2)[q],j/l)))}
  pts.push(FILM[n-1].slice(0,6))
  const need=pts.map(p=>roof(p[0],p[1],14)+9);for(let i=0;i<pts.length;i++){let z=pts[i][2];for(let d=-45;d<=45;d++){const q=need[i+d];if(q>z){const k=1-abs(d)/45;z=max(z,mix(pts[i][2],q,k*k*(3-2*k)))}}pts[i][6]=z}
  const s=pts.map((p,i)=>{let a=0,w=0;for(let d=-14;d<=14;d++)if(pts[i+d]){a+=pts[i+d][6];w++}return a/w});pts.forEach((p,i)=>p[2]=max(p[2],s[i],need[i]-4))
  let L=0;pts.forEach((p,i)=>{if(i)L+=hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1],(p[2]-pts[i-1][2])*.7);p[6]=L});for(const c of caps)c.at=pts[c.k][6]/L;pts.L=L}
 const at=u=>{const s=u*pts.L;let a=0,b=pts.length-1;while(b-a>1){const m=a+b>>1;pts[m][6]<=s?a=m:b=m}const p=pts[a],q=pts[b],k=clamp((s-p[6])/max(q[6]-p[6],1e-6),0,1);return [0,1,2,3,4,5].map(i=>mix(p[i],q[i],k))}
 const D={x:0,y:0,z:0,yaw:0,pitch:-.5,to:{pitch:-.5,zoom:1},turn:0,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,yv:0,cmd:[0,0,0,0],zoom:1,gear:1,phase:'off',t:0,p:0,batt:100,home:[0,0,0],film:null,shot:null,follow:null,near:{},wind:0,still:0,rec:0}
 const RAD=PI/180
 // ---- senses. E is handed over once the scene stands: ray(x,y,z,u,v,w,far) -> {d,n:[x,y,z]} or null, trees(x,y), ready(y), wet(x,y), site(x,y), say(text,kind), beep()
 let E={ray:()=>null,trees:()=>[],ready:()=>false,wet:()=>false,say(){},beep(){}}
 /** leaves: a crown is an egg on a stick */
 const leaf=(x,y,z,reach=0)=>{let b=null;for(const q of E.trees(x,y)){if(q.off)continue;const k=q[2],a=4.1*k,h=3.75*k,dx=x-q[0],dy=y-q[1],dz=z-6.75*k,l=hypot(dx/a,dy/a,dz/h);if(l>1+reach/a)continue;const m=(l-1)*min(a,h);if(!b||m<b.d){const nx=dx/a/a,ny=dy/a/a,nz=dz/h/h,n=hypot(nx,ny,nz)||1;b={d:m,n:[nx/n,ny/n,nz/n]}}}return b}
 /** nearest thing in a direction, leaves included */
 const feel=(u,v,w,far,x=D.x,y=D.y,z=D.z)=>{const h=E.ray(x,y,z,u,v,w,far);let d=h?h.d:far+1,n=h?.n;for(let s=1.2;s<min(d,far);s+=1.6){const q=leaf(x+u*s,y+v*s,z+w*s);if(q&&q.d<.3){d=max(0,s-1);n=q.n;break}}return d<=far?{d,n}:null}
 const below=(x=D.x,y=D.y,z=D.z)=>{const h=E.ray(x,y,z+.1,0,0,-1,z+40);let g=h?z+.1-h.d:E.ready(y)?-9:0;if(E.wet(x,y))g=max(g,-.45);if(!E.ready(y))g=max(g,roof(x,y,5));return max(g,-.5)}
 /** height that is clear of everything around a point: what a flight across has to keep above */
 const crest=(x,y,r=3)=>{let m=0;if(!E.ready(y))return roof(x,y,r+4);for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]]){const h=E.ray(x+a,y+b,220,0,0,-1,224);if(h)m=max(m,220-h.d)}for(const q of E.trees(x,y))if(!q.off&&hypot(x-q[0],y-q[1])<4.3*q[2]+r)m=max(m,10.6*q[2]);return m}
 /** a path lifted over what stands below it, without a kink; the first and last points keep their height */
 const lifted=(P,gap=4,keep=.05)=>{const n=P.length,L=[0];for(let i=1;i<n;i++)L.push(L[i-1]+hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const all=L[n-1]||1,need=P.map((p,i)=>L[i]<all*keep+2?-9:crest(p[0],p[1])+gap),z=P.map((p,i)=>{let m=p[2];for(let j=0;j<n;j++)if(need[j]>m){const k=1-abs(L[j]-L[i])/34;if(k>0)m=max(m,mix(p[2],need[j],k*k*(3-2*k)))}return m});return P.map((p,i)=>[p[0],p[1],z[i]])}
 const go=(dx,dy,dz)=>{ // one step, never into anything. Returns how hard it hit
  let hit=0;for(let i=0;i<3;i++){const l=hypot(dx,dy,dz);if(l<1e-5)break;const R0=.42-.3*max(0,-dz/l),h=E.ray(D.x,D.y,D.z,dx/l,dy/l,dz/l,l+R0);if(!h){D.x+=dx;D.y+=dy;D.z+=dz;break}
   const f=max(0,h.d-R0)/l;D.x+=dx*f;D.y+=dy*f;D.z+=dz*f;dx*=1-f;dy*=1-f;dz*=1-f;const n=h.n,q=dx*n[0]+dy*n[1]+dz*n[2],s=D.vx*n[0]+D.vy*n[1]+D.vz*n[2];if(q<0){dx-=q*n[0];dy-=q*n[1];dz-=q*n[2]}if(s<0){hit=max(hit,-s);D.vx-=s*n[0];D.vy-=s*n[1];D.vz-=s*n[2]}}
  return hit}
 const look=(x,y,z,tx,ty,tz)=>[atan2(tx-x,ty-y),atan2(tz-z,max(.01,hypot(tx-x,ty-y)))]
 let warn=0,beepT=0,scan=0,tip=0,limit=0
 const FAN=[['f',0,0],['r',PI/2,0],['b',PI,0],['l',-PI/2,0],['u',0,1],['d',0,-1]]
 /** distances all round, a direction at a time */
 function radar(){const [k,a,up]=FAN[scan=(scan+1)%6];if(up){const h=feel(0,0,up,16);D.near[k]=h?h.d:null;return}let m=null;for(const o of [-.42,0,.42]){const h=feel(sin(D.yaw+a+o),cos(D.yaw+a+o),0,16);if(h&&(m==null||h.d<m))m=h.d}D.near[k]=m}
 /** stick speeds cut down so that it can still stop in front of what is ahead */
 function brake(w,m){let hit=null;const V=[[D.vx,D.vy,D.vz],w];const top=G*tan(m.tilt*RAD)*.72
  for(const q of V){const l=hypot(...q);if(l<.25)continue;const u=q[0]/l,v=q[1]/l,o=q[2]/l,far=l*l/(2*top)+l*.32+2.4;let b=null;for(const [a,c] of [[0,0],[.42,0],[-.42,0],[0,.22],[0,-.22]]){const h=feel(u,v,o,far,D.x-v*a,D.y+u*a,D.z+c);if(h&&(!b||h.d<b.d))b=h}
   if(!b||!b.n)continue;const n=b.n,flat=hypot(n[0],n[1]),may=sqrt(2*top*max(0,b.d-1.7)),s=-(w[0]*n[0]+w[1]*n[1]+w[2]*n[2]);if(flat>.2||o>.5){if(s>may){const k=s-may;w[0]+=n[0]*k;w[1]+=n[1]*k;w[2]+=n[2]*k;if(may<l*.8)hit=b.d}
    const c=-(D.vx*n[0]+D.vy*n[1]+D.vz*n[2]);if(c>may+.4){const k=(c-may)*min(1,.12+.03*c);D.vx+=n[0]*k;D.vy+=n[1]*k;D.vz+=n[2]*k}}}
  return hit}
 const S_={ // short shots: k 0…1 -> right ascension, distance and height seen from the subject
  away:{T:7.6,f:(k,o)=>[o.a,o.r+(56)*k,o.h+36*k]},rocket:{T:8.6,f:(k,o)=>{const q=ease(k/.3);return [o.a,mix(o.r,.35,q),mix(o.h,max(o.h,12),q)+58*ease((k-.16)/.84)]}},
  helix:{T:0,f:(k,o)=>[o.a+k*PI*2.4,o.r+16*k,o.h+28*k]}}
 const api={S:D,roof,at,caps,points:pts,GEARS,crest,below,feel,
  sense(o){E=Object.assign(E,o)},
  /** hang in the air behind and above a place (jumps on the map, the film's start) */
  over(x,y,yaw,dist=40,el=.5){const g=max(0,below(x,y,2)),b=cos(el)*dist;Object.assign(D,{x:x-sin(yaw)*b,y:y-cos(yaw)*b,yaw,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,yv:0,cmd:[0,0,0,0],turn:0,film:null,shot:null,follow:null,phase:'fly',p:0,home:[x,y,g]});D.z=max(g+sin(el)*dist,crest(D.x,D.y)+3);D.to.pitch=D.pitch=clamp(-atan2(D.z-g-1,b),LOW,HIGH);D.near={}},
  /** take off beside somebody. spot: where it stands; false when there is no way up */
  launch({x,y,z,yaw,spot}){let best=null
   for(const [b,h] of [[21,17],[14,15],[21,9],[8,13],[3.5,11],[.5,9],[.5,5]]){const P=[];for(let i=0;i<=16;i++){const k=i/16,f=1-(1-k)**2.1,q=ease(k);P.push([mix(spot[0],x-sin(yaw)*b,q),mix(spot[1],y-cos(yaw)*b,q),z+.25+h*f])}
    let ok=true;for(let i=1;i<P.length&&ok;i++){const [a,c]=[P[i-1],P[i]],l=hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2]);for(const o of [0,.5,-.5]){const e=E.ray(a[0]+o*cos(yaw),a[1]-o*sin(yaw),a[2],(c[0]-a[0])/l,(c[1]-a[1])/l,(c[2]-a[2])/l,l+.5);if(e){ok=false;break}}if(ok&&leaf(...c)?.d<.6)ok=false}
    if(ok){best=[P,h];break}}
   if(!best)return false
   Object.assign(D,{x:spot[0],y:spot[1],z:z+.12,yaw,pitch:0,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,yv:0,cmd:[0,0,0,0],turn:0,zoom:1,film:null,shot:null,follow:null,phase:'rise',p:0,home:[x,y,z],way:best[0],near:{},still:0,batt:D.batt<60?100:D.batt,spot});D.to={pitch:clamp(-atan2(best[1]-1,hypot(best[0].at(-1)[0]-x,best[0].at(-1)[1]-y)),LOW,0),zoom:1};return true},
  drag(dx,dy){const f=D.follow,k=1/max(1,D.zoom*.8);if(f){f.a+=dx*.0028;f.el=clamp(f.el+dy*.0023,.06,1.4)}else{D.turn+=dx*TOUCH.turn*k;D.to.pitch=clamp(D.to.pitch-dy*TOUCH.tilt*k,LOW,HIGH);if(D.shot&&abs(dx)+abs(dy)>3)api.cut()}},
  tilt(p){D.to.pitch=clamp(p,LOW,HIGH)},
  zoom(k){k=k**TOUCH.zoom;if(D.follow)D.follow.r=clamp(D.follow.r*k,5,70);else D.to.zoom=clamp(D.to.zoom/k,1,7)},
  gear(i){D.gear=clamp(i,0,2);return GEARS[D.gear]},
  /** ends a shot where it is */
  cut(){if(D.shot){D.shot=null;D.phase='fly'}},
  /** a short shot around who: [x,y,z of the head] */
  shoot(k,who){if(k==='orbit'){D.shot={k,c:who,t:0,r:max(4,hypot(D.x-who[0],D.y-who[1])),v:0}}
   else{const m=S_[k],o={a:atan2(D.x-who[0],D.y-who[1]),r:max(k==='rocket'?.35:5,hypot(D.x-who[0],D.y-who[1])),h:max(2,D.z-who[2])},P=[],n=46;for(let i=0;i<=n;i++){const [a,r,h]=m.f(ease(i/n)*.55+i/n*.45,o);P.push([who[0]+sin(a)*r,who[1]+cos(a)*r,who[2]+h])}P[0]=[D.x,D.y,D.z];D.shot={k,c:who,t:0,T:m.T||clamp((o.r+9)*PI*2.4/11.5,13,30),P:lifted(P),from:[D.x,D.y,D.z]}}
   D.phase='shot';D.follow=null;D.film=null;D.to.zoom=1;D.yv=0;D.turn=0},
  /** keep somebody in the picture while he goes his way */
  track(who){if(!who){D.follow=null;D.phase='fly';return}const d=hypot(D.x-who[0],D.y-who[1]);D.follow={a:wrap(atan2(who[0]-D.x,who[1]-D.y)),r:clamp(hypot(d,D.z-who[2]),6,11),el:clamp(atan2(D.z-who[2],max(1,d)),.22,.55),lift:0,p:[...who],v:[0,0,0]};D.phase='follow';D.shot=null;D.to.zoom=1},
  back(){if(D.phase==='home'||D.phase==='land')return D.phase='fly',false;D.shot=D.follow=null;const [hx,hy,hz]=D.home,d=hypot(D.x-hx,D.y-hy);let top=max(D.z,hz+(d>6?18:3));for(let i=0;i<=24;i++){const k=i/24;top=max(top,crest(mix(D.x,hx,k),mix(D.y,hy,k),4)+5)}D.phase=d<1.2?'land':'home';D.aim=[hx,hy];D.top=min(top,SKY);D.leg='up';return true},
  land(){if(D.phase==='land')return D.phase='fly',false;D.shot=D.follow=null;D.phase='land';D.aim=[D.x+D.vx*.7,D.y+D.vy*.7];return true},
  /** sent home while the pilot looks elsewhere: only the aircraft moves, see fetch() */
  recall(){const q=D.phase;D.film=D.shot=D.follow=null;if(q==='off'||q==='rise'&&D.p<.9)return D.phase='off';D.phase='recall';D.p=0;D.from=[D.x,D.y,D.z];D.T=clamp(hypot(D.x-D.home[0],D.y-D.home[1],D.z-D.home[2])/38,1.5,4.6)},
  /** the way back into a hand at (x,y,z); null once it is there */
  fetch(dt,x,y,z){if(D.phase!=='recall')return null;D.p+=dt;const k=clamp(D.p/D.T,0,1),e=ease(k),q=clamp((D.p-D.T)/1.15,0,1),[a,b,c]=D.from,up=max(c,z+4.2),h=mix(c,z+2.6,ease(k))+sin(PI*k)*max(0,min(16,crest(mix(a,x,e),mix(b,y,e),3)+2-mix(c,z+2.6,e)));if(q>=1){D.phase='off';return null}return {x:mix(a,x,e),y:mix(b,y,e),z:mix(h,z,ease(q)),yaw:atan2(x-a,y-b),f:.32*sin(PI*clamp(k*1.05,0,1)),last:q}},
  start(){D.film={u:0,v:0,hold:false,rate:1,look:null,yaw:null};D.phase='film';D.shot=D.follow=null;D.zoom=D.to.zoom=1},
  /** leave the film where it is and go on by hand from there */
  finish(){if(!D.film)return;const p=api.pose.last;D.film=null;D.phase='fly';if(p){const [x,y,z]=p.eye;Object.assign(D,{x,y,z,yaw:p.yaw,pitch:clamp(p.pitch,LOW,HIGH),vx:0,vy:0,vz:0,ax:0,ay:0,az:0,yv:0,cmd:[0,0,0,0],turn:0});D.to.pitch=D.pitch}},
  seek(u){if(D.film)D.film.u=clamp(u,0,1),D.film.yaw=null},
  /** one frame. move: right, forward; lift; turn in -1…1; who: head of the pilot; wind 0…1 */
  update(dt,{move=[0,0],lift=0,turn=0,fast=false,who=null,wind=0}={}){D.t+=dt;if(D.phase==='off')return pose()
   if(D.film){const F=D.film,want=F.hold?0:F.rate/length*min(1,.22+F.u*14)*min(1,.12+(1-F.u)*13);F.v+=(want-F.v)*(1-exp(-dt*1.8));F.u=min(1,F.u+F.v*dt)
    const p=at(F.u),yaw=atan2(p[3]-p[0],p[4]-p[1]),pitch=atan2(p[5]-p[2],hypot(p[3]-p[0],p[4]-p[1]));if(F.yaw==null)Object.assign(F,{yaw,pitch,x:p[0],y:p[1],z:p[2]});const k=1-exp(-dt*2.6),was=F.yaw,wx=F.x,wy=F.y,wz=F.z;F.yaw+=wrap(yaw-F.yaw)*k;F.pitch+=(pitch-F.pitch)*k;F.x+=(p[0]-F.x)*(1-exp(-dt*5));F.y+=(p[1]-F.y)*(1-exp(-dt*5));F.z+=(p[2]-F.z)*(1-exp(-dt*3));D.vx=(F.x-wx)/dt;D.vy=(F.y-wy)/dt;D.vz=(F.z-wz)/dt
    const c=[...caps].reverse().find(q=>F.u>=q.at-.004);return api.pose.last={eye:[F.x,F.y,F.z+sin(D.t*.7)*.12],yaw:F.yaw,pitch:F.pitch,roll:0,zoom:1,px:p[3],py:p[4],reach:max(90,hypot(p[3]-p[0],p[4]-p[1])),cap:c,done:F.u>=1}}
   const m=GEARS[fast?2:D.gear],push=hypot(...move)>.12||abs(lift)>.12||abs(turn)>.12;D.sport=m===GEARS[2];let state='fly',hold=null
   // a push on a stick or a key arrives gently and fades gently; the middle of a stick is at rest
   {const T=TOUCH,want=[move[0],move[1],lift,turn].map(v=>{v=clamp(v,-1,1);const a=abs(v);return a<T.rest?0:sign(v)*((a-T.rest)/(1-T.rest))**T.curve});D.cmd=D.cmd.map((v,i)=>{const q=near(v,want[i],3/(abs(want[i])>abs(v)?T.rise:T.fall)/2,dt);return abs(q)<.002&&!want[i]?0:q})}
   D.batt=max(0,D.batt-dt*(.038+.000045*(D.vx*D.vx+D.vy*D.vy)));radar()
   if(D.phase==='rise'){D.p+=dt;const T0=.75,T1=3.1,k=clamp((D.p-T0)/T1,0,1);if(D.p<T0)hold=[D.x,D.y,D.home[2]+.12];else{const i=min(15.999,k*16),a=D.way[i|0],b=D.way[(i|0)+1],q=i%1;const n=[0,1,2].map(j=>mix(a[j],b[j],q));D.vx=(n[0]-D.x)/dt;D.vy=(n[1]-D.y)/dt;D.vz=(n[2]-D.z)/dt;D.ax=D.ay=0;[D.x,D.y,D.z]=n}
    D.pitch=mix(0,D.to.pitch,ease((D.p-T0-.4)/(T1-.4)));if(k>=1||D.p>T0+.9&&push){D.phase='fly';D.to.pitch=D.pitch;const l=hypot(D.vx,D.vy,D.vz),q=l>6?6/l:1;D.vx*=q;D.vy*=q;D.vz*=q}
    if(D.phase==='rise'){D.vx=D.vy=D.vz=0;return pose()}}
   if(push&&(D.phase==='shot'||D.phase==='home'||D.phase==='land'&&lift>=0)){if(D.phase==='shot')E.say('短片停下了 · 交还给你');else E.say('已取消，继续手动飞');D.shot=null;D.phase='fly'}
   if(D.phase==='shot'){const q=D.shot;q.t+=dt;let P,yaw,pt
    if(q.k==='orbit'){q.v=near(q.v,min(7,max(2.2,q.r*.16)),1.2,dt);const a=atan2(D.x-q.c[0],D.y-q.c[1])+q.v/q.r*dt,z0=D.z,x=q.c[0]+sin(a)*q.r,y=q.c[1]+cos(a)*q.r,b=feel(cos(a),-sin(a),0,q.v*1.6+2);const up=b?1:0;q.up=near(q.up||0,up*3.4,2.2,dt);const ox=D.x,oy=D.y;go(x-D.x,y-D.y,q.up*dt);D.vx=(D.x-ox)/dt;D.vy=(D.y-oy)/dt;D.vz=q.up;[yaw,pt]=look(D.x,D.y,D.z,...q.c)}
    else{const k=q.t/q.T;if(k<1){const i=min(q.P.length-1.001,k*(q.P.length-1)),a=q.P[i|0],b=q.P[(i|0)+1];P=[0,1,2].map(j=>mix(a[j],b[j],i%1))}else{const e=ease((q.t-q.T-.7)/3.4),a=q.P.at(-1);P=[0,1,2].map(j=>mix(a[j],q.from[j],e));P[2]+=sin(PI*e)*min(18,.12*hypot(a[0]-q.from[0],a[1]-q.from[1]));if(q.t>q.T&&!q.said){q.said=true;q.done?.()}if(e>=1){D.shot=null;D.phase='fly'}}
     const r=1-exp(-dt*6),ox=D.x,oy=D.y,oz=D.z;D.x+=(P[0]-D.x)*r;D.y+=(P[1]-D.y)*r;D.z+=(P[2]-D.z)*r;D.vx=(D.x-ox)/dt;D.vy=(D.y-oy)/dt;D.vz=(D.z-oz)/dt;[yaw,pt]=look(D.x,D.y,D.z,...q.c);if(q.k==='rocket')yaw=D.yaw}
    D.yaw+=wrap(yaw-D.yaw)*(1-exp(-dt*7));D.to.pitch=clamp(pt,LOW,HIGH);D.pitch=near(D.pitch,D.to.pitch,7,dt);D.zoom=near(D.zoom,1,5,dt);D.ax=D.ay=0;return pose()}
   if(D.phase==='follow'&&who){const f=D.follow;for(let i=0;i<3;i++){const o=f.p[i];f.p[i]=near(f.p[i],who[i],i<2?5:3,dt);f.v[i]=near(f.v[i],(f.p[i]-o)/dt,3,dt)}
    // whatever comes between the two makes it climb
    const el=min(1.45,f.el+f.lift),t=[f.p[0]-sin(f.a)*cos(el)*f.r,f.p[1]-cos(f.a)*cos(el)*f.r,f.p[2]+sin(el)*f.r],u=[D.x-who[0],D.y-who[1],D.z-who[2]],l=hypot(...u),h=E.ray(who[0],who[1],who[2]+.35,u[0]/l,u[1]/l,u[2]/l,l);const block=h||leaf(D.x,D.y,D.z)?.d<.8;f.lift=clamp(f.lift+dt*(block?.62:-.16),0,1.45-f.el)
    const k=1-exp(-dt*2.3),q=[(t[0]-D.x)*k,(t[1]-D.y)*k,(t[2]-D.z)*k],s=hypot(...q),c=s>30*dt?30*dt/s:1;const ox=D.x,oy=D.y,oz=D.z;go(q[0]*c,q[1]*c,q[2]*c);const g=below();if(D.z<g+1.2)D.z=near(D.z,g+1.2,6,dt);D.vx=(D.x-ox)/dt;D.vy=(D.y-oy)/dt;D.vz=(D.z-oz)/dt;const [yaw,pt]=look(D.x,D.y,D.z,f.p[0],f.p[1],f.p[2]+.1);D.yaw+=wrap(yaw-D.yaw)*(1-exp(-dt*6));D.to.pitch=clamp(pt,LOW,HIGH);D.pitch=near(D.pitch,D.to.pitch,6,dt);D.zoom=near(D.zoom,1,5,dt);D.ax=D.ay=0;D.home=[who[0],who[1],who[2]-1];return pose()}
   // ---- by hand, going home, coming down: all through the same sticks
   let w=[0,0,0],yv=0;const floor_=below(),alt=D.z-floor_
   if(D.phase==='home'||D.phase==='land'){const [hx,hy,hz]=D.home,dx=hx-D.x,dy=hy-D.y,d=hypot(dx,dy);state='home'
    if(D.phase==='home'){if(D.leg==='up'){w[2]=clamp((D.top-D.z)*1.4,-3,6);if(D.z>D.top-.8)D.leg='go'}
     else{const v=min(15,sqrt(2*2.6*max(0,d-.2)));w[0]=dx/max(d,.01)*v;w[1]=dy/max(d,.01)*v;w[2]=clamp((D.top-D.z)*1.2,-2,4);if(d<.7){D.phase='land'}}
     if(d>3){D.turn=0;yv=clamp(wrap(atan2(dx,dy)-D.yaw)*2.2,-1.25,1.25)}D.to.pitch=near(D.to.pitch,D.leg==='up'?-.35:-.42,1.2,dt)}
    else{state='land';const a=D.aim||[D.x,D.y],p=[(a[0]-D.x)*1.5,(a[1]-D.y)*1.5],o=hypot(...p),q=o>2.5?2.5/o:1;w[0]=p[0]*q;w[1]=p[1]*q;w[2]=-(alt>9?5:clamp((alt-.1)*.95,.55,5));D.to.pitch=near(D.to.pitch,alt>5?-1.45:-.5,1.1,dt)}}
   else{let [r,f,l_,t_]=D.cmd,n=hypot(r,f);if(n>1){r/=n;f/=n}const s=sin(D.yaw),c=cos(D.yaw);w[0]=(r*c+f*s)*m.v;w[1]=(-r*s+f*c)*m.v;w[2]=l_*(l_>0?m.up:m.down);yv=t_*m.yaw*RAD/max(1,D.zoom**.7)
    if(lift<-.5&&alt<1.05&&hypot(D.vx,D.vy)<2){D.still-=dt;if(D.still<-1.1&&!E.wet(D.x,D.y)){D.still=0;D.phase='land';D.aim=[D.x,D.y];E.say('正在降落')}}else D.still=max(0,D.still)}
   // the edge of the map, the ceiling, and the ground when nobody means to land
   if(R){const x0=R.x+24,x1=R.x+R.w*R.s-24,y0=R.y+24,y1=R.y+R.h*R.s-24,b=(p,v,lo,hi)=>v<0&&p<lo+30?max(v,-(p-lo)*.8):v>0&&p>hi-30?min(v,(hi-p)*.8):v,o=hypot(w[0],w[1]);w[0]=b(D.x,w[0],x0,x1);w[1]=b(D.y,w[1],y0,y1);if(o>2&&hypot(w[0],w[1])<o*.4&&D.t>limit){limit=D.t+6;E.say('已经到飞行边界了')}}
   if(w[2]>0)w[2]=min(w[2],max(0,(SKY-D.z)*.8));if(D.phase!=='land'&&w[2]<0)w[2]=max(w[2],-max(0,(alt-.75)*1.5));if(D.phase!=='land'&&alt<.7)w[2]=max(w[2],(.75-alt)*2.4)
   const stop=D.sport&&D.phase==='fly'?null:brake(w,m);if(stop!=null){D.stop=.8;state=state==='fly'?'stop':state}D.stop=max(0,(D.stop||0)-dt)
   // lean, then speed: the pull of the motors follows the stick a little late
   const top=G*tan(m.tilt*RAD),wx=(w[0]-D.vx)/m.soft,wy=(w[1]-D.vy)/m.soft,l=hypot(wx,wy),q=l>top?top/l:1,k=1-exp(-dt/.17);D.ax+=(wx*q-D.ax)*k;D.ay+=(wy*q-D.ay)*k;D.az+=(clamp((w[2]-D.vz)/.38,-6.5,6.5)-D.az)*(1-exp(-dt/.13));D.vx+=D.ax*dt;D.vy+=D.ay*dt;D.vz+=D.az*dt
   const gust=(.05+.22*wind),gx=gust*(sin(D.t*.83)+.6*sin(D.t*2.1+1)),gy=gust*(cos(D.t*.71)+.6*sin(D.t*1.7+4)),gz=gust*.5*sin(D.t*1.3+2)
   const hard=go((D.vx+gx*.35)*dt,(D.vy+gy*.35)*dt,(D.vz+gz*.3)*dt);const g=below();if(D.z<g+.12){D.z=g+.12;if(D.vz<0)D.vz=0}
   const inLeaf=leaf(D.x,D.y,D.z);if(inLeaf&&inLeaf.d<.15){const s=D.vx*inLeaf.n[0]+D.vy*inLeaf.n[1]+D.vz*inLeaf.n[2];if(D.sport&&-s>4)return api.wreck('tree');const o=(.15-inLeaf.d);D.x+=inLeaf.n[0]*o;D.y+=inLeaf.n[1]*o;D.z+=max(0,inLeaf.n[2])*o;if(s<0){D.vx-=s*inLeaf.n[0];D.vy-=s*inLeaf.n[1];D.vz-=s*inLeaf.n[2]}}
   if(hard>3.6&&D.phase==='fly')return api.wreck('wall')
   if(D.turn){const v=clamp(D.turn*4.6,-TOUCH.most,TOUCH.most);yv+=v;D.turn-=v*dt;if(abs(D.turn)<.0015)D.turn=0}
   D.yv+=(yv-D.yv)*(1-exp(-dt/(D.turn?.11:.26)));D.yaw=wrap(D.yaw+D.yv*dt);D.pitch=near(D.pitch,D.to.pitch,TOUCH.gimbal,dt);D.zoom=mix(D.zoom,D.to.zoom,1-exp(-dt*4.6))
   if(D.phase==='land'&&D.z<g+.2){D.phase='off';D.vx=D.vy=D.vz=0;const o=pose();o.landed=true;return o}
   // what the pilot is told
   const lowest=min(...['f','r','b','l'].map(i=>D.near[i]??99)),close=min(lowest,D.near.u??99);if(D.phase==='fly'&&hypot(D.vx,D.vy,D.vz)>.4&&close<5&&(beepT-=dt)<0){beepT=close<2.2?.16:close<3.4?.34:.7;E.beep(close)}
   if(D.batt<20&&D.t>warn){warn=D.t+30;E.say(D.batt<10?'电量过低，正在自动返航':'电量不足 20%，请尽快返航');if(D.batt<10&&D.phase==='fly')api.back()}
   if(D.z-D.home[2]>120&&!tip){tip=1;E.say('已超过 120 米 · 真实飞行要先申请空域')}if(D.z-D.home[2]<100)tip=0
   return pose(state)},
  /** flown into something with the sensors off */
  wreck(what){Object.assign(D,{phase:'down',p:0,what,near:{}});D.fx=[(Math.random()-.5)*9,(Math.random()-.5)*7];return pose('down')},
  /** falling: true once it lies on the ground for a moment */
  falling(dt){if(D.phase!=='down')return false;D.p+=dt;D.vz-=G*dt;D.vx*=1-dt;D.vy*=1-dt;const g=below();if(D.z>g+.16)go(D.vx*dt,D.vy*dt,max(-14,D.vz)*dt);else{D.vx=D.vy=D.vz=0;D.fx=[0,0];D.lie=true}D.yaw+=D.fx[0]*dt;D.pitch=clamp(D.pitch+D.fx[1]*dt,-1.5,1.2);D.tumble=(D.tumble||0)+D.fx[0]*.6*dt;pose('down');if(D.p>2.3){D.phase='off';D.tumble=0;D.lie=false;D.batt=100;return true}return false},
  pose:{last:null}}
 function pose(state='fly'){const g=D.home[2],h=max(1,D.z-min(g,0)),p=min(-.06,D.pitch-.0),far=min(330,h/tan(-p)),px=D.x+sin(D.yaw)*far,py=D.y+cos(D.yaw)*far
  return api.pose.last={eye:[D.x,D.y,D.z],yaw:D.yaw,pitch:D.pitch,roll:D.phase==='down'?D.tumble||0:0,zoom:D.zoom,px,py,reach:clamp(hypot(far,h)*1.05,60,360),state:D.phase==='fly'?(state==='stop'||D.stop>0?'stop':hypot(D.vx,D.vy,D.vz)<.35?'hover':'fly'):D.phase,
   // how it hangs in the air: leaning into the pull, and against the wind of its own speed
   f:clamp(((D.ax+D.vx*.27)*sin(D.yaw)+(D.ay+D.vy*.27)*cos(D.yaw))/G,-.7,.7),r:clamp(((D.ax+D.vx*.27)*cos(D.yaw)-(D.ay+D.vy*.27)*sin(D.yaw))/G,-.7,.7)}}
 return api
}
