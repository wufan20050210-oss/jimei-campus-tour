// Roller grilles of the teaching buildings: steel slats on links that roll up into the box over the opening.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {paint,skin} from './props.mjs'
const {PI,sin,cos,abs,max,min,ceil,hypot}=Math,PITCH=.115
/** defs: [x,y,z,deg,w,h] middle of the sill, bearing of the outward side (local -Y), clear width and height */
export function shutters({scene,defs=[],block,mobile,sound={}}){
 const list=[],tmp=new T.Object3D(),slat=paint(new T.BoxGeometry(1,.022,.022),0xc9cfcd),link=new T.BoxGeometry(.014,1,.014);link.translate(0,-.5,0);paint(link,0xb4bbb9)
 for(const [x,y,z,deg,w,h] of defs){
  const a=deg*PI/180,ca=cos(a),sa=sin(a),wx=(u,v)=>[x+u*ca-v*sa,y+u*sa+v*ca],loc=(p,q)=>[(p-x)*ca+(q-y)*sa,-(p-x)*sa+(q-y)*ca]
  const g=new T.Group();g.position.set(x,z,-y);g.rotation.y=a;scene.add(g)
  const n=ceil((h-.1)/PITCH),m=max(3,Math.round(w/.42)),rows=new T.InstancedMesh(slat,skin,n),links=new T.InstancedMesh(link,skin,m+1)
  const q=[[w,.09,.05,0,.05,0x8d9694],[w,.035,.06,0,.0175,0xe0b83a]].map(([a,b,c,u,v,k])=>{const o=new T.BoxGeometry(a,b,c);o.translate(u,v,0);return paint(o,k)})
  for(let i=0;i<Math.floor(w/.4);i+=2){const o=new T.BoxGeometry(.2,.037,.064);o.translate(-w/2+.2+i*.4,.0175,0);q.push(paint(o,0x33393a))}
  const foot=new T.Mesh(mergeGeometries(q),skin);foot.castShadow=true
  for(const o of [rows,links]){o.frustumCulled=false;g.add(o)}g.add(foot)
  const G={x,y,z,w,h,a,g,n,m,rows,links,foot,wx,loc,open:0,to:0,away:0,dyn:{p:[[-w/2,-.07],[w/2,-.07],[w/2,.07],[-w/2,.07]].map(p=>wx(...p)),on:true,what:'grille'}};list.push(G);lay(G)
 }
 block.dyn.push(...list.map(G=>G.dyn))
 function lay(G){
  const up=G.open*(G.h-.06);let k=0
  for(let i=0;i<G.n;i++){const y=.1+(i+.5)*PITCH+up;if(y>G.h)break;tmp.position.set(0,y,0);tmp.rotation.set(0,0,0);tmp.scale.set(G.w,1,1);tmp.updateMatrix();G.rows.setMatrixAt(k++,tmp.matrix)}
  G.rows.count=k;G.rows.instanceMatrix.needsUpdate=true
  for(let i=0;i<=G.m;i++){tmp.position.set((i/G.m-.5)*(G.w-.06),G.h,0);tmp.scale.set(1,max(.001,G.h-up-.08),1);tmp.updateMatrix();G.links.setMatrixAt(i,tmp.matrix)}
  G.links.instanceMatrix.needsUpdate=true;G.foot.position.y=up
 }
 return {list,
  /** the grille somebody at x,y,h can reach */
  near(x,y,h=0){return list.find(G=>{const [u,v]=G.loc(x,y);return abs(u)<G.w/2+.5&&abs(v)<2.3&&abs(h-G.z)<1.3})||null},
  toggle(G,x,y){if(G.to){const [u,v]=G.loc(x,y);if(abs(v)<.75&&abs(u)<G.w/2+.4)return 'under';G.to=0}else G.to=1;G.away=0;sound.roll?.(G.to);return G.to?'up':'down'},
  update(dt,p){
   for(const G of list){
    const d=hypot(p.x-G.x,p.y-G.y);G.g.visible=d<(mobile?70:130)&&!p.far
    const [u,v]=G.loc(p.x,p.y),under=abs(v)<.75&&abs(u)<G.w/2+.4
    if(G.to&&d>14){if((G.away+=dt)>4)G.to=0}else G.away=0          // comes down by itself once everybody has left
    if(G.open===G.to||!G.to&&under&&d<4)continue
    const was=G.open;G.open=G.to>was?min(1,was+dt/1.5):max(0,was-dt/1.9);lay(G);G.dyn.on=G.open<.72
    if(G.open===G.to&&d<14)sound.stop?.(G.to)
   }}}
}
