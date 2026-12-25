// How finely the campus is drawn. The picture on the glass keeps the full resolution of the screen; what is drawn afresh for every frame swings between
// these densities (points per page unit) with the strength of the machine, the rest is added up from the frames before, see glow.mjs.
const FINE=[2,1.7,1.45,1.25,1.05,.9,.78,.66]
export function tuner({mobile,screen,apply}){
 const top=Math.max(1,Math.min(2,screen||1)),L=FINE.filter(v=>v<=top+.01);if(L[0]<top-.01)L.unshift(top)
 let i=Math.max(0,L.findIndex(v=>v<=(mobile?1.05:1.25))),roof=0,rest=0,slow=0,quick=0,trial=0,was=0,fixed=0,mode='auto',at=0
 const set=k=>{i=Math.max(0,Math.min(L.length-1,k));const fine=L[i],out=Math.min(top,Math.max(1,fine*1.62));apply({out,scale:Math.min(1,fine/out),low:fine<=.91&&mode!=="fine"})}
 const api={get level(){return i},get levels(){return L},get mode(){return mode},start(){set(i)},
  /** auto, fine (as sharp as the screen allows) or quick */
  choose(m){mode=m;slow=quick=trial=rest=fixed=0;roof=0;set(m==='fine'?0:m==='quick'?L.length-1:Math.max(0,L.findIndex(v=>v<=(mobile?1.05:1.25))))},
  /** called with the frame rate about every 0.75 s; steady: nothing is loading and the page is in front */
  step(fps,steady){
   if(mode!=='auto')return;if(!steady){slow=quick=0;rest=Math.max(rest,2);return}
   if(rest>0){rest--;return}at++
   if(trial){                                                                      // did the last change do any good?
    const t=trial;trial=0
    if(t<0&&fps<was*1.07&&fps>=40&&was>=38){fixed=at+40;set(i-1);rest=2;return}            // no: something else sets the pace (a saving mode, say), so keep the finer picture
    if(t>0&&fps<48){roof=i+1;at=0;set(i+1);rest=2;return}
   }
   if(at>160)roof=0
   slow=fps<42?slow+1:0;quick=fps>56?quick+1:0
   if(slow>2&&i<L.length-1&&at>fixed){was=fps;slow=quick=0;set(i+(fps<34&&i<L.length-2?2:1));trial=fps<34?0:-1;rest=2}
   else if(quick>5&&i>roof){slow=quick=0;set(i-1);trial=1;rest=2}}}
 return api
}
