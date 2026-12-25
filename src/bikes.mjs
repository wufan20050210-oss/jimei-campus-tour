// Bicycles waiting in the racks beside the road. Any of them can be taken; a row falls like dominoes when hit.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,tube,ball,skin} from './props.mjs'
const {PI,sin,cos,abs,max,min,hypot}=Math
export const PAINT=[0x1c7485,0xdba32f,0xc7643f,0x5d8f63]
const DARK=0x2c3335,STEEL=0xc9cfcd,TAN=0x9a6a3e
function light(c){ // same outline as the detailed one, a tenth of the triangles
 const l=[],R=.25
 for(const z of [-.4,.5]){const g=new T.TorusGeometry(R-.022,.024,5,20);g.rotateY(PI/2);g.translate(0,R,z);l.push(paint(g,DARK));for(let i=0;i<4;i++){const a=i*PI/4;l.push(tube([0,R-.2*cos(a),z-.2*sin(a)],[0,R+.2*cos(a),z+.2*sin(a)],.005,STEEL,3))}l.push(tube([-.05,R,z],[.05,R,z],.018,STEEL,5))}
 const n=5;l.push(tube([0,.285,.02],[0,.575,-.135],.02,c,n),tube([0,.285,.02],[0,.655,.392],.023,c,n),tube([0,.5,-.1],[0,.79,.365],.019,c,n),tube([0,.655,.392],[0,.915,.342],.024,c,n))
 for(const s of [-1,1])l.push(tube([s*.03,.285,.02],[s*.05,R,-.4],.011,c,4),tube([s*.02,.53,-.115],[s*.05,R,-.4],.009,c,4),tube([s*.045,.655,.394],[s*.045,R,.5],.012,c,4),tube([s*.055,.535,-.2],[s*.055,.535,-.6],.008,STEEL,3),tube([0,.93,.36],[s*.285,.95,.335],.012,STEEL,4),tube([s*.28,.95,.337],[s*.4,.95,.318],.019,TAN,5))
 l.push(ball(0,.603,-.15,.082,.032,.12,TAN,8),tube([-.05,.535,-.4],[.05,.535,-.4],.05,STEEL,4))
 const f=(z,y,a,b)=>{const p=k=>{const t=a+(b-a)*k/5;return [0,y+.276*sin(t),z+.276*cos(t)]};for(let i=0;i<5;i++)l.push(tube(p(i),p(i+1),.017,c,4))};f(-.4,R,PI*.28,PI*1.03);f(.5,R,-PI*.03,PI*.68)
 for(const [w,y,a,b] of [[.12,.7,.49,.66],[.17,.9,.455,.735]])for(const [p,q] of [[[-w,y,a],[w,y,a]],[[w,y,a],[w,y,b]],[[w,y,b],[-w,y,b]],[[-w,y,b],[-w,y,a]]])l.push(tube(p,q,.007,STEEL,3))
 for(const s of [-1,1])for(const [a,b] of [[.49,.455],[.66,.735]])l.push(tube([s*.12,.7,a],[s*.17,.9,b],.006,STEEL,3))
 l.push(tube([-.08,.285,.02],[-.08,.2,.05],.01,STEEL,3),tube([.08,.285,.02],[.08,.37,-.01],.01,STEEL,3),tube([.05,.265,-.3],[.18,.0,-.33],.009,STEEL,3))
 return mergeGeometries(l)
}
export function bikes({scene,racks,ground,mobile,onFall,solid}){
 let seed=11;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
 const list=[],root=new T.Group();scene.add(root)
 racks.forEach(([name,x,y,deg,n],r)=>{const t=deg*PI/180,ca=cos(t),sa=sin(t)
  for(let i=0;i<n;i++){if(n>3&&rnd()<.14)continue
   const u=(i-(n-1)/2)*.62+(rnd()-.5)*.05,v=.1+(rnd()-.5)*.12,h=-t+(rnd()-.5)*.12
   list.push({id:list.length,x:x+u*ca-v*sa,y:y+u*sa+v*ca,h,c:(r+(rnd()<.35?1:0)+(rnd()<.12?1:0))%PAINT.length,rack:r,mode:'rack',tilt:0,tv:0,dir:0,down:0,home:null})
   const b=list.at(-1);b.home=[b.x,b.y,b.h]}})
 // a few that appear when a cyclist loses his; away from everything until then
 for(let i=0;i<(mobile?4:8);i++)list.push({id:list.length,x:-9e4,y:-9e4,h:0,c:0,rack:0,mode:'ride',spare:true,tilt:0,tv:0,dir:0,down:0,home:[-9e4,-9e4,0]})
 const cap=mobile?26:60,meshes=PAINT.map(c=>{const m=new T.InstancedMesh(light(c),skin,cap);m.castShadow=true;m.frustumCulled=false;root.add(m);return m}),tmp=new T.Object3D();tmp.rotation.order='YXZ'
 {const c=document.createElement('canvas');c.width=c.height=160;const g=c.getContext('2d');g.fillStyle='#2c7fa0';g.fillRect(0,0,160,160);g.fillStyle='#fff';g.textAlign='center';g.font='800 92px sans-serif';g.fillText('P',80,92);g.font='600 32px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText('单车停放',80,138);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
  const m=new T.InstancedMesh(new T.PlaneGeometry(.5,.5),new T.MeshBasicMaterial({map}),racks.length*2),o=new T.Object3D();racks.forEach(([,x,y,deg,n],i)=>{const t=deg*PI/180,u=(n*.62+.5)/2+.35,v=.86;for(const s of [0,1]){const a=t+s*PI,px=x+u*cos(t)-v*sin(t),py=y+u*sin(t)+v*cos(t);o.position.set(px+sin(a)*.029,1.7,-py+cos(a)*.029);o.rotation.set(0,a,0);o.updateMatrix();m.setMatrixAt(i*2+s,o.matrix)}});m.frustumCulled=false;root.add(m)}
 const side=b=>[cos(b.h),-sin(b.h)],LEAN=-.12
 function push(b,dir,v=1.1){if(b.mode==='ride'||b.dir)return;b.dir=dir;b.tv=v;b.hit=false;b.down=0}
 function chain(b){const [rx,ry]=side(b);for(const o of list){if(o===b||o.dir||o.mode==='ride')continue;const dx=o.x-b.x,dy=o.y-b.y,k=(dx*rx+dy*ry)*b.dir*-1,l=abs(dx*sin(b.h)+dy*cos(b.h));if(k>.1&&k<.95&&l<.75){const same=cos(o.h-b.h)>0?1:-1;push(o,b.dir*same,1.7)}}}
 const api={list,racks,
  nearest(x,y,r=2.1){let best=null,bd=r;for(const b of list){if(b.mode==='ride')continue;const d=hypot(b.x-x,b.y-y);if(d<bd){bd=d;best=b}}return best},
  /** closest rack that still has something to ride */
  where(x,y){let best=null,bd=1e9;for(const b of list){if(b.mode==='ride')continue;const d=hypot(b.x-x,b.y-y);if(d<bd){bd=d;best=b}}return best&&{b:best,d:bd,name:racks[best.rack]?.[0]}},
  /** keep walkers out of frames and wheels */
  push(x,y,r){for(const b of list){if(b.mode==='ride'||abs(b.x-x)>1.4||abs(b.y-y)>1.4)continue;const lying=abs(b.tilt)>.9,m=r+(lying?.12:.17);for(const k of [-.4,.05,.5]){const cx=b.x+sin(b.h)*k,cy=b.y+cos(b.h)*k,dx=x-cx,dy=y-cy,d=hypot(dx,dy);if(d<m&&d>.001){x=cx+dx/d*m;y=cy+dy/d*m}}}return [x,y]},
  /** something parked right in front of the wheel */
  ahead(x,y,r=.62){for(const b of list)if(b.mode!=='ride'&&!b.dir)for(const k of [-.4,.05,.5])if(hypot(b.x+sin(b.h)*k-x,b.y+cos(b.h)*k-y)<r)return b;return null},
  knock(b,dx,dy,v=2.2){const [rx,ry]=side(b);push(b,(dx*rx+dy*ry)>0?-1:1,v)},
  blast(x,y,R){let n=0;for(const b of list){const dx=b.x-x,dy=b.y-y,d=hypot(dx,dy);if(d<R&&b.mode!=='ride'){api.knock(b,dx||.1,dy,3.4*(1-d/R)+1.2);n++}}return n},
  take(b){b.mode='ride';b.dir=b.tilt=b.tv=b.down=0;for(const o of list)if(o!==b&&o.mode==='own')o.mode='rack'},
  leave(b,x,y,h){b.mode='own';b.x=x;b.y=y;b.h=h;b.tilt=b.dir=0},
  /** a cyclist's own bicycle, now without him */
  loose(c,x,y,h,k=1){const b=list.find(o=>o.spare&&o.x<-8e4)||list.filter(o=>o.spare&&o.mode==='rack').sort((p,q)=>q.down-p.down)[0];if(!b)return null;Object.assign(b,{c,k,x,y,h,mode:'rack',tilt:0,tv:0,dir:0,down:0,still:false,vx:0,vy:0,home:[x,y,h]});return b},
  hide(b){if(b?.spare&&b.mode!=='own'){b.mode='ride';b.x=b.y=-9e4;b.home=[-9e4,-9e4,0];b.vx=b.vy=0}},
  /** hit by something heavy: falls over and skids */
  fling(b,vx,vy,way=1){if(b.mode==='ride')return;b.vx=(b.vx||0)+vx;b.vy=(b.vy||0)+vy;b.turn=way*(1+hypot(vx,vy)*.5);if(!b.dir)push(b,(vx*cos(b.h)-vy*sin(b.h))>0?-1:1,2.4);b.down=0},
  /** out of the way of a vehicle: f(x,y,r) gives the free place */
  shove(f){for(const b of list){if(b.mode==='ride'||b.x<-8e4)continue;for(const k of [-.45,.05,.55]){const x=b.x+sin(b.h)*k,y=b.y+cos(b.h)*k,q=f(x,y,.2);if(q){b.x+=q[0]-x;b.y+=q[1]-y;if(b.mode==='rack'&&b.spare)b.home=[b.x,b.y,b.h]}}}},
  back(b){if(b.spare&&b.mode!=='rack')b.home=[-9e4,-9e4,0];b.vx=b.vy=0;b.mode='rack';[b.x,b.y,b.h]=b.home;b.tilt=b.dir=b.tv=0},
  update(dt,p){
   const count=meshes.map(()=>0)
   for(const b of list){
    if(b.vx||b.vy){const f=Math.exp(-(b.tilt?2.6:1.2)*dt),x=b.x+b.vx*dt,y=b.y+b.vy*dt;if(solid&&(solid(x,y,.3)&&!solid(b.x,b.y,.3))){b.vx*=-.3;b.vy*=-.3}else{b.x=x;b.y=y}b.h+=(b.turn||0)*dt;b.turn=(b.turn||0)*f;b.vx*=f;b.vy*=f;if(hypot(b.vx,b.vy)<.08)b.vx=b.vy=b.turn=0;if(b.spare)b.home=[b.x,b.y,b.h]}
    if(b.dir){
     if(!b.still){b.tv+=dt*(9.5*sin(min(1.4,abs(b.tilt)+.16)));b.tilt+=b.dir*b.tv*dt;if(abs(b.tilt)>.42&&!b.hit){b.hit=true;chain(b);onFall?.(b)}
      if(abs(b.tilt)>1.36){b.tilt=b.dir*1.36;if(b.tv>1.1)b.tv*=-.24;else b.still=true}}
     b.down+=dt;if(b.down>40&&hypot(b.x-p.x,b.y-p.y)>26){b.dir=0;b.tilt=b.tv=0;b.still=false;if(!b.spare)[b.x,b.y,b.h]=b.home}
    }else b.still=false
    if(b.mode!=='rack'||p.far)continue
    const d=hypot(b.x-p.x,b.y-p.y);if(d>(mobile?55:100))continue
    const m=meshes[b.c],i=count[b.c];if(i>=cap)continue;count[b.c]++
    api.set(tmp,b);tmp.scale.setScalar(b.k||1);tmp.updateMatrix();m.setMatrixAt(i,tmp.matrix)
   }
   meshes.forEach((m,i)=>{m.count=count[i];m.visible=!!count[i];m.instanceMatrix.needsUpdate=true})
  },
  set(o,b){const k=abs(b.tilt)/1.36;o.position.set(b.x,ground(b.x,b.y)+.06*k,-b.y);o.rotation.set(0,PI-b.h,LEAN*(1-k)+b.tilt)}
 }
 return api
}
