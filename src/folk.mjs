// The sculpted people (folkkit.py): unpacks Folk.glb – our own small format, one sheet of colour and for each person two bodies, near and far.
import * as T from 'three'
const {max,min,sqrt}=Math
export const FOLK={people:{},image:null,W:0,H:0}
export async function unpackFolk(buf,detail=false){
 const v=new DataView(buf);if(v.getUint32(0,false)!==0x464f4c4b)throw Error('Folk');const n=v.getUint32(4,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),o=8+n,A=(K,p,c)=>new K(buf.slice(o+p,o+p+c*K.BYTES_PER_ELEMENT))
 if(!detail){const [p,l]=head.jpg,url=URL.createObjectURL(new Blob([new Uint8Array(buf,o+p,l)],{type:'image/jpeg'})),im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=url});URL.revokeObjectURL(url);FOLK.image=im;[FOLK.W,FOLK.H]=head.sheet}
 for(const [k,e] of Object.entries(head.people)){e.lod=e.lod.map(m=>{const N=m.n,q=A(Uint16Array,m.p,N*3),P=new Float32Array(N*3),d=[0,1,2].map(i=>(m.hi[i]-m.lo[i])/65535);for(let i=0;i<N*3;i++)P[i]=m.lo[i%3]+q[i]*d[i%3]
  return {N,P,n:A(Int8Array,m.nn,N*3),u:A(Uint16Array,m.u,N*2),c:A(Uint8Array,m.c,N*4),i:A(Uint8Array,m.i,N*3),w:A(Uint8Array,m.w,N*3),x:A(m.wide?Uint32Array:Uint16Array,m.x,m.t*3)}});if(detail)FOLK.people[k].lod[0]=e.lod[0]
  else{if(e.lod.length===1)e.lod.push(e.lod[0]);FOLK.people[k]=e}}
 if(detail)FOLK.revision=1
 return FOLK}
/** a body as the crowd draws it; hair = its colour, place(kind,u,v) = where on the common sheet */
export function folkBody(k,far,hair,place){
 const m=FOLK.people[k].lod[far?1:0],{N}=m,C=new Float32Array(N*3),U=new Float32Array(N*2),I=new Uint16Array(N*4),W=new Float32Array(N*4),h=new T.Color(hair)
 for(let i=0;i<N;i++){const t=m.c[i*4+3],r=m.c[i*4]/255,g=m.c[i*4+1]/255,b=m.c[i*4+2]/255;if(t===2){C[i*3]=h.r*r*1.7;C[i*3+1]=h.g*g*1.7;C[i*3+2]=h.b*b*1.7}else{C[i*3]=r*r;C[i*3+1]=g*g;C[i*3+2]=b*b}
  const q=place(t,m.u[i*2]/65535,m.u[i*2+1]/65535);U[i*2]=q[0];U[i*2+1]=q[1];for(let j=0;j<3;j++){I[i*4+j]=m.i[i*3+j];W[i*4+j]=m.w[i*3+j]/255}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(m.P,3));g.setAttribute('normal',new T.BufferAttribute(m.n,3,true));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('skinIndex',new T.BufferAttribute(I,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4));g.setIndex(new T.BufferAttribute(m.x,1));return g}
