// Compact game HUD. All gameplay controls still use scene's existing actions.
// Keep the same DOM for previously cached versions of the landing page.
const id=k=>document.getElementById(k)
export function installHud(){
 const css=document.createElement('style')
 css.textContent=`
 #hud{--asphalt:rgba(14,24,30,.86);--honey:#ffd477;--aqua:#67d9b2}
 #hud :is(.gear,.seg,.quick .pill,.tool,.minihead,.back,nav>.pill,nav>.round,#skyNow,.tabs,#hour,#live):not(.on,.call){background:var(--asphalt);border:1px solid #ffffff32;box-shadow:0 2px 8px #07152327;backdrop-filter:none}
 #hud .minihead{border-radius:9px;font-weight:680;letter-spacing:.065em;max-width:min(49vw,260px)}
 #hud :is(.minihead,.tool,.quick .pill,.back):hover{border-color:var(--honey)}
 #hud .tool.on,#hud .dock #jump.tool{background:#ffd477!important;color:#222523!important;border-color:#fff4d9}
 #hud #jump svg{color:inherit}
 #hud .mapcorner{gap:6px}
 #hud .mapcorner #mini{border-radius:17px;border:3px solid #13232be6;box-shadow:0 0 0 1px #fff8,0 4px 14px #03151a38}
 #locator{filter:saturate(.73) contrast(1.09)}
 #hud .mapcorner.hot #mini{border-color:#f56552}
 #hud .mapcorner #law{position:static;transform:none;margin:0;background:var(--asphalt);color:white;padding:7px 9px;gap:4px;border-radius:8px;max-width:100%}
 #hud #stars .on{fill:var(--honey)}
 #hud #pursuit{font:700 11px/1.3 system-ui;letter-spacing:.09em;color:#ffe1ac}
 #hud #pursuit:empty{display:none}
 #hud .quick #skill kbd{display:none}
 #hud .mapcorner #full{bottom:7px;right:4px;background:none}
 #hud #clock{padding-right:29px}
 #hud #dots button{touch-action:manipulation}
 #hud #limit{font-family:ui-monospace,monospace}
 #hud #law:not([hidden]){display:grid;justify-items:start}
 #hud #limit{font:800 14px/1.2 ui-monospace,monospace;font-variant-numeric:tabular-nums;color:var(--honey);min-width:2ch}
 #hud #kmh{opacity:1;white-space:nowrap;font-size:10px}
 #hud .read{width:116px;column-gap:6px}
 #hud #dots button{padding:5px 1px}
 #hud #dots button:before{width:18px;height:3px}
 #hud #dots button.on:before{background:var(--aqua)}
 #hud .dock{font-variant-numeric:tabular-nums}
 #hud #ask{flex-wrap:wrap;justify-content:center;align-items:center;width:min(540px,65vw);gap:5px}
 #hud #ask .chip{max-width:100%;white-space:normal;line-height:1.22}
 #hud #ask .chip span{overflow-wrap:anywhere}
 .bridgeBtn{display:block;background:#19403f;color:#fff7dd;margin-bottom:8px;padding:13px 17px;border-radius:11px;font-size:15px;font-weight:700;letter-spacing:.04em}
 .bridgeBtn:hover{background:#1f605b}
 #hud .quick .pill{font-weight:600}
 #hud #perf{right:auto;left:12px;top:48%;pointer-events:none;line-height:1.5}
 #hud #run:not([hidden]){max-width:min(44vw,510px)}
 @media(pointer:fine){
  #hud .dock{max-width:calc(100vw - 320px);gap:6px;padding:6px;background:#0c151c42;border-radius:16px}
  #hud .tool,#hud .gear{height:48px;border-radius:11px}
  #hud .tool{font-size:14px;padding:0 12px;gap:6px}
  #hud #ask,#hud .auto,#hud #wing{bottom:calc(var(--dock,60px) + 43px)}
  #hud .tool kbd{font-weight:700;padding:0 3px;min-width:18px;opacity:.8}
  #hud #wing:not([hidden])~#aim{pointer-events:none}
  #hud .quick{gap:7px}
  #hud .quick .pill{height:38px;border-radius:10px}
  #hud .back{border-radius:11px;height:48px}
  #hud .tool svg{width:20px;height:20px}
 }
 @media(pointer:fine) and (max-width:1250px){
  #hud .tool{padding:0 10px}#hud .tool kbd{display:none}
  #hud .dock{max-width:calc(100vw - 248px)}
  #hud .quick .pill,#hud .back{height:42px;width:42px;gap:0;font-size:0;padding:0;justify-content:center}
  #hud .back span{display:none}
 }
 @media(pointer:fine) and (max-width:1000px){
  #hud .dock{max-width:calc(100vw - 180px)}
  #hud .tool{padding:0 6px;min-width:46px;flex-direction:column;justify-content:center;gap:1px;font-size:11px}
  #hud .gear{padding:0 3px}
  #hud .quick{right:14px}
 }
 @media(pointer:coarse){
  body:not(.air) #hud{--pad:max(12px,env(safe-area-inset-bottom));--sz:clamp(45px,14.6vw,60px);--gap:7px}
  body:not(.air) #hud .dock{right:max(12px,env(safe-area-inset-right));bottom:calc(var(--pad) + 52px);grid-template-columns:repeat(3,var(--sz));gap:var(--gap);justify-items:center;align-items:center}
  #hud .dock .tool{margin:0!important;align-self:center;justify-self:center;width:var(--sz)!important;height:var(--sz)!important;touch-action:none}
  #hud .dock .gear{width:100%;height:44px;gap:0;padding:0 1px;justify-content:space-between;border-radius:14px}
  #hud .gear .read{min-width:0;flex:1;width:auto;column-gap:3px}
  #hud #pace{font-size:12px;letter-spacing:0;white-space:nowrap}
  #hud #kmh{font-size:9px}
  #hud #limit{font-size:12px}
  #hud .gear>button{width:31px}
  #hud #dots button:before{width:14px}
  body:not(.air) #hud .quick{right:max(12px,env(safe-area-inset-right));bottom:var(--pad);gap:6px}
  #hud .quick .pill{width:40px;height:40px;font-size:0;padding:0;gap:0;justify-content:center}
  body:not(.air) #hud #skill{position:absolute;right:0;bottom:calc(60px + var(--dock,190px));width:var(--sz);height:var(--sz);margin:0}
  body:not(.air) #hud #stick{width:clamp(84px,25vw,116px);height:clamp(84px,25vw,116px);left:max(12px,env(safe-area-inset-left));bottom:calc(var(--pad) + 52px);touch-action:none}
  #hud .back{bottom:var(--pad);left:max(12px,env(safe-area-inset-left));width:40px;height:40px;padding:0;gap:0}#hud .back span{display:none}
  body:not(.air) #hud #ask,body:not(.air) #hud #wing,body:not(.air) #hud .auto{width:calc(100vw - var(--sz) - 35px);max-width:480px;left:calc(50% - var(--sz)/2);top:auto;bottom:calc(61px + var(--pad) + var(--dock,190px));gap:5px;justify-content:center}
  #hud .chip{height:38px;font-size:12px;padding:0 11px;gap:4px}
  #hud #law #stars svg{width:15px;height:15px}
  #hud .minihead{max-width:45vw;padding:8px 10px;font-size:12px;gap:4px}
  #hud #location{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
 }
 @media(pointer:coarse) and (orientation:landscape){
  body:not(.air) #hud{--sz:clamp(40px,12.5dvh,53px);--pad:max(7px,env(safe-area-inset-bottom));--gap:5px}
  body:not(.air) #hud .dock{bottom:var(--pad)}
  body:not(.air) #hud #stick{bottom:var(--pad);width:90px;height:90px}
  body:not(.air) #hud .quick{bottom:var(--pad);right:50%;transform:translateX(50%);gap:6px}
  body:not(.air) #hud #skill{position:relative;right:auto;bottom:auto;width:44px;height:44px;font-size:0}
  #hud .quick #skillT{display:none}
  #hud .tool svg{height:18px;width:18px}
  #hud .back{bottom:calc(var(--pad) + 98px)}
  body:not(.air) #hud :is(#wing,#ask,.auto){width:43vw;bottom:calc(var(--pad) + 52px);left:48%}
  #hud .mapcorner{left:12px;top:10px;gap:4px}#hud .mapcorner #mini{width:100px;height:82px}
  #hud .mapcorner .minihead{font-size:11px;padding:5px 8px}
  #hud #law{position:absolute!important;top:0;left:115px;min-width:120px}
  #hud .dock .gear{height:37px}
 }
 @media(max-height:630px) and (pointer:fine){
  #hud .quick{display:grid;grid-template-columns:repeat(2,40px);gap:5px;bottom:15px}
  #hud .quick #skill{grid-column:1/-1;justify-self:end}
  #hud .dock{bottom:15px;max-width:calc(100vw - 265px)}
  #hud .mapcorner #mini{height:110px;width:125px}
  #hud .mapcorner{top:14px;left:14px}
 }
 @media(prefers-reduced-motion:reduce){#hud *{animation:none!important}}
 `
 document.head.append(css)
 const jump=id('jump');jump.title='跳跃 · 空格 / C（按住 C 连跳）';jump.querySelector('kbd').textContent='空格';jump.querySelector('span').textContent='跳跃'
 id('law').insertAdjacentHTML('beforeend','<span id="pursuit"></span>')
 for(const b of document.querySelectorAll('#hud .quick button'))if(!b.title)b.title=b.textContent.trim()
}
export function updateHud(S,law){
 if(!id('pursuit'))return
 const zone=document.querySelector('.mapcorner')
 zone.classList.toggle('hot',!!law?.stars)
 const speed=Math.round(Math.abs(S.v||0)*3.6)
 const stamp=id('kmh')
 if(stamp.dataset.actual!==String(speed)){stamp.dataset.actual=speed;stamp.innerHTML='<b id="limit">'+String(speed).padStart(2,'0')+'</b> km/h'}
 const active=law?.crew.filter(n=>n.hp>0&&n.state!=='gone').length||0
 const alert=law?.stars?(law.lost>1.5?'正在脱离追捕':active?'追捕中 · '+active+' 人':'增援途中'):''
 if(id('pursuit').textContent!==alert)id('pursuit').textContent=alert
}
