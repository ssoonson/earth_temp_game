import {DAYS_OF_WEEK} from './config/defaults.js'
import {tier,climates,endings,scale} from './config/balance.js'
import {storage} from './core/storage.js'
import {sheets} from './core/sheets.js'
import {gameState} from './core/state.js'
import {audio} from './core/audio.js'
import {play} from './core/roundEngine.js'
import {meta} from './games/registry.js'
import {openTeacherModal} from './ui/teacherModal.js'
import {openRecordsModal} from './ui/endingScreen.js'
import {$,tap,esc,action,icon,pick,shuffle,stars,sign} from './ui/common.js'
import {cards} from './data/cards.js'

const app=$('#app')
let timer,d,game,settings
const render=(cls,html,music='ice')=>{
 clearInterval(timer);audio.stopSpeak();audio.theme(music)
 app.innerHTML=`<section class="scene ${cls}">${html}</section>`
}
const speakBtn=()=>action('speak','듣기','sound','light')
function typeLine(line){
 clearInterval(timer)
 const el=$('#line')
 let n=0
 const finish=()=>{clearInterval(timer);el.textContent=line}
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)finish()
 else timer=setInterval(()=>{el.textContent=line.slice(0,++n);if(n>=line.length)finish()},36)
 el.onclick=finish
 tap('#speak',()=>audio.speak(line))
}
function home(){
 settings=storage.getSettings()
 const saved=storage.getSession()
 render('ice home',`<nav>${action('records','기록','cup','light')}${action('teacher','선생님','settings','light')}<button class="btn light" id="sound" aria-label="소리 전환">${icon(audio.muted?'mute':'sound')}</button></nav>
 <div class="hero"><span class="eyebrow">${icon('leaf')} 보리의 얼음섬</span>
 <h1>지구 온도<br><em>지키기</em></h1>
 <p>${settings.totalDays}일 동안 보리의 얼음섬을 지켜 줘!</p>
 <div class="home-actions">${saved?action('resume','이어하기 · '+(saved.currentDay+1)+'일차','play'):''}
 ${action('start',saved?'새로 시작':'모험 시작','play',saved?'light':'primary')}</div></div>`)
 tap('#records',openRecordsModal);tap('#teacher',()=>openTeacherModal(home))
 tap('#sound',()=>{$('#sound').innerHTML=icon(audio.toggle()?'mute':'sound')})
 tap('#resume',()=>{
  d=gameState.resume();d.choices??=[];d.duration??=settings.minigameDuration
  if(!d.stage){
   const completed=d.results.some(r=>r.day===d.currentDay)
   if(completed&&d.usedCardIds.length>d.currentDay)d.currentDay++
   d.stage=completed&&d.results.some(r=>r.day===d.currentDay)?'result':'map'
   gameState.persist()
  }
  if(d.currentDay>=d.totalDays)return end()
  route()
 })
 tap('#start',setup)
}
function setup(){
 const last=storage.getLastUser()
 let grade=settings.fixedGrade||last.grade||3
 render('ice left',`<div class="panel setup"><span class="tag">${settings.totalDays}일 모험 · ${settings.minigameDuration ? "미션당 "+settings.minigameDuration+"초" : "게임별 권장 시간"}</span>
 <h2>누구와 함께할까?</h2><small>권장 활동 시간 · 1~2학년 약 20~25분, 3~6학년 약 10~15분</small>
 ${new URLSearchParams(location.search).has('demo')?'<small>개인 연습 · 이 기기에만 기록해요. 별명을 사용하세요.</small>':''}<label for="player">번호 또는 모둠 이름</label>
 ${settings.sheetsEnabled && settings.sheetsUrl ? '<small>학급 시트에 저장되고 순위에 표시돼요. 실명은 쓰지 마세요.</small>' : ''}
 <input id="player" placeholder="예) 12번 또는 바다 모둠" maxlength="16">
 ${settings.fixedGrade?`<p>선생님이 ${grade}학년으로 설정했어요.</p>`:`<label>학년</label><div class="grades">${[1,2,3,4,5,6].map(n=>`<button data-g="${n}" aria-pressed="${n===grade}">${n}학년</button>`).join('')}</div>`}
 ${storage.getSession()?'<small>출발하면 이전 이어하기가 새 모험으로 바뀌어요.</small>':''}
 <div class="btn-row">${action('back','뒤로','back','light')}${action('depart','출발하기')}</div></div>`)
 $('#player').value=last.name
 document.querySelectorAll('[data-g]').forEach(el=>el.onclick=()=>{
  grade=+el.dataset.g;document.querySelectorAll('[data-g]').forEach(b=>b.ariaPressed=String(b===el))
 })
 tap('#back',home);tap('#depart',()=>{
  d=gameState.createNew({playerName:$('#player').value,grade,settings});route()
 })
}
function go(stage){d.stage=stage;gameState.persist();route()}
function route(){
 game=meta(d.gamePlan[d.currentDay])
 ;({story,map,brief,result,card,climate,end}[d.stage]||map)()
}
function story(){
 const lines=['안녕! 나는 북극곰 보리야. 물범 친구랑 놀던 얼음에 커다란 금이 생겼어.',
 '마을에서 전기와 물을 아끼는 방법을 찾아줄래? 네가 고른 행동에 따라 내 얼음섬이 달라져.',
 '지구 열기 50에서 시작해. '+d.totalDays+'일 동안 45 이하로 낮추면 내 친구가 돌아올 거야!']
 let i=0
 render('ice story',`<div class="dialog"><b>보리</b><p id="line"></p><div class="btn-row">${speakBtn()}${action('next','다음')}</div></div>`)
 typeLine(lines[0]);tap('#next',()=>{
  if(++i===lines.length)return go('map')
  typeLine(lines[i]);if(i===2)$('#next').innerHTML='마을로 '+icon('next')
 })
}
function status(){
 return `<header class="status"><button id="home" aria-label="처음으로">${icon('back')}</button><b>${d.currentDay+1} / ${d.totalDays}일 · ${DAYS_OF_WEEK[d.currentDay]}</b><span>${icon('heat')} 열기 ${d.heat}</span><span class="gold">${icon('star')}${d.score}</span></header>`
}
function map(){
 const unique=[...new Set(d.gamePlan)]
 render('town',status()+`<div class="pins">${unique.map(id=>{
  const m=meta(id),active=id===game.id,done=d.gamePlan.slice(0,d.currentDay).includes(id)
  return `<button style="left:${m.x}%;top:${m.y}%" class="pin ${active?'active':done?'visited':''}" ${active?'id="pin"':'disabled'}>${icon(active?'play':done?'check':'lock')}<small>${m.place}</small></button>`
 }).join('')}</div><div class="map-footer"><i class="avatar"></i><div><small>${settings.groupTurnNotice&&d.currentDay?'다음 친구에게 태블릿을 넘겨 주세요':'오늘의 미션 · '+game.place}</small><h2>${game.title}</h2></div>${action('mission','미션 보기')}</div>`,'map')
 tap('#pin',()=>go('brief'));tap('#mission',()=>go('brief'));tap('#home',home)
}
function brief(){
 render('intro '+game.id,status()+`<div class="dialog"><b>보리 · ${game.place}</b><p id="line"></p>
 <strong>${game.guide}</strong><div class="preview">${game.stages.map((s,i)=>`<span>${i+1} · ${s.name}</span>`).join('')}</div><div class="btn-row">${speakBtn()}${action('play','시작 · '+(d.duration||game.seconds)+'초','play')}</div></div>`,'map')
 typeLine(game.story);tap('#speak',()=>audio.speak(game.story+game.guide))
 tap('#home',()=>go('map'));tap('#play',()=>{
  clearInterval(timer);audio.stopSpeak()
  play(game,d,r=>{
   r.before=d.heat;gameState.updateHeat(r.heatDelta);r.heatDelta=d.heat-r.before
   gameState.addScore(r.gainedScore);d.results.push({day:d.currentDay,...r});go('result')
  },home)
 })
}
function result(){
 const r=d.results.at(-1)
 render('intro '+game.id,`<div class="panel center"><span class="tag">${game.title} 완료</span>${stars(r.stars??0)}
 <h2>${r.stars===3?'멋진 활약이야!':r.stars?'좋은 도전이었어!':'다음에는 목표를 채워 보자!'}</h2>
 <p>성공 ${r.success}회 ${r.target?'/ 목표 '+r.target+'회':''} · 실수 ${r.fail}회</p>
 <div class="stage-report">${(r.rounds||[]).map((s,i)=>`<div><b>${i+1} · ${game.stages[i].name}</b><span>${esc(s.label)} · ${s.cleared?'달성':'도전'}</span></div>`).join('')}</div>
 <p>최고 ${r.best||0}콤보 · +${r.gainedScore}점</p>
 <h3>지구 열기 ${sign(r.heatDelta)} → ${d.heat}</h3>
 ${action('choose','오늘의 선택 카드')}</div>`,'win')
 tap('#choose',()=>{
  const pool=cards.filter(c=>!d.usedCardIds.includes(c.id))
  const relevant=pool.filter(c=>({lights:['c11','c18','c01'],basket:['c13','c14','c15'],tree:['c16'],road:['c05','c08'],tray:['c04','c10','c17'],faucet:['c02','c12'],recycle:['c07','c09','c19']}[game.id]).includes(c.id))
  const selected=pick(relevant.length&&Math.random()<.7?relevant:pool.length?pool:cards)
  d.card=selected.id;d.usedCardIds.push(selected.id)
  d.order=shuffle(d.grade<=2?['good','bad']:['good','neutral','bad']);d.answer=null;go('card')
 })
}
function card(){
 const c=cards.find(v=>v.id===d.card)
 const a=d.answer
 render('intro '+game.id,`<div class="panel center card"><span class="tag">${c.time} · 오늘의 선택</span><h2>${c.situation}</h2>
 ${a?`<strong>${c[a.key].text}</strong><p id="line"></p><h3>지구 열기 ${sign(a.delta)} · +${a.points}점</h3><div class="btn-row">${speakBtn()}${action('see','얼음섬 보기')}</div>`:
 d.order.map((k,i)=>`<button class="choice" data-answer="${k}"><b>${i+1}</b>${c[k].text}</button>`).join('')+speakBtn()}</div>`,'map')
 if(a){typeLine(a.reason);tap('#see',()=>go('climate'));return}
 tap('#speak',()=>audio.speak(c.situation+' '+d.order.map(k=>c[k].text).join('. ')))
 document.querySelectorAll('.choice').forEach(el=>el.onclick=()=>{
  if(d.answer)return
  const key=el.dataset.answer,points={good:30,neutral:15,bad:0}[key],before=d.heat
  gameState.updateHeat(scale({good:-4,neutral:-1,bad:4}[key],d.totalDays))
  gameState.addScore(points)
  d.answer={key,points,delta:d.heat-before,text:c[key].text,reason:d.grade<=2&&c[key].reasonLow||c[key].reason,better:c.good.text}
  d.choices.push(d.answer);audio.fx(key==='bad'?'bad':'ok');go('card')
 })
}
function climate(){
 const t=tier(d.heat),last=d.currentDay+1>=d.totalDays,r=d.results.at(-1)
 render('climate level'+t,`<div class="isle"><span>${climates[t]}</span></div><div class="panel center"><span class="tag">${d.currentDay+1}일차 · 얼음섬 소식</span><h2>지구 열기 ${r.before??''} → ${d.heat}</h2><div class="meter"><i style="width:${d.heat}%"></i></div><p id="line"></p>
 <small>열기는 게임 속 지표예요. 실제 기온과 달라요.</small>
 <div class="btn-row">${action('tomorrow',last?'모험 결과':'다음 날로')}</div></div>`,t<2?'win':'worry')
 typeLine(['하늘에 오로라가 펼쳐졌어! 친구랑 뛰어놀 공간도 충분해.','물범 친구가 돌아왔어. 얼음 위에서 함께 쉬고 있어!','아직 얼음에 금이 보여. 열기를 45 이하로 낮춰 보자.','얼음이 점점 작아지고 있어. 오늘 배운 행동을 떠올려 보자.','발을 디딜 곳이 좁아졌어. 작은 실천부터 다시 시작해 보자.'][t])
 tap('#tomorrow',()=>{if(last)return go('end');d.currentDay++;go('map')})
}
function end(){
 const t=tier(d.heat),title=endings[t]
 const record={timestamp:new Date().toISOString(),name:d.playerName,grade:d.grade,totalDays:d.totalDays,score:d.score,heat:d.heat,ending:title,summary:d.results.map(r=>r.title+':'+r.success+'/'+(r.success+r.fail)).join(', ')}
 storage.addHistory(record);gameState.finish()
 const sum=d.results.reduce((n,r)=>n+(r.stars||0),0)
 const badges=[sum>=d.totalDays*2?'별 수집가':'마을 탐험가',d.results.some(r=>r.best>=10)&&'콤보 달인',t<2&&'얼음섬 수호자'].filter(Boolean)
 const promise=d.choices.find(a=>a.key!=='good')||d.choices[0]
 render('climate level'+t,`<div class="isle"><span>${title}</span></div><div class="panel center report">
 <span class="tag">${esc(d.playerName)} · ${d.grade}학년</span><h2>나의 환경 실천 기록</h2>
 <strong>열기 50 → ${d.heat}　·　${d.score}점　·　별 ${sum}개</strong>
 <small id="sync-status" role="status"></small>
 <p class="badges">${badges.map(b=>`<b>${icon('cup')}${b}</b>`).join('')}</p>
 <p>내일부터 해 볼 일<br><strong>${promise?.better||'사용하지 않는 전등 끄기'}</strong></p>
 <details><summary>하루별 기록 보기</summary>${d.results.map((r,i)=>`<div class="row">${esc(r.title)} ${stars(r.stars??0)}<small>성공 ${r.success} · 실수 ${r.fail} · ${esc(d.choices[i]?.text||'')}</small></div>`).join('')}</details>
 <div class="btn-row">${action('records','기록','cup','light')}${action('again','처음으로')}</div></div>`,t<2?'win':'ice')
 const status=$('#sync-status')
 if(settings.sheetsEnabled && settings.sheetsUrl){
  status.textContent='학급 시트에 저장 중…'
  sheets.sendRecord(record).then(ok=>{
   status.textContent=ok?'학급 시트에 저장했어요.':'시트 저장을 확인하지 못했어요. 이 기기에 기록을 보관했어요.'
  })
 }
 tap('#again',home);tap('#records',openRecordsModal)
}
document.addEventListener('click',()=>audio.unlock(),true)
home()
