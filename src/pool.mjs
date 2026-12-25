// Swimming pools: a thin clear surface over real tiles (surface.mjs, kind 41, draws those and what the water does to them). It takes the rings of a swimmer,
// the drops of the rain and a mirror image of the halls round it.
import * as T from 'three'
import {air,ECHO} from './air.mjs'
const VS='varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}'
const FS=`varying vec3 vW;uniform vec3 sun;uniform vec3 sunC;uniform vec3 fogC;uniform float fogD;uniform float uTime;uniform float uWet;uniform float uDay;uniform float uLamps;uniform vec3 uLow;uniform vec3 uHigh;uniform sampler2D uSky;uniform vec4 ring[8];
${ECHO}
float h21(vec2 p){vec3 a=fract(mod(p,977.).xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
vec2 dn(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.-15.)+10.),v=30.*f*f*(f*(f-2.)+1.);float a=h21(i),b=h21(i+vec2(1.,0.)),c=h21(i+vec2(0.,1.)),d=h21(i+vec2(1.,1.)),k=a-b-c+d;return v*(vec2(b-a,c-a)+k*u.yx);}
vec3 heaven(vec3 v){return texture2D(uSky,vec2(atan(v.z,v.x)*.15915494+.5,asin(clamp(v.y,-1.,1.))*.31830989+.5)).rgb;}
void main(){vec3 V=vW-cameraPosition;float D=length(V);V/=D;vec2 p=vW.xz;float t=uTime,px=max(length(dFdx(p)),length(dFdy(p)));
 vec2 s=.030*(1.-smoothstep(.35,1.1,px*.9))*dn(p*mat2(.80,-.38,.38,.80)-vec2(t*.40,-t*.32))+.024*(1.-smoothstep(.35,1.1,px*2.2))*dn(p*mat2(1.8,1.2,-1.2,1.8)+vec2(-t*.8,t*.66)+41.)+.013*(1.-smoothstep(.35,1.1,px*5.))*dn(p*mat2(4.6,-2.2,2.2,4.6)+vec2(t*1.6,t*1.3)+73.);
 for(int i=0;i<8;i++){vec4 r=ring[i];if(r.w<.01)continue;vec2 q=p-r.xy;float d=length(q),x=d-r.z*1.25;if(abs(x)<1.8)s+=q/max(d,.05)*sin(x*8.5)*exp(-abs(x)*2.2)*r.w*exp(-r.z*.75)/(1.+d*.35);}
 if(uWet>.5&&D<26.)for(int i=0;i<2;i++){vec2 c=p/.47+float(i)*vec2(.5,.31),id=floor(c)+float(i)*53.,o=(fract(c)-.5)*.47;float h=h21(id),k=fract(t*1.2+h*7.);o-=(vec2(h21(id+3.),h21(id+8.))-.5)*.2;float d=length(o),x=d-k*.2;s+=o/max(d,.01)*sin(clamp(x*70.,-3.14,3.14))*(1.-k)*.22*(1.-smoothstep(12.,26.,D));}
 vec3 N=normalize(vec3(-s.x,1.,-s.y));float c=max(dot(-V,N),0.),F=.022+.90*pow(1.-c,4.8);
 vec3 R=reflect(V,N);R.y=max(R.y,.012);R=normalize(R);vec3 back=uHdr>.5?heaven(R):mix(uLow,uHigh,clamp(R.y*1.6,0.,1.));
 if(uHdr>.5&&F>.035){vec3 Q=normalize(vec3(R.x,max(R.y,.02),R.z));vec4 e=echo(vW,Q);back=mix(back,e.rgb,e.a);}
 float h=.07+.10*pow(1.-c,2.);vec3 own=mix(uLow,uHigh,.45)*vec3(.34,.86,.95)+vec3(.02,.16,.17)*uLamps*.5;
 vec3 col=back*F+own*h*(1.-F);float g=max(dot(R,sun),0.);col+=sunC*(pow(g,2200.)*5.+pow(g,220.)*.10)*(.25+.75*F);
 float A=clamp(F+(1.-F)*h,0.,1.),z=(1.-exp(-fogD*fogD*D*D))*.88;col=mix(col,fogC*A,z);if(uHdr<.5)col=min(col,1.);
 gl_FragColor=vec4(col,A);
 #include <colorspace_fragment>
}`
/** list: data.pools; U: uniforms of the lake (sun, haze and rings are the same) */
export function tanks(list,U){
 const g=new T.Group(),u={};for(const k of ['sun','sunC','fogC','fogD','ring'])u[k]=U[k];for(const k of ['uTime','uWet','uDay','uLamps','uLow','uHigh','uSky','uHdr','uEcho','uPast','uPastVP'])u[k]=air[k]
 const skin=new T.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:true,side:T.DoubleSide,blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor})
 list.slice(0,2).forEach((q,i)=>{const a=q.a*Math.PI/180;air.uTank.value[i].set(q.x,-q.y,q.hx,q.hy);air.uTankR.value[i].set(Math.cos(a),Math.sin(a),q.z,q.bed)
  const b=new T.BufferGeometry(),P=q.p.flatMap(([x,y])=>[x,q.z,-y]);b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setIndex([0,1,2,0,2,3]);b.computeBoundingSphere();const m=new T.Mesh(b,skin);m.renderOrder=-1;m.name='pool';m.matrixAutoUpdate=false;m.raycast=()=>{};g.add(m)})
 return g
}
