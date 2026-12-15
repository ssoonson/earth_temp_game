import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phases,evaluate,tier,scale} from '../src/config/balance.js'
for(const duration of [60,90,120,180]){
 test('수업 타이머 '+duration+'초',()=>{
  const a=phases(duration)
  assert.equal(a[0].start,0)
  assert.equal(a.at(-1).end,duration)
  assert.deepEqual(a.map(p=>p.rest),[false,true,false,true,false])
  a.slice(1).forEach((p,i)=>assert.equal(p.start,a[i].end))
 })
}
for(const days of [3,5,7]){
 test('달성량과 정확도 반영 '+days+'일',()=>{
  const score=(ok,miss)=>evaluate(ok,miss,20,days)
  assert.equal(score(20,0).stars,3)
  assert.equal(score(0,0).stars,0)
  assert.ok(score(1,0).heatDelta>score(20,0).heatDelta)
  assert.ok(score(20,20).heatDelta>score(20,0).heatDelta)
  assert.equal(tier(50+days*(score(20,0).heatDelta+scale(-4,days))),0)
  assert.equal(tier(50+days*(score(0,0).heatDelta+scale(4,days))),4)
 })
}
test('다섯 얼음섬 단계',()=>assert.deepEqual([25,26,45,46,60,61,80,81].map(tier),[0,1,1,2,2,3,3,4]))
