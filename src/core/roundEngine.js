import {audio} from './audio.js'
import {phases,evaluate} from '../config/balance.js'
import {$,tap,icon,clock,action} from '../ui/common.js'
export function play(game,data,done,exit){
 const {grade,totalDays,duration}=data,timeline=phases(duration)
 const target=Math.max(4,Math.round(game.speed*duration*(.65+.067*grade)))
 let ok=0,miss=0,combo=0,best=0,points=0,elapsed=0,paused=false,ended=false,phase,frameId,last,feedback=0
 $('#app').innerHTML=`<section class="playing ${game.id}">
 <header class="hud"><i class="avatar"></i><strong>${game.title}</strong><span id="round"></span><span>${icon('heat')}${data.heat}</span><span class="gold">${icon('star')}<b id="score">${data.score}</b></span><span>${icon('clock')}<b id="time">${clock(duration)}</b></span><button id="pause" aria-label="일시 정지">${icon('pause')}</button></header>
 <div class="progress"><div></div></div><div class="instructions"><b id="hint"></b><span id="goal"></span></div>
 <div class="board"></div><div class="ticker"><span id="feedback" role="status">${game.guide}</span><b id="combo"></b></div>
 <div id="rest" class="veil hidden"></div><div id="stop" class="veil hidden"></div></section>`
 const root=$('.board'),ctx={root,grade,hit(success,message){
  if(paused||ended||phase.rest)return
  if(success){
   combo++;best=Math.max(combo,best);ok++
   const n=(10+Math.min(5,Math.floor(combo/3)))*(phase.round===3?2:1)
   points+=n;$('#score').textContent=data.score+points
   message+='  +'+n
  }else{miss++;combo=0}
  $('#feedback').textContent=message;$('#feedback').className=success?'gain':'loss'
  feedback=1.35;audio.fx(success?'ok':'bad')
  update()
 }}
 function update(){
  $('#goal').textContent='성공 '+ok+' / 목표 '+target
  $('#combo').textContent=combo>=2?combo+' 콤보':'실수 '+miss
 }
 update()
 const tick=game.create(ctx)
 function key(e){
  if(e.key==='Escape'){toggle();return}
  if(!paused&&!phase.rest)ctx.key?.(e.key)
 }
 function blur(){if(document.hidden&&!paused)toggle()}
 function clean(){
  ended=true;cancelAnimationFrame(frameId)
  document.removeEventListener('visibilitychange',blur);window.removeEventListener('keydown',key)
 }
 function toggle(){
  paused=!paused
  root.inert=paused||phase.rest
  $('.playing').classList.toggle('paused',paused)
  $('#stop').classList.toggle('hidden',!paused)
  audio.theme(paused?null:phase.round===3?'rush':'play')
  if(paused){
   $('#stop').innerHTML=`<div class="panel"><h2>잠깐 쉬어 가요</h2><p>처음으로 돌아가면 이번 미션부터 다시 시작해요.</p><div class="btn-row">${action('leave','처음으로','back','light')}${action('continue','계속하기','play')}</div></div>`
   tap('#continue',toggle);tap('#leave',()=>{clean();exit()})
  }
  last=performance.now()
 }
 function frame(now){
  const dt=Math.max(0,(now-last)/1000);last=now
  if(!paused){
   elapsed+=dt
   const next=timeline.find(p=>p.end>elapsed)
   if(!next){
    clean();audio.fx('win')
    done({gameId:game.id,title:game.title,success:ok,fail:miss,target,best,gainedScore:points,...evaluate(ok,miss,target,totalDays)})
    return
   }
   if(phase!==next){
    phase=next;root.inert=phase.rest
    $('#rest').classList.toggle('hidden',!phase.rest)
    $('#round').textContent=phase.round===3?'3라운드 ×2':phase.round+'라운드'
    $('#hint').textContent=game.hints[phase.round-1]
    audio.theme(phase.round===3?'rush':'play')
    if(phase.rest)$('#rest').innerHTML=`<div class="panel"><i class="avatar"></i><h2>${phase.round===1?'다음은 2라운드':'마지막 라운드 · 점수 2배'}</h2><p>${game.hints[phase.round]}</p><strong id="counter"></strong></div>`
   }
   if(phase.rest)$('#counter').textContent=Math.ceil(phase.end-elapsed)
   else tick(Math.min(.12,dt),phase.round)
   $('#time').textContent=clock(Math.ceil(duration-elapsed))
   $('.progress div').style.width=(100-elapsed/duration*100)+'%'
   if(feedback>0&&(feedback-=dt)<=0){$('#feedback').textContent=game.guide;$('#feedback').className=''}
  }
  frameId=requestAnimationFrame(frame)
 }
 tap('#pause',toggle);window.addEventListener('keydown',key);document.addEventListener('visibilitychange',blur)
 last=performance.now();frame(last)
}
