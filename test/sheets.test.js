import {test} from 'node:test'
import assert from 'node:assert/strict'
import {storage} from '../src/core/storage.js'
import {sheets} from '../src/core/sheets.js'

test('처음 접속하거나 이전 설정에 주소가 없으면 학급 시트를 사용한다',()=>{
 const data=new Map()
 globalThis.localStorage={getItem:key=>data.get(key),setItem:(k,v)=>data.set(k,v)}
 const initial=storage.getSettings()
 assert.ok(initial.sheetsEnabled)
 assert.match(initial.sheetsUrl,/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/)
 storage.saveSettings({sheetsEnabled:false,sheetsUrl:'',totalDays:3})
 assert.deepEqual(storage.getSettings(),{...initial,totalDays:3})
 storage.saveSettings({sheetsEnabled:false,sheetsUrl:'',sheetsConfigured:true})
 assert.equal(storage.getSettings().sheetsEnabled,false)
 storage.saveSettings({sheetsEnabled:true,sheetsUrl:'https://example.org/exec'})
 assert.equal(storage.getSettings().sheetsUrl,'https://example.org/exec')
})

test('저장 확인 응답을 검사하고 빈 순위와 연결 오류를 구분한다',async t=>{
 const data=new Map()
 globalThis.localStorage={getItem:key=>data.get(key),setItem:(k,v)=>data.set(k,v)}
 const record={name:'바다 모둠',score:50,grade:3,heat:40,totalDays:3}
 const url=storage.getSettings().sheetsUrl
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response('<html>error</html>'))
 assert.equal(await sheets.sendRecord(record),false)
 assert.equal(storage.getPendingQueue().length,1)
 assert.equal(await sheets.fetchLeaderboard(),null)
 mock.mock.mockImplementation(async()=>Response.json({success:true}))
 assert.equal(await sheets.sendRecord(record),true)
 assert.equal(storage.getPendingQueue().length,0)
 assert.equal(mock.mock.calls[0].arguments[0],url)
 assert.deepEqual(JSON.parse(mock.mock.calls[0].arguments[1].body),record)
 mock.mock.mockImplementation(async()=>Response.json({rows:[]}))
 assert.deepEqual(await sheets.fetchLeaderboard(),[])
 assert.equal(mock.mock.calls.at(-1).arguments[0],url+'?action=top20')
})
