// 带路: finds a way on foot to any place and lets a paper plane fly ahead along it.
import * as T from 'three'
const {hypot,min,max,round,floor,sin,cos,PI,abs,atan2,SQRT2}=Math
/** A* on a grid of one metre; roads are preferred. Works in slices, so that no frame waits for it: call next(ms) until it returns an array of points, or null when there is no way */
export function route(block,roads,site){
 const xs=site.map(p=>p[0]),ys=site.map(p=>p[1]),x0=floor(min(...xs))-1,y0=floor(min(...ys))-1,W=floor(max(...xs))-x0+3,H=floor(max(...ys))-y0+3
 let good=null
 const pave=()=>{good=new Uint8Array(W*H);for(const r of roads)for(let i=1;i<r.length;i++){const [a,b]=r[i-1],[c,d]=r[i],n=max(1,Math.ceil(hypot(c-a,d-b)));for(let k=0;k<=n;k++){const u=round(a+(c-a)*k/n)-x0,v=round(b+(d-b)*k/n)-y0;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++)if(u+i>=0&&v+j>=0&&u+i<W&&v+j<H&&i*i+j*j<17)good[(v+j)*W+u+i]=1}}}
 const at=n=>[n%W+x0,floor(n/W)+y0],L=block.levels
 return function(ax,ay,bx,by,az=0){
  if(!good)pave()
  const cost=new Float32Array(W*H).fill(Infinity),from=new Int32Array(W*H).fill(-1),high=new Float32Array(W*H),state=new Uint8Array(W*H),heap=[],key=[]
  const push=(n,k)=>{let i=heap.length;heap.push(n);key.push(k);while(i){const p=(i-1)>>1;if(key[p]<=k)break;heap[i]=heap[p];key[i]=key[p];i=p}heap[i]=n;key[i]=k}
  const pop=()=>{const r=heap[0],n=heap.pop(),k=key.pop(),m=heap.length;if(m){let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&key[c+1]<key[c])c++;if(key[c]>=k)break;heap[i]=heap[c];key[i]=key[c];i=c}heap[i]=n;key[i]=k}return r}
  const id=(x,y)=>(round(y)-y0)*W+round(x)-x0,goal=id(bx,by),gx=goal%W,gy=floor(goal/W),free=(x,y,r,h)=>!block(x,y,r,false,h),floorAt=(x,y,h)=>max(0,L.at(x,y,h))
  let begun=false,count=0,best=-1,bd=1e9,since=0
  const far=n=>{const dx=abs(n%W-gx),dy=abs(floor(n/W)-gy);return max(dx,dy)+(SQRT2-1)*min(dx,dy)}
  function seed(){for(let r=0;r<5&&!heap.length;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){if(max(abs(i),abs(j))!==r)continue;const x=round(ax)+i,y=round(ay)+j,h=floorAt(x,y,az);if(free(x,y,.38,h)){const n=id(x,y);cost[n]=hypot(x-ax,y-ay);high[n]=h;push(n,cost[n]+far(n)*1.45)}}}
  function done(n){const p=[];for(let m=n;m>=0;m=from[m])p.push([...at(m),high[m]]);p.reverse();return smooth(p,free,(x,y)=>good[id(x,y)])}
  return {next(ms=6){
   const t=performance.now(),dyn=block.dyn;block.dyn=[]
   try{if(!begun){begun=true;seed()}
    for(;;){
     if(!heap.length||count>900000)return best>=0&&bd<14?done(best):null
     const n=pop();if(state[n]===2)continue;state[n]=2;count++;const d=far(n);if(d<bd){bd=d;best=n;since=count}if(bd<9&&count-since>12000)return done(best);if(d<1.5)return done(n)
     const u=n%W,v=floor(n/W),h=high[n],ok=[0,0,0,0]
     for(let q=0;q<8;q++){const i=[1,0,-1,0,1,-1,-1,1][q],j=[0,1,0,-1,1,1,-1,-1][q],a=u+i,b=v+j;if(a<0||b<0||a>=W||b>=H)continue
      if(q>3){const s=j>0?1:3,e=i>0?0:2;if(!ok[s]||!ok[e])continue}
      const m=b*W+a;if(state[m]===2){if(q<4)ok[q]=1;continue}
      const x=a+x0,y=b+y0,z=cost[m]<Infinity?high[m]:floorAt(x,y,h);if(z<h-1.2)continue
      if(cost[m]===Infinity&&state[m]!==1){if(!free(x,y,.38,z))continue}
      if(q<4&&!free(x-i*.5,y-j*.5,.2,max(z,h)))continue
      if(q<4)ok[q]=1
      const c=cost[n]+(q>3?SQRT2:1)*(good[m]?1:1.5)+abs(z-h);if(c<cost[m]){cost[m]=c;from[m]=n;high[m]=z;push(m,c+far(m)*1.45)}}
     if((count&63)===0&&performance.now()-t>ms)return undefined}
   }finally{block.dyn=dyn}},get count(){return count}}
 }
}
/** pulls the string tight between corners, then rounds them */
function smooth(p,free,paved){
 const out=[p[0]];let i=0
 while(i<p.length-1){let j=min(p.length-1,i+40);for(;j>i+1;j--){const a=p[i],b=p[j],l=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(l/.6);let ok=abs(a[2]-b[2])<.05;const on=paved(a[0],a[1])&&paved(b[0],b[1]);for(let k=1;ok&&k<n;k++){const x=a[0]+(b[0]-a[0])*k/n,y=a[1]+(b[1]-a[1])*k/n;if(!free(x,y,.55,a[2])||on&&!paved(x,y))ok=false}if(ok)break}out.push(p[j]);i=j}
 const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),clear=(a,b)=>{const n=Math.ceil(hypot(b[0]-a[0],b[1]-a[1])/.3);for(let k=0;k<=n;k++){const [x,y,z]=mix(a,b,k/max(1,n));if(!free(x,y,.42,z))return false}return true}
 let line=out;for(let r=0;r<2;r++){const q=[line[0]];for(let i=1;i<line.length-1;i++){const a=line[i-1],b=line[i],c=line[i+1],l=hypot(b[0]-a[0],b[1]-a[1]),m=hypot(b[0]-c[0],b[1]-c[1]);let put=[b];if(l>1.2&&m>1.2&&abs(a[2]-c[2])<.05)for(const w of [2.4,1.2,.5]){const u=mix(b,a,min(.25,w/l)),v=mix(b,c,min(.25,w/m));if(clear(u,v)){put=[u,v];break}}q.push(...put)}q.push(line.at(-1));line=q}
 return line
}
const GOLD=0xffc64a
export function guide({scene,block,roads,site,ground,mobile}){
 const find=route(block,roads,site),g=new T.Group();g.visible=false;scene.add(g)
 // folded paper: two wings and a keel
 const f=new T.BufferGeometry(),P=[[0,0,-.62],[-.44,.10,.40],[-.07,.02,.34],[.07,.02,.34],[.44,.10,.40],[0,-.17,.30]];f.setAttribute('position',new T.Float32BufferAttribute([[0,1,2],[0,3,4],[0,2,5],[0,5,3]].flatMap(t=>t.flatMap(i=>P[i])),3));f.computeVertexNormals()
 const plane=new T.Mesh(f,new T.MeshBasicMaterial({color:0xffe3a0,side:T.DoubleSide})),keel=new T.LineSegments(new T.EdgesGeometry(f,1),new T.LineBasicMaterial({color:0xd99a2b}));plane.add(keel);g.add(plane)
 const N=mobile?14:22,dotG=new T.CircleGeometry(.17,16).rotateX(-PI/2).scale(1,1,1.5),dots=new T.InstancedMesh(dotG,new T.MeshBasicMaterial({color:GOLD,transparent:true,opacity:.85,depthWrite:false}),N);dots.frustumCulled=false;g.add(dots)
 const ringG=new T.RingGeometry(1.12,1.3,48).rotateX(-PI/2),ring=[0,1].map(()=>new T.Mesh(ringG,new T.MeshBasicMaterial({color:GOLD,transparent:true,depthWrite:false,side:T.DoubleSide})));ring.forEach(r=>g.add(r))
 const pin=new T.Mesh(new T.ConeGeometry(.34,.8,4).rotateX(PI),new T.MeshBasicMaterial({color:GOLD}));g.add(pin)
 const S={on:false,name:'',left:0},m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),s=new T.Vector3(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let job=null,way=null,cum=null,at=0,lead=0,goal=null,time=0,lost=0,heard=()=>{}
 const point=t=>{t=max(0,min(t,cum.at(-1)));let i=1;while(i<cum.length-1&&cum[i]<t)i++;const a=way[i-1],b=way[i],k=(t-cum[i-1])/max(1e-6,cum[i]-cum[i-1]);return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,atan2(b[0]-a[0],b[1]-a[1])]}
 function take(w){way=w;cum=[0];for(let i=1;i<w.length;i++)cum[i]=cum[i-1]+hypot(w[i][0]-w[i-1][0],w[i][1]-w[i-1][1]);at=0;lead=.5;lost=0}
 return {S,get way(){return way},get job(){return job},find,
  /** say(word): 'way' once found, 'none', 'there', 'again' */
  start(name,x,y,from,say){goal=[x,y];S.name=name;S.on=true;S.left=round(hypot(x-from[0],y-from[1]));way=null;heard=say;job=find(from[0],from[1],x,y,from[2]||0)},
  stop(){S.on=false;job=way=null;g.visible=false},
  update(dt,{x,y,z,room,home}){
   if(!S.on)return
   time+=dt;if(job&&!home){const w=job.next(way?3:mobile?6:8);if(w!==undefined){job=null;if(w&&w.length>1){const first=!way;take(w);if(first)heard('way')}else{this.stop();heard('none');return}}}
   g.visible=!!way&&!room&&!home;if(!way||room)return
   // where the walker is along the way: only look a little back and further ahead
   let bd=1e9,b=at;for(let t=max(0,at-12);t<=min(cum.at(-1),at+30);t+=.8){const p=point(t),d=hypot(p[0]-x,p[1]-y);if(d<bd-.01){bd=d;b=t}}
   if(bd<14)at=b;lost=bd>11?lost+dt:0;S.left=max(0,round(cum.at(-1)-at+(bd>3?bd:0)))
   if(lost>1.2&&!job){lost=-6;job=find(x,y,goal[0],goal[1],z||0);heard('again')}
   if(hypot(goal[0]-x,goal[1]-y)<5||cum.at(-1)-at<3&&bd<5){this.stop();heard('there');return}
   const want=min(cum.at(-1),at+(bd<6?6.5:4));lead+=(want-lead)*(1-Math.exp(-dt*(abs(want-lead)>25?9:2.6)));const p=point(lead),n=point(lead+1.5),h=max(p[2],ground(p[0],p[1],p[2]+.6))
   const dir=atan2(sin(n[3])+sin(p[3]),cos(n[3])+cos(p[3]));plane.position.set(p[0]+.18*sin(time*1.7),h+1.95+.16*sin(time*2.3),-p[1]);let turn=-dir-plane.rotation.y;turn=atan2(sin(turn),cos(turn));plane.rotation.order='YXZ';plane.rotation.y+=turn*(1-Math.exp(-dt*5));plane.rotation.z=max(-.7,min(.7,turn*1.4))+.09*sin(time*1.9);plane.rotation.x=.07*cos(time*2.3);plane.scale.setScalar(1.05)
   for(let i=0;i<N;i++){const t=(floor(at/1.7)+i+2)*1.7,p=point(t),k=t>cum.at(-1)-1.5?0:min(1,(t-at-1.6)/1.5)*(1-max(0,(i-N+6)/6))*(1+.3*max(0,sin(time*4-i*.62)));e.set(0,-p[3],0);m.compose(v.set(p[0],max(p[2],ground(p[0],p[1],p[2]+.6))+.045,-p[1]),q.setFromEuler(e),s.setScalar(max(.0001,k)));dots.setMatrixAt(i,m)}dots.instanceMatrix.needsUpdate=true
   const E=way.at(-1),gh=max(E[2],ground(E[0],E[1],E[2]+.6));ring.forEach((r,i)=>{const k=(time*.55+i*.5)%1;r.position.set(E[0],gh+.05,-E[1]);r.scale.setScalar(.55+k*.85);r.material.opacity=.9*sin(k*PI)});pin.position.set(E[0],gh+3.1+.18*sin(time*2.6),-E[1]);pin.rotation.y=time*1.3
  }}
}
