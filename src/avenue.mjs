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
 #hud #law:not(.near) .grab{display:none}
 #hud #law:not([hidden]){min-width:149px}
 #hud #law #stars{background:none;padding:0;justify-self:stretch;justify-content:space-between}
 #hud #law #stars svg{width:17px;height:17px}
 #hud #law .life{width:100%;background:#ffffff32;height:6px}
 #hud #duel:not([hidden]){display:grid;gap:5px;width:100%;border-top:1px solid #ffffff35;padding-top:5px}
 #duel strong{display:flex;white-space:nowrap;align-items:center;gap:5px;color:#fff;font:750 13px/1.3 system-ui}
 #duel small,.bossIntro small{background:#bb4332;color:white;font:850 10px/1.35 system-ui;padding:2px 4px;letter-spacing:.06em;border-radius:4px}
 #duel b{margin-left:auto;font:700 11px ui-monospace,monospace}
 #duel .meter{display:block;overflow:hidden;background:#fff3;border-radius:2px;position:relative;height:7px}
 #duel .meter:after{content:'';position:absolute;inset:0 49% 0 50%;background:#151b1eaa}
 #duel i{display:block;width:100%;height:100%;background:#ff995e;transform-origin:left;transition:transform .17s}
 #duel.enraged i{background:#ff5447}
 #duel em{font:600 11px/1.3 system-ui;color:#ffe6bd;letter-spacing:.08em}
 #duel em.open{color:#83ffcc}
 #hud #pursuit.won{color:#8affce}
 #challenge{padding:14px;background:#172d30;border-radius:15px;color:#fff;margin-bottom:12px}
 #challenge .quality{padding:0;background:none;gap:3px;margin-bottom:13px}
 #challenge button[data-rank]{color:white;min-height:34px;font-size:13px;padding:5px 11px}
 #challenge button[aria-pressed=true]{color:#172d30;background:#ffd477;font-weight:700}
 #challenge .bossIntro{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
 #challenge .bossIntro small{color:white}
 #bossRule{margin-left:auto;font-size:12px;color:#ffde99}
 #challenge p{font-size:13px;line-height:1.6;margin:5px 0;color:#d2dfdc}
 #startPursuit{background:#ffda88;color:#1c3032;border-radius:9px;width:100%;margin-top:8px;padding:8px;font-size:14px;font-weight:750}
 #startPursuit:hover{background:#ffeabc}
 @media(pointer:coarse),(max-width:520px){
  #hud #law:not([hidden]){min-width:149px;padding:6px 8px}
  #hud #law #stars svg{width:14px;height:14px}
  #hud #duel strong{font-size:12px;gap:3px}
  .help .copy{padding:15px}
  .help .quality button,#challenge button[data-rank]{padding-inline:7px}
 }
 @media(max-width:560px) and (orientation:portrait){
  body:not(.air):has(#law:not([hidden])) #toast{left:auto;right:11px;top:clamp(161px,24dvh,205px);transform:none;max-width:calc(100vw - 188px);white-space:normal;padding:8px 11px;line-height:1.45;border-radius:13px}
 }
 @media(max-width:820px) and (orientation:landscape) and (pointer:coarse){
  body:not(.air):has(#law:not([hidden])) #toast{left:284px;top:65px;transform:none;max-width:calc(100vw - 465px);white-space:normal;padding:7px;font-size:11px;line-height:1.35;border-radius:12px}
 }
 @media(prefers-reduced-motion:reduce){#hud *{animation:none!important}}
 `
 document.head.append(css)
 const jump=id('jump');jump.title='跳跃 · 空格 / C（按住 C 连跳）';jump.querySelector('kbd').textContent='空格';jump.querySelector('span').textContent='跳跃'
 id('law').insertAdjacentHTML('beforeend','<span id="pursuit"></span><section id="duel" hidden><strong><small>BOSS</small>保安队长<b id="bossHP"></b></strong><span class="meter"><i id="bossBar"></i></span><em id="bossPhase"></em></section>')
 for(const b of document.querySelectorAll('#hud .quick button'))if(!b.title)b.title=b.textContent.trim()
}
export function updateHud(S,law){
 if(!id('pursuit'))return
 const zone=document.querySelector('.mapcorner')
 zone.classList.toggle('hot',!!law?.stars)
 const speed=Math.round(Math.abs(S.v||0)*3.6)
 const stamp=id('kmh')
 if(stamp.dataset.actual!==String(speed)){stamp.dataset.actual=speed;stamp.innerHTML='<b id="limit">'+String(speed).padStart(2,'0')+'</b> km/h'}
 const b=law?.boss,won=law?.phase==='win'
 let alert=''
 if(won)alert='挑战成功 · '+law.rules.name
 else if(law?.phase==='arrival')alert='队长抵达 · '+Math.ceil(law.delay)+' 秒'
 else if(law?.stars)alert=law.lost>1.5?'正在脱离追捕':b?'':law.rules.name+' · 已击败 '+law.defeated+'/'+law.total
 const set=(k,t)=>{if(id(k).textContent!==t)id(k).textContent=t}
 set('pursuit',alert)
 id('pursuit').classList.toggle('won',!!won)
 const panel=id('duel')
 panel.hidden=!b
 if(!b){
  if(id('bossHP').textContent){set('bossHP','');set('bossPhase','');id('bossBar').style.transform='scaleX(1)'}
  return
 }
 panel.classList.toggle('enraged',b.rage)
 set('bossHP',Math.ceil(b.hp)+'/'+b.maxHp)
 id('bossBar').style.transform='scaleX('+Math.max(0,b.hp/b.maxHp)+')'
 const status=b.ice>0?'冻结中':b.sw>0?'重击':b.loading>0?'换弹中':b.aim?(b.rage?'三连射':'双连射'):'追击中'
 set('bossPhase',(b.rage?'二阶段':'一阶段')+' · '+status)
 id('bossPhase').classList.toggle('open',b.loading>0||b.ice>0)
}
