import {audio} from './audio.js'
import {phases,stageScore} from '../config/balance.js'
import {$,tap,icon,clock,action} from '../ui/common.js'

export function play(game,data,done,exit){
 const {grade,totalDays}=data
 const timeline=phases(data.duration||game.seconds)
 const rounds=[]
 let index=-1,phase,ctx,tick,stats,target,guide,track,remaining,last,frameId
 let combo=0,best=0,points=0,feedback=0,paused=false,ended=false,freeze=0,winDelay=0
 $('#app').innerHTML=`<section class="playing ${game.id}">
 <header class="hud"><i class="avatar"></i><strong>${game.title}</strong><span id="round"></span><span>${icon('heat')}${data.heat}</span><span class="gold">${icon('star')}<b id="score">${data.score}</b></span><span>${icon('clock')}<b id="time"></b></span><button id="pause" aria-label="일시 정지">${icon('pause')}</button></header>
 <div class="progress"><div></div></div>
 <div class="instructions"><b id="hint"></b><span id="goal"></span><button class="hidden" id="power"></button><button class="hidden" id="advance">다음 단계 ›</button></div>
 <div class="board"></div><div class="ticker"><span id="feedback" role="status"></span><b id="combo"></b></div>
 <div id="rest" class="veil hidden"></div><div id="stop" class="veil hidden"></div></section>`
 const root=$('.board'),power=$('#power'),advance=$('#advance')
 function message(text,kind='',delay=1.6){
  $('#feedback').textContent=text;$('#feedback').className=kind;feedback=delay
 }
 function status(label,progress,cleared=false){
  if(stats.cleared&&phase.round===3)return
  stats.label=label;stats.progress=cleared?1:Math.max(0,Math.min(1,progress))
  $('#goal').textContent=label
  if(!cleared)return
  stats.cleared=true
  if(phase.round<3)advance.classList.remove('hidden')
  else{
   winDelay=1.6;root.inert=true;power.disabled=true
   message('최종 미션 성공!  +100점','gain',3)
   points+=100;$('#score').textContent=data.score+points
   $('.playing').classList.add('cleared');audio.fx('win')
  }
 }
 function hit(success,text){
  if(paused||ended||phase.rest||winDelay)return
  if(success){
   combo++;best=Math.max(combo,best);stats.ok++
   const n=(10+Math.min(5,Math.floor(combo/3)))*(phase.round===3?2:1)
   points+=n;$('#score').textContent=data.score+points
   text+='  +'+n
  }else{stats.miss++;combo=0}
  message(text,success?'gain':'loss');audio.fx(success?'ok':'bad')
  $('#combo').textContent=combo>=2?combo+' 콤보':'실수 '+stats.miss
  if(phase.round!==3)status(stats.ok+' / '+target,stats.ok/target,stats.ok>=target)
 }
 function ability(label,fn){
  power.classList.remove('hidden');power.textContent=label;power.disabled=false
  power.onclick=()=>{
   if(paused||phase.rest||winDelay||power.disabled)return
   if(fn()===false)return
   power.disabled=true;power.textContent='사용 완료';audio.fx('tap')
  }
 }
 function next(){
  if(ended)return
  phase=timeline[++index]
  if(!phase){
   clean();audio.fx('win')
   const sum=k=>rounds.reduce((a,s)=>a+s[k],0)
   done({gameId:game.id,title:game.title,success:sum('ok'),fail:sum('miss'),rounds,best,gainedScore:points,...stageScore(rounds,totalDays)})
   return
  }
  remaining=phase.end-phase.start;freeze=winDelay=feedback=0
  root.inert=phase.rest
  advance.classList.add('hidden');power.classList.add('hidden');power.onclick=null
  const r=phase.round,final=r===3,level=game.stages[r-1]
  track=phase.rest?'worry':final?'rush':r===2?'map':'play'
  audio.theme(track)
  $('#rest').classList.toggle('hidden',!phase.rest)
  if(phase.rest){
   const upcoming=game.stages[r]
   audio.fx(r===2?'alarm':'win')
   $('#rest').innerHTML=`<div class="panel scene-change ${r===2?'alert':''}"><i class="avatar"></i>
    <b>보리 · ${r===2?'긴급 소식':'새로운 사건'}</b><h2>${r+1}단계 · ${upcoming.name}</h2>
    <p>${upcoming.story}</p><strong id="counter"></strong></div>`
   return
  }
  root.replaceChildren();root.removeAttribute('style');root.className='board'
  $('.playing').dataset.stage=r
  $('#round').textContent=r+'단계'+(final?' ×2':'')
  $('#hint').textContent=level.name;$('#combo').textContent=''
  guide=level.guide;message(guide,'',0)
  stats={ok:0,miss:0,label:'',progress:0,cleared:false};rounds.push(stats)
  target=final?1:Math.max(1,Math.round(game.rates[r-1]*remaining*(.72+.06*grade)))
  status(final?'도전 중':'0 / '+target,0)
  ctx={root,grade,round:r,seconds:remaining,hit,status,message,ability}
  if(final)ability('시간 정지',()=>{freeze=6;message('제한 시간이 6초 동안 멈춰요.','gain',6)})
  tick=game.create(ctx)
  tick?.(0,r)
 }
 function key(e){
  if(e.key==='Escape'){toggle();return}
  if(!paused&&!phase.rest&&!winDelay)ctx.key?.(e.key)
 }
 function blur(){if(document.hidden&&!paused)toggle()}
 function clean(){
  ended=true;cancelAnimationFrame(frameId)
  document.removeEventListener('visibilitychange',blur);window.removeEventListener('keydown',key)
 }
 function toggle(){
  paused=!paused
  root.inert=paused||phase.rest||!!winDelay
  $('.playing').classList.toggle('paused',paused)
  $('#stop').classList.toggle('hidden',!paused)
  audio.theme(paused?null:track)
  if(paused){
   $('#stop').innerHTML=`<div class="panel"><h2>잠깐 쉬어 가요</h2><p>처음으로 돌아가면 이번 미션의 1단계부터 다시 시작해요.</p><div class="btn-row">${action('leave','처음으로','back','light')}${action('continue','계속하기','play')}</div></div>`
   tap('#continue',toggle);tap('#leave',()=>{clean();exit()})
  }
  last=performance.now()
 }
 function frame(now){
  const dt=Math.max(0,(now-last)/1000);last=now
  if(!paused){
   if(winDelay){
    winDelay=Math.max(0,winDelay-dt)
    if(!winDelay){next();return}
   }else{
    remaining-=Math.max(0,dt-freeze);freeze=Math.max(0,freeze-dt)
    if(remaining<=0){next();if(ended)return}
    else if(!phase.rest)tick?.(Math.min(.15,dt),phase.round)
    if(phase.rest)$('#counter').textContent=Math.ceil(remaining)
    $('#time').textContent=freeze>0?'정지 '+Math.ceil(freeze):clock(Math.ceil(remaining))
    $('.progress div').style.width=remaining/(phase.end-phase.start)*100+'%'
    if(feedback>0&&(feedback-=dt)<=0)message(guide,'',0)
   }
  }
  frameId=requestAnimationFrame(frame)
 }
 advance.onclick=()=>{if(!paused&&!phase.rest&&stats.cleared&&phase.round<3)next()}
 tap('#pause',toggle);window.addEventListener('keydown',key);document.addEventListener('visibilitychange',blur)
 last=performance.now();next();frame(last)
}
