// Split the original custom FOLK archive into a low-detail pass with the
// shared atlas and a high-detail pass. No re-encoding of geometry or atlas.
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path')
const root=path.join(__dirname,'..'),b=fs.readFileSync(path.join(root,'Folk.glb')),offset=8+b.readUInt32LE(4)
for(const near of [false,true]){
 const h=JSON.parse(b.slice(8,offset)),parts=[]
 let size=0
 const cut=(p,n)=>{const at=size;parts.push(b.slice(offset+p,offset+p+n));size+=n;return at}
 if(!near)cut(...h.jpg);else h.jpg=[0,0]
 for(const e of Object.values(h.people)){
  const m=e.lod[near?0:1]
  for(const [k,n] of Object.entries({p:6,nn:3,u:4,c:4,i:3,w:3,x:0}))m[k]=cut(m[k],k==='x'?m.t*(m.wide?12:6):m.n*n)
  e.lod=[m]
 }
 const head=Buffer.from(JSON.stringify(h)),start=Buffer.from(b.slice(0,8))
 start.writeUInt32LE(head.length,4)
 const out=zlib.gzipSync(Buffer.concat([start,head,...parts]),{level:9}),name=near?'people-detail.bin':'people-start.bin'
 fs.writeFileSync(path.join(root,name),out);console.log(name,out.length)
}
