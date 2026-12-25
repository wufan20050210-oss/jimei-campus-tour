// "中国人能飞": once in the air the frog keeps the pose and flies for as long as one likes. Walls, roofs, eaves and crowns are felt with rays
// against the real meshes, so it goes round and over them, never through.
import * as T from 'three'
const R=.84,TOP=1.75,SKY=165,{min,max,hypot,atan2,PI}=Math
const near=(v,to,k,dt)=>v+(to-v)*(1-Math.exp(-k*dt)),wrap=a=>atan2(Math.sin(a),Math.cos(a))
export function flight({S,cast,solids,ground,yard,trees,site,edge}){
 const o=new T.Vector3(),d=new T.Vector3()
 const ray=(x,y,z,u,v,w,far)=>{o.set(x,z,-y);d.set(u,w,-v);const h=cast(solids(),o,d,.004,far);return h?h.distance:1e9}
 /** the surface under the feet, whatever it is: ground, terrace, roof */
 const under=(x,y,z)=>{let g=max(ground(x,y,z),-.5);for(const [a,b] of [[0,0],[.32,0],[-.32,0],[0,.32],[0,-.32]]){const k=ray(x+a,y+b,z+.7,0,0,-1,z+2);if(k<1e8)g=max(g,z+.7-k)}return g}
 /** how high it can go here, and which way leads out from under a ledge */
 const FEEL=[[0,0],...[0,1,2,3,4,5,6,7].map(i=>[.62*Math.cos(i*PI/4),.62*Math.sin(i*PI/4)])]
 const over=(x,y,z,rise=0)=>{let m=SKY,a=0,b=0,n=0;for(const [u,v] of FEEL){const k=ray(x+u,y+v,z+.7,0,0,1,30);if(k<1e8){const h=z+.7+k-TOP-.12;m=min(m,h);if(h<z+rise+.05){a-=u;b-=v;n++}}}const l=hypot(a,b);over.out=n&&n<8&&l>.1?[a/l,b/l]:null;return m}
 /** how far the body can go in this direction */
 const way=(x,y,z,u,v,want)=>{let m=want;for(const h of [.14,.62,1.15,1.62])for(const q of [-.5,0,.5]){const k=ray(x-v*q,y+u*q,z+h,u,v,0,want+R+.05);if(k<1e8)m=min(m,max(0,k-R))}return m}
 const crown=(x,y,z)=>{for(const t of trees(x,y)){const k=t[2],r=hypot(x-t[0],y-t[1]);if(t.off)continue;if(z+TOP>3.1*k&&z<10.4*k&&r<4.3*k)return {t,r:4.3*k};if(z<3.1*k&&r<.36*k+R)return {t,r:.36*k+R}}return null}
 const shift=(dx,dy,z)=>{const l=hypot(dx,dy);if(l<1e-6)return;const u=dx/l,v=dy/l,m=way(S.x,S.y,z,u,v,l);let x=S.x+u*m,y=S.y+v*m
  if(!site(x,y)){edge();return}
  const c=crown(x,y,z),was=crown(S.x,S.y,z);if(c&&!(was&&was.t===c.t)){const a=atan2(x-c.t[0],y-c.t[1]);x=c.t[0]+Math.sin(a)*(c.r+.02);y=c.t[1]+Math.cos(a)*(c.r+.02);const q=hypot(x-S.x,y-S.y);if(q>1e-6&&way(S.x,S.y,z,(x-S.x)/q,(y-S.y)/q,q)<q-.01)return}
  S.x=x;S.y=y;return m/l}
 return {
  start(){S.fly={z:S.fl||0,vz:0,t:0,goal:(S.fl||0)+2.4,lean:0,up:0,down:0,flap:.3};S.vx=S.vy=S.v=0},
  /** one step; 'land', 'wet' or 'roof' when it touches something it was told to go down to */
  step(dt,f,side,speed,axis){
   const F=S.fly,n=hypot(f,side),s=Math.sin(S.yaw),c=Math.cos(S.yaw),k=n>.05?speed*min(1,n)/n:0;F.t+=dt
   if(axis||n>.05&&F.t>1)F.goal=null;if(axis>0)F.land=false
   const low=under(S.x,S.y,F.z),in_=crown(S.x,S.y,F.z)
   const want=F.land?-max(2.4,min(9,(F.z-low)*1.4)):axis?axis*(2.6+speed*.42):F.goal!=null?max(-1,min(2.6,(F.goal-F.z)*2.6)):0
   F.vz=near(F.vz,want,F.land||axis?6:4,dt);S.vx=near(S.vx,(f*s+side*c)*k,n>.05?4.2:2.6,dt);S.vy=near(S.vy,(f*c-side*s)*k,n>.05?4.2:2.6,dt)
   const ox=S.x,oy=S.y,part=max(1,Math.ceil(hypot(S.vx,S.vy)*dt/.5))
   for(let i=0;i<part;i++){const a=S.vx*dt/part,b=S.vy*dt/part,got=shift(a,b,F.z);if(got!=null&&got<.98){shift(a*(1-got),0,F.z);shift(0,b*(1-got),F.z)}}
   if(in_){const a=atan2(S.x-in_.t[0],S.y-in_.t[1]);shift(Math.sin(a)*3.4*dt,Math.cos(a)*3.4*dt,F.z)}      // out from under the leaves
   let hi=over(S.x,S.y,F.z,max(0,F.vz*dt));if(F.vz>.1&&over.out){const [a,b]=over.out,q=S.vx*a+S.vy*b;if(q<0){S.vx-=q*a;S.vy-=q*b}for(let i=0;i<4&&over.out;i++){shift(over.out[0]*.09,over.out[1]*.09,F.z);hi=over(S.x,S.y,F.z,max(0,F.vz*dt))}}
   const lo=under(S.x,S.y,F.z);let z=F.z+F.vz*dt;if(z>hi){z=max(min(F.z,hi),lo);F.vz=min(0,F.vz)}
   if(in_&&z>F.z&&crown(S.x,S.y,z)){z=F.z;F.vz=0}
   const down=F.vz<-.2;let r=null
   if(z<lo+.22){z=lo+.22;if(down){F.vz=0;const g=ground(S.x,S.y,F.z);r=yard.wet(S.x,S.y,.2)&&lo<-.3?'wet':lo<g+.3&&!yard(S.x,S.y,.36,false,g)?'land':'roof'}else F.vz=max(0,F.vz)}
   F.z=z;S.v=hypot(S.x-ox,S.y-oy)/max(dt,.001);if(S.v<hypot(S.vx,S.vy)*.4){S.vx*=.7;S.vy*=.7}
   F.lean=near(F.lean,min(1,S.v/9),4,dt);return r}}}
