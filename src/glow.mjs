// From the scene to the screen. The scene is drawn into a picture that knows more than white: what shines brighter spreads into a glow, the brightest
// spots roll off softly instead of tearing out. A copy of the last frame with its distances stays behind; the lake and wet ground look into it for their mirror images.
import * as T from 'three'
import {air} from './air.mjs'
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
export function darkroom(gl,mobile){
 if(!gl.extensions.has('EXT_color_buffer_float')&&!gl.extensions.has('EXT_color_buffer_half_float'))return null
 const pic=(o={})=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,...o})
 const main=pic({depthBuffer:true,samples:mobile?2:4,depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)}),past=pic({minFilter:T.NearestFilter,magFilter:T.NearestFilter}),N=mobile?4:5,glow=Array.from({length:N},()=>pic())
 const mat=(fs,u,o={})=>new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,vertexShader:VS,fragmentShader:'varying vec2 u;'+fs,uniforms:u,...o}),v2=()=>({value:new T.Vector2()}),tx=()=>({value:null}),f=v=>({value:v})
 const LOOK=`vec3 look(vec2 v){vec3 c=texture2D(map,v).rgb;if(thin>.5){c*=c;c/=max(1.-max(c.r,max(c.g,c.b)),.004);}return c;}`
 const keep=mat(`uniform sampler2D map;uniform float thin;${LOOK}uniform sampler2D deep;uniform vec2 nf;void main(){float z=texture2D(deep,u).r*2.-1.,d=2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));gl_FragColor=vec4(min(look(u),vec3(6.)),d);}`,{map:tx(),thin:f(0),deep:tx(),nf:v2()})
 // contact shadows: how much of the half space over a spot is taken by what stands close to it. Half size, turned per pixel, then smoothed along equal depth
 const DEEP=`uniform sampler2D deep;uniform vec2 nf;float Z(vec2 v){float z=texture2D(deep,v).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`
 const shut=mat(DEEP+`uniform vec2 inv;uniform vec2 px;uniform float foc;vec3 P(vec2 v){vec2 R=vec2(textureSize(deep,0));v=(floor(v*R)+.5)/R;float z=Z(v);return vec3((v*2.-1.)*inv*z,z);}
void main(){vec3 p=P(u);if(p.z>150.){gl_FragColor=vec4(1.,p.z,0.,1.);return;}
 vec3 a=P(u+vec2(px.x,0.))-p,b=p-P(u-vec2(px.x,0.)),c=P(u+vec2(0.,px.y))-p,d=p-P(u-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(dot(n,p)>0.)n=-n;
 float R=max(.85,p.z*.045),r=min(R*foc/p.z,110.),s=0.,w=6.2831853*fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))),R2=R*R,lo=.012+p.z*.0022;
 for(int i=0;i<12;i++){float t=(float(i)+.5)/12.,g=t*43.98+w;vec3 v=P(u+vec2(cos(g),sin(g))*t*r*px)-p;float vv=dot(v,v),f=max(R2-vv,0.);s+=f*f*f*max((dot(v,n)-lo)/(vv+.01*R2),0.);}
 gl_FragColor=vec4(clamp(1.-s*5.*R/(R2*R2*R2*12.),0.,1.),p.z,0.,1.);}`,{deep:tx(),nf:v2(),inv:v2(),px:v2(),foc:f(500)})
 const calm=mat(`uniform sampler2D map;uniform vec2 px;void main(){vec4 q=texture2D(map,u);float s=q.r*2.,k=2.;for(int i=-5;i<=5;i++){if(i==0)continue;vec4 o=texture2D(map,u+px*float(i));float w=max(0.,1.-abs(o.g-q.g)*8./(1.+q.g*.35))*(1.-abs(float(i))*.13);s+=o.r*w;k+=w;}gl_FragColor=vec4(s/k,q.g,0.,1.);}`,{map:tx(),px:v2()})
 const occ=[pic(),pic()]
 // what is bright enough to spread; bright single dots count less, so that nothing flickers
 const pick=mat(`uniform sampler2D map;uniform float thin;${LOOK}uniform vec2 px;uniform float from;vec4 g(vec2 o){vec3 c=min(look(u+o*px),vec3(5.));float l=max(c.r,max(c.g,c.b)),k=max(0.,l-from);k=k*k/(k+.35);return vec4(c*k/max(l,1e-3),1.)/(1.+l*.7);}
void main(){vec4 s=g(vec2(-1.,-1.))+g(vec2(1.,-1.))+g(vec2(-1.,1.))+g(vec2(1.,1.));gl_FragColor=vec4(s.rgb/s.w,1.);}`,{map:tx(),thin:f(0),px:v2(),from:f(.8)})
 const down=mat(`uniform sampler2D map;uniform vec2 px;void main(){vec3 s=texture2D(map,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=texture2D(map,u+o*px).rgb;}gl_FragColor=vec4(s/8.,1.);}`,{map:tx(),px:v2()})
 const up=mat(`uniform sampler2D map;uniform vec2 px;uniform float k;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);s+=texture2D(map,u+o*px*.5).rgb*2.;}s+=texture2D(map,u+vec2(px.x,0.)).rgb+texture2D(map,u-vec2(px.x,0.)).rgb+texture2D(map,u+vec2(0.,px.y)).rgb+texture2D(map,u-vec2(0.,px.y)).rgb;gl_FragColor=vec4(s/12.*k,1.);}`,{map:tx(),px:v2(),k:f(1)},{blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendEquation:T.AddEquation,transparent:true})
 const show=mat(`uniform sampler2D map;uniform float thin;${LOOK}uniform sampler2D glow;uniform float k;uniform float night;uniform float asp;uniform vec3 crisp;uniform sampler2D occ;uniform float ink;uniform float tone;
void main(){vec3 c=max(look(u),0.);if(crisp.z>.01){vec3 a=look(u+vec2(crisp.x,0.))+look(u-vec2(crisp.x,0.))+look(u+vec2(0.,crisp.y))+look(u-vec2(0.,crisp.y));c=max(c+clamp((c-a*.25)*crisp.z,-.08,.08),0.);}
 if(ink>.01){vec4 o=texture2D(occ,u);float a=1.-(1.-o.r)*ink*exp(-o.g*.011);c*=mix(vec3(a),vec3(1.),.10+.60*smoothstep(.75,1.5,max(c.r,max(c.g,c.b))));}
 if(tone>.01){float l=dot(c,vec3(.2126,.7152,.0722));vec3 d=mix(vec3(l),c,.955);
  d.g-=.13*max(0.,d.g-max(d.r,d.b));
  d=.21*pow(max(d,0.)/.21,vec3(1.09));
  d+=vec3(.002,.004,.007)*(1.-smoothstep(.01,.18,l));
  c=mix(c,d,tone*(1.-smoothstep(.38,.92,l)));}
 if(k>.001)c+=texture2D(glow,u).rgb*k;
 vec3 s=c;s=mix(s,.74+.42*(1.-exp(-(s-.74)/.42)),step(.74,s));c=s;float over=max(0.,max(c.r,max(c.g,c.b))-1.);c=mix(c,vec3(1.),min(1.,over*1.6));
 vec2 q=(u-.5)*vec2(asp,1.);c*=1.-night*.30*smoothstep(.35,1.15,length(q));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;
}`,{map:tx(),thin:f(0),glow:tx(),k:f(0),night:f(0),asp:f(1.6),crisp:{value:new T.Vector3()},occ:tx(),ink:f(0),tone:f(1)})
 // Each picture is taken a fraction of a pixel aside of the last one and laid over what the earlier ones showed at the same spot of the campus. The sum has more
 // points than any single picture: a drawing at half the resolution fills up to the full resolution of the screen within a few frames, and thin bright things
 // (eaves, sills, far lamps) become an even line instead of jumping on and off. What no longer fits its neighbours is not carried on.
 const calmer=mat(`uniform sampler2D map;uniform sampler2D old;uniform sampler2D deep;uniform vec2 px;uniform vec2 po;uniform vec2 jit;uniform float tight;uniform float seed;uniform mat4 back;uniform float on;
vec3 T(vec3 c){return c/(1.+max(c.r,max(c.g,c.b)));}
void put(vec3 c){gl_FragColor=vec4(sqrt(clamp(c,0.,1.))+(fract(52.9829189*fract(dot(gl_FragCoord.xy+seed,vec2(.06711056,.00583715))))-.5)/1023.,1.);}
void main(){vec2 s0=u/px-jit,f=floor(s0)+.5,d0=s0-f;vec3 m=vec3(0.),q2=vec3(0.),fine=vec3(0.),wide=vec3(0.);float wf=1e-5,ww=0.,wm=0.,z=2.,al=1.;vec2 near=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 o=vec2(float(i),float(j)),v=(f+o)*px;vec4 h=texture2D(map,v);vec3 q=T(max(min(h.rgb,vec3(40.)),0.));vec2 e=o-d0;float r=dot(e,e),w=exp(-r*tight),b=exp(-r*1.9);
  fine+=q*w;wf+=w;wm=max(wm,w);wide+=q*b;ww+=b;m+=q;q2+=q*q;al=min(al,h.a);if((i+j)%2==0){float d=texture2D(deep,v).r;if(d<z){z=d;near=(o-d0)*px;}}}
 wide/=ww;fine/=wf;if(on<.5){put(wide);return;}
 m/=9.;vec3 s=sqrt(max(q2/9.-m*m,0.))*1.25+.004;
 vec4 q=back*vec4(vec3(u+near,z)*2.-1.,1.);vec2 v=q.xy/q.w*.5+.5-near;if(q.w<=0.||v.x<0.||v.y<0.||v.x>1.||v.y>1.){put(wide);return;}
 // the old picture, read sharply
 vec2 g=v/po,f0=floor(g-.5)+.5,t=g-f0,w0=t*(-.5+t*(1.-.5*t)),w1=1.+t*t*(-2.5+1.5*t),w2=t*(.5+t*(2.-1.5*t)),w3=t*t*(-.5+.5*t),w=w1+w2,t0=(f0-1.)*po,t3=(f0+2.)*po,t1=(f0+w2/w)*po;
 vec4 l=vec4(texture2D(old,vec2(t1.x,t0.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(old,vec2(t0.x,t1.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(old,t1).rgb,1.)*w.x*w.y+vec4(texture2D(old,vec2(t3.x,t1.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(old,vec2(t1.x,t3.y)).rgb,1.)*w.x*w3.y;
 vec3 e=clamp(l.rgb/l.a,0.,1.);e*=e;
 vec3 d=e-m,r=abs(d)/s;float far=max(r.r,max(r.g,r.b)),lost=0.;if(far>1.){e=m+d/far;lost=clamp((far-1.)*.5,0.,1.);}
 float speed=length((v-u)/po),k=mix(.10,.20,clamp(speed/18.,0.,1.));k=mix(1.,k,clamp(al,0.,1.));vec3 c=mix(fine,wide,max(lost*.7,smoothstep(.35,1.,k)));k=max(k*mix(wm,1.,smoothstep(.35,1.,k)),lost*.12);
 put(mix(e,c,k));}`,{map:tx(),old:tx(),deep:tx(),px:v2(),po:v2(),jit:v2(),tight:f(2.3),seed:f(0),back:{value:new T.Matrix4()},on:f(0)})
 const thin={type:'UNSIGNED_INT_2_10_10_10_REV',internalFormat:'RGB10_A2'},film=[pic(thin),pic(thin)],was_=new T.Matrix4(),cur_=new T.Matrix4(),at_=new T.Vector3(9e9,0,0),now_=new T.Vector3();let turn=0,valid=0
 const radical=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r},HALTON=Array.from({length:32},(_,i)=>[radical(i+1,2)-.5,radical(i+1,3)-.5])
 const sc=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1),quad=new T.Mesh(new T.PlaneGeometry(2,2),show);quad.frustumCulled=false;sc.add(quad)
 const pass=(m,to)=>{quad.material=m;gl.setRenderTarget(to);gl.render(sc,cam)},size=new T.Vector2(),VP=new T.Matrix4();let W=0,H=0,fresh=0,was=1
 const fit=()=>{gl.getDrawingBufferSize(size);if(size.x===W&&size.y===H&&was===api.scale)return;W=size.x;H=size.y;was=api.scale;const w=Math.round(W*was),h=Math.round(H*was),half=was<.75?.75:.5,b=1.25/gl.getPixelRatio();main.setSize(w,h);past.setSize(w*half|0,h*half|0);if(film[0].width!==W||film[0].height!==H){for(const q of film)q.setSize(W,H);valid=0;glow.forEach((g,i)=>g.setSize(Math.max(2,W*b>>(i+2)),Math.max(2,H*b>>(i+2))))}for(const o of occ)o.setSize(w*half|0,h*half|0);air.uFine.value=1-(1-was)*.85;fresh=0}
 const api={on:true,main,past,strength:1,
  /** contact shadows: 0 off */
  ink:mobile?0:.74,inked:mobile?0:.74,tone:1,
  /** inner resolution: given back step by step where the machine cannot keep up; the edges stay smooth and a little sharpening hides the rest */
  scale:1,
  /** successive pictures are added up */
  steady:true,
  target(){fit();return main},
  /** night 0…1 */
  draw(scene,camera,night=0){
   fit();air.uHdr.value=1;air.uEcho.value=fresh>1?1:0;air.uPast.value=past.texture;gl.setRenderTarget(main);const E=camera.projectionMatrix.elements,[jx,jy]=HALTON[turn%(was<.75?32:16)],e8=E[8],e9=E[9];if(api.steady){E[8]+=2*jx/main.width;E[9]+=2*jy/main.height}gl.render(scene,camera);E[8]=e8;E[9]=e9
   cur_.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);now_.setFromMatrixPosition(camera.matrixWorld);let pic_=main
   const auto=gl.autoClear;gl.autoClear=false
   if(api.steady){const c=calmer.uniforms,to=film[turn&1];if(now_.distanceTo(at_)>4)valid=0;c.map.value=main.texture;c.old.value=film[1-(turn&1)].texture;c.deep.value=main.depthTexture;c.px.value.set(1/main.width,1/main.height);c.po.value.set(1/W,1/H);c.jit.value.set(jx,jy);c.seed.value=turn%16*5.588;c.tight.value=2.3/Math.max(.3,was*was);c.back.value.copy(cur_).invert().premultiply(was_);c.on.value=valid;pass(calmer,to);valid=1;pic_=to}else valid=0
   {const t=pic_===main?0:1;keep.uniforms.thin.value=pick.uniforms.thin.value=show.uniforms.thin.value=t}turn++;was_.copy(cur_);at_.copy(now_)
   keep.uniforms.map.value=pic_.texture;keep.uniforms.deep.value=main.depthTexture;keep.uniforms.nf.value.set(camera.near,camera.far);pass(keep,past);air.uPastVP.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);fresh++
   if(api.ink>.01||api.inked>.01){const a=shut.uniforms,w=occ[0].width,h=occ[0].height,e=camera.projectionMatrix.elements;a.deep.value=main.depthTexture;a.nf.value.set(camera.near,camera.far);a.inv.value.set(1/e[0],1/e[5]);a.px.value.set(1/w,1/h);a.foc.value=e[5]*h/2;pass(shut,occ[0]);const b=calm.uniforms;b.map.value=occ[0].texture;b.px.value.set(1/w,0);pass(calm,occ[1]);b.map.value=occ[1].texture;b.px.value.set(0,1/h);pass(calm,occ[0]);show.uniforms.occ.value=occ[0].texture}
   api.inked+=(api.ink-api.inked)*.06;show.uniforms.ink.value=api.inked*(1-.45*night);show.uniforms.tone.value=api.tone*(1-night)
   const k=night*api.strength
   if(k>.002){let s=pic_;glow.forEach((g,i)=>{const m=i?down:pick;m.uniforms.map.value=s.texture;m.uniforms.px.value.set(1/s.width,1/s.height);pass(m,g);s=g});for(let i=N-1;i>0;i--){up.uniforms.map.value=glow[i].texture;up.uniforms.px.value.set(1/glow[i].width,1/glow[i].height);up.uniforms.k.value=.86;pass(up,glow[i-1])}}
   Object.assign(show.uniforms.map,{value:pic_.texture});show.uniforms.glow.value=glow[0].texture;show.uniforms.k.value=k*.34;show.uniforms.night.value=night;show.uniforms.asp.value=W/H;show.uniforms.crisp.value.set(1/pic_.width,1/pic_.height,api.steady?(was<.75?.55:.38):was<.99?.55:0);pass(show,null);gl.autoClear=auto},
  /** straight to the screen, as before */
  plain(scene,camera){valid=0;air.uHdr.value=0;air.uEcho.value=0;fresh=0;gl.setRenderTarget(null);gl.render(scene,camera)}}
 return api
}
