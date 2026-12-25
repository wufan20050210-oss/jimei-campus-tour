// The real time at the campus (Xiamen, UTC+8, wherever the visitor sits) and where the sun stands there. The clock on the small map, the clocks
// in the classrooms and, on request, the sky itself go by it.
const LAT=24.58,LON=118.10,{PI,sin,cos,acos,floor}=Math,R=PI/180
export const two=v=>String(v).padStart(2,'0')
export function now(ms=Date.now()){
 const d=new Date(ms+8*3600e3),h=d.getUTCHours(),m=d.getUTCMinutes(),s=d.getUTCSeconds()
 return {y:d.getUTCFullYear(),mo:d.getUTCMonth()+1,d:d.getUTCDate(),w:'日一二三四五六'[d.getUTCDay()],h,m,s,t:h*60+m+s/60,n:floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5)}
}
/** sunrise and sunset in minutes after midnight */
export function sun(q){
 const g=2*PI/365*(q.n-1),eot=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const half=acos((sin(-.833*R)-sin(LAT*R)*sin(dec))/(cos(LAT*R)*cos(dec)))/R*4,noon=720-4*(LON-120)-eot
 return {rise:noon-half,set:noon+half}
}
/** what season, sky and light belong to that moment */
export function phase(q){
 const {rise,set}=sun(q),season=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][q.mo-1]
 const night=q.t<rise-18||q.t>set+22
 return {season,weather:!night&&q.t>set-48?'dusk':'clear',night}
}
