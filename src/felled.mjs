// Trees that a rocket brings down. They break above the root, topple away from the blast into a gap between buildings, roads and doors, and stay
// there for good: the list is kept in the browser. Street trees are drawn by trees.mjs; palms and cypresses belong to the merged campus mesh and
// are cut out of it when they are hit.
import * as T from 'three'
import {CROWN,shade,woods} from './trees.mjs'
const {PI,sin,cos,min,max,abs,hypot,floor,round,atan2}=Math,KEY='jmu-felled',clamp=(v,a,b)=>min(b,max(a,v)),smooth=k=>k*k*(3-2*k)
export const PLANTS=/^(MAT|GND|VEG)_(palm2?|palmtrunk|trunkdark|trunk|conifer|boxdark)(\.\d+)?$/
function splinters(){ // broken wood, radius 1, height 1, rough on top
 const n=11,P=[],C=[],bark=new T.Color(0x857868),wood=new T.Color(0xd9c19a),deep=new T.Color(0xb0925f),q=(r,y,i)=>[r*cos(i/n*2*PI),y,r*sin(i/n*2*PI)],top=i=>.82+.5*abs(sin(i%n*2.1+.4))*(i%3?1:.35)
 const tri=(a,b,c,k)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++)C.push(k.r,k.g,k.b)}
 for(let i=0;i<n;i++){const a=q(1.3,-.12,i),b=q(1.3,-.12,i+1),c=q(1,top(i),i),d=q(1,top(i+1),i+1),e=q(.55,.72+.2*sin(i*1.7),i),f=q(.55,.72+.2*sin((i+1)%n*1.7),i+1);tri(a,c,b,bark);tri(b,c,d,bark);tri(c,e,d,wood);tri(d,e,f,wood);tri(e,[0,.6,0],f,deep)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();return g
}
export function timber({scene,data,block,mobile,masses,refresh,keep,on}){
 const root=new T.Group();scene.add(root)
 const items=[],cells={},cell=(x,y)=>floor(x/12)*1e4+floor(y/12)
 const add=o=>{o.key=o.x.toFixed(1)+','+o.y.toFixed(1);o.state='up';items.push(o);(cells[cell(o.x,o.y)]??=[]).push(o)}
 for(const t of data.trees){const q=t[2],b=t[4]===5;add({t,x:t[0],y:t[1],base:0,H:(b?10.2:t[4]===6?8:10)*q,R:(b?4.9:t[4]===6?3:3.7)*q,mid:(b?6.1:t[4]===6?5.2:6.5)*q,rt:.27*q*(b?1.7:1),p:.36*q,lie:1.5,sq:.6})}
 // palms, cypresses and the like: [x,y,ground,height,reach,trunk radius,kind]
 const posts={};for(const p of [...data.walls,...data.thin||[],...(data.lows||[]).map(q=>q.at).filter(Boolean)]){if(p.length!==4&&p.length!==8)continue;const x=p.reduce((s,v)=>s+v[0],0)/p.length,y=p.reduce((s,v)=>s+v[1],0)/p.length;if(hypot(p[0][0]-x,p[0][1]-y)<1.6)(posts[cell(x,y)]??=[]).push({p,x,y,r:hypot(p[0][0]-x,p[0][1]-y)})}
 for(const [x,y,base,H,R,rt,kind] of data.plants||[]){
  const o={plant:true,kind,x,y,base,H,R,rt,mid:kind==='palm'||kind==='fan'?H*.9:kind==='cloud'?H*.72:H*.5,p:min(.4,H*.09),lie:kind==='palm'||kind==='fan'?1.53:1.5,sq:kind==='conifer'?.85:.72}
  o.solid=(posts[cell(x,y)]||[]).filter(q=>hypot(q.x-x,q.y-y)<.12&&(kind==='cloud'||q.r<.6)).map(q=>q.p);for(const p of o.solid)p.plant=true;add(o)
 }
 // ---- where a tree may come down
 const line=data.bus.line,near={},mark=(x,y,w)=>(near[cell(x,y)]??=[]).push([x,y,w])
 for(let i=0;i<line.length;i+=2)mark(line[i],line[i+1],1.75)
 for(let i=1;i<data.route.length;i++){const [a,b]=data.route[i-1],[c,d]=data.route[i],n=max(1,round(hypot(c-a,d-b)));for(let k=0;k<n;k++)mark(a+(c-a)*k/n,b+(d-b)*k/n,1.0)}
 for(const e of data.entries)mark(e.x+e.nx*1.2,e.y+e.ny*1.2,2.2)
 for(const [x,y] of keep)mark(x,y,1.6)
 const around=(tab,x,y,f)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of tab[cell(x+i*12,y+j*12)]||[])if(f(q))return true;return false}
 const slide=o=>o.rt*2.6
 /** half width of the lying tree at distance s from the root */
 const half=(o,s)=>{const k=o.plant&&o.kind==='conifer'?o.R*clamp(1.15-s/o.H,0,1):o.R*Math.sqrt(max(0,1-((s-o.mid)/o.R)**2));return max(o.rt+.1,k*(o.kind==='palm'||o.kind==='fan'?.5:.88))}
 function cost(o,a,frog){ // Infinity where it must not lie
  const s=sin(a),c=cos(a);let bad=0
  for(let l=slide(o)+.5;l<=o.H;l+=.9){const w=half(o,l),x=o.x+s*l,y=o.y+c*l
   if(frog&&hypot(x-frog[0],y-frog[1])<w+.55)return Infinity
   block.bare=true;const hit=block(x,y,w);block.bare=false;if(hit)return Infinity
   if(around(near,x,y,q=>hypot(q[0]-x,q[1]-y)<w+q[2]))return Infinity
   if(w>1&&around(cells,x,y,q=>q!==o&&q.state==='up'&&hypot(q.x-x,q.y-y)<w))bad+=.12}
  return bad
 }
 function way(o,a,frog){let best=null,m=Infinity;for(let i=0;i<64;i++){const d=(i+1>>1)*(i%2?1:-1)*PI/32;if(abs(d)*.45>=m)break;const k=cost(o,a+d,frog)+abs(d)*.45;if(k<m){m=k;best=a+d}}return best}
 // ---- drawing
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.95,flatShading:true,side:T.DoubleSide}),wood=new T.InstancedMesh(splinters(),mat,items.length*2);wood.count=0;wood.visible=false;wood.frustumCulled=false;wood.castShadow=wood.receiveShadow=true;root.add(wood)
 const tmp=new T.Object3D(),M=new T.Matrix4(),N=new T.Matrix4(),ax=new T.Vector3()
 /** root end of the tree lifted off its stump, turned by ang towards o.a, pressed flat by sq */
 function lay(o,ang,k,sq,out=new T.Matrix4()){
  const X=sin(o.a),Z=-cos(o.a),l=slide(o)*k,h=o.p+(max(o.rt*.9,o.kind==='conifer'?o.R*.3:0)-o.p)*k
  out.makeTranslation(o.x+X*l,o.base+h,-o.y+Z*l);if(sq!==1)out.multiply(N.makeScale(1,sq,1))
  return out.multiply(N.makeRotationAxis(ax.set(Z,0,-X),ang)).multiply(N.makeTranslation(0,-o.p,0))
 }
 function stumps(){let n=0;const put=m=>wood.setMatrixAt(n++,m)
  for(const o of items){if(o.state==='up')continue
   tmp.position.set(o.x,o.base,-o.y);tmp.rotation.set(0,o.x+o.y,0);tmp.scale.set(o.rt,o.p,o.rt);tmp.updateMatrix();put(tmp.matrix)
   if(o.state==='down'&&o.lay)put(M.copy(o.lay).multiply(N.makeRotationX(PI)).multiply(N.makeTranslation(0,-o.p*.8,0)).multiply(N.makeScale(o.rt*.8,o.p*.8,o.rt*.8)))}
  wood.count=n;wood.visible=n>0;wood.instanceMatrix.needsUpdate=true}
 function own(o){ // the tree by itself, standing at the origin
  if(o.mesh)return o.mesh
  const g=new T.Group();g.matrixAutoUpdate=false
  if(o.plant){const m=cut(o);if(m)g.add(m)}
  else{const k=woods(mobile),[,,q,r,t]=o.t,cr=CROWN[t],co=cos(r),si=sin(r),c=new T.Color(),st=new T.InstancedMesh(k.stems[t],k.bark,1),lf=new T.InstancedMesh(k.near,t>2&&t!==5?k.bloom:k.leaf,cr.length)
   tmp.position.set(0,0,0);tmp.rotation.set(0,r,0);tmp.scale.set(q,q,q);tmp.updateMatrix();st.setMatrixAt(0,tmp.matrix)
   cr.forEach(([cx,h,cz,R,e],i)=>{const w=R*1.12;tmp.position.set((cx*co+cz*si)*q,h*q,(cz*co-cx*si)*q);tmp.rotation.set(0,r+i*2.1,0);tmp.scale.set(w*q,w*e*q,w*q);tmp.updateMatrix();lf.setMatrixAt(i,tmp.matrix);lf.setColorAt(i,shade(c,t,i))})
   for(const m of [st,lf]){m.frustumCulled=false;m.castShadow=true;g.add(m)}}
  root.add(g);return o.mesh=g
 }
 function drop(o){if(!o.mesh)return;root.remove(o.mesh);for(const m of o.mesh.children)if(o.plant)m.geometry.dispose();else m.dispose();o.mesh=null}
 /** take a palm out of the campus mesh; null while its part of the campus has not arrived */
 function cut(o){
  const mass=masses(o.y);if(!mass)return null
  const g=mass.geometry,A=g.attributes.position,P=A.array,I=g.index.array,green=g.userData.green||[],x0=o.x,z0=-o.y,rivals=(o.rivals??=items.filter(q=>q.plant&&q!==o&&hypot(q.x-o.x,q.y-o.y)<q.R+o.R+.3)),feather=q=>q.kind==='palm'
  // the stem of a frond points at its own trunk
  const aside=(q,a,b,c)=>{let m=9;for(const [i,j] of [[a,b],[b,c],[c,a]]){const ux=P[j]-P[i],uz=P[j+2]-P[i+2],l=hypot(ux,uz);if(l>.04)m=min(m,abs(ux*(-q.y-P[i+2])-uz*(q.x-P[i]))/l)}return m}
  const got=[]
  for(const [v0,v1,i0,i1,foot] of green)for(let i=i0;i<i1;i+=3){
   const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,x=(P[a]+P[b]+P[c])/3,z=(P[a+2]+P[b+2]+P[c+2])/3,d=hypot(x-x0,z-z0);if(d>(foot?.5:o.R+.25)||P[a+1]<o.base-.3||P[a+1]>o.base+o.H+.6||P[a+1]<-50)continue
   if(foot&&max(P[a+1],P[b+1],P[c+1])>o.base+1.4)continue
   let mine=true;for(const q of rivals){if(q.state!=='up')continue;const e=hypot(x-q.x,z+q.y);if(e>q.R+.25)continue;if(feather(q)&&feather(o)&&d>.6&&e>.6?aside(q,a,b,c)<aside(o,a,b,c):e/q.R<d/o.R){mine=false;break}}
   if(mine)got.push(I[i],I[i+1],I[i+2])}
  if(!got.length)return null
  const map=new Map(),ix=[],p=[],n=[],col=[],ks=[],nm=g.attributes.normal,cl=g.attributes.color,kd=g.attributes.kind
  for(const v of got){let k=map.get(v);if(k==null){k=map.size;map.set(v,k);p.push(P[v*3]-x0,P[v*3+1]-o.base,P[v*3+2]-z0);n.push(nm.getX(v),nm.getY(v),nm.getZ(v));col.push(cl.getX(v),cl.getY(v),cl.getZ(v));ks.push(kd.getX(v))}ix.push(k)}
  const vs=[...map.keys()].sort((a,b)=>a-b);let s=vs[0],e=s;const range=()=>A.addUpdateRange(s*3,(e-s+1)*3)
  for(const v of vs){P[v*3]=x0;P[v*3+1]=-60;P[v*3+2]=z0;if(v>e+400){range();s=v}e=v}range();A.needsUpdate=true
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('color',new T.Float32BufferAttribute(col,3));q.setAttribute('kind',new T.Float32BufferAttribute(ks,1));q.setIndex(ix)
  const m=new T.Mesh(q,mass.material);m.castShadow=m.receiveShadow=true;return m
 }
 // ---- what it leaves in the way
 function solid(o){
  const s=sin(o.a),c=cos(o.a),at=(l,w)=>[o.x+s*l+c*w,o.y+c*l-s*w],from=slide(o)-.2,to=o.kind==='conifer'?from+.4:max(from+.4,o.mid-o.R*.72)
  o.log=[];const put=(p,hi)=>{block.low(p,-1,o.base+hi,'tree');o.log.push(p)}
  put([at(from,-o.rt-.08),at(to,-o.rt-.08),at(to,o.rt+.08),at(from,o.rt+.08)],max(.5,o.rt*2.2))
  const m=o.kind==='conifer'?o.H*.5:o.mid,L=o.kind==='conifer'?o.H*.46:min(o.R*.78,o.H-m+.4),w=o.kind==='conifer'?o.R*.6:o.R*.72,P=[];for(let i=0;i<10;i++){const a=i/10*2*PI;P.push(at(m+L*cos(a),w*sin(a)))}
  put(P,max(.9,o.R*o.sq*.95))
 }
 const clear=o=>{for(const p of o.log||[])p.off=true;o.log=null}
 function uproot(o){if(o.t)o.t.off=true;else for(const p of o.solid)p.off=true}
 function rest(o){o.lay=lay(o,o.lie,1,o.sq);o.state='down';if(o.t){o.t.out=false;o.t.lay=o.lay;drop(o)}else if(own(o)){o.mesh.matrix.copy(o.lay);o.mesh.matrixWorldNeedsUpdate=true}solid(o)}
 function vanish(o){clear(o);o.state='gone';if(o.t)o.t.out=true;else{own(o);o.mesh.visible=false}if(o.t)drop(o)}
 // ---- memory
 const book={};let warm=0
 const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(book))}catch{}}
 try{Object.assign(book,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
 const waiting=[]
 for(const o of items){const b=book[o.key];if(!b)continue;o.a=b[0];uproot(o);if(o.plant){o.state='wait';o.next=b[1];waiting.push(o)}else b[1]?vanish(o):rest(o)}
 if(items.some(o=>o.state!=='up'))stumps()
 const moving=[]
 const api={items,book,wood,cost,way,
  /** a part of the campus has arrived: palms that were felled in an earlier visit leave their places */
  arrived(){let n=0;for(let i=waiting.length;i--;){const o=waiting[i];if(!masses(o.y))continue;waiting.splice(i,1);own(o);o.next?vanish(o):rest(o);n++}if(n)stumps()},
  /** burst at x, y, height z. Trees close by go down, lying ones fly to pieces */
  blast(x,y,z,frog){
   let n=0
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)for(const o of cells[cell(x+i*12,y+j*12)]||[]){
    if(o.state==='down'){const s=sin(o.a),c=cos(o.a),l=clamp((x-o.x)*s+(y-o.y)*c,0,o.H*.9),d=hypot(o.x+s*l-x,o.y+c*l-y);if(d<max(2.2,half(o,l)+.6)&&z<4.5){vanish(o);book[o.key]=[o.a,1];n++;on.burst(o.x+s*o.mid,o.y+c*o.mid,o)}continue}
    if(o.state!=='up')continue
    const d=hypot(o.x-x,o.y-y,max(0,z-o.base-o.H*.75));if(d>4.8+o.rt)continue
    const a=d>.05?atan2(o.x-x,o.y-y):(frog?atan2(o.x-frog[0],o.y-frog[1]):0),w=way(o,a,frog);o.a=round((w??a)*100)/100;o.short=w==null
    uproot(o);o.state='fall';own(o);if(o.t)o.t.out=true;o.at=-.04-.02*d;o.T=.72+.05*o.H;o.mesh.matrix.copy(lay(o,0,0,1));moving.push(o);book[o.key]=[o.a,+o.short];n++;on.crack(o.x,o.y,o)
   }
   if(n){store();stumps();refresh()}
   return n
  },
  /** run into by something heavy at x, y: that one tree goes down the way it was pushed */
  ram(x,y,a){let o=null,bd=1.5;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const q of cells[cell(x+i*12,y+j*12)]||[]){if(q.state!=='up')continue;const d=hypot(q.x-x,q.y-y)-q.rt;if(d<bd){bd=d;o=q}}if(!o)return false
   o.a=round(a*100)/100;o.short=way(o,a,null)==null;uproot(o);o.state='fall';own(o);if(o.t)o.t.out=true;o.at=-.02;o.T=.72+.05*o.H;o.mesh.matrix.copy(lay(o,0,0,1));moving.push(o);book[o.key]=[o.a,+o.short];on.crack(o.x,o.y,o);store();stumps();refresh();return true},
  update(dt){
   for(let i=moving.length;i--;){const o=moving[i];o.at+=dt;const k=clamp(o.at/o.T,0,1),u=clamp((o.at-o.T)/.5,0,1),e=k**2.5
    if(o.short&&e>.4){moving.splice(i,1);vanish(o);on.burst(o.x+sin(o.a)*o.mid*.5,o.y+cos(o.a)*o.mid*.5,o);stumps();refresh();continue}
    const ang=o.lie*e-.07*sin(PI*u)*(1-u),sq=1-(1-o.sq)*smooth(clamp((k-.8)/.2,0,1))-.07*sin(2*PI*u)*(1-u);lay(o,ang,smooth(k),sq,o.mesh.matrix);o.mesh.matrixWorldNeedsUpdate=true
    if(k<1&&(o.shed=(o.shed||0)-dt)<0){o.shed=.12;const l=o.mid*sin(ang);on.shed(o.x+sin(o.a)*l,o.y+cos(o.a)*l,o.base+o.mid*cos(ang)+.6)}
    if(k===1&&!o.hit){o.hit=true;on.land(o.x+sin(o.a)*o.mid,o.y+cos(o.a)*o.mid,o)}
    if(u===1){moving.splice(i,1);rest(o);stumps();refresh()}}
  },
  get busy(){return moving.length}
 }
 return api
}
