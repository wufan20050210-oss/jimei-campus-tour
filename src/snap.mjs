// Photographs: the picture is the canvas itself, one filter, and if wanted a white border with place, date and postmark like a postcard.
const {cos,sin,PI,max,min,round}=Math
// each filter: three rows of r g b and an offset
export const LOOKS_=[['原色',[1,0,0,0, 0,1,0,0, 0,0,1,0]],['暖阳',[1.10,.05,0,.015, .02,1.02,0,.005, 0,.02,.86,-.01]],['胶片',[1.05,.06,-.04,.035, .02,.98,.03,.03, .0,.06,.88,.055]],['青空',[.90,.03,.03,0, .0,1.03,.02,.005, 0,.05,1.12,.015]],['黑白',[.30,.60,.12,-.01, .30,.60,.12,-.01, .30,.60,.12,-.01]],['旧照片',[.42,.60,.14,.04, .36,.54,.12,.02, .26,.42,.10,.0]]]
export function snapshots(E){ // E: S, canvas(), place(), name(), panel, close, msg, tone, noise, count, hud, mobile
 const {S}=E,$=k=>document.getElementById(k),st={on:false,look:0,mm:22,card:true,face:false,grid:true};let url=null
 const svg='<svg width="0" height="0" style="position:absolute" aria-hidden="true">'+LOOKS_.map(([,m],i)=>`<filter id="look${i}" color-interpolation-filters="sRGB"><feColorMatrix values="${m.slice(0,3).join(' ')} 0 ${m[3]} ${m.slice(4,7).join(' ')} 0 ${m[7]} ${m.slice(8,11).join(' ')} 0 ${m[11]} 0 0 0 1 0"/></filter>`).join('')+'</svg>';document.body.insertAdjacentHTML('beforeend',svg)
 const MM=[[22,'广角'],[35,'35'],[50,'50'],[85,'85']]
 function ui(){$('cam').hidden=!st.on;document.body.classList.toggle('shoot',st.on);$('thirds').hidden=!st.on||!st.grid;const c=E.canvas();if(c)c.style.filter=st.on&&st.look?`url(#look${st.look})`:'';S.lens=st.on?st.mm:0;if(!st.on)return
  $('camLooks').innerHTML=LOOKS_.map(([n],i)=>`<button data-cam="look:${i}" class="${i===st.look?'on':''}">${n}</button>`).join('');$('camMM').innerHTML=MM.map(([m,n])=>`<button data-cam="mm:${m}" class="${m===st.mm?'on':''}">${n}</button>`).join('')
  $('camCard').classList.toggle('on',st.card);$('camFace').classList.toggle('on',st.face);$('camGrid').classList.toggle('on',st.grid)}
 const today=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return [d.getFullYear(),p(d.getMonth()+1),p(d.getDate())]}
 function develop(src){
  const w=src.width,h=src.height,c=document.createElement('canvas'),m=st.card?round(min(w,h)*.045):0,foot=st.card?round(min(w,h)*.15):0;c.width=w+2*m;c.height=h+m+(foot||0);const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#dfe8ea';g.fillRect(0,0,c.width,c.height);g.drawImage(src,m,m)
  if(st.look){const k=LOOKS_[st.look][1],d=g.getImageData(m,m,w,h),a=d.data;for(let i=0;i<a.length;i+=4){const r=a[i],q=a[i+1],b=a[i+2];a[i]=k[0]*r+k[1]*q+k[2]*b+k[3]*255;a[i+1]=k[4]*r+k[5]*q+k[6]*b+k[7]*255;a[i+2]=k[8]*r+k[9]*q+k[10]*b+k[11]*255}g.putImageData(d,m,m)}
  if(st.card){const H=foot,y0=h+m;g.fillStyle='#fdfbf5';g.fillRect(0,0,c.width,m);g.fillRect(0,0,m,c.height);g.fillRect(c.width-m,0,m,c.height);g.fillRect(0,y0,c.width,H);const f='"Songti SC","STSong","SimSun",serif',[Y,M,D]=today();let size=H*.33
   const R=H*.36,x=c.width-m-R*1.1,y=y0+H*.48,room=c.width-2*m-R*2.8;g.textBaseline='alphabetic';g.fillStyle='#23393a';g.font=`700 ${size}px ${f}`;const t=E.place();while(g.measureText(t).width>room&&size>12){size*=.94;g.font=`700 ${size}px ${f}`}g.fillText(t,m*1.25,y0+H*.47);g.fillStyle='#6d7a76';g.font=`${H*.165}px ${f}`;g.fillText(`${Y}.${M}.${D}　${E.sky()}　${E.name()} 摄于集美`,m*1.25,y0+H*.76,room)
   // the postmark, a little askew
   g.save();g.translate(x,y);g.rotate(-.2);g.strokeStyle=g.fillStyle='#b3392f';g.globalAlpha=.88;g.lineWidth=max(1.2,H*.014);for(const r of [R,R*.76]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}g.font=`600 ${H*.085}px ${f}`;g.textAlign='center';const s='厦门集美学村';for(let i=0;i<s.length;i++){const a=-PI/2+(i-(s.length-1)/2)*.42;g.save();g.rotate(a+PI/2);g.fillText(s[i],0,-R*.83+0);g.restore()}
   g.font=`700 ${H*.125}px Georgia,serif`;g.fillText(`${M}.${D}`,0,H*.02);g.font=`${H*.085}px Georgia,serif`;g.fillText(Y,0,H*.135);for(let i=-1;i<2;i++){g.beginPath();for(let q=0;q<=24;q++){const X=-R*1.05-R*1.25*q/24,Z=i*H*.085+sin(q*.9)*H*.018;q?g.lineTo(X,Z):g.moveTo(X,Z)}g.stroke()}g.restore()}
  return c
 }
 function shoot(){if(!st.on||S.shot)return;$('flash').style.background='#fff';$('flash').animate([{opacity:.75},{opacity:0}],{duration:260,easing:'ease-out'});E.noise(.05,.16,5200,1800);E.tone(1900,1200,.04,.05,'square');E.noise(.05,.1,3200,900,.09)
  S.shot=src=>{const c=develop(src),[Y,M,D]=today();c.toBlob(b=>{if(!b)return E.msg('这台设备没能存下照片');if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);E.count('photo');E.panel('photo','拍好了',`<div class="shotview"><img src="${url}" alt="刚拍的照片"><div class="go2"><a class="save" href="${url}" download="集美大学_${E.place().replace(/[^\u4e00-\u9fa5\w]/g,'')}_${Y}${M}${D}.png">保存图片</a><button data-act="close">接着拍</button><button data-cam="off">结束拍照</button></div></div>`)},'image/png')}}
 return {st,
  toggle(on=!st.on){if(on===st.on)return;st.on=on;st.face=false;ui();E.hud();if(on)E.msg(E.mobile?'拖动画面取景 · 点快门拍照':'拖动取景，滚轮远近，回车或空格拍照')},
  press(v){const [a,b]=v.split(':');if(a==='off'){E.close();return this.toggle(false)}if(a==='shoot')return shoot();if(a==='look')st.look=+b;if(a==='mm')st.mm=+b;if(a==='card')st.card=!st.card;if(a==='grid')st.grid=!st.grid;if(a==='face')st.face=!st.face;ui()},shoot}
}
