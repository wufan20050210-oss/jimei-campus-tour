// Each pursuit has a finite reserve. Only confirmed defeats of its own
// responders advance the counter. Eviction, loss of sight and pooling do not.
export const ranks=[
 {name:'简单',count:3,hp:16,spread:1.24,rate:1.29,damage:.72,speed:.87,lead:.34},
 {name:'标准',count:4,hp:24,spread:1,rate:1,damage:1,speed:1,lead:.57},
 {name:'困难',count:5,hp:34,spread:.74,rate:.80,damage:1.15,speed:1.10,lead:.77}
]
export const rankOf=i=>Number.isInteger(i)&&ranks[i]?i:1
export function pursuit(level=1){
 const law={heat:0,stars:0,on:true,crew:[],level:rankOf(level),
  get rules(){return ranks[this.level]},
  get reserve(){return this.phase==='wave'?Math.max(0,this.total-this.defeated-this.crew.length):0},
  reset(){
   Object.assign(this,{phase:'idle',total:0,defeated:0,boss:null,delay:0,wait:0,grab:0,held:0,heat:0,hot:0,boom:0,stars:0,lost:0,seen:0,ding:0,pw:2})
   this.crew.length=0
  },
  change(i){
   this.level=rankOf(i)
   const b=this.boss
   if(b&&b.hp>0){b.hp=Math.max(.01,b.hp*this.rules.hp/b.maxHp);b.maxHp=this.rules.hp}
  },
  begin(){
   if(this.phase!=='idle'||!this.on)return
   this.phase='wave';this.total=this.rules.count;this.wait=.45
  },
  defeat(n){
   const i=this.crew.indexOf(n)
   if(i<0)return false
   this.crew.splice(i,1)
   if(n===this.boss){
    this.boss=null;this.phase='win';this.delay=5;return true
   }
   if(this.phase!=='wave')return false
   this.defeated++
   if(this.defeated===this.total&&!this.crew.length){
    this.phase='arrival';this.delay=2.6;this.grab=this.held=this.lost=0
   }
   return true
  }
 }
 law.reset();return law
}

export function options(level,started,enabled){
 const row=ranks.map((r,i)=>'<button data-rank="'+i+'" aria-pressed="'+(level===i)+'">'+r.name+'</button>').join('')
 return '<section id="challenge"><div class="quality"><b>追捕难度</b>'+row+'</div>'+
  '<div class="bossIntro"><b>保安队长</b><small> BOSS</small><span id="bossRule"></span></div>'+
  '<p>击败本轮全部追兵后，队长单独出场。半血后连射更快，留意换弹间隙。门岗补员不计入追兵。</p>'+
  (started?'<p>准度、伤害和队长生命随难度调整。本轮人数保持不变。</p>':enabled?'<button id="startPursuit">在当前位置挑战</button>':'<p>开始漫游后，可在室外步行时从这里发起挑战。</p>')+'</section>'
}
export function describe(level,count){
 const t=ranks[rankOf(level)]
 return (count||t.count)+' 名追兵 · 队长 '+t.hp+' 生命'
}
