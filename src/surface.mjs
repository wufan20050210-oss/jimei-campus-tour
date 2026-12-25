// What walls are made of: brick courses, rough stone blocks, roof tiles, paving slabs, window glass. Drawn in the shader, no textures.
import * as T from 'three'
import {AIR,ECHO,LAMP,air,lay} from './air.mjs'
const KIND={brick:1,brick2:1,brick3:1,base:2,pillar:6,tile:3,roof:3,white:0,wtile:4,granite:24,paving:22,glass:7,dglass:7,road:20,asphalt:20,concrete:6,cap:6,stone:6,kerbstone:6,lane:21,setts:23,slab:22,slabdark:22,slabc:29,gallery:30,dormslab:24,paver:25,zigzag:26,bay:27,iron:6,ironlid:6,linework:6,track:33,avenue:8.3,far:4.7,border:4.7,pavebrick:28,paveplain:22,grass:11.3,turf:11,turf2:11,brick4:1,ashlar:13,salmon:29,brickT:1,hedge:14.3,hedge2:14.3,hedgered:14,hedgegold:14.3,hedgewine:14.3,gold:18,sign:18,signgold:18,lampglow:18,water:19,pool:19,pooldeep:19,boxdark:14,conifer:14,palm:.3,palm2:.3,boards:31,bronze:17,carved:6,brickP:1,brickR:1,strip:1,terra:4,mtile:3,dtile:3,granW:13,granS:13,trimS:6,trimW:6,trimC:6,stoneW:6,stoneC:13,plaster:6,whtile:4,creamW:6,flat:6,mroof:3,gglass:7,sand:4,sandlite:6,gatestone:6.2,granpale:24,granband:24,caporange:6,capblue:6,...Object.fromEntries([0,1,2,3,4,5,6,7].flatMap(i=>[['town'+i,35],['troof'+i,36]])),tank:36.1,lot:36.2,outwalk:36.4,roadline:36.6,pondw:36.8,froof:6.4,plazagrid:37,crazy:38,roofbeige:39,roofblue:40,glassroof:7,granB:13,eavedark:6,ctile:3,bougain:14,redpath:28,stairred:13,roadyellow:36.6,pooltilew:41,pooltile:42,pooltiled:42,gutter:43,granitegrid:44,bathtile:45,rustroof:46,courtblue:33,courtnavy:33,courtolive:33,courtlime:33,courtgrey:33,courtgreen:33,courtdeep:33,courtred:33,courtcream:33,courtteal:33,standstone:6,flatdark:6,tar:6,tarpale:22,rooftile:28,slatwall:47,turqsheet:48,decktan:42,copetile:42,agedconc:6,emblemred:18,emblemwhite:18,maroon:18,casewin:7,sandwich:6.4,flatgrey:6.4,brickO:1,glassteal:7,screed:15.3,blueblind:7,whiteroof:6.4,trunkred:.3,boulder:6,band:1}
/** a hundred on top: floodlit after dark */
export const kindOf=name=>{const [,n,d,o,f]=name.replace(/^(MAT|GND|VEG)_/,'').replace(/\.\d+$/,'').match(/^(.*?)(?:~(\d+)(?:~(\d+))?)?(_f)?$/);return (KIND[n]||0)+(d?(+d*64+(+o||0))/12800:0)+(f?100:0)}
const HOLES=16   // open at a time: the ones nearest to the camera, see damage.mjs
export const holes={list:Array.from({length:HOLES},()=>new T.Vector4(0,-999,0,0)),dir:Array.from({length:HOLES},()=>new T.Vector3(0,0,1)),seed:new Array(HOLES).fill(0),open:new Array(HOLES).fill(0)}
const BROKEN=`uniform vec4 uHole[${HOLES}];uniform vec3 uDir[${HOLES}];uniform float uSeed[${HOLES}];uniform float uOpen[${HOLES}];
// 0 = untouched, 1 = black edge, 2 = gone
uniform vec4 uCut;uniform vec4 uCutS;
bool cut(vec3 p){if(uCutS.w<.5)return false;vec2 d=p.xz-uCut.xy,q=vec2(d.x*uCut.z+d.y*uCut.w,-d.x*uCut.w+d.y*uCut.z);return abs(q.x)<uCutS.x&&abs(q.y)<uCutS.y&&p.y>uCutS.z;}
uniform float uBusy;
float broken(vec3 p){if(uBusy<.5)return 0.;if(cut(p))return 2.;float w=0.;for(int i=0;i<${HOLES};i++){if(uOpen[i]<.5)continue;vec3 n=uDir[i],q=p-uHole[i].xyz;float r=uHole[i].w;if(dot(q,q)>r*r*6.)continue;float a=dot(q,n);if(a<-(uOpen[i]>1.5?1.35:clamp(.3+.32*r,.62,1.5))||a>1.1+.2*r)continue;
 vec3 u=normalize(cross(abs(n.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),n)),v=cross(n,u);float x=dot(q,u),y=dot(q,v),t=atan(y,x),s=uSeed[i],e=r*(.88+.09*sin(3.*t+s)+.06*sin(5.*t+2.3*s)+.045*sin(11.*t+1.7*s)),d=length(vec2(x,y));if(d<e)return 2.;w=max(w,1.-smoothstep(e,e*1.9,d*(1.+.08*sin(9.*t+s))));}return w;}
`
// at: leaves and trunks, always; wall: buildings, only while something narrow hides the frog
export const see={at:{value:new T.Vector4(0,0,0,0)},wall:{value:new T.Vector4(0,0,0,0)}}
export const lens={value:new T.Vector4(0,0,0,0)}   // x: radius round the camera inside which everything thins out, y: height up to which the ground stays
export const SIEVE=`uniform vec4 uSee;uniform vec4 uLens;
bool brush(vec3 p,float up){return uLens.x>.05&&!(up>.75&&p.y<uLens.y)&&1.-smoothstep(uLens.x*.6,uLens.x,distance(p,cameraPosition))>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));}
// thins out whatever is in front of the frog, in a cone that opens towards it
bool sieve(vec3 p,float up,float wide){if(brush(p,up))return true;if(uSee.w<.01)return false;vec3 d=uSee.xyz-cameraPosition;float L=length(d);d/=L;vec3 q=p-cameraPosition;float t=dot(q,d);if(t<.03||t>L-.7||(up>.75&&p.y<uSee.y-.45))return false;float r=length(q-d*t)/wide;return (1.-smoothstep(.6,1.,r))*uSee.w>fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));}
`
export const cutout={at:new T.Vector4(0,0,1,0),size:new T.Vector4(1,1,-9,0)}
/** 1 while anything at all is blown open or cut away */
export const busy={value:1}
const wire=s=>{s.uniforms.uBusy=busy;s.uniforms.uSee=see.wall;s.uniforms.uLens=lens;s.uniforms.uCut={value:cutout.at};s.uniforms.uCutS={value:cutout.size};s.uniforms.uHole={value:holes.list};s.uniforms.uDir={value:holes.dir};s.uniforms.uSeed={value:holes.seed};s.uniforms.uOpen={value:holes.open};lay(s)}
const VERT=`attribute float kind;varying float vKind;varying float vFlood;varying vec3 vW;varying vec3 vNw;
`
const FRAG=`varying float vKind;varying float vFlood;varying vec3 vW;varying vec3 vNw;
float h21(vec2 p){vec3 a=fract(mod(p,977.).xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}   // also good for the large numbers of a whole campus
/** small leaves lying over each other: x lightness, yz tilt */
vec3 leaves(vec2 w){vec2 g=floor(w);vec3 o=vec3(-.55,0.,0.);float top=-1.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=g+vec2(float(i),float(j));float r=h21(c),t=h21(c+31.7)*6.2832,z=h21(c+71.3);vec2 d=w-c-vec2(.5)-.42*vec2(r-.5,z-.5)*2.;vec2 e=vec2(d.x*cos(t)+d.y*sin(t),d.y*cos(t)-d.x*sin(t));float m=length(e*vec2(1.25,2.35+1.1*abs(e.x)));if(m<1.&&z>top){top=z;float rib=1.-smoothstep(.0,.10,abs(e.y));o=vec3(-.30+.62*z+.20*rib*(1.-abs(e.x))-.22*m*m,(e.y*1.9+(r-.5)*.8)*vec2(-sin(t),cos(t))+(z-.5)*.5*vec2(cos(t),sin(t)));}}return o;}
float grit(vec2 q,float s,float o){return h21(floor(q/s)+o*11.);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
// share of the pixel covered by a joint of half width w around whole numbers, fading to its average far away
float joint(float x,float w){float d=fwidth(x),a=abs(fract(x-.5)-.5);return mix(1.-smoothstep(w-d*.5,w+d*.5+1e-4,a),2.*w,smoothstep(.35,1.1,d));}
// ---- ground, see pavement.py. The fraction of the kind holds which way the rows run and where the middle of the road is
vec2 tilt=vec2(0.);vec3 bump=vec3(0.);float rough=0.;
vec2 turned(float k,vec2 x,out float off){float e=floor(fract(k)*12800.+.5),d=floor(e/64.);off=(e-d*64.)/64.;float a=d*.01745329,s=sin(a),c=cos(a);return vec2(x.x*c-x.y*s,-x.x*s-x.y*c);}
float seam(float x,float w,float d){float a=abs(fract(x-.5)-.5);return mix(1.-smoothstep(w-d*.5,w+d*.5+1e-4,a),2.*w,smoothstep(.35,1.1,d));}
// rows of stones s, joints w (share of the stone), shift: .5 half a stone per row, 2 at random
void stones(vec2 q,vec2 s,float shift,vec2 w,out vec2 id,out vec2 f,out float near,out float j){vec2 u=q/s,d=fwidth(u);float row=floor(u.y);u.x+=shift>1.?h21(vec2(row,5.)):shift*mod(row,2.);id=vec2(floor(u.x),row);f=fract(u);near=1.-smoothstep(.3,1.,max(d.x,d.y));j=max(seam(u.x,w.x,d.x),seam(u.y,w.y,d.y));}
// wandering dark hairlines, only here and there
float cracks(vec2 q,float d,float share){if(d>.06)return 0.;float v=abs(vn(q*.31+vn(q*1.9)*.32+vn(q*6.)*.05)-.5);return (1.-smoothstep(.0,.0035+d*.35,v))*smoothstep(1.-share,1.-share+.12,vn(q*.045+31.))*(1.-smoothstep(.02,.06,d));}
float web(vec2 q){vec2 l=q+vec2(vn(q*1.9-uTime*.35),vn(q*1.9+21.+uTime*.30))*.85;return pow((1.-abs(2.*vn(l*1.35+uTime*vec2(.28,.17))-1.))*(1.-abs(2.*vn(l*1.75-uTime*vec2(.22,.29)+17.)-1.)),3.6);}
vec3 paved(vec3 c,float k,vec3 p,vec3 n){
 float d=fwidth(p.x)+fwidth(p.y)+fwidth(p.z),fine=1.-smoothstep(.006,.03,d),mid=1.-smoothstep(.03,.16,d);
 if(abs(n.y)<.75){vec2 t=normalize(vec2(-n.z,n.x)+1e-5),q=vec2(dot(p.xz,t),p.y);return k<29.5?c*(1.+mid*(grit(q,.03,0.)-.5)*.09):c;}
 if(k>33.5){ // the bed of the lake: sand, pebbles, weed, seen through moving water, with the net of light that the waves throw on it
  float dep=-.51-p.y;vec2 q=p.xz+(vec2(vn(p.xz*1.3+vec2(uTime*.8,3.)),vn(p.xz*1.3+vec2(9.,-uTime*.7)))-.5)*.20*dep*(1.-smoothstep(.05,.5,d));
  c=mix(vec3(.50,.47,.35),vec3(.31,.33,.25),smoothstep(.25,.8,vn(q*.31)*.7+vn(q*1.1+4.)*.3));c*=1.+mid*(vn(q*vec2(3.,9.)+vn(q*.7)*3.)-.5)*.22+fine*(vn(q*60.)-.5)*.3;
  float at=smoothstep(.40,.66,vn(q*.42+11.)*.6+vn(q*1.3+2.)*.4);if(at>.01&&d<.5)for(int i=0;i<2;i++){float z=i==0?.20:.44;vec2 g=q/z+float(i)*7.3,b=floor(g);for(int n=0;n<4;n++){vec2 o=b+vec2(float(n%2),float(n/2))-step(fract(g),vec2(.5));float r=h21(o+3.),t=6.28*h21(o+9.);if(r>.72)continue;vec2 e=g-o-.5-(vec2(h21(o+1.),h21(o+5.))-.5)*.5;e=vec2(e.x*cos(t)+e.y*sin(t),e.y*cos(t)-e.x*sin(t))*vec2(1.,1.35);float m=length(e)/(.26+.22*r);if(m<1.){vec3 s=mix(vec3(.45,.44,.41),mix(vec3(.60,.52,.41),vec3(.30,.33,.33),h21(o+13.)),.75);c=mix(c,s*(1.12-.55*m*m+.25*(e.x+e.y)),at*(1.-smoothstep(.10,.5,d)));}else c*=1.-.25*at*(1.-smoothstep(1.,1.5,m))*(1.-smoothstep(.1,.5,d));}}
  float weed=smoothstep(.56,.80,vn(q*.17+31.)*.62+vn(q*.7+5.)*.38);c=mix(c,vec3(.13,.21,.06)*(.7+.7*vn(q*vec2(9.,4.)+vec2(uTime*.3,0.))),weed*.5);
  float net=pow(web(p.xz*1.75+vn(p.xz*.4)*1.5),1.15)*(1.-smoothstep(.05,.32,d));c*=mix(1.,mix(.98,.88+1.0*net,1.-smoothstep(.05,.32,d)),uSunny*(1.-.45*smoothstep(1.,1.9,dep)));
  rough=.95;return c;}
 float off,near,j;vec2 id,f,q=turned(k,p.xz,off);float big=vn(p.xz*.21)-.5,small=vn(p.xz*1.1+7.)-.5;rough=.9;
 if(k<21.){ // asphalt: grit, worn and patched here and there
  c*=1.+.10*big+.07*small;c*=1.+fine*((grit(p.xz,.011,0.)-.5)*.34)+mid*((grit(p.xz,.034,9.)-.5)*.15);c+=fine*step(.93,grit(p.xz,.013,3.))*.075;
  c*=1.-.10*smoothstep(.60,.72,vn(p.xz*.09+3.));c*=1.-.34*cracks(p.xz,d,.42);rough=.93;tilt=fine*(vec2(grit(p.xz,.014,0.),grit(p.xz,.014,5.))-.5)*.16;return c;}
 if(k<22.){ // concrete poured in slabs, a joint down the middle of the lane, brushed across, scratched by bicycles
  vec2 u=vec2(q.x/4.6,q.y/8.-off),w=fwidth(u);float s=floor(u.x)+31.*floor(u.y);j=max(seam(u.x,.0016,w.x),seam(u.y,.0009,w.y));
  c*=1.+(h21(vec2(s,3.))-.5)*.10+.11*big+.09*small;float patch_=step(.86,h21(vec2(s,9.)));vec2 b=abs(fract(u)-vec2(.5,step(.5,fract(u.y))*.5+.25));c*=1.+.10*patch_*(1.-smoothstep(.19,.2,b.x))*(1.-smoothstep(.10,.105,b.y));
  c*=1.+fine*((grit(p.xz,.012,0.)-.5)*.12+.07*sin(q.x*190.+3.*vn(q*2.)));c*=1.+mid*.05*sin(q.x*38.+2.*vn(q*.8))*vn(q*.7);
  float w1=abs(vn(vec2(q.x*.5+q.y*.35,q.y*2.6-q.x*.5))-.5);c+=mid*.05*(1.-smoothstep(.0,.02,w1))*smoothstep(.5,.75,vn(q*.6+4.));
  c*=1.-.16*smoothstep(.62,.8,vn(p.xz*.55+11.));c*=1.-.45*cracks(p.xz,d,.36);rough=.88;return c*(1.-.5*j)*(1.-.10*max(seam(u.x,.02,w.x),seam(u.y,.012,w.y)));}
 if(k<23.){ // long granite slabs
  stones(q,vec2(.92,.46),2.,vec2(.0045,.009),id,f,near,j);float h=h21(id),g=h21(id+17.);c*=1.+near*((h-.5)*.17-.13*step(.93,g));c*=mix(vec3(1.),vec3(1.03,.995,.95),near*step(.6,g));
  c*=1.+.07*big+.06*small;c*=1.+fine*(grit(p.xz,.008,0.)-.5)*.20+mid*(grit(p.xz,.03,0.)-.5)*.05;c*=1.-.10*smoothstep(.62,.8,vn(p.xz*.7+2.));rough=.74;tilt=near*(vec2(g,h)-.5)*.035;return c*(1.-.46*j);}
 if(k<24.){ // small square setts with round edges
  stones(q,vec2(.30,.20),.5,vec2(.018,.027),id,f,near,j);float h=h21(id);vec2 e=smoothstep(.0,.16,f)*smoothstep(.0,.16,1.-f);float r=e.x*e.y;c*=1.+near*((h-.5)*.28+.10*(r-.7));c*=mix(vec3(1.),vec3(1.05,.99,.92),near*h21(id+4.));
  c*=1.+.10*big;c*=1.+fine*(grit(p.xz,.01,0.)-.5)*.16;tilt=near*(vec2(h21(id+7.),h)-.5)*.10+near*(.5-f)*(1.-r)*.25;return c*(1.-.55*j);}
 if(k<25.){ // weathered grey slabs of the forecourts
  stones(q,vec2(.62,.31),.5,vec2(.009,.018),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.24;c*=mix(vec3(1.),vec3(1.05,.985,.94),near*step(.5,h21(id+5.)));float old=smoothstep(.42,.72,vn(p.xz*.33)*.7+vn(p.xz*1.9)*.36);
  c*=1.-.20*old;c*=1.+fine*(grit(p.xz,.009,0.)-.5)*.20+mid*(grit(p.xz,.03,0.)-.5)*.06;rough=.8;tilt=near*(vec2(h21(id+2.),h)-.5)*.05;return c*(1.-(.40+.25*old)*j);}
 if(k<28.){bool zz=k>=26.&&k<27.,bay=k>=27.; // concrete blocks: beside the roads, with the yellow zigzag beside the corridor, dark ones in the parking bays
  vec2 s=zz?vec2(.23,.115):bay?vec2(.40,.20):vec2(.20,.10),r=zz?vec2(q.y-off*8.,q.x):q;stones(r,s,.5,bay?vec2(.014,.028):vec2(.02,.04),id,f,near,j);float h=h21(id),old=smoothstep(.45,.75,vn(p.xz*.5)*.7+vn(p.xz*2.7)*.36);
  vec3 t=c;if(zz){float x=mod(r.x+4.,8.)-4.,m=(id.x+.5-.5*mod(id.y,2.))*.23;m=mod(m+4.,8.)-4.;float z=(abs(fract((id.y*.115)/2.9)-.5)*4.-1.)*.72,w=abs(m-z);float y=near*step(w,.14)+(1.-near)*(1.-smoothstep(.1,.35,abs(x-(abs(fract(r.y/2.9)-.5)*4.-1.)*.72)));t=mix(c,vec3(.60,.40,.13),y*.86);}
  t*=1.+near*(h-.5)*.34;t*=mix(vec3(1.),vec3(1.10,.97,.88),near*h21(id+9.));t*=1.-.22*old;t*=1.+fine*(grit(p.xz,.008,0.)-.5)*.22;tilt=near*(vec2(h21(id+3.),h)-.5)*.08;
  return mix(t,t*(bay?vec3(.62,.70,.50):vec3(.60)),j*.8);}
 if(k<29.){ // red clay bricks
  stones(q,vec2(.23,.115),.5,vec2(.02,.04),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.36;c*=mix(vec3(1.),vec3(1.12,.94,.84),near*h21(id+9.));c*=1.+.10*big-.16*smoothstep(.55,.8,vn(p.xz*.8));c*=1.+fine*(grit(p.xz,.008,0.)-.5)*.2;tilt=near*(vec2(h21(id+3.),h)-.5)*.08;return c*(1.-.42*j);}
 if(k<31.&&k>=30.){ // polished brown granite under the gallery
  stones(q,vec2(.8,.4),.5,vec2(.003,.006),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.20;c*=mix(vec3(1.),vec3(1.06,.97,.90),near*step(.5,h21(id+5.)));c*=1.+.08*big+.06*small;c*=1.+fine*(h21(floor(p.xz/.006))-.5)*.16;rough=.34;tilt=near*(vec2(h21(id+2.),h)-.5)*.012;return c*(1.-.4*j);}
 if(k<30.){ // large pale slabs of the gate square
  stones(q,vec2(1.2,.6),.5,vec2(.0035,.007),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.12;c*=mix(vec3(1.),vec3(1.03,.99,.94),near*step(.6,h21(id+5.)));c*=1.+.06*big+.05*small;c*=1.+fine*(grit(p.xz,.008,0.)-.5)*.15+mid*(grit(p.xz,.03,0.)-.5)*.04;c*=1.-.10*smoothstep(.62,.8,vn(p.xz*.6+2.));rough=.7;tilt=near*(vec2(h21(id+2.),h)-.5)*.03;return c*(1.-.45*j);}
 if(k<32.){ // weathered boards across the walk
  float u=q.x/.145,du=fwidth(u),row=floor(u),h=h21(vec2(row,3.)),g=h21(vec2(row,8.));near=1.-smoothstep(.3,1.,du);c*=1.+near*((h-.5)*.36);c*=mix(vec3(1.),vec3(.93,.97,1.03),near*step(.6,g));float v=vn(vec2(q.x*85.,q.y*3.+h*40.));c*=1.+fine*(v-.5)*.42+mid*(vn(vec2(q.x*30.,q.y*1.4+h*9.))-.5)*.14;c*=1.+.10*big;tilt=near*vec2(h-.5,g-.5)*.05;return c*(1.-.72*seam(u,.045,du));}
 // running track and ball courts: granules, bleached and scuffed
 c*=1.+.09*big+.07*small;c*=1.+fine*(grit(p.xz,.007,0.)-.5)*.34+mid*(grit(p.xz,.03,0.)-.5)*.08;c*=1.-.08*smoothstep(.55,.8,vn(p.xz*vec2(.5,.13)+5.));rough=.95;return c;}
// ---- the neighbourhood beyond the fence, see town.py: windows, balconies, shop fronts drawn on plain walls. The fraction of the kind holds style and storeys
float slot(float x,float a,float b,float d){return mix(clamp((min(x+d*.5,b)-max(x-d*.5,a))/max(d,1e-4),0.,1.),b-a,smoothstep(.7,1.6,d));}
void bays(float k,vec3 p,vec3 n,out float st,out float fl,out vec2 id,out vec2 f,out vec2 d){float e=floor((k-35.)*12800.+.5);st=floor(e/64.);fl=e-st*64.;vec2 t=normalize(vec2(-n.z,n.x)+1e-5),g=vec2(dot(p.xz,t)/3.,p.y/3.1);id=floor(g);f=fract(g);d=fwidth(g);}
/** x: inside of the pane, y: with its frame, z: what else opens here (1 balcony, 2 shutter, 3 none) */
vec3 opening(float st,vec2 id,vec2 f,vec2 d,float fl){float r=h21(id+5.),b=h21(vec2(id.x,floor(st)+9.));if(id.y<0.||id.y>=fl)return vec3(0.,0.,3.);
 vec4 w=st<.5?vec4(.24,.76,.30,.78):st<1.5?vec4(.22,.78,.28,.80):st<2.5?vec4(.15,.85,.30,.80):st<3.5?vec4(.04,.96,.34,.80):st<4.5?vec4(.10,.90,.62,.86):vec4(.36,.64,.48,.80);
 if(st<1.5&&id.y<.5&&b>.25){float s=slot(f.x,.07,.93,d.x)*slot(f.y,.0,.72,d.y);return vec3(0.,s,2.);}
 if(st<1.5&&st>.5&&mod(id.x,2.)<.5||st>1.5&&st<2.5&&mod(id.x,3.)<.5){float s=slot(f.x,.05,.95,d.x)*slot(f.y,.03,.90,d.y);return vec3(s,s,1.);}
 if(st>4.5&&r<.72)return vec3(0.,0.,3.);
 vec2 q=vec2(.03,.028);return vec3(slot(f.x,w.x+q.x,w.y-q.x,d.x)*slot(f.y,w.z+q.y,w.w-q.y,d.y),slot(f.x,w.x,w.y,d.x)*slot(f.y,w.z,w.w,d.y),0.);}
vec3 facade(vec3 c,float k,vec3 p,vec3 n){
 if(abs(n.y)>.5)return c*(.88+.2*vn(p.xz*.5));
 float st,fl;vec2 id,f,d;bays(k,p,n,st,fl,id,f,d);vec3 o=opening(st,id,f,d,fl);float r=h21(id+5.),r2=h21(id+23.),near=1.-smoothstep(.05,.3,max(d.x,d.y));
 vec3 w=c*(1.+.10*(vn(vec2(dot(p.xz,vec2(1.,.7)),p.y)*.35)-.5));w*=1.-.16*(1.-smoothstep(0.,1.6,p.y))-.05*smoothstep(.55,.8,vn(vec2(f.x*3.+id.x*3.,p.y*.35)));
 if(id.y<fl)w*=1.-.13*slot(f.y,.945,1.,d.y);else w*=.96;
 if(st>1.5&&st<2.5)w=mix(w,vec3(.80,.78,.73),.75*slot(f.x,.0,.05,d.x)+.75*slot(f.x,.95,1.,d.x));
 if(st>3.5&&st<4.5)w*=1.-.10*near*(.5+.5*cos(dot(p.xz,normalize(vec2(-n.z,n.x)+1e-5))*25.));
 if(o.z>1.5&&o.z<2.5){ // roller shutters and signs of the shops
  float a=fract(r*7.);vec3 s=a<.35?vec3(.52,.55,.57):a<.6?vec3(.20,.34,.50):a<.8?vec3(.12,.15,.16):vec3(.50,.30,.18);s*=1.-.16*near*step(.5,fract(p.y*9.));w=mix(w,s,o.y);
  float g=fract(r*13.);vec3 b=g<.3?vec3(.62,.05,.04):g<.5?vec3(.03,.20,.48):g<.65?vec3(.75,.42,.03):g<.8?vec3(.04,.30,.14):vec3(.70,.68,.62);w=mix(w,b,slot(f.x,.03,.97,d.x)*slot(f.y,.75,.93,d.y)*.95);return w;}
 vec3 glass=mix(vec3(.035,.055,.065),vec3(.20,.29,.34),.25+.5*r2*f.y);if(r>.5)glass=mix(glass,mix(vec3(.55,.50,.42),vec3(.32,.42,.50),step(.8,r)),.75*step(f.x,.30+.4*r2));
 if(o.z>.5&&o.z<1.5){vec3 b=mix(vec3(.10,.095,.09),glass,slot(f.x,.18,.82,d.x)*slot(f.y,.05,.76,d.y));float rail=slot(f.y,.03,.36,d.y);b=mix(b,st<1.5?mix(c,vec3(.72,.72,.70),.4):vec3(.42,.52,.55),rail*(st<1.5?mix(1.,.55+.45*step(.35,fract(f.x*22.)),near):.8));b=mix(b,vec3(.75),slot(f.y,.35,.375,d.y));if(r2>.55)b=mix(b,vec3(h21(id+2.),h21(id+3.),h21(id+4.))*.7+.05,near*slot(f.x,.2+.3*r,.42+.3*r,d.x)*slot(f.y,.45,.78,d.y));return mix(w,b,o.x);}
 // sill and head, frame, panes
 w=mix(w,vec3(.74,.73,.70),o.y);float bars=st>2.5&&st<3.5?slot(fract(f.x*3.),.0,.10,d.x*3.):slot(f.x,.488,.512,d.x);glass=mix(glass,vec3(.74,.75,.74),bars*.9);glass*=1.-.45*slot(f.y,.70,.80,d.y)*step(st,2.5);w=mix(w,glass,o.x);
 if(st<1.5){ // cages before the windows, boxes of the air conditioning
  if(r2>.62)w=mix(w,vec3(.62,.64,.65),near*o.y*.8*max(slot(fract(f.x*14.),0.,.22,d.x*14.),slot(fract(f.y*7.),0.,.14,d.y*7.)));}
 if(st<2.5&&fract(r*31.)>.52){float a=slot(f.x,.70,.95,d.x)*slot(f.y,.06,.23,d.y);w=mix(w,vec3(.66,.67,.66)*(1.-.55*near*(1.-smoothstep(.055,.075,length((f-vec2(.80,.145))*vec2(1.,1.03))))),a);}
 return w;}
/** and what of it shines after dark */
vec3 lit(vec3 c,float k,vec3 p,vec3 n){if(abs(n.y)>.5)return vec3(0.);float st,fl;vec2 id,f,d;bays(k,p,n,st,fl,id,f,d);vec3 o=opening(st,id,f,d,fl);float r=h21(id+floor(p.xz/9.)*0.+41.),g=fract(h21(id+5.)*13.);
 if(o.z>1.5&&o.z<2.5){vec3 b=g<.3?vec3(1.,.16,.10):g<.5?vec3(.18,.50,1.):g<.65?vec3(1.,.66,.16):g<.8?vec3(.25,.95,.45):vec3(1.,.90,.72);return b*slot(f.x,.03,.97,d.x)*slot(f.y,.75,.93,d.y)*step(.35,r)*.85+vec3(1.,.78,.48)*o.y*step(.62,r)*.75;}
 return mix(vec3(1.,.66,.32),vec3(.80,.90,1.),step(.84,r))*o.x*step(st>2.5&&st<3.5?.80:.60,r)*(.42+.6*fract(r*19.));}
// forecourt of the library: pale slabs in fields of four metres between grey bands; crazy paving; tiled and slabbed terraces on the roofs
vec3 plaza(vec3 c,float k,vec3 p,vec3 n){if(abs(n.y)<.75)return c;float d=fwidth(p.x)+fwidth(p.z),fine=1.-smoothstep(.006,.03,d),mid=1.-smoothstep(.03,.16,d),off,near,j;vec2 id,f,q=turned(k,p.xz,off);float big=vn(p.xz*.21)-.5,small=vn(p.xz*1.1+7.)-.5;rough=.82;
 if(k>43.5){vec2 u=q/4.3,w=fwidth(u),m=abs(fract(u-.5)-.5);float b=max(max(seam(u.x+.105,.0165,w.x),seam(u.x-.105,.0165,w.x)),max(seam(u.y+.105,.0165,w.y),seam(u.y-.105,.0165,w.y)));stones(q,vec2(.60,.30),.5,vec2(.004,.007),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.15;c*=mix(vec3(1.),vec3(1.04,.99,.92),near*step(.72,h21(id+5.)));
  c=mix(c,c*vec3(1.02,.86,.80),step(m.x,.0885)*step(m.y,.0885)*(1.-smoothstep(.2,.7,max(w.x,w.y))));c=mix(c*(1.-.30*j),c*vec3(.60,.64,.70),b);c*=1.+.12*big+.08*small;c*=1.-.15*smoothstep(.58,.8,vn(p.xz*.33+3.));c*=1.+fine*(grit(p.xz,.008,0.)-.5)*.17+mid*(grit(p.xz,.03,0.)-.5)*.05;return c;}
 if(k<38.){vec2 u=(q-vec2(-132.70,602.55))/4.0424,w=fwidth(u);float b=max(seam(u.x,.0425,w.x),seam(u.y,.0425,w.y));stones(q-vec2(-132.70,602.55),vec2(1.0106,.5053),0.,vec2(.004,.008),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.13;c*=mix(vec3(1.),vec3(1.03,.985,.94),near*step(.55,h21(id+5.)));
  c=mix(c*(1.-.34*j),c*vec3(.79,.81,.84),b);c*=1.+.10*big+.08*small;c*=1.-.13*smoothstep(.58,.8,vn(p.xz*.37+3.));c*=1.+fine*(grit(p.xz,.008,0.)-.5)*.16+mid*(grit(p.xz,.03,0.)-.5)*.05;return c;}
 if(k<39.){vec2 g=q/.78,b=floor(g);float m1=9.,m2=9.;vec2 o1=b;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=b+vec2(float(x),float(y)),e=o+.5+(vec2(h21(o),h21(o+17.))-.5)*.86-g;float l=dot(e,e);if(l<m1){m2=m1;m1=l;o1=o;}else if(l<m2)m2=l;}
  float e=sqrt(m2)-sqrt(m1),w=d/.78;near=1.-smoothstep(.3,1.,w);j=near*(1.-smoothstep(.05,.05+w+.02,e))+(1.-near)*.12;float h=h21(o1+3.);c*=1.+near*(h-.5)*.30;c*=mix(vec3(1.),vec3(1.08,.96,.86),near*h21(o1+9.));c*=1.+.10*big;c*=1.+fine*(grit(p.xz,.009,0.)-.5)*.2;tilt=near*(vec2(h21(o1+2.),h)-.5)*.05;return mix(c,vec3(.52,.50,.46),j*.55);}
 if(k<40.){stones(q,vec2(.50,.50),0.,vec2(.03,.03),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.10;float s=smoothstep(.45,.78,vn(p.xz*.23+5.)*.65+vn(p.xz*1.3)*.4);c=mix(c,c*vec3(1.0,.88,.74),s*.42);c*=1.+.10*big;c*=1.-.09*smoothstep(.6,.8,vn(p.xz*.9+31.));return c*(1.-.24*j);}
 stones(q,vec2(1.25,1.25),0.,vec2(.02,.02),id,f,near,j);float h=h21(id);c*=1.+near*(h-.5)*.14;c*=1.+.12*big+.10*small;c*=1.-.12*smoothstep(.55,.8,vn(p.xz*1.7+3.));return c*(1.-.36*j);}
/** which basin a spot belongs to: its place in the basin (x across, y along), z height of the water, w half the width; w=0 outside */
vec4 tank(vec3 p){for(int i=0;i<2;i++){vec4 T=uTank[i],R=uTankR[i];if(T.z<.1)continue;vec2 d=p.xz-T.xy,e=vec2(d.x*R.x-d.y*R.y,-d.x*R.y-d.y*R.x);if(abs(e.x)<T.z+.05&&abs(e.y)<T.w+.05&&p.y<R.z)return vec4(e,R.z,T.z);}return vec4(0.);}
/** small tiles of a swimming pool with the black line of every lane, seen through the moving water, and the net of light on the floor */
vec3 poolside(vec3 c,vec3 p,vec3 n){vec4 e=tank(p);rough=.45;bool flat_=abs(n.y)>.5;float dep=max(e.z-p.y,0.),D=distance(p,cameraPosition);vec2 w=e.w>0.?(vec2(vn(p.xz*1.5+vec2(uTime*.7,0.)),vn(p.xz*1.5+vec2(5.,-uTime*.6)))-.5+.45*(vec2(vn(p.xz*4.3+vec2(uTime*1.2,2.)),vn(p.xz*4.3+vec2(7.,uTime)))-.5)*(1.-smoothstep(12.,40.,D)))*.13*min(dep,1.4)*(1.-.85*smoothstep(14.,60.,D)):vec2(0.);
 vec2 T=normalize(vec2(-n.z,n.x)+1e-5),q=flat_?e.xy+w:vec2(dot(p.xz,T)+w.x,p.y+w.y*.5),u=q/.25,d=fwidth(u);float near=1.-smoothstep(.3,1.,max(d.x,d.y));c*=1.+near*(h21(floor(u))-.5)*.09;c*=1.-.17*near*max(joint(u.x,.05),joint(u.y,.05));if(e.w<.1)return c;
 float hy=25.;for(int i=0;i<2;i++)if(abs(uTank[i].z-e.w)<.01)hy=uTank[i].w;
 float L=e.w*2./floor(e.w/1.275+.5),x=e.x+w.x,y=e.y+w.y,m=abs(mod(x+e.w,L)-L*.5),s=.02+.6*fwidth(x),line=1.-smoothstep(.13,.13+s,m);
 if(flat_){float r=abs(abs(y)-(hy-2.2)),cross_=(1.-smoothstep(.13,.13+s,r))*(1.-smoothstep(.5,.5+s,m));c=mix(c,vec3(.018,.035,.07),max(max(line*step(abs(y),hy-2.2),cross_),step(11.5,e.w)*(1.-smoothstep(.15,.15+s,abs(y))))*.94);c*=mix(1.,.80+1.45*web(e.xy*.85+w),(.30+.70*uSunny)*(1.-smoothstep(30.,90.,D)));}
 else if(abs(e.y)>hy-.3){float z=dep;c=mix(c,vec3(.018,.035,.07),max(line*step(.25,z),(1.-smoothstep(.13,.15,abs(z-.62)))*(1.-smoothstep(.36,.38,m)))*.92);}
 return c;}
vec3 openair(vec3 c,float k,vec3 p,vec3 n){ // the swimming pool of the main campus: tiles in dark joints, rusty roof sheets, concrete slats, painted sheets from below
 vec2 t=normalize(vec2(-n.z,n.x)+1e-5);
 if(k<46.){vec2 q=abs(n.y)>.5?p.xz:vec2(dot(p.xz,t),p.y),u=q/.173,d=fwidth(u);float near=1.-smoothstep(.3,1.,max(d.x,d.y));c*=1.+near*(h21(floor(u))-.5)*.08;c*=1.+.05*(vn(q*.6)-.5);rough=.42;return c*(1.-.80*max(joint(u.x,.042),joint(u.y,.042)));}
 vec2 s=normalize(n.xz+1e-5);float a=dot(p.xz,vec2(-s.y,s.x)),b=dot(p.xz,s);
 if(k<47.){float m=vn(vec2(a*7.5,b*.55))*.55+vn(vec2(a*2.3,b*1.7)+9.)*.45,st=.5+.5*cos(6.2832*a/.74),rw=.5+.5*cos(6.2832*b/1.28),far=1.-smoothstep(.25,.8,fwidth(a)/.74);
  float w=smoothstep(.52,.95,m*.75+.34*mix(.5,st,far)+.16*mix(.5,rw,far))*smoothstep(.22,.55,vn(p.xz*.085+3.)*.8+.2);c*=.72+.56*vn(p.xz*.55+4.);c=mix(c,vec3(.62,.49,.41),w*.86);return c*(1.-.20*joint(a/.19,.13));}
 if(k<48.){float u=dot(p.xz,t)/.112,d=fwidth(u),f=abs(fract(u)-.5);c*=mix(.80,1.-.55*smoothstep(.30-.5*d,.42+.5*d,f)+.10*smoothstep(.2,.0,f),1.-smoothstep(.4,1.2,d));return c*(1.-.16*smoothstep(.5,.85,vn(vec2(dot(p.xz,t)*3.1,p.y*.4))));}
 c*=1.62*(1.-.15*joint(a/.205,.11));return c*(1.-.10*smoothstep(.55,.85,vn(vec2(a*1.7,b*.5+2.))));}
vec3 clad(vec3 c,float k,vec3 p,vec3 n){
 if(k>44.5&&k<49.)return openair(c,k,p,n);
 if(k>43.5)return plaza(c,k,p,n);if(k>40.5){if(k<41.5)return poolside(c,p,n);if(k<42.5){if(abs(n.y)<.5){float j=max(joint(dot(p.xz,normalize(vec2(-n.z,n.x)+1e-5))/.3,.02),joint(p.y/.3,.02));return c*(1.-.16*j);}vec2 id,f;float near,j;stones(p.xz,vec2(.30,.30),0.,vec2(.022,.022),id,f,near,j);c*=1.+near*(h21(id)-.5)*.07;c*=1.+.10*(vn(p.xz*.27)-.5);c*=1.-.08*smoothstep(.55,.8,vn(p.xz*1.1+3.));rough=.62;return c*(1.-.20*j);}
  float a=max(joint(p.x/.055,.13),joint(p.z/.055,.13));return c*(1.-.55*a);}
 if(k>36.95)return plaza(c,k,p,n);
 if(k>34.9){if(k<35.9)return facade(c,k,p,n);if(k>36.75)return c*mix(vec3(.55,.75,.70),vec3(1.15,1.12,1.05),vn(p.xz*.05)*.6+vn(p.xz*.9)*.4);if(k>36.5)return c;float d=fwidth(p.x)+fwidth(p.z),fine=1.-smoothstep(.006,.04,d);if(abs(n.y)<.5)return c;
  if(k>36.3){vec2 u=p.xz/vec2(.6,.6);c*=1.-.10*max(joint(u.x,.02),joint(u.y,.02));return c*(1.+.12*(vn(p.xz*.4)-.5));}
  if(k>36.15){float a=vn(p.xz*.06)+.4*vn(p.xz*.21+7.);c=mix(c,c*vec3(.72,.86,.55),smoothstep(.85,1.1,a));return c*(1.+.22*(vn(p.xz*.55)-.5)+fine*(grit(p.xz,.012,0.)-.5)*.2);}
  c*=1.+.20*(vn(p.xz*.33)-.5)+.14*(vn(p.xz*1.4+5.)-.5);return c*(1.-.05*max(joint(p.x/1.5,.02),joint(p.z/1.5,.02)));}
 if(k>19.5)return paved(c,k,p,n);if(k>17.5)return c;
 vec2 t=normalize(vec2(-n.z,n.x)+1e-5);vec2 q=abs(n.y)<.75?vec2(dot(p.xz,t),p.y):p.xz;vec3 T3=vec3(t.x,0.,t.y),U3=normalize(vec3(-n.x*n.y,1.-n.y*n.y,-n.z*n.y)+1e-5);
 if(k<6.5&&abs(n.y)<.5&&(k<2.6||k>3.5)){ // rain has drawn faint streaks down the walls, and splashed the foot of them
  float far=1.-smoothstep(.08,.5,fwidth(q.x));c*=1.-.085*far*smoothstep(.52,.86,vn(vec2(q.x*1.7,q.y*.16+3.))*.7+vn(vec2(q.x*7.,q.y*.5))*.36);c*=1.+.06*(vn(q*.23+9.)-.5);if(p.y<1.4)c*=1.-.13*exp(-max(p.y,0.)*3.6)*(.6+.8*vn(vec2(q.x*2.1,1.)));}
 if(k<1.5){ // brick
  float r=q.y/.09,row=floor(r),u=q.x/.27+.5*mod(row,2.);float near=1.-smoothstep(.3,1.,max(fwidth(r),fwidth(u)));
  float j=max(joint(r,.075),joint(u,.028));c*=1.-.17*j;float h=h21(vec2(floor(u),row)),g=h21(vec2(floor(u)+7.,row));c*=1.+near*((h-.5)*.20-.15*step(.93,g));c*=mix(vec3(1.),vec3(1.05,.97,.92),near*step(.6,g)*step(g,.93));
  float cl=1.-smoothstep(.05,.22,fwidth(r));if(cl>.01&&abs(n.y)<.75){vec2 f=fract(vec2(u,r))-.5,e=smoothstep(vec2(.455,.36),vec2(.5),abs(f))*sign(f);bump=cl*(T3*(e.x*.55+(h-.5)*.075)+U3*(e.y*.55+(g-.5)*.075));c*=1.+cl*(grit(q,.012,0.)-.5)*.10;}
  rough=.86;return c*(1.+(h21(floor(q/vec2(1.9,1.1)))-.5)*.022);}
 if(k<2.5){ // rough stone, courses of .36 m
  float r=q.y/.36,row=floor(r),u=q.x/.74+.5*mod(row,2.);float near=1.-smoothstep(.3,1.,max(fwidth(r),fwidth(u)));vec2 id=vec2(floor(u),row),f=abs(fract(vec2(u,r))-.5)*2.;
  float edge=smoothstep(.72,1.,max(f.x*.98,f.y*.95));c*=1.+near*((h21(id)-.5)*.17+(grit(q,.045,0.)-.5)*.07);c*=1.-near*.2*edge;if(abs(n.y)<.75){vec2 o=fract(vec2(u,r))-.5,e=smoothstep(vec2(.40,.33),vec2(.5),abs(o))*sign(o);bump=near*(T3*(e.x*.6+(vn(q*13.)-.5)*.34)+U3*(e.y*.6+(vn(q*13.+31.)-.5)*.34));}rough=.92;return c*(1.-.22*max(joint(r,.03),joint(u,.015)));}
 if(k<3.5){ // tile ribs run down the slope
  if(abs(n.y)<.12)return c;float r=dot(p.xz,t)/.24;vec2 g=normalize(n.xz+1e-5);float s=dot(p.xz,g)/.34;float near=1.-smoothstep(.3,.9,fwidth(r));
  c*=1.-near*.24*(.5+.5*cos(6.2832*r));float h=h21(vec2(floor(r),floor(s))),ns=near*(1.-smoothstep(.3,.9,fwidth(s)));c*=1.+ns*(h-.5)*.20;c*=1.+.10*(vn(p.xz*.35)-.5);c*=1.-.10*smoothstep(.55,.85,vn(p.xz*vec2(.9,.9)+11.));
  bump=T3*(-sin(6.2832*r)*.62*near)+vec3(g.x,.0,g.y)*ns*(.18*smoothstep(.75,1.,fract(s)));rough=.52;return c*(1.-.13*joint(s,.08));}
 if(k>4.6&&k<4.8){ // open ground of the town: worn earth, rough concrete, grass here and there
  if(abs(n.y)<.75)return c;float d=fwidth(p.x)+fwidth(p.z),fine=1.-smoothstep(.006,.04,d),a=vn(p.xz*.045)+.5*vn(p.xz*.13+7.)+.2*vn(p.xz*.9);c=mix(c*vec3(.92,.88,.84),c*vec3(.66,.83,.48),smoothstep(.62,1.02,a));return c*(1.+.14*(vn(p.xz*.7)-.5)+fine*(grit(p.xz,.012,0.)-.5)*.24);}
 if(k<4.5){vec2 u=q/vec2(.3,.3);float near=1.-smoothstep(.15,.7,max(fwidth(u.x),fwidth(u.y)));vec2 id=floor(u);bump=near*(T3*(h21(id)-.5)+U3*(h21(id+9.)-.5))*.035;c*=1.+near*(h21(id+4.)-.5)*.05;rough=.34;return c*(1.-.13*max(joint(u.x,.035),joint(u.y,.035)));}
 if(k<5.5){ // paving slabs
  if(abs(n.y)<.75)return c;vec2 u=q/vec2(1.2,.6);u.x+=.5*mod(floor(u.y),2.);float near=1.-smoothstep(.25,.9,max(fwidth(u.x),fwidth(u.y)));
  c*=1.+near*(h21(floor(u))-.5)*.05;return c*(1.-.12*max(joint(u.x,.008),joint(u.y,.016)));}
 if(k<6.5&&n.y>.95&&p.y>3.){ // flat roofs: ribbed sheets, or slabs of screed with joints and the marks of old puddles
  float D=fwidth(p.x)+fwidth(p.z);if(k>6.35){float u=p.x/.45,e=1.-smoothstep(.3,.9,fwidth(u));c*=1.-.16*e*(.5+.5*cos(6.2832*u));c*=1.-.10*max(joint(p.z/12.,.006),joint(p.x/18.,.003));c*=1.+.10*(vn(p.xz*vec2(.35,.06))-.5);bump=vec3(1.,0.,0.)*(-sin(6.2832*u)*.35*e);rough=.55;return c;}
  c*=1.-.16*max(joint(p.x/3.,.008),joint(p.z/3.,.008));c*=1.+.05*(h21(floor(p.xz/3.))-.5)*2.;c*=1.+.20*(vn(p.xz*.23)-.5)+.12*(vn(p.xz*1.3+4.)-.5);c*=1.-.16*smoothstep(.60,.78,vn(p.xz*.41+17.));c*=1.+(1.-smoothstep(.02,.1,D))*(grit(p.xz,.03,0.)-.5)*.12;rough=.93;return c;}
 if(k<6.5){float d=fwidth(q.x)+fwidth(q.y),fine=1.-smoothstep(.006,.03,d);bump=fine*(T3*(vn(q*47.)-.5)+U3*(vn(q*47.+19.)-.5))*.16;c*=1.+fine*(vn(q*90.)-.5)*.07;return c*(1.+(1.-smoothstep(.02,.09,d))*(grit(q,.03,0.)-.5)*.06);}

 if(k>16.5){ // cast bronze: mirrors a bright sky and dark ground, with a soft light from the upper left of whoever looks, so that the features read in the shade too
  vec3 v=normalize(p-cameraPosition),m=faceforward(n,v,n),s=normalize(cross(v,vec3(0.,1.,0.))+1e-5),l=normalize(-s*.72+vec3(0.,.62,0.)-v*.42),r=reflect(v,m);
  float d=max(dot(m,l),0.),e=smoothstep(-.45,.95,r.y),g=pow(max(dot(r,l),0.),9.),f=pow(1.-max(dot(m,-v),0.),4.);return c*(.42+1.35*d*d+.62*e+.25*f)+vec3(.30,.31,.29)*g*.55;}
 if(k>15.5){ // boards along the first axis
  // Tangential grain, with a progressively coarser pattern at a distance.
  float span=max(fwidth(q.x),fwidth(q.y)),fiber=1.-smoothstep(.002,.019,span);
  float grain=vn(q*vec2(1.4,22.))-.5;
  if(fiber>.001){
   float arc=vn(q*vec2(2.,6.))-.5;
   grain+=fiber*(.29*sin(q.y*425.+arc*12.+grain*6.)+.65*(vn(q*vec2(5.,180.))-.5));
  }
  grain*=1.-smoothstep(.025,.09,span);
  c*=1.+vec3(.14,.20,.24)*grain;
  rough=.47-.085*grain;
  if(k>16.2||abs(n.y)<.75)return c;float r=p.z/.09,row=floor(r),u=p.x/1.8+h21(vec2(row,3.));float near=1.-smoothstep(.3,1.,max(fwidth(r),fwidth(u)));c*=1.+near*(h21(vec2(floor(u),row))-.5)*.13;return c*(1.-.1*max(joint(r,.03),joint(u,.004)));}
 if(k>14.5){ // polished tiles of .8 m; 15.3 = ground concrete without joints: faint clouds, a few long scratches
  rough=.3;  if(abs(n.y)<.75)return c;if(k>15.1){rough=.2;float e=1.-smoothstep(.02,.12,fwidth(p.x)+fwidth(p.z));c*=1.+.10*(vn(p.xz*.62)-.5)+.08*(vn(p.xz*2.3+7.)-.5);return c*(1.+e*(vn(p.xz*vec2(9.,31.))-.5)*.05);}vec2 u=p.xz/.8;float near=1.-smoothstep(.25,.9,max(fwidth(u.x),fwidth(u.y)));c*=1.+near*(h21(floor(u))-.5)*.035;return c*(1.-.16*max(joint(u.x,.006),joint(u.y,.006)));}
 if(k>13.5){ // clipped leaves
  float d=fwidth(q.x)+fwidth(q.y),near=1.-smoothstep(.05,.3,d),mid=1.-smoothstep(.3,1.6,d);vec2 w=q+vec2(n.y*3.,0.);c*=1.+mid*(vn(w*4.1+3.)-.5)*.3;rough=.55;if(near>.02){vec3 l=leaves(w*17.+.35*vec2(vn(w*5.),vn(w*5.+9.)));c*=1.+near*l.x*1.25;c=mix(c,c*vec3(1.28,1.18,.70),near*.7*smoothstep(.55,.85,vn(w*9.+11.)));bump=near*(T3*l.y+U3*l.z)*.55;}return c;}
 if(k>12.5){ // sawn grey granite, courses of .55 m
  float r=q.y/.55,row=floor(r),u=q.x/1.1+.5*mod(row,2.);float near=1.-smoothstep(.3,1.,max(fwidth(r),fwidth(u)));c*=1.+near*(h21(vec2(floor(u),row))-.5)*.1;float d=fwidth(q.x)+fwidth(q.y);c*=1.+(1.-smoothstep(.02,.09,d))*(grit(q,.03,0.)-.5)*.08;c*=1.+(1.-smoothstep(.005,.025,d))*(grit(q,.009,3.)-.5)*.16;if(abs(n.y)<.75){vec2 o=fract(vec2(u,r))-.5,e=smoothstep(vec2(.482,.462),vec2(.5),abs(o))*sign(o);bump=near*(T3*(e.x*.6+(h21(vec2(floor(u),row))-.5)*.03)+U3*(e.y*.6+(h21(vec2(floor(u),row+50.))-.5)*.03));}rough=.7;return c*(1.-.2*max(joint(r,.02),joint(u,.01)));}
 if(k>11.5){if(abs(n.y)<.75)return c;vec2 u=q/vec2(.62,.31);u.x+=.5*mod(floor(u.y),2.);float near=1.-smoothstep(.25,.95,max(fwidth(u.x),fwidth(u.y)));vec2 id=floor(u);c*=1.+near*((h21(id)-.5)*.16+(grit(q,.03,0.)-.5)*.05);c*=mix(vec3(1.),vec3(1.03,.99,.95),near*step(.55,h21(id+5.)));return c*(1.-.26*max(joint(u.x,.013),joint(u.y,.024)));}
 if(k>10.5){ // grass: broad patches, blades close to the eye
  if(abs(n.y)<.75)return c;float d=fwidth(q.x)+fwidth(q.y);float a=vn(q*.16)+.5*vn(q*.41+9.);c*=1.+.16*(a-.75);
  float near=1.-smoothstep(.02,.12,d),mid=1.-smoothstep(.12,.7,d);c*=1.+near*(vn(q*vec2(46.,31.))+.7*vn(q*vec2(23.,58.)+3.)-.85)*.42;c*=1.+mid*(vn(q*5.3)-.5)*.16;
  bump=near*vec3(vn(q*37.)-.5,0.,vn(q*37.+21.)-.5)*.5+mid*vec3(vn(q*3.1)-.5,0.,vn(q*3.1+9.)-.5)*.14;rough=.95;return mix(c,c*vec3(1.13,1.03,.8),mid*.5*smoothstep(.6,.85,vn(q*1.9+17.)));}
 if(k>9.5){if(abs(n.y)<.75)return c;vec2 u=q/vec2(.23,.115);u.x+=.5*mod(floor(u.y),2.);float near=1.-smoothstep(.3,1.,max(fwidth(u.x),fwidth(u.y)));c*=1.+near*(h21(floor(u))-.5)*.22;return c*(1.-.16*max(joint(u.x,.03),joint(u.y,.05)));}
 if(k>8.5){float d=fwidth(q.x)+fwidth(q.y);vec2 w=q/vec2(5.2,3.8);c*=1.+(1.-smoothstep(.03,.14,d))*(grit(q,.04,0.)-.5)*.05+(h21(floor(w+31.))-.5)*.05;c*=1.-(1.-smoothstep(.01,.05,d))*.05*(.5+.5*sin(q.x*70.));return c*(1.-.3*max(joint(w.x,.004),joint(w.y,.005)));}
 if(k>7.5){float d=fwidth(q.x)+fwidth(q.y);return c*(1.+(1.-smoothstep(.03,.14,d))*(grit(q,.05,0.)-.5)*.07);}
 return c;}
`
/** season, wet and snow on top of the pattern; shine: what the outgoing light still needs */
const OUTSIDE=`
struct Air{float wet;float snow;float open;vec4 map;};
/** what clear water takes from a colour on the way up, and the light it scatters itself */
vec3 bright(vec3 c,vec3 p,vec3 V,float top){float d=top-p.y,g=d*(1.+1./sqrt(1.-(1.-V.y*V.y)*.565));return c*exp(-vec3(.46,.070,.045)*g)+mix(uLow,uHigh,.45)*vec3(.03,.20,.25)*(1.-exp(-.30*g));}
Air around(vec3 p,vec3 n,float k){Air a;float up=abs(n.y);a.map=seen(p.xz);a.open=(uWet>.001||uSnow>.001)?1.-sheltered(p):1.;if(up>.5&&cameraPosition.y<p.y)a.open=0.;
 bool way=k>19.5&&k<32.||k>36.95&&k<39.||k>41.5;
 float s=uSnow*a.open*smoothstep(.42,.82,up);if(s>.001){float r=vn(p.xz*1.7)*.55+vn(p.xz*6.3)*.3;s=way?smoothstep(.74,1.12,uSnow*.72+r*.70)*.55*a.open*smoothstep(.42,.82,up):smoothstep(r*.8,r*.8+.22,uSnow*1.12)*a.open*smoothstep(.42,.82,up);}
 a.snow=k>18.5&&k<19.5||k>33.5&&k<34.9||k>40.5&&k<41.5?0.:s;if(k>40.5&&k<41.5)a.open=0.;a.wet=uWet*a.open*(1.-a.snow);return a;}
vec3 weathered(vec3 c,float k,vec3 p,vec3 n,Air a){float up=abs(n.y);if(k>33.5&&k<34.5||k>40.5&&k<41.5)return c;
 if(k>11.2&&k<11.4)c*=uGrass;else if(k>14.2&&k<14.4)c*=uHedge;
 if(uLeafy>.01&&up>.75&&(k<17.5||k>19.5)&&a.map.b>.02){vec2 q=p.xz/.33;float f=1.-smoothstep(.35,1.1,max(fwidth(q.x),fwidth(q.y))),den=clamp(a.map.b*1.15,0.,.9)*uLeafy*(k>11.2&&k<11.4?.72:.6);vec3 avg=vec3(.62,.36,.09);
  if(f>.01)for(int i=0;i<2;i++){vec2 g=q+float(i)*vec2(.47,.61),id=floor(g)+float(i)*37.;float r=h21(id+2.);if(r<den*.75){vec2 o=fract(g)-.5-(vec2(h21(id+3.),h21(id+9.))-.5)*.42;float t=6.283*h21(id+6.);o=vec2(o.x*cos(t)-o.y*sin(t),o.x*sin(t)+o.y*cos(t));float d=length(o*vec2(1.,2.1+.6*abs(o.x)));vec3 l=mix(vec3(.66,.30,.05),vec3(.86,.60,.14),h21(id+4.));c=mix(c,l*(.86+.28*smoothstep(-.1,.1,o.y)),f*smoothstep(.30,.26,d));}}
  c=mix(c,avg,(1.-f)*den*.42);}
 c*=nook(p,n)*(1.-.16*smoothstep(.15,.7,a.map.b)*step(.5,up)*step(p.y,2.));
 c*=1.-a.wet*(up>.5?(k>11.2&&k<11.4?.20:.40):.16);
 return mix(c,vec3(.86,.90,.95),a.snow*.94);}
// floodlights as on the evening photographs: lamps at the foot of the wall between the windows, a second and third row on the ledges of tall houses, a strip
// hidden below the eaves and a bright crown. Between them the wall falls back to a deep amber, so that the beams can be told apart
vec3 floodlit(vec3 c,vec3 p,vec3 n){float up=n.y;vec3 V=p-cameraPosition;if(dot(n,V)>0.)n=-n;up=n.y;vec3 t=mix(vec3(dot(c,vec3(.35,.5,.15))),c,.30);t=t*1.35/(1.+.55*t);
 float H=lit(p.xz-n.xz*1.6)*130.;H=max(H,p.y+.6);float top=H-p.y,h=max(p.y,0.);
 float ledge=smoothstep(55.,130.,length(V))*smoothstep(.8,2.6,top);   // sills and mouldings are finer than a pixel from here: they take the light of the wall they sit on
 if(ledge<.99){vec3 q=vec3(-1.);if(up<-.6)q=t*vec3(1.,.60,.24)*(.55+1.1*exp(-h/5.));                       // soffits take the light from below
 else if(up>.9)q=t*vec3(1.,.56,.2)*.05;else if(up>.16)q=t*vec3(1.,.47,.13)*(.20+.34*exp(-top/2.5));if(q.r>=0.){if(ledge<.01)return q;t=mix(q,t,ledge);}}
 float u=dot(p.xz,normalize(vec2(-n.z,n.x)+1e-5)),d=fwidth(u),far=smoothstep(1.2,3.,d),x=(fract(u/4.4)-.5)*4.4,I=0.;
 {float w=.42+.17*h,b=exp(-x*x/(w*w));I+=mix(b,min(1.,w*.40),max(far,smoothstep(7.,13.,h)))*2.3*exp(-h/6.5)*smoothstep(-.1,.35,h);}
 if(H>26.){float q=mod(h,15.),w=.40+.15*q,b=exp(-x*x/(w*w));I+=step(15.,h)*mix(b,min(1.,w*.40),max(far,smoothstep(7.,12.,q)))*1.05*exp(-q/5.5);I+=.55*smoothstep(H*.80,H*.94,h);}
 I+=.62*exp(-top/1.1)+.24*exp(-top/5.)+.15*exp(-h/26.)+.07;
 return t*mix(vec3(.95,.30,.02),vec3(1.,.57,.13),I/(I+.6))*I*1.22;}
/** the town beyond the fence: orange streets, lit windows in the plain blocks, a shimmer over the ground */
vec3 town(vec3 light,vec3 c,float k,vec3 p,vec3 n){float up=abs(n.y);
 if(k>34.9&&k<35.9)return light*.55+c*vec3(1.,.50,.18)*(.045+.24*exp(-p.y/5.))+lit(c,k,p,n);
 if(k>8.&&k<34.)return light*.7+c*vec3(1.,.42,.075)*(.30+.55*smoothstep(.35,.85,vn(p.xz/19.)));
 if(up>.5)return p.y>.5?light*.45:light*.34+c*vec3(1.,.50,.16)*(.035+.16*pow(vn(p.xz/31.),3.));
 float u=dot(p.xz,normalize(vec2(-n.z,n.x)+1e-5));vec2 g=vec2(u/3.4,p.y/3.1),id=floor(g),f=fract(g);float r=h21(id+floor(p.xz/60.)*3.),d=max(fwidth(g.x),fwidth(g.y)),w=step(.62,r)*mix(step(.24,f.x)*step(f.x,.76)*step(.30,f.y)*step(f.y,.80),.26,smoothstep(.35,1.1,d));
 return light*.42+c*vec3(1.,.45,.12)*.16*exp(-p.y/6.)+mix(vec3(1.,.66,.32),vec3(.80,.90,1.),step(.86,r))*w*(.45+.7*fract(r*19.));}
/** a lit room behind the pane: brighter towards the ceiling, a back wall that moves behind the glass, curtains here and there */
vec3 room(vec3 p,vec3 n,float r,float fl){vec3 V=normalize(p-cameraPosition);if(dot(n,V)>0.)n=-n;vec3 T=normalize(vec3(-n.z,0.,n.x)+1e-5);float in_=max(-dot(V,n),.16);vec3 q=p+V*(3.6/in_);float u=dot(q,T),s=fract(r*37.),near=1.-smoothstep(.02,.09,fwidth(dot(p,T)));
 vec3 w=mix(vec3(1.,.63,.29),vec3(.86,.93,1.),step(.62,s)*(1.-fl));float a=.62+.55*smoothstep(-.45,.35,V.y/in_);a*=mix(1.,.72+.42*step(.5,vn(vec2(u*1.1+s*40.,q.y*.9)))+.16*vn(vec2(u*5.,q.y*4.)),near);
 if(s<.34)a*=mix(1.,.80+.22*sin(dot(p,T)*26.+2.*sin(dot(p,T)*7.)),near)*.9;return w*a*(.62+.5*fract(r*17.));}
vec2 drops(vec2 g){vec2 q=g/.42,id=floor(q),o=(fract(q)-.5)*.42;float h=h21(id),t=fract(uTime*1.25+h*7.);o-=(vec2(h21(id+3.),h21(id+8.))-.5)*.16;float d=length(o);return o/max(d,.01)*(1.-smoothstep(.0,.022,abs(d-t*.17)))*(1.-t)*.16;}
/** what the water takes from a colour on its way up */
vec3 murk(vec3 c,vec3 p,vec3 V){float d=-.51-p.y,g=d*(1.+1./sqrt(1.-(1.-V.y*V.y)*.565));vec3 k=exp(-vec3(.66,.215,.225)*g);return mix(mix(uLow,uHigh,.45)*vec3(.20,.48,.33),c,k);}
/** fountains and swimming pools: the floor and the walls below are looked up along the bent ray */
vec3 basin(vec3 light,vec3 c,vec3 p,vec3 V,Air a){float D=distance(p,cameraPosition),t=uTime;vec2 w=vec2(vn(p.xz*1.9+vec2(t*.7,0.))-.5,vn(p.xz*1.9+vec2(5.,-t*.6))-.5)*.10+vec2(vn(p.xz*6.3+vec2(t*1.3,2.))-.5,vn(p.xz*6.3+vec2(7.,t*1.1))-.5)*.07*(1.-smoothstep(8.,40.,D));if(uWet>.5&&a.open>.5&&D<18.)w+=drops(p.xz);
 vec3 N=normalize(vec3(w.x,1.,w.y)),r=refract(V,N,.752);float E=dot(light,vec3(.33))/max(dot(c,vec3(.33)),.05);vec3 b;float path;
 vec2 q=p.xz-vec2(-49.5,-505.5),h=vec2(10.5,25.);float ca=1.,sa=0.;if(abs(q.x)>11.||abs(q.y)>26.){q=p.xz-vec2(228.385,421.955);ca=.99813;sa=-.06105;q=vec2(q.x*ca-q.y*sa,q.x*sa+q.y*ca);h=vec2(12.5,25.);}
 if(abs(q.x)<h.x+.3&&abs(q.y)<h.y+.3){ // tiles, lanes, a wall at the end
  vec3 o=vec3(r.x*ca-r.z*sa,r.y,r.x*sa+r.z*ca);float f=1.75/max(-o.y,.05),x=((o.x>0.?h.x:-h.x)-q.x)/(abs(o.x)<1e-4?1e-4:o.x),z=((o.z>0.?h.y:-h.y)-q.y)/(abs(o.z)<1e-4?1e-4:o.z);path=max(0.,min(f,min(x,z)));vec3 e=vec3(q.x,0.,q.y)+o*path;
  vec2 g=path>f-1e-3?e.xz:x<z?e.zy:e.xy;vec2 u=g/.25,d=fwidth(u);float near=1.-smoothstep(.3,1.,max(d.x,d.y));b=vec3(.52,.80,.88)*(1.+near*(h21(floor(u))-.5)*.10);b*=1.-.20*near*max(joint(u.x,.05),joint(u.y,.05));
  float L=h.x/4.,m=abs(mod(e.x+h.x,L)-L*.5),line=1.-smoothstep(.12,.12+.02+.5*fwidth(e.x),m);if(path>f-1e-3)b=mix(b,vec3(.05,.16,.34),line*step(abs(e.z),h.y-2.));else b*=.86;
  if(path>f-1e-3)b*=mix(1.,.84+1.3*web(e.xz*.9),.35+.65*uSunny*a.open);path+=1.75;}
 else{path=.34/max(-r.y,.3);vec2 e=p.xz+r.xz*path;vec2 u=e/.30;u.x+=.5*mod(floor(u.y),2.);float near=1.-smoothstep(.3,1.,max(fwidth(u.x),fwidth(u.y)));b=vec3(.50,.55,.53)*(1.+near*(h21(floor(u))-.5)*.22)*(1.-.28*near*max(joint(u.x,.05),joint(u.y,.05)));b*=mix(1.,.80+1.5*web(e*1.3),uSunny*a.open);path+=.34;}
 light=b*E*exp(-vec3(.34,.055,.035)*path);
 vec3 R=reflect(V,normalize(vec3(w.x*.7,1.,w.y*.7)));R.y=max(R.y,.004);R=normalize(R);float f=.03+.97*pow(1.-max(dot(-V,N),0.),4.6);vec3 sky=uHdr>.5?mix(vec3(.42,.45,.45)*(uDay+.1),heaven(R),a.open):mix(uLow,uHigh,clamp(R.y*1.6,0.,1.));if(uHdr>.5){vec4 e=echo(p,R);sky=mix(sky,e.rgb,e.a);}
 light=mix(light,sky,f);light+=c*${LAMP}*(1.-exp(-1.5*a.map.r))*uLamps*.35;return light;}
vec3 shine(vec3 light,vec3 c,float k,vec3 p,vec3 n,Air a){float up=abs(n.y);vec3 V=normalize(p-cameraPosition);
 if(k>18.5&&k<19.5&&up>.8)return basin(light,c,p,V,a);
 if(k>33.5&&k<34.5)return light+c*${LAMP}*(1.-exp(-1.5*a.map.r))*.55*uLamps;
 if(up>.75&&a.wet>.01&&!(k>10.5&&k<11.5||k>13.5&&k<14.5)){
  // Broad pools break up at the edge of the flags. The film of water on the stone stays still.
  vec2 slab=p.xz/vec2(1.2,.6);slab.x+=.5*mod(floor(slab.y),2.);
  float edge=k>4.5&&k<5.5?.085*(h21(floor(slab))-.5):0.;
  float pud=smoothstep(.475,.665,vn(p.xz*.29)*.52+vn(p.xz*1.4+5.)*.35+vn(p.xz*6.7)*.13+edge);
  vec2 w=vec2(vn(p.xz*2.3)-.5,vn(p.xz*2.3+vec2(9.,4.))-.5)*.012+(vec2(vn(p.xz*13.),vn(p.xz*13.+31.))-.5)*.10*(1.-pud);
  float near=1.-smoothstep(9.,18.,distance(p,cameraPosition));if(uWet>.5&&near>.01&&a.open>.5)w+=drops(p.xz)*near*(.35+.65*pud);
  float graze=1.-min(1.,abs(V.y));vec3 R=reflect(V,normalize(vec3(w.x,1.,w.y)));float f=a.wet*(.08+.74*pow(graze,3.05))*(.18+.82*pud);
  vec3 sky=mix(uLow,uHigh,clamp(R.y*1.6,0.,1.));
  if(f>.04&&uHdr>.5){float D=distance(p,cameraPosition);vec3 m=reflect(V,normalize(vec3(w.x*.8/(1.+D*.02),1.,w.y*.8/(1.+D*.02))));m.y=max(m.y,.003);m=normalize(m);sky=mix(sky,heaven(m),.48*pud);vec4 e=echo(p,m);sky=mix(sky,e.rgb,e.a);}
  light=mix(light,sky,f);
  if(uLamps>.01){float l=0.;for(int i=0;i<2;i++){float t=(float(i)*2.2+4.6)/max(R.y,.035);l+=seen(p.xz+R.xz*min(t,60.)).g;}light+=${LAMP}*l*uLamps*a.wet*(.19+.78*pud)*(.35+.65*graze);}
 }
 if(uLamps>.01){
  float pool=(1.-exp(-1.5*a.map.r))*(1.-smoothstep(3.6,9.,p.y))*(up>.5?1.:.6);light+=c*${LAMP}*pool*uLamps*mix(1.9,.85,a.snow);
  if(k>17.5&&k<18.5)light+=c*uLamps*1.35;
  if(k>8.2&&k<8.4||k>4.6&&k<4.8||k>34.9&&k<36.95)light=mix(light,town(light,c,k,p,n),uLamps);
  if(k>13.1&&k<13.3)light+=c*vec3(1.,.55,.22)*uLamps*(.16+1.5*exp(-max(p.y-.45,0.)/.34)*step(up,.6));
  if(vFlood>.5&&(k<6.5||k>7.5)){
   vec3 litWall=floodlit(c,p,n);
   // Jingqi's crown, vertical edging and warm eave lights. Keep the avenue and nearby trees dark.
   if(p.z< -550.&&p.z> -809.){
    vec2 local=abs(p.xz-vec2(0.,-776.));float h=p.y;
    litWall*=vec3(.58,.43,.30);
    if(max(local.x,local.y)<26. && h>21.){
     float front=abs(n.z)>.57?p.x:p.z+776.;
     float trim=abs(abs(front)-14.1),gap=abs(mod(front+2.32,4.64)-2.32);
     float fw=clamp(fwidth(front),.085,1.75);
     float cornice=exp(-abs(h-75.9)*1.9)+.72*exp(-abs(h-82.15)*2.8);
     float uplight=exp(-gap*gap/.43)*(.23+.65*exp(-mod(h-22.,15.)*.25));
     float spine=(1.-smoothstep(.11,.20+fw,trim))*.72;
     float crown=smoothstep(82.,97.,h)*(.04+.12*abs(n.y));
     if(h>82.3){
      // Keep the orange tile body visible behind the much brighter white ridges.
      float pale=smoothstep(.47,.8,c.g/max(.01,c.r));
      litWall*=mix(vec3(.70,.28,.18),vec3(1.,.98,.65),pale);
      crown+=pale*(.64+.47*smoothstep(98.,105.,h));uplight*=.18;spine=0.;
     }
     litWall+=vec3(1.,.43,.058)*(crown+cornice+spine+uplight)*(.65+.42*max(c.r,c.g));
    }
   }
   light+=litWall*uLamps;
  }
  if(k>6.5&&k<7.5){float r=(k-7.)*2.5;if(r>1.15)r=.84+.15*h21(vec2(floor(p.y/4.1),11.));else if(r>1.05)r=.05+.9*h21(vec2(floor(p.y/3.2),3.)+floor(p.xz/41.)*7.);   // a wall of glass: whole storeys, whichever way its panes are turned
   float on=step(mix(.44,.80,vFlood),r)*step(.001,k-7.);light=mix(light,room(p,n,r,vFlood)*mix(.95,.72,vFlood),on*uLamps*.92);}
 }
 if(p.y<-.02&&p.y>-4.){vec4 e=tank(p);if(e.w>.1){light=bright(light,p,V,e.z);light+=c*vec3(.30,.62,.66)*uLamps*.42;}else if(p.y<-.51&&a.open>.0)light=murk(light,p,V);}
 return light;}
`
/** haze lies low: walls near the ground fade into it, the upper floors of a tower stay clear from the far end of the campus */
const HAZE=`#ifdef USE_FOG
 {float h=(1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth))*mix(.88,.26,smoothstep(5.,34.,vW.y));gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,h);}
#endif`
/** one material for everything opaque in a zone */
/** people, vehicles, bicycles and figures stand in the light of the street lamps too; chained onto whatever the material already does */
export function lamplit(m,k=1.5,gloss=0){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey?.call(m)||'';m.customProgramCacheKey=()=>key+'|lamp'+k+'|'+gloss
 m.onBeforeCompile=(s,g)=>{before?.call(m,s,g);for(const u of ['uMap','uBox','uLamps','uDay','uHigh','uLow','uSky','uHdr'])s.uniforms[u]=air[u]
  s.vertexShader='varying vec3 vPw;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 pw=vec4(transformed,1.);\n#ifdef USE_INSTANCING\npw=instanceMatrix*pw;\n#endif\nvPw=(modelMatrix*pw).xyz;}')
  s.fragmentShader='varying vec3 vPw;\n'+['uMap','uBox','uLamps','uHigh','uLow','uSky','uHdr'].filter(u=>!new RegExp('uniform \\w+ '+u+';').test(s.fragmentShader)).map(u=>'uniform '+({uMap:'sampler2D',uBox:'vec4',uLamps:'float',uHigh:'vec3',uLow:'vec3',uSky:'sampler2D',uHdr:'float'})[u]+' '+u+';').join('')+'\n'+s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 rV=normalize(vPw-cameraPosition),rN=inverseTransformDirection(normal,viewMatrix);float rf=pow(1.-min(1.,abs(dot(rV,rN))),3.2);vec3 rR=reflect(rV,rN);outgoingLight+=(diffuseColor.rgb*.75+.06)*mix(uLow,uHigh,.35)*rf*${gloss?'.25':'.62'}*(.55+.45*rN.y);${gloss?`if(uHdr>.5){vec3 sk=rR.y>0.?texture2D(uSky,vec2(atan(rR.z,rR.x)*.15915494+.5,asin(clamp(rR.y,-1.,1.))*.31830989+.5)).rgb:uLow*.28;sk=mix(uLow*.30,sk,smoothstep(.0,.10,rR.y));outgoingLight=mix(outgoingLight,sk,(.05+.62*pow(1.-min(1.,abs(dot(rV,rN))),4.))*${gloss.toFixed(2)});}`:''}}
if(uLamps>.01){vec2 lu=(vPw.xz-uBox.xy)*uBox.zw;float lp=lu.x<0.||lu.y<0.||lu.x>1.||lu.y>1.?0.:texture2D(uMap,lu).r;vec3 ln=inverseTransformDirection(normal,viewMatrix);outgoingLight+=diffuseColor.rgb*vec3(1.,.74,.42)*lp*uLamps*${k.toFixed(2)}*(.62+.38*ln.y);}\n#include <opaque_fragment>`)}
 return m
}
/** Walls can turn into a sieve where they hide the figure, and they get holes. A shader that may leave points out keeps the graphics chip from sorting out hidden
 *  walls in advance, so as long as nothing of the kind is going on the walls are drawn by a second version of it that cannot. */
export const sheer={on:true,skins:new Set(),set(on){if(on===sheer.on)return;sheer.on=on;for(const m of sheer.skins)m.needsUpdate=true}}
export function cladding(inside=false){
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85,metalness:0})
 m.customProgramCacheKey=()=>inside?'in':sheer.on?'out':'solid';if(!inside){sheer.skins.add(m);m.addEventListener('dispose',()=>sheer.skins.delete(m))}
 m.onBeforeCompile=s=>{if(inside)for(const u of ['uHdr','uEcho','uPast','uPastVP','uTime','uSunny','uTank','uTankR'])s.uniforms[u]=air[u];else wire(s)
  s.vertexShader=VERT+(inside?'varying vec3 vWw;\n':'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFlood=step(50.,kind);vKind=kind-100.*vFlood;vW=position;vNw=normal;'+(inside?'vWw=(modelMatrix*vec4(position,1.)).xyz;':'')).replace('#include <project_vertex>','#include <project_vertex>\nif(vKind>36.5&&vKind<36.7)gl_Position=projectionMatrix*vec4(mvPosition.xyz*.9988,1.);')   // paint on the road wins against the road, however far away
  if(!inside){
   // Each step spans five 24-bit depth values. Offset clip Z only.
   // Fade in before coplanar finishes become sub-pixel at oblique angles.
   s.vertexShader='attribute float fieldLayer;\n'+s.vertexShader.replace('#include <project_vertex>',
    `#include <project_vertex>
     gl_Position.z -= fieldLayer * (10.0 / 16777215.0) * gl_Position.w * smoothstep(6.0, 26.0, gl_Position.w);`)
  }
  s.fragmentShader=(inside?'varying vec3 vWw;\nuniform float uTime;uniform float uSunny;uniform vec4 uTank[2];uniform vec4 uTankR[2];\n'+ECHO:BROKEN+SIEVE+AIR)+FRAG+(inside?'':OUTSIDE)+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(inside?'':(sheer.on?'float gone=broken(vW);if(gone>1.5||sieve(vW,abs(vNw.y),1.2))discard;diffuseColor.rgb*=1.-.62*gone;':'')+'vec3 aN=normalize(vNw);Air aA=around(vW,aN,vKind);')+'if(vKind>.5)diffuseColor.rgb=clad(diffuseColor.rgb,vKind,vW,normalize(vNw));'+(inside?'':'diffuseColor.rgb=weathered(diffuseColor.rgb,vKind,vW,aN,aA);'))
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(rough>0.)roughnessFactor=rough;').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nif(tilt.x!=0.||tilt.y!=0.)normal=normalize(normal+(viewMatrix*vec4(tilt.x,0.,tilt.y,0.)).xyz);if(dot(bump,bump)>0.)normal=normalize(normal+(viewMatrix*vec4(bump,0.)).xyz);')
   .replace('#include <opaque_fragment>',`if(vKind>6.5&&vKind<7.5){vec3 V=normalize(vW-cameraPosition),N=normalize(vNw);if(dot(V,N)>0.)N=-N;float pr=(vKind-7.)*2.5;vec2 pid=vec2(floor(dot(vW.xz,vec2(-N.z,N.x))/1.45),floor(vW.y/1.7))+pr*61.;vec3 R=reflect(V,normalize(N+vec3(h21(pid)-.5,h21(pid+3.)-.5,h21(pid+8.)-.5)*.030));float f=.20+.66*pow(1.-abs(dot(V,N)),2.4);
 vec3 sky=mix(${inside?'vec3(.60,.68,.70),vec3(.30,.50,.66)':'uLow,uHigh'},clamp(R.y*1.5,0.,1.));sky=mix(${inside?'vec3(.17,.21,.20)':'uLow*.30'},sky,smoothstep(-.1,.16,R.y+.05*sin(R.x*17.+R.z*9.)));${inside?'':'if(uHdr>.5){float az=atan(R.z,R.x),hz=.045+.055*vn(vec2(az*9.,3.))+.035*vn(vec2(az*31.,8.));sky=mix(mix(vec3(.10,.14,.09),uLow*.55,.35+.4*uLamps)*mix(1.,.25,uLamps),heaven(R),smoothstep(hz-.012,hz+.012,R.y));}'}outgoingLight=mix(outgoingLight*.82,sky,f);}
${inside?'if(rough>0.&&rough<.6&&normalize(vNw).y>.75){vec3 V=normalize(vWw-cameraPosition),N=normalize(vec3((vn(vWw.xz*7.)-.5)*.012+tilt.x*.3,1.,(vn(vWw.xz*7.+9.)-.5)*.012+tilt.y*.3)),R=reflect(V,N);float f=(.05+.55*pow(1.-abs(V.y),3.))*(rough<.35?1.:.62);vec4 e=uHdr>.5?echo(vWw,R):vec4(0.);outgoingLight=mix(outgoingLight,mix(vec3(.60,.585,.56),e.rgb,e.a),f);}':'outgoingLight=shine(outgoingLight,diffuseColor.rgb,vKind,vW,aN,aA);if(uHdr>.5){float pk=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),tp=mix(2.6,1.25,smoothstep(25.,110.,distance(vW,cameraPosition)));if(pk>.8)outgoingLight*=(.8+(tp-.8)*(1.-exp(-(pk-.8)/(tp-.8))))/pk;}'}
#include <opaque_fragment>`).replace('#include <fog_fragment>',inside?'#include <fog_fragment>':HAZE);s.uniforms.uFine=air.uFine;s.fragmentShader='uniform float uFine;\n'+s.fragmentShader.replace(/\bfwidth\(/g,'uFine*fwidth(')}   // drawn at half size and added up to full size: the joints may be as fine as the full size allows
 return m
}
export const pane=(inside=false)=>{const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.2,metalness:0,transparent:true,opacity:.42,depthWrite:false})
 if(!inside)m.onBeforeCompile=s=>{wire(s);s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=position;');s.fragmentShader='varying vec3 vW;\n'+BROKEN+SIEVE+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(broken(vW)>1.5||sieve(vW,0.,1.2))discard;').replace('#include <fog_fragment>',HAZE)};return m}

