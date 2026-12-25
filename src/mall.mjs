// 玻璃房 (学生活动中心), inside: a street of shops under a glass roof between two brick halls. After the film of December 2026: covered terrace, west end of the
// first floor, the stair, the ground floor with its shops and the doors to the avenue. Plan as seen from the west door: u to the right (south), v along the street.
// Not on the film and therefore only filled in quietly: the top floor, the rooms behind the shop windows, the far east end.
import {Layout} from './layout.mjs'
const {PI,sin,cos,abs,max,min,round,hypot}=Math
const S=[-1,1],IRON=0x5a6066,CURB=0x2a2d30,BLACK=0x24272a,BLUE=0x2450b8,NAVY=0x24375c,ORANGE=0xe98a2c,CONC=0xa9aba6,TILE=0xdedacf,BRICK=0xc58b76,SAND=0xd2ab7c,OAK=0xd6b683,SLAT=0xb59068,GREY=0x8d979c,DOORGREY=0x5d7384,INK=0x2b2f33,POL=15.3,STEP=0x5b6c7c,RISE=0x30465c
const F1=4.8,F2=9.7,H3=13.2,TOP=17.8,IN=7.45,WE=4.1,CE=3.5,EV=67.1,BAY=i=>.2+7.1*i          // floors, line of the shop windows, edge of the well, end of the halls, rhythm of the fronts
const SLOTS=[-12.4,-11,-9.6,-8.2],BRIDGE=[[23,25.6],[42,44.6]]
/** the parts of a rectangle outside the holes */
function cover([a,b,c,d],holes){const cut=(p,q,i)=>[...new Set([p,q,...holes.flatMap(h=>[h[i],h[i+2]])])].filter(x=>x>=p&&x<=q).sort((x,y)=>x-y),U=cut(a,c,0),V=cut(b,d,1),o=[]
 for(let j=0;j+1<V.length;j++){let run=null;for(let i=0;i+1<U.length;i++){const u=(U[i]+U[i+1])/2,v=(V[j]+V[j+1])/2,free=!holes.some(h=>u>h[0]&&u<h[2]&&v>h[1]&&v<h[3]);if(free)run?run[2]=U[i+1]:run=[U[i],V[j],U[i+1],V[j+1]];if(run&&(!free||i+2===U.length)){o.push(run);run=null}}}return o}
/** steel railing: posts, a round rail on top, thin rods between, dark curb; also along a stair */
function iron(l,u0,v0,u1,v1,z0,z1=z0,{h=1.06,n=5}={}){
 const L=hypot(u1-u0,v1-v0),m=max(1,round(L/1.4)),a=Math.atan2(v1-v0,u1-u0),P=(t,e)=>[u0+(u1-u0)*t,v0+(v1-v0)*t,z0+(z1-z0)*t+e],flat=z0===z1
 for(let i=0;i<=m;i++){const p=P(i/m,0);l.box(p[0],p[1],p[2],.05,.05,h-.01,IRON,0,a)}
 l.bar(P(0,h),P(1,h),.034,IRON,7);for(let i=0;i<n;i++){const e=.2+i*(h-.36)/(n-1);l.bar(P(0,e),P(1,e),.016,IRON,4)}
 if(flat)l.box((u0+u1)/2,(v0+v1)/2,z0,L,.13,.11,CURB,0,a)
 const k=flat?1:4;for(let i=0;i<k;i++){const p=P((i+.5)/k,0),y=P(i/k,0)[2],w=P((i+1)/k,0)[2];l.solid(p[0],p[1],L/k,.09,min(y,w)-.05,max(y,w)+h,a)}}
/** black framed window front on the line u=at, from f to t along the street; open: number of the pane that is left out as a way through */
function front(l,at,f,t,z,h=2.85,{open=-1,band=true,frame=BLACK,row=0}={}){
 const L=t-f,n=max(2,round(L/1.15)),w=L/n
 for(let i=0;i<=n;i++)l.box(at,f+w*i,z,.1,.065,h,frame)
 l.box(at,(f+t)/2,z+h-.08,.1,L,.08,frame);if(row)l.box(at,(f+t)/2,z+row,.09,L,.06,frame)
 for(let i=0;i<n;i++){const c=f+w*(i+.5);if(i===open)continue;l.box(at,c,z,.1,w,.07,frame);l.glass(at,c,z+.07,.02,w-.07,h-.15);if(band)l.box(at,c,z+1.02,.014,w-.07,.14,0xe6ebeb);l.solid(at,c,.12,w,z,z+h)}}
/** picnic set: table and two benches in one colour */
function picnic(l,u,v,col){l.box(u,v,.72,1.25,.62,.05,col);for(const s of S)l.box(u,v+s*.66,.42,1.25,.27,.05,col);for(const x of [-.42,.42]){l.box(u+x,v,0,.06,.06,.72,BLACK);l.box(u+x,v,.3,.05,1.4,.05,BLACK);for(const s of S)l.box(u+x,v+s*.66,0,.05,.05,.42,BLACK)}l.solid(u,v,1.3,.66,0,.78);for(const s of S)l.solid(u,v+s*.66,1.3,.27,0,.46);l.pool(u,v,1.3,1.6)}
/** round white column with a dark foot */
const post=(l,u,v,z0,z1,r=.33)=>{l.cyl(u,v,z0,r,z1-z0,0xf1f0ec,0,20);l.cyl(u,v,z0+.001,r+.035,.16,CURB,0,20);l.solid(u,v,r*1.8,r*1.8,z0,z1)}
/** slats of light wood under a ceiling, long side along v or u */
function slats(l,u0,v0,u1,v1,z,ax='v'){l.quad([u0,v1,z+.07],[u1,v1,z+.07],[u1,v0,z+.07],[u0,v0,z+.07],0x5e4a35);const W=ax==='v'?u1-u0:v1-v0,n=round(W/.17);for(let i=0;i<n;i++){const c=(ax==='v'?u0:v0)+W*(i+.5)/n;ax==='v'?l.box(c,(v0+v1)/2,z,.1,v1-v0,.05,SLAT):l.box((u0+u1)/2,c,z,u1-u0,.1,.05,SLAT)}}
/** flight with a pale sloping underside, edge boards and, if wanted, coloured risers */
function steps(l,u0,u1,vl,vh,z0,z1,n,col,riser){const d=vh>vl?1:-1,run=abs(vh-vl);l.flight(u0,u1,vl,run,n,z0,z1,d,false,col);const A=[vl,z0-.3],B=[vh,z1-.3],q=(u,[v,z],e=0)=>[u,v,z+e];d>0?l.quad(q(u0,A),q(u0,B),q(u1,B),q(u1,A),'white'):l.quad(q(u1,A),q(u1,B),q(u0,B),q(u0,A),'white')
 for(const [u,o] of [[u0,-1],[u1,1]]){const e=u+o*.05,Q=[q(e,A,-.02),q(e,B,-.02),q(e,B,.36),q(e,A,.36)],P=Q.map(p=>[u-o*.002,p[1],p[2]]);const flip=(o>0)===(d>0);flip?l.quad(...Q,'white'):l.quad(...[...Q].reverse(),'white');flip?l.quad(...[...P].reverse(),'white'):l.quad(...P,'white');for(const [i,j] of [[0,1],[2,3]]){const R=[Q[i],Q[j],P[j],P[i]];l.quad(...R,'white');l.quad(...R.reverse(),'white')}}
 if(riser)for(let i=0;i<n;i++){const v=vl+d*(run/n*i-.004),r=(z1-z0)/n,z=z0+r*i;const Q=[[u0,v,z+.01],[u1,v,z+.01],[u1,v,z+r-.012],[u0,v,z+r-.012]];l.quad(...(d>0?Q:Q.reverse()),riser)}}
/** stroke on the wall v=at that is seen from inside (looking to -v); x runs to the viewer's right */
const mark=(l,at,p,q,w,col)=>{const dx=q[0]-p[0],dz=q[1]-p[1],L=hypot(dx,dz)||1,nx=-dz/L*w/2,nz=dx/L*w/2,P=([x,z],s)=>[-(x+s*nx),at,z+s*nz];l.quad(P(p,-1),P(q,-1),P(q,1),P(p,1),col)}
/** round patch on that wall */
const dot=(l,at,x,z,r,col,n=16)=>{for(let i=0;i<n;i++){const p=i/n*2*PI,q=(i+1)/n*2*PI;l.tri([-x,at,z],[-(x+r*cos(p)),at,z+r*sin(p)],[-(x+r*cos(q)),at,z+r*sin(q)],col,0)}}
/** figure of a dancer or a player as a flat picture on the wall of the shops; s: side of the street */
function figure(l,s,v,z,k,col){const at=s*(IN-.115),R=(p,q,w)=>{const dv=q[0]-p[0],dz=q[1]-p[1],L=hypot(dv,dz)||1,a=-dz/L*w/2,b=dv/L*w/2,P=([y,h],e)=>[at,v+(y+e*a)*k*-s,z+(h+e*b)*k];l.quad(P(p,-1),P(q,-1),P(q,1),P(p,1),col)};
 R([0,.95],[.05,1.45],.2);R([0,1.0],[-.3,.5],.12);R([-.3,.5],[-.42,0],.09);R([.02,.98],[.4,.72],.12);R([.4,.72],[.72,.95],.09);R([.02,1.4],[-.42,1.62],.08);R([-.42,1.62],[-.6,1.95],.06);R([.06,1.4],[.42,1.3],.08);R([.42,1.3],[.62,1.6],.06);for(let i=0;i<6;i++){const p=i/6*PI,q=p+PI;R([.08+.1*cos(p),1.62+.1*sin(p)],[.08+.1*cos(q),1.62+.1*sin(q)],.07)}}
export function mall(R){
 const l=new Layout,{a,b,D}=R,flat=(u0,v0,u1,v1,z,col)=>l.quad([u0,v0,z],[u1,v0,z],[u1,v1,z],[u0,v1,z],col)
 const left=R.doors.find(d=>d.side==='left')||{at:2.6,w:3.6}
 // ---- what the room replaces of the world outside: ground beside the halls, the first metre of the terrace, floor of the porch gallery
 for(const q of [[a-1.3,17,a,75.9],[b,-.4,b+1.3,75.9],[a,EV+.1,-IN,75.9],[IN,EV+.1,b,75.9]])l.box((q[0]+q[2])/2,(q[1]+q[3])/2,-.72,q[2]-q[0],q[3]-q[1],.1,0xbdb3a4,4)
 l.box(0,75.25,-.6,8,1.4,.6,'stone',4);l.floor(-8.4,-.4,8.4,0,0,.2,'stone',4)
 l.floor(a-1.35,-.4,a,5.05,F1,.3,CONC,POL);l.box(a-.68,2.3,F1+3.55,1.4,5.6,.14,'white');l.wall('v',5.05,a-1.35,a,3.6,{z:F1,t:.16,col:BRICK,k:1,skirt:null})
 l.decks.push({q:[[a-3.5,-.9],[a,-.9],[a,5],[a-3.5,5]],z:F1})
 l.floor(-8.5,-.36,7.5,0,F1,.1,CONC,POL);l.decks.push({q:[[-8.5,-3.12],[7.5,-3.12],[7.5,0],[-8.5,0]],z:F1});l.solid(-.5,-3.3,16.6,.36,F1-.1,F1+1.5);for(const u of [-8.65,7.65])l.solid(u,-1.7,.3,3.4,F1-.1,F1+1.5)
 for(const u of [-8.1,-4.7,3.7,7.1])l.solid(u,-2.8,.78,.78,F1-.1,F1+4)
 // ---- floors and ceilings
 l.floor(a,0,b,EV,0,.3,TILE,POL);l.floor(-IN,EV,IN,D,0,.3,TILE,POL)
 const well=[[-WE,7.5,WE,23],[-WE,25.6,WE,42],[-WE,44.6,WE,60]],top=[[-WE,7.5,WE,21.5],[-2.5,21.5,2.5,62]]
 for(const q of cover([a,0,b,EV],well))l.floor(...q,F1,.3,CONC,POL);l.floor(-IN,EV,IN,D,F1,.3,CONC,POL)
 for(const q of cover([a,0,b,EV],top))l.floor(...q,F2,.3,CONC,POL);l.floor(-IN,EV,IN,D,F2,.3,CONC,POL)
 for(const q of cover([a,0,b,EV],[[-WE,6.6,WE,EV+1]]))l.box((q[0]+q[2])/2,(q[1]+q[3])/2,H3,q[2]-q[0],q[3]-q[1],.2,'white');for(const s of S)l.box(s*(IN+WE)/2,(EV+D)/2,H3,IN-WE,D-EV,.2,'white')
 for(let i=0;i<61;i++){const v=1.1+i*1.2;for(let j=0;j<9;j++){const u=-6+j*1.5+(i%2)*.75;if(u>6.9||v>D-1||abs(u)<2.6&&v>7&&v<14)continue;flat(u-.07,v-.07,u+.07,v+.07,.004,0x6d3a33)}if(i%2)flat(-IN,v+.58,IN,v+.62,.003,0x8f8b83)}      // small dark red stones in rows, thin dark joints
 for(const u of [-WE-.35,-1.6,1.6,WE+.35])flat(u-.02,0,u+.02,D-.2,.0035,0x77736c)
 slats(l,-IN,.24,IN,7.0,CE,'u');l.box(0,3.6,F1+3.62,2*IN,7,.05,0xd9d8d2);for(let i=0;i<24;i++)l.box(0,.35+i*.285,F1+3.58,2*IN,.03,.05,0xbdbcb5);l.box((a-IN)/2,2.6,F1+3.6,-IN-a,5.1,.05,'white')
 for(const s of S){const p=(x,y)=>[min(s*x,s*y),max(s*x,s*y)],[c,d]=p(WE,IN),[e,f]=p(2.5,WE);slats(l,c,7.0,d,EV,CE);slats(l,c,7.2,d,EV,F1+3.62);slats(l,e,21.7,f,EV,F1+3.62)}
 l.box(0,(60+D)/2,F1-.36,2*WE,D-60,.06,'white');l.box(0,(62+D)/2,F2-.36,2*IN,D-62,.06,'white');for(const v of [62.4,65.6,69.2,72.4])for(const u of [-2,2]){l.lamp(u,v,F1-.36,1.1,.3);l.lamp(u,v,F2-.36,1.1,.3)}
 // white edges of the floors along the well
 const edge=(z,w,v0,v1,h=.86)=>{for(const s of S)l.box(s*(w-.05),(v0+v1)/2,z-h+.02,.1,v1-v0,h-.022,'white')},lip=(z,u0,u1,v,h=.86)=>l.box((u0+u1)/2,v,z-h+.02,u1-u0,.1,h-.022,'white')
 edge(F1,WE,7.5,60);edge(F2,WE,7.5,21.5);edge(F2,2.5,21.5,62);lip(F1,-WE,WE,7.55);lip(F1,-WE,WE,59.95);lip(F2,-WE,WE,7.55);lip(F2,-2.5,2.5,61.95);for(const s of S)lip(F2,min(s*2.5,s*WE),max(s*2.5,s*WE),21.45)
 // bridges across the well: white panels with joints, a brown strip below
 for(const [p,q] of BRIDGE){for(const [v,e] of [[p,-1],[q,1]]){l.box(0,v+e*.04,F1-.8,2*WE,.1,.8,'white');l.box(0,v+e*.05,F1-.87,2*WE,.1,.07,0x8a5a32);for(let i=1;i<6;i++)l.box(-WE+i*2*WE/6,v+e*.093,F1-.76,.02,.008,.74,0xa9a9a4)}slats(l,-WE,p+.1,WE,q-.1,F1-.42,'u')}
 // the crossing on the top floor with the name in red and blue, a second one behind it
 for(const v of [21.45,42]){l.box(0,v-.08,F2-.84,2*WE-.05,.06,1.15,0xeceae4);l.box(0,v-.08,F2-.9,2*WE-.05,.07,.06,0x8a5a32);for(let i=1;i<6;i++)l.box(-WE+i*2*WE/6,v-.115,F2-.84,.02,.008,.5,0xa9a9a4);l.say('集美大学诚毅学院',-3.95,v-.13,F2-.2,.42,{f:'x',center:false,col:0xc23a34});l.say('大学生创新创业园',.15,v-.13,F2-.18,.4,{f:'h',center:false,col:0x2f62ae})}
 // ---- outer walls with the windows of the fronts
 const wins=(from,lo,hi)=>{const o=[];for(let i=from;i<9;i++)o.push({a:BAY(i)+1.6,b:BAY(i)+5.5,lo,hi,t:'win'});return o},small=from=>{const o=[];for(let i=from;i<9;i++)o.push({a:BAY(i)+2.1,b:BAY(i)+4.5,lo:1.35,hi:3.0,t:'win'});return o},W={t:.24,col:'white',skirt:CURB},BK={t:.24,col:BRICK,k:1,skirt:null}
 l.wall('v',b-.12,0,EV,3.9,{...W,open:wins(0,1.65,3.3)});l.wall('v',a+.12,0,EV,3.9,{...W,open:wins(3,1.65,3.3)})
 l.wall('v',b-.12,0,EV,4.5,{...W,z:F1,open:wins(0,.85,3.5)});l.wall('v',a+.12,0,5.2,3.9,{...BK,z:F1,open:[{a:left.at-left.w/2-.35,b:min(5.0,left.at+left.w/2+.5),hi:3.2,t:'gap'}]});l.wall('v',a+.12,5.2,EV,4.5,{...W,z:F1,open:wins(3,.85,3.5)})
 l.wall('v',b-.12,0,EV,3.2,{...W,z:F2,open:small(0)});l.wall('v',a+.12,0,EV,3.2,{...W,z:F2,open:[{a:.6,b:5.6,lo:.2,hi:3,t:'win'},...small(2)]})
 for(const s of S){const p=min(s<0?a:b,s*IN),q=max(s<0?a:b,s*IN);for(const [z,h] of [[0,3.9],[F1,4.5],[F2,3.2]]){l.wall('u',EV-.12,p,q,h,{...W,z});if(!(s<0&&z===F1))l.wall('u',.12,p,q,h,{...W,z})}}
 l.wall('u',.12,a+.24,-IN,3.9,{...BK,z:F1,open:SLOTS.map(u=>({a:u-.3,b:u+.3,hi:3.6,t:'gap'}))})
 // four tall openings beside the terrace: deep brick jambs, a railing in front of them
 for(const u of SLOTS)for(const e of S)l.box(u+e*.36,.47,F1,.12,.46,3.6,BRICK,1);l.wall('u',.68,-13.1,-7.5,3.6,{z:F1,t:.04,col:BRICK,k:1,skirt:null,open:SLOTS.map(u=>({a:u-.3,b:u+.3,hi:3.6,t:'gap'}))});iron(l,-13.3,1.05,-7.9,1.05,F1)
 // blue plate on a pier, black sign of the drinking water at the corner
 {const y=.72;l.box(-8.9,y,F1+1.75,.44,.03,.28,BLUE);for(const z of [1.81,1.9])l.box(-8.9,y+.02,F1+z,.34,.01,.045,'paper');const u=-7.78;l.box(u,y,F1+1.55,.44,.04,.6,BLACK);l.tri([u+.12,y+.026,F1+1.9],[u-.12,y+.026,F1+1.9],[u,y+.026,F1+2.09],0x3aa7e6,0);for(let i=0;i<10;i++){const p=i/10*PI,q=(i+1)/10*PI;l.tri([u,y+.026,F1+1.9],[u+.12*cos(p),y+.026,F1+1.9-.12*sin(p)],[u+.12*cos(q),y+.026,F1+1.9-.12*sin(q)],0x3aa7e6,0)}l.say('饮水处',u,y+.03,F1+1.62,.115,{f:'h',a:PI,col:0x3aa7e6})}
 // ---- west end of the first floor: brick wall with a grey door, fire cabinet at its corner, the closed counter of the card office
 l.wall('u',5.15,a+.24,-IN-.2,3.9,{...BK,t:.2,z:F1,open:[{a:-15.9,b:-14.9,hi:2.2,t:'shut'}]});l.box(-15.4,5.03,F1,.9,.03,2.12,DOORGREY);l.box(-15.05,5.0,F1+1,.04,.05,.16,'steel');l.box(-14.4,5.03,F1+1.6,.24,.03,.16,'steel');l.box(-12.6,5.03,F1+1.7,.5,.03,.34,BLUE)
 for(const [z,c] of [[.74,0xe8e4dc],[1.22,0xb23a34]])l.box(-8.05,5.03,F1+z,.46,.05,.46,'white').box(-8.05,5.0,F1+z+.06,.35,.02,.34,c)
 const X=IN+.1;l.wall('v',X,.24,7.2,3.9,{z:F1,t:.2,col:'white',skirt:null,open:[{a:1.25,b:4.75,hi:2.5,t:'gap'}]});for(let i=0;i<15;i++)l.box(X+.02,3,F1+.01+i*.165,.05,3.5,.15,i%2?0xe6e6df:0xdcdcd4);l.solid(X,3,.1,3.5,F1,F1+2.5);l.box(IN-.12,3.4,F1+2.5,.12,6.3,.28,0xc02b2e);l.box(IN-.12,3.4,F1+2.78,.12,6.3,.42,0xe9e6de)
 l.say('校园卡管理中心',IN-.19,2.9,F1+2.83,.33,{f:'h',a:-PI/2,col:INK});l.box(IN-.08,5.75,F1,.14,1.7,1.25,0x9a5a36);l.box(IN-.09,5.75,F1+1.25,.1,1.7,1.2,0xe8e6e0);l.box(IN-.2,.72,F1,.62,.6,3.62,BRICK,1);l.solid(IN-.2,.72,.62,.6,F1,F1+3.62)
 l.box(6.7,-.8,F1,.42,.42,.62,BLACK);l.solid(6.7,-.8,.42,.42,F1,F1+.66)
 // ---- galleries: white walls with black window fronts, a grey panel between them
 for(const s of S)for(const z of [F1,F2]){const h=z===F1?3.9:3.2,at=s*(IN+.1),P=[];for(let i=1;i<9;i++)if(!(s>0&&i===0))P.push([BAY(i)+.75,BAY(i)+5.35]);l.wall('v',at,s>0||z===F2?7.0:5.2,EV,h,{z,t:.2,col:'white',skirt:CURB,open:P.map(([p,q])=>({a:p,b:q,hi:z===F1?2.9:2.6,t:'gap'}))})
  for(const [p,q] of P){front(l,at,p,q,z,z===F1?2.9:2.6);l.box(s*(IN-.02),q+1.05,z+.7,.05,.36,1.55,GREY);l.box(s*(IN-.05),q+1.05,z+1.75,.02,.26,.3,0x6b757a)}
  for(let i=2;i<9;i+=2)l.wall('u',BAY(i)+6.4,min(at,s<0?a:b),max(at,s<0?a:b),h,{z,t:.16,col:'white',skirt:CURB})}
 l.wall('v',-IN-.1,.24,7.0,3.2,{...W,z:F2,t:.2});l.wall('v',IN+.1,.24,7.0,3.2,{...W,z:F2,t:.2})
 l.wall('u',.12,-IN,IN,3.2,{...W,z:F2,open:[-5.4,-1.8,1.8,5.4].map(u=>({a:u-1.15,b:u+1.15,lo:.7,hi:2.9,t:'win'}))})
 for(let i=1;i<10;i++)for(const s of S)if(BAY(i)<EV-1){post(l,s*(WE+.38),BAY(i),0,CE+.02);post(l,s*(WE+.38),BAY(i),F1,F1+3.64);post(l,s*(WE+.38),BAY(i),F2,H3)}
 l.box(IN-.06,9.6,F1+2.62,.1,2.6,.52,0xe98d62);l.box(IN-.12,9.6,F1+2.7,.02,2.3,.36,0xfbe9dc)
 // ---- railings
 const run=[[7.55,23],[25.6,42],[44.6,60]];for(const s of S){for(const [p,q] of run)iron(l,s*WE,p,s*WE,q,F1);iron(l,min(s*WE,s*2.5),7.45,max(s*WE,s*2.5),7.45,F1);iron(l,s*WE,7.55,s*WE,21.5,F2);iron(l,s*2.5,21.6,s*2.5,62,F2);iron(l,min(s*2.5,s*WE),21.6,max(s*2.5,s*WE),21.6,F2)}
 for(const [p,q] of BRIDGE)for(const v of [p,q])iron(l,-WE,v,WE,v,F1);iron(l,-WE,60,WE,60,F1);iron(l,-2.5,62,2.5,62,F2);iron(l,-WE,7.45,-2.5,7.45,F2);iron(l,.05,7.45,WE,7.45,F2)
 // ---- the stair: down on the north side, up on the south side; blue risers below, dark blue steps above, a cage of rods at its foot
 const GO=[-2.4,-.12],UP=[.12,2.4]
 steps(l,...UP,7.45,11.35,0,2.4,15,CONC);l.floor(-2.4,11.35,2.4,13.35,2.4,.2,CONC,POL);l.box(0,12.35,2.16,4.8,2,.05,'white');steps(l,...GO,11.35,7.5,2.4,F1,15,0x3a3f44,0x2a5fb0)
 steps(l,...UP,7.5,11.7,F1,7.25,15,STEP,RISE);l.floor(-2.4,11.7,2.4,13.6,7.25,.2,STEP,POL);l.box(0,12.65,6.99,4.8,1.9,.06,'white');steps(l,...GO,11.7,7.5,7.25,F2,15,STEP,RISE)
 for(const [z0,z1,z2] of [[0,2.1,F1],[F1,6.6,F2]]){const e=z0?11.7:11.35,f=z0?13.6:13.35;iron(l,2.42,7.5,2.42,e,z0,z1);iron(l,.1,7.5,.1,e,z0,z1);iron(l,-.1,e,-.1,7.5,z1,z2);iron(l,-2.42,e,-2.42,7.5,z1,z2);iron(l,-2.42,f,2.42,f,z1);for(const s of S)iron(l,s*2.42,e,s*2.42,f,z1)}
 // slogan boards on the railing of the landing: the red one can be read
 l.box(1.55,13.43,2.24,1.6,.03,.92,0xc41f24);l.say('学车',1.55,13.45,2.42,.62,{f:'h',a:PI,col:0xf4d13a});l.say('学车',1.55,13.41,2.42,.62,{f:'h',col:0xf4d13a});l.box(-.35,13.43,2.24,2.0,.03,.92,0xe9b7b9)
 for(const u of [0,2.52]){for(let i=0;i<14;i++)l.bar([u,7.4,F1+.12+i*.17],[u,9.3,F1+.12+i*.17],.017,IRON,4);for(const v of [7.4,9.3])l.box(u,v,F1,.06,.06,2.95,IRON);l.solid(u,8.35,.06,1.9,F1,F1+2.4)}
 for(let i=0;i<14;i++)l.bar([2.52,7.4,F1+.12+i*.17],[4.05,7.4,F1+.12+i*.17],.017,IRON,4);l.box(-.02,8.1,F1+1.5,.02,.36,.5,0xe88aa0)
 l.box(2.05,7.32,F1+2.35,4.3,.08,.62,NAVY);dotUp(l,.3,7.27,F1+2.66,.17,0xb8322f);l.say('大学生创新创业园',2.3,7.27,F1+2.49,.36,{f:'h',col:0xe9edf2})
 // ---- lantern: white shaft, cream beams, pale louvres, the glass itself
 for(const s of S)l.box(s*(WE+.06),(6.6+D)/2,H3,.12,D-6.6,TOP-H3,'white');l.box(0,6.55,H3,2*WE,.12,TOP-H3+.5,'white');l.wall('u',D-.12,-IN,IN,TOP-H3,{...W,z:H3,skirt:null})
 for(let v=8.9;v<D-1;v+=3.55){l.box(0,v,H3+.3,2*WE,.22,.42,0xeee6d2);l.box(0,v,TOP-.3,2*WE,.16,.3,'white');for(let i=1;i<5;i++)l.box(0,v+i*.71,H3+.42,2*WE,.05,.22,0xe6d9bb)}for(const u of [-1.4,1.4])l.box(u,(7+D)/2,H3+.36,.12,D-7.4,.3,0xeee6d2)
 for(const s of S)l.G.quad([s*WE,6.6,TOP],[s*WE,D,TOP],[0,D,TOP+.55],[0,6.6,TOP+.55],0xbcd2d6)
 // ---- far east end: glass on three sides, dark doors
 for(const s of S)for(const [z,h] of [[0,3.9],[F1,4.5],[F2,3.2]])l.wall('v',s*(IN-.1),EV,D,h,{...W,z,t:.2,open:[{a:EV+.5,b:D-.5,lo:.1,hi:h-.5,t:'glass'}]})
 const back=R.doors.find(d=>d.side==='back')||{at:0,w:4};l.wall('u',D-.12,-IN,IN,3.9,{...W,open:[{a:-6.9,b:back.at-back.w/2,lo:.1,hi:3,t:'glass'},{a:back.at-back.w/2,b:back.at+back.w/2,hi:2.8,t:'gap'},{a:back.at+back.w/2,b:6.9,lo:.1,hi:3,t:'glass'}]})
 for(const [z,h] of [[F1,4.5],[F2,3.2]])l.wall('u',D-.12,-IN,IN,h,{...W,z,open:[{a:-6.9,b:-.1,lo:.1,hi:h-.6,t:'glass'},{a:.1,b:6.9,lo:.1,hi:h-.6,t:'glass'}]})
 street(l,R,flat);return {levels:[[l,0]],n:3,all:true}}
/** round patch that is read looking in (+v) */
function dotUp(l,u,v,z,r,col,n=16){for(let i=0;i<n;i++){const p=i/n*2*PI,q=(i+1)/n*2*PI;l.tri([u,v,z],[u+r*cos(p),v,z+r*sin(p)],[u+r*cos(q),v,z+r*sin(q)],col,0)}}
const fruit=(l,u,v,z,col,r=.075)=>{l.cyl(u,v,z,r*.55,r*.75,col,0,8,r);l.cyl(u,v,z+r*.75,r,r*.85,col,0,8,r*.45)}
/** the ground floor: doors, mural, shops on both sides, tables */
function street(l,R,flat){
 const {a,b,D}=R,f=.25,UC=-.5
 // ---- west wall from inside: glass doors with three light boxes under a blue beam, brick with wooden shelves on the right, the mural on the left
 l.wall('u',.12,-IN,UC-3.35,3.62,{t:.24,col:SAND,k:1,skirt:null});l.wall('u',.12,UC+3.35,IN,3.62,{t:.24,col:0xe8744a,skirt:null});l.box(UC,.12,3.02,6.7,.24,.6,'white')
 l.box(UC,.3,3.02,7.0,.34,.5,BLUE);for(const [u,w,c] of [[UC+2.25,2.2,0xf0e27a],[UC,2.1,0x2147c4],[UC-2.25,2.2,0xf3e3cf]])l.box(u,.22,2.42,w,.2,.56,c)
 l.say('可',UC+.72,.33,2.55,.34,{f:'h',a:PI,center:false,col:0xf0842c});l.say('思汉',UC+.36,.33,2.55,.34,{f:'h',a:PI,center:false,col:'white'});l.say('超市',UC-.38,.33,2.55,.26,{f:'h',a:PI,center:false,col:'white'})
 l.box(UC+3.0,.33,2.6,.42,.01,.26,0xd8433a);l.box(UC+1.45,.33,2.5,.4,.01,.4,0xe2a98a);l.box(UC-3.0,.33,2.5,.4,.01,.42,0xd99a76);l.box(UC-2.1,.33,2.56,.5,.01,.2,0x2f62b8)
 for(const u of [-3.35,-1.75,1.75,3.35])l.box(UC+u,.12,0,.09,.12,2.42,BLACK);for(const s of S){l.glass(UC+s*2.55,.12,.05,1.5,.02,2.32);l.solid(UC+s*2.55,.12,1.6,.14,0,2.4);l.box(UC+s*2.55,.12,0,1.6,.12,.06,BLACK);const u=UC+s*1.68;l.glass(u,.95,.05,.02,1.5,2.3);l.solid(u,.95,.06,1.5,0,2.4);l.box(u,1.7,0,.05,.05,2.38,BLACK);l.box(u,.95,2.3,.05,1.5,.07,BLACK);l.box(u-s*.07,1.5,.5,.04,.04,1.6,BLACK)}l.box(UC,.12,2.36,6.7,.12,.07,BLACK);l.box(UC,1.0,0,3.1,1.3,.012,0x7a2a2a)
 {const u0=-6.75,w=2.0;for(const x of [0,.5,1,1.5,2])l.box(u0+x*w/2,.44,0,.035,.32,x<1?1.55:1.15,OAK);for(let i=0;i<4;i++)l.box(u0+w/2,.44,.05+i*.36,w,.32,.03,OAK);for(let i=0;i<13;i++)l.box(u0+.12+(i*.37)%1.8,.42,.08+.36*(i%3),.07+.03*(i%3),.2,.2+.03*(i%2),['b1','b2','b3','b5','b7'][i%5]);l.solid(u0+w/2,.44,w,.32,0,1.5);l.put('stool',-4.6,.95);for(const [x,z,w_,h,c] of [[-4.3,1.75,.62,.42,'paper'],[-4.32,1.2,.44,.42,0xd9e2ea],[-4.28,2.22,.4,.26,0xbfd8c8]])l.box(x,.26,z,w_,.02,h,c);l.box(-6.1,.27,2.55,.62,.05,.24,0x1f7a4a)}
 // mural: green field on orange, clouds, a dashed route and an aeroplane (the two handwritten lines cannot be read on the film)
 {const m=f+.012,x0=-6.95;l.quad([-(x0),m,.02],[-(x0+3.25),m,.02],[-(x0+3.05),m,1.75],[-(x0),m,2.3],0x3a8864);for(const [x,z,r] of [[.25,2.72,.3],[.62,2.86,.36],[1.02,2.7,.3],[1.35,2.62,.22],[.45,2.5,.26],[.95,2.5,.24]])dot(l,m+.004,x0+x,z,r,0xf4f1ec);const P=[[.35,.95],[.55,1.25],[.9,1.62],[1.25,1.72],[1.4,1.5],[1.7,1.32],[2.1,1.38],[2.45,1.5]];for(let i=0;i+1<P.length;i++)for(const t of [.08,.55]){const q=k=>[x0+P[i][0]+(P[i+1][0]-P[i][0])*k,P[i][1]+(P[i+1][1]-P[i][1])*k];mark(l,m+.006,q(t),q(t+.3),.03,0xf4f1ec)}
  mark(l,m+.008,[x0+2.15,1.12],[x0+3.0,1.42],.17,0xf2f2f4);mark(l,m+.01,[x0+2.42,1.2],[x0+2.62,.92],.11,0x5a5fa8);mark(l,m+.01,[x0+2.2,1.14],[x0+2.12,1.4],.1,0x5a5fa8);dot(l,m+.009,x0+3.02,1.42,.085,0xf2f2f4,10);l.box(-(x0+.28),m,.82,.32,.01,.2,0xf4f1ec)
  for(const [x,z,w] of [[1.75,2.98,1.3],[2.05,2.62,1.05]])void [x,z,w]}
 // food cart 诚毅, notice on a stand, barrels
 {const u=5.1,v=1.15;l.box(u,v,.42,1.05,.7,.5,0x1d5a44);l.box(u,v,.92,1.0,.66,.75,0xe85f28);l.box(u,v,1.75,1.25,.9,.2,0xf4efe6);for(const s of S)l.box(u+s*.5,v,.9,.05,.05,.9,BLACK);l.say('诚',u,v+.34,1.32,.34,{f:'h',a:PI,col:'white'});l.say('毅',u,v+.34,.97,.34,{f:'h',a:PI,col:'white'});for(const s of S)for(let i=0;i<14;i++){const p=i/14*2*PI,q=(i+1)/14*2*PI;l.bar([u+s*.54,v+.28*cos(p),.3+.28*sin(p)],[u+s*.54,v+.28*cos(q),.3+.28*sin(q)],.02,BLACK,4)}l.solid(u,v,1.25,.9,0,2)
  l.box(3.6,1.05,.55,.5,.03,.75,'paper');l.box(3.6,1.04,1.18,.4,.05,.08,0x3a6fb4);for(const s of S)l.box(3.6+s*.22,1.05,0,.03,.03,.6,'steel');l.solid(3.6,1.05,.5,.2,0,1.3);for(const [x,y,c] of [[6.85,1.0,0x2e8a4c],[6.75,1.6,0xe0702a]])for(let i=0;i<3;i++)l.cyl(x,y,i*.36,.26,.34,i%2?0xe0702a:c,0,16);l.solid(6.8,1.3,.6,1.2,0,1.1)}
 // ---- the two rows of shops
 const N=-(IN+.1),Q=IN+.1,HW=2.78
 l.wall('v',N,.24,7.0,3.9,{t:.2,col:SAND,k:1,skirt:null});l.box(-IN+.05,5.4,2.2,.06,.5,.22,0x1f8a4c)
 const NO=[[14.5,20.3],[24.4,27.2],[37.0,41.4],[44.6,48.6],[52,56.2],[59.2,63]],SO=[[1.2,5.2],[7.6,13.7],[14.7,20.0],[21.8,27.4],[29.0,34.2],[37,41.2],[45,49],[52.4,56.4],[59.4,63.2]]
 l.wall('v',N,7.0,EV,3.9,{t:.2,col:'white',skirt:CURB,open:NO.map(([p,q])=>({a:p,b:q,hi:HW,t:'gap'}))});l.wall('v',Q,.24,EV,3.9,{t:.2,col:'white',skirt:CURB,open:SO.map(([p,q])=>({a:p,b:q,hi:HW,t:'gap'}))})
 for(const [p,q] of NO.slice(2))front(l,N,p,q,0,HW);front(l,N,14.5,20.3,0,HW,{open:2,band:false});front(l,N,24.4,27.2,0,HW,{open:1,band:false});for(const [p,q] of SO.slice(2))front(l,Q,p,q,0,HW);front(l,Q,1.2,5.2,0,HW,{frame:0x2c5b41,band:false,row:2.1});front(l,Q,7.6,13.7,0,HW,{open:4,band:false})
 for(const s of S){const p=s<0?13.9:7.1;l.box(s*(IN-.06),(p+63.6)/2,HW+.06,.12,63.6-p,.68,BLUE);l.box(s*(IN-.08),(p+63.6)/2,HW-.01,.16,63.6-p,.08,ORANGE)}
 const sign=(s,v,size,text,col,z=HW+.18,o={})=>l.say(text,s*(IN-.135),v,z,size,{f:'h',a:-s*PI/2,col,...o})
 sign(-1,16.4,.5,'鲜果匠','white');{const w=sign(-1,26.6,.5,'K',0xf0a02c,HW+.18,{center:false});sign(-1,26.6+w+.05,.5,'ESIHAN MART','white',HW+.18,{center:false})}for(let i=0;i<7;i++){const v=24.3+i*.2,x=-(IN-.135),z=HW+.4;for(const e of S)l.quad(...(e<0?[[x,v,z+.16],[x,v+.07,z+.16],[x,v+.16,z],[x,v+.09,z]].reverse():[[x,v,z-.16],[x,v+.07,z-.16],[x,v+.16,z],[x,v+.09,z]]),0xf4f6f8)}
 l.bar([-(IN-.15),21.2,HW+.32],[-(IN-.15),21.5,HW+.32],.02,'white',5);for(const e of [-.16,.16])for(let i=0;i<10;i++){const p=i/10*2*PI,q=(i+1)/10*2*PI;l.bar([-(IN-.15),21.35+e+.1*cos(p),HW+.42+.1*sin(p)],[-(IN-.15),21.35+e+.1*cos(q),HW+.42+.1*sin(q)],.016,'white',4)}
 sign(1,10.6,.56,'金科文印','white');sign(1,24.6,.44,'手机电脑维修',0xe6d23c);sign(1,31.6,.42,'文印',0xe6d23c);l.box(IN-.16,17.0,1.35,.05,.5,.62,0x2450b8);l.say('二入口',IN-.19,17.0,1.55,.16,{f:'h',a:-PI/2,col:'white'})
 // posters and pictures between the shops, seen while walking along
 const pic=(s,v,z,w,h,c,c2)=>{l.box(s*(IN-.03),v,z,.05,w,h,c);if(c2!=null)l.box(s*(IN-.06),v,z+h*.12,.02,w*.8,h*.6,c2)}
 pic(-1,10.6,.35,2.6,2.0,0x58a8c8,0x5f9a4e);l.box(-IN+.06,10.6,1.5,.02,2.4,.7,0xa9d5e6);pic(-1,21.5,1.0,2.0,1.35,0xf6e9ec,0xe8b0a4);l.box(-IN+.09,21.5,2.12,.02,1.9,.2,0xc92f3a);l.box(-IN+.1,22.75,1.95,.05,.42,.2,0x1f9a55);pic(-1,23.5,.1,.95,2.5,BLACK,0x3a3f45);l.box(-IN+.1,23.5,.7,.02,.3,1.4,0xe8e6e0)
 pic(1,20.9,.55,1.2,1.9,'paper',0x59606a);pic(1,28.2,.3,1.0,2.2,'paper',0xb6c3d6);for(let i=0;i<6;i++)l.box(IN-.08,28.2,.7+i*.25,.02,.7,.12,i%2?0xc4403c:0x3a62ae);pic(1,14.2,.6,.7,1.7,0xe9ecef,0x7f93a8);pic(1,35.6,.5,1.7,1.9,0xe8eaec,0x86a0b8)
 for(const [v,k] of [[29.0,1.05],[34.6,1.1]])figure(l,-1,v,.35,k,0x3a2b2b);for(const [v,k] of [[31.8,1],[36,.9]])figure(l,-1,v,.4,k,0xb5472f);pic(-1,33.2,.8,.75,1.5,INK,0x8a5a46);pic(-1,42.9,.5,1.9,1.8,0xe6e8ea,0x9bb2a4);pic(-1,50.2,.5,1.7,1.8,0xe6e8ea,0xc99a78);pic(1,43,.5,1.9,1.8,0xe6e8ea,0x9aa7c4);pic(1,50.6,.5,1.9,1.8,0xe6e8ea,0xb98f86)
 // rooms behind the windows
 const room=(s,p,q,deep,c='soft',fl=TILE)=>{const u=s*(IN+deep),x0=min(s*(IN+.2),u),x1=max(s*(IN+.2),u);l.wall('v',u,p,q,3.7,{t:.14,col:c,skirt:null});for(const v of [p,q])l.wall('u',v,x0,x1,3.7,{t:.14,col:c,skirt:null});l.box((x0+x1)/2,(p+q)/2,3.5,x1-x0,q-p,.06,'white');if(fl!==TILE)flat(x0,p,x1,q,.006,fl)}
 room(-1,14.2,20.6,5.6,0xf3e2c4,0xbfd9c4);room(-1,21.0,36.2,9.6,0xf1efe9,0xe6e4dc);for(const [p,q] of NO.slice(2))room(-1,p-.3,q+.3,3.6,0x9aa0a4);room(1,.4,6.2,4.6,0x3d6b52);room(1,7.0,14.05,6.6,0xf4f2ee);for(const [p,q] of SO.slice(2))room(1,p-.3,q+.3,3.4,0x8f969b)
 // 鲜果匠: fruit in sloping boxes, green counter, oven and crates before the door, a folding table, the yellow square
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){const u=-12.6+i*.02,v=15.1+i*1.0,z=.5+j*.45;l.box(-12.45+j*-.0,v,z,.7-.12*j,.92,.12,OAK);for(let k=0;k<12;k++)fruit(l,-12.66+.16*(k%3)+.05*(floorDiv(k,3)%2),v-.36+.2*floorDiv(k,3),z+.12,[0xe2502e,0xf2a126,0x7fae3c,0xf2d24a,0xc23a46][(i+j*2)%5]);void u}l.solid(-12.45,17.1,.8,5.2,0,1.6)
 l.box(-9.9,18.9,0,.7,1.8,.92,0x4f9a56);l.box(-9.9,18.9,.92,.8,1.9,.05,OAK);l.solid(-9.9,18.9,.8,1.9,0,1);l.box(-9.9,15.7,0,.9,1.3,.74,OAK);for(let i=0;i<15;i++)fruit(l,-10.15+.25*(i%3),15.2+.24*floorDiv(i,3),.74,[0xe2502e,0xf2a126,0xd23a3a][floorDiv(i,3)%3],.09);l.solid(-9.9,15.7,.9,1.3,0,.9);l.put('till',-11.2,19.9,PI/2);for(let i=0;i<3;i++)l.lamp(-10.2,15.4+i*2,3.44,.3,1.2)
 l.box(-6.95,20.9,0,.62,.75,1.65,0xb9bec1);l.box(-6.62,20.9,.8,.02,.6,.5,INK);l.box(-6.62,20.9,.2,.02,.6,.45,0x8d9396);l.solid(-6.95,20.9,.62,.75,0,1.65);for(let i=0;i<4;i++)l.box(-6.4+.02*(i%2),21.8,.02+i*.19,.6,.45,.17,i%2?0x26386a:0x2c4488);l.solid(-6.4,21.8,.62,.47,0,.8);l.put('cafe',-6.3,19.5);l.box(-6.0,22.6,.42,.42,.42,.04,'paper');for(const x of [-.18,.18])for(const y of [-.18,.18])l.box(-6+x,22.6+y,0,.035,.035,.42,'paper');l.box(-6.2,22.6,.6,.04,.4,.3,'paper');l.solid(-6,22.6,.44,.44,0,.9)
 for(const [p,q,r,s] of [[-6.5,22.9,-4.9,22.96],[-6.5,24.3,-4.9,24.36],[-6.5,22.9,-6.44,24.36],[-4.96,22.9,-4.9,24.36]])flat(p,q,r,s,.0045,0xe8c22e)
 // 可思汉: shelves, fridges and a till behind the pictures
 for(let i=0;i<4;i++)for(const u of [-10.4,-13.4])l.put('goods',u,23.4+i*2.4+2.6,0);for(let i=0;i<8;i++)l.put('fridge',-16.5,22.0+i*1.42,PI/2);l.put('till',-9.2,22.6,PI/2);l.put('till',-9.2,24.2,PI/2);for(let i=0;i<4;i++)for(const u of [-10,-14])l.lamp(u,23+i*3.6,3.44,.3,1.4)
 // 金科文印: copiers and racks of paper; green shop with a red carpet
 for(let i=0;i<3;i++)l.put('copier',13.2,8.4+i*1.7,-PI/2);l.put('desk2',9.6,9.0,PI/2);l.box(8.6,7.45,0,1.6,.4,1.9,'white');for(let j=0;j<5;j++)for(let i=0;i<5;i++)l.box(8.0+i*.3,7.68,.2+j*.36,.24,.04,.28,['g1','g2','g3','g4','g6'][(i+j*2)%5]);l.solid(8.6,7.45,1.6,.4,0,1.9);for(let i=0;i<3;i++)l.lamp(10.4,8.2+i*2.2,3.44,.3,1.2)
 l.box(6.6,3.2,.001,1.5,2.2,.012,0xb0282c);l.box(IN-.06,3.2,2.86,.1,3.2,.5,0x173a2a);for(let i=0;i<9;i++)l.box(IN-.12,1.95+i*.3,2.98+.05*(i%3),.02,.2,.05,0x5fe08a);for(let i=0;i<3;i++)l.box(9.6,1.6+i*1.5,.4,.5,1.2,1.5,[0x2e6b4c,0x7fae3c,0xe2a33a][i])
 // ---- lights under the slats, signs with the running figure
 for(const s of S)for(let i=0;i<9;i++){l.lamp(s*5.8,9.6+i*7.1,CE,.32,1.1);l.lamp(s*6.0,9.6+i*7.1,F1+3.62,.32,1.1);l.lamp(s*5.8,9.6+i*7.1,H3,.32,1.1)}for(const u of [-5,0,5])for(const v of [2.2,5.2]){l.lamp(u,v,CE,1.1,.3);l.lamp(u,v,F1+3.58,1.0,.42);l.lamp(u,v,H3,1.1,.3)}for(const v of [1.6,3.6])for(const u of [-10,-13.6,-16.6])l.lamp(u,v,F1+3.6,.9,.42)
 for(const [u,v] of [[5.4,36.2],[-5.4,36.2],[5.4,57.4],[-5.4,57.4]])l.box(u,v,2.95,.5,.05,.22,0x1f9a55)
 // ---- counter, bench and wooden box at the foot of the landing, two rows of picnic tables, yellow posts
 l.box(.5,17.4,.88,1.0,4.2,.06,OAK);l.box(.5,15.45,0,.95,.3,.88,OAK);l.box(.5,19.3,0,.95,.3,.88,OAK);l.solid(.5,17.4,1.0,4.2,0,.96);l.box(.5,20.35,.42,1.3,.42,.06,0x8a5a42);l.box(.5,20.58,.48,1.3,.06,.5,0x8a5a42);for(const x of [-.55,.55])l.box(.5+x,20.35,0,.06,.4,.42,BLACK);l.solid(.5,20.45,1.3,.5,0,.9);l.box(2.35,20.6,0,1.2,1.2,.98,OAK);l.box(2.35,19.98,.08,1.08,.02,.82,0xbf9d68);l.solid(2.35,20.6,1.2,1.2,0,.98)
 const RED=0xc8353a,BLU=0x2c5fb8,dice=(s=>()=>(s=(s*16807+11)%2147483647)/2147483647)(977);for(let i=0;i<14;i++){const v=24+i*2.55;if(abs(v-34.2)<.6)continue;for(const [u,o] of [[-.75,0],[1.75,1]]){const c=(i+o)%3===1?RED:BLU;picnic(l,u,v,c);if(dice()<.42)l.folk.push([u-.25,v+.62,PI,Math.floor(dice()*9),true,0]);if(dice()<.3)l.folk.push([u+.3,v-.62,0,Math.floor(dice()*9),true,0])}}
 for(const [u,v] of [[-5.2,26.6],[4.8,30.6],[4.8,36.4],[-5.2,41.8]]){l.cyl(u,v,0,.09,1.1,0xe9c52f,0,12);l.cyl(u,v,.7,.094,.14,INK,0,12);l.solid(u,v,.2,.2,0,1.1)}
 for(const [u,v,t] of [[-6.6,28.4,0],[-6.6,30.2,1],[-6.6,38.6,0],[6.5,35.6,1],[-6.6,46.8,1]]){l.put('cafe',u,v);l.put('chair',u,v-.85,PI);if(t)l.folk.push([u,v+.8,PI,5+t,false])}l.box(-6.95,27.75,0,.45,1.1,.95,'white');l.solid(-6.95,27.75,.45,1.1,0,.95)
 l.folk.push([-9.0,16.9,PI/2,2,false],[-4.9,21.4,1.2,6,false],[4.7,12.6,-2.2,3,false],[-.6,20.9,PI,4,false],[2.9,4.6,.4,7,false],[-3.4,4.9,2.8,1,false],[-5.6,33,1.7,8,false],[5.4,47,-1.4,2,false],[-5.7,5,PI,5,false,F1],[5.6,15,-.6,0,false,F1],[-5.8,27,1.5,3,false,F1])
 l.shade(-IN,.24,IN,7,0,CE,.7)}
const floorDiv=(p,q)=>Math.floor(p/q)
