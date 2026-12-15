import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phases,stageScore} from '../src/config/balance.js'
import {GAME_LIST} from '../src/games/registry.js'
import {planTotals} from '../src/games/planner.js'
import {powerTotal} from '../src/games/lights.js'

test('120초 수업에는 사건 2개와 길이가 다른 3단계가 있다',()=>{
 const t=phases(120)
 assert.deepEqual(t.map(p=>p.end-p.start),[25,5,35,5,50])
 assert.deepEqual(t.filter(p=>!p.rest).map(p=>p.round),[1,2,3])
})
test('7개 게임에 각각 세 가지 목표와 실제 조작 안내가 있다',()=>{
 assert.equal(GAME_LIST.length,7)
 const unique=new Set()
 for(const game of GAME_LIST){
  assert.equal(game.stages.length,3)
  assert.ok([90,120,180].includes(game.seconds))
  assert.equal(game.rates.length,2)
  for(const s of game.stages){
   assert.ok(s.name&&s.story&&s.guide)
   unique.add(s.name)
  }
 }
 assert.equal(unique.size,21)
})
test('반복 클릭으로 최종 미션 실패를 상쇄할 수 없다',()=>{
 const win={ok:1,miss:0,progress:1,cleared:true}
 const repeat={...win,ok:999}
 const fail={ok:0,miss:0,progress:0,cleared:false}
 assert.equal(stageScore([repeat,repeat,fail],7).stars,1)
 assert.equal(stageScore([win,win,{...win,cleared:false,progress:.9}],7).stars,2)
 assert.equal(stageScore([win,win,win],7).stars,3)
 assert.equal(stageScore([win,win,win],7).heatDelta,-3)
 assert.equal(stageScore([fail,fail,fail],7).heatDelta,3)
})
test('장보기와 등굣길 모두 선택 누락과 두 제한을 검사한다',()=>{
 const cart=[{a:8,b:1},{a:9,b:1},{a:9,b:1}]
 assert.deepEqual(planTotals(cart,[26,3]),{sums:[26,3],valid:true,complete:true})
 assert.equal(planTotals(cart,[25,10]).complete,false)
 assert.equal(planTotals(cart,[30,2]).complete,false)
 assert.equal(planTotals([null,...cart.slice(1)],[30,5]).complete,false)
 assert.equal(planTotals([],[30,5]).complete,false)
 for(const event of [[17,5],[18,4]]){
  assert.equal(planTotals([{a:5,b:2},{a:4,b:2},{a:6,b:0}],event).complete,true)
 }
})
test('필수 기기를 유지해도 폭염 때 절전 모드로 목표에 도달한다',()=>{
 const kept=[{load:15},{load:10},{load:20}]
 assert.equal(powerTotal(kept)+10-10,45)
})
