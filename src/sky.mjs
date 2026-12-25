// The sky, painted into a panorama: gradient, sun or moon, clouds, a few stars. It is painted again only while the weather or the hour changes.
import * as T from 'three'
import {air} from './air.mjs'
export function heavens(gl,mobile){
 const w=mobile?1024:2048,make=n=>{const r=new T.WebGLRenderTarget(n,n/2,{depthBuffer:false,colorSpace:T.SRGBColorSpace,generateMipmaps:false});r.texture.wrapS=T.RepeatWrapping;return r},rt=make(w),c=()=>({value:new T.Color()}),f=()=>({value:0})
 const U={s0:c(),s1:c(),s2:c(),glow:c(),cl:c(),cd:c(),sun:{value:new T.Vector3(0,1,0)},glowK:f(),cloud:f(),stars:f(),moon:f()}
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:U,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform vec3 s0;uniform vec3 s1;uniform vec3 s2;uniform vec3 glow;uniform vec3 cl;uniform vec3 cd;uniform vec3 sun;uniform float glowK;uniform float cloud;uniform float stars;uniform float moon;
float h(vec2 p){p=mod(floor(p+.5),977.);vec3 a=fract(floor(p.xyx+.5)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<6;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
void main(){float th=(u.x-.5)*6.2831853,ph=(u.y-.5)*3.14159265;vec3 d=vec3(cos(ph)*cos(th),sin(ph),cos(ph)*sin(th));
 float y=max(d.y,0.);vec3 c=mix(s0,s1,smoothstep(0.,.17,y));c=mix(c,s2,smoothstep(.11,.75,y));
 float g=max(dot(d,sun),0.),low=1.-smoothstep(.05,.5,sun.y);c+=glow*glowK*(.10*pow(g,8.)+.22*pow(g,60.));c=mix(c,glow,low*glowK*.22*pow(g,3.)*(1.-smoothstep(0.,.45,y)));
 if(stars>.01){vec2 q=vec2(th*24.,ph*26.),id=floor(q),o=fract(q)-.5;float r=h(id+11.);vec2 k=o-(vec2(h(id+3.),h(id+7.))-.5)*.7;k.x*=cos(ph);float s=step(.93,r)*(1.-smoothstep(.012,.035+.045*h(id+5.),length(k)));c+=stars*s*smoothstep(.03,.22,y)*(.45+.55*h(id+2.))*vec3(.86,.92,1.);}
 if(moon>.01){float a=acos(clamp(g,0.,1.));vec3 e=normalize(cross(sun,vec3(0,1,0)));float t=dot(d-sun,e);c=mix(c,vec3(.95,.96,.90)*(.88+.12*n(vec2(t,d.y-sun.y)*150.)),moon*(1.-smoothstep(.021,.024,a)));c+=moon*vec3(.42,.52,.78)*(.30*exp(-a*16.)+.10*exp(-a*4.));}
 vec2 q=d.xz/(y+.12)*1.15;float big=fbm(q*.55+7.),small=fbm(q*2.3+fbm(q*1.3)*1.4),thick=max(0.,cloud-1.);float a=smoothstep(.70-.46*cloud-.5*thick,.97-.46*cloud,small*.62+big*.52)*mix(smoothstep(.02,.2,y),1.,min(1.,thick*2.));
 float lit=fbm(q*2.3+vec2(-.22,.16)+fbm(q*1.3)*1.4);vec3 k=mix(cd,cl,clamp(.62+(small-lit)*2.4,0.,1.));k=mix(k,glow,low*glowK*.16*pow(g,2.));c=mix(c,k,a*mix(.86,.62,min(1.,thick*2.))*mix(smoothstep(-.02,.14,y),1.,0.));
 float amber=low*smoothstep(1.85,2.45,glowK);
 c=mix(c,mix(vec3(.23,.23,.33),vec3(.50,.34,.42),lit),amber*smoothstep(.028,.135,y)*(.72+.28*small));
 c+=(h(u*vec2(911.,577.))-.5)/255.;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`})
 // painted values are what should be seen: hand them over as linear numbers
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('gl_FragColor=vec4(c,1.);','gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(2.2)),1.);')}
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),q=new T.Mesh(new T.PlaneGeometry(2,2),m);q.frustumCulled=false;sc.add(q)
 const soft=make(mobile?384:640)
 // hung round the lens; a background texture would be turned into a cube once and never again
 const show={value:rt.texture},dome=new T.Mesh(new T.BoxGeometry(2,2,2),new T.ShaderMaterial({side:T.BackSide,depthTest:false,depthWrite:false,uniforms:{map:show},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}',fragmentShader:'uniform sampler2D map;varying vec3 d;void main(){vec3 v=normalize(d);gl_FragColor=vec4(texture2D(map,vec2(atan(v.z,v.x)*.15915494+.5,asin(clamp(v.y,-1.,1.))*.31830989+.5)).rgb,1.);\n#include <colorspace_fragment>\n}'}));dome.frustumCulled=false;dome.renderOrder=-999
 return {dome,
  /** full: the lasting picture; otherwise a small one that will do while everything is on the move. Returns the texture to show */
  paint(p,full){
   for(const k in U){const v=p[k];if(v?.isColor)U[k].value.copy(v).convertLinearToSRGB();else if(v?.isVector3)U[k].value.copy(v);else U[k].value=v??0}
   const to=full?rt:soft,old=gl.getRenderTarget(),auto=gl.autoClear;gl.setRenderTarget(to);gl.autoClear=true;gl.render(sc,cam);gl.setRenderTarget(old);gl.autoClear=auto;show.value=to.texture;air.uSky.value=to.texture}}
}
