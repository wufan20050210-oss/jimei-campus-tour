// Off-campus massing only. The distant skyline is an interpretation of the night photographs.
import * as T from 'three'
import {air} from './air.mjs'
export function horizon(){
 const geom=new T.BoxGeometry(1,1,1),mat=new T.MeshStandardMaterial({roughness:.86,metalness:0})
 mat.onBeforeCompile=s=>{
  s.uniforms.cityLight=air.uLamps
  s.vertexShader='varying vec3 grid;varying vec3 side;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n grid=(position+.5)*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));side=normal;')
  s.fragmentShader='varying vec3 grid; varying vec3 side;uniform float cityLight;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
   if(abs(side.y)<.9){
    vec2 a=vec2(abs(side.x)>.5?grid.z:grid.x,grid.y)/vec2(3.18,3.21);
    vec2 edge=abs(fract(a)-.5),f=max(fwidth(a),vec2(.016));
    vec2 cut=1.-smoothstep(vec2(.19,.15),vec2(.27,.25)+.26*f,edge);
    float k=cut.x*cut.y;
    float row=fract(sin(dot(floor(a),vec2(49.327,77.131)))*21213.55);
    diffuseColor.rgb*=1.-k*.57;
    float l=step(.73,row)*k;
    totalEmissiveRadiance+=cityLight*(mix(vec3(.59,.27,.08),vec3(.43,.64,.82),step(.866,row))*l+vec3(.032,.013,.004)*smoothstep(56.,112.,grid.y));
   }
  `)
 }
 let seed=19;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const mesh=new T.InstancedMesh(geom,mat,410);mesh.name='City_Distant';const tmp=new T.Object3D();let i=0
 function block(x,y,w,d,h,z,c){tmp.scale.set(w,h,d);tmp.position.set(x,z+h*.5,-y);tmp.rotation.y=.18;tmp.updateMatrix();mesh.setMatrixAt(i,tmp.matrix);mesh.setColorAt(i++,new T.Color(c))}
 for(let lane=0;lane<3;lane++)for(let j=0;j<25;j++){
  const x=-584-lane*88-rand()*45,y=-205+j*54+lane*19,h=38+58*rand()+(j===14||j===15?29:0),w=21+rand()*11,d=24+rand()*9
  const color=[0x9c8474,0xc0ae99,0x857973,0x8d959a,0xa09a94][j%5]
  block(x,y,w,d,h,-.6,color);block(x,y,w+1,d+1,1,h-.6,0xb8aa99);block(x,y,w*.8,d*.73,4,h+.4,color);block(x,y,w*.48,d*.35,4,h+4.4,0x7f7970)
 }
 for(let j=0;j<9;j++){
  block(-695,-175+j*175,325,215,6,-7,0x455244)
 }
 mesh.count=i;mesh.computeBoundingSphere();mesh.frustumCulled=true
 return mesh
}
