import {pick} from '../ui/common.js'
export function faucet(c){
 const {root,round,grade}=c,final=round===3
 const count=round===1?3:grade<3&&!final?4:6
 root.style.setProperty('--cols',count===4?2:3)
 const target=grade<=2?6:grade<=4?9:12
 let water=100,stopped=0,until=0,spawned=0,surge=pick([2,3,4])
 if(final){
  root.classList.add('reservoir')
  root.innerHTML='<div class="resource"><b id="tank"></b><meter min="0" max="100"></meter><span>물 20 이상 남기기</span></div>'
  c.ability('물 보충',()=>{
   if(water===100){c.message('물이 가득 차 있어요');return false}
   water=Math.min(100,water+35);c.message('물 35 보충','gain')
  })
 }
 const slots=Array.from({length:count},()=>{
  const b=document.createElement('button'),s={b,kind:0,time:0}
  root.append(b)
  b.onclick=()=>{
   if(!s.kind)return
   if(s.kind===2){c.hit(false,'아직 물을 받아요!');return}
   if(s.kind===3){s.kind=1;draw(s);return}
   stopped++;c.hit(true,'누수 차단');s.kind=0;draw(s)
   if(final)check()
  }
  draw(s);return s
 })
 function check(){
  const level=Math.floor(water)
  root.querySelector('#tank').textContent='남은 물 '+level
  const meter=root.querySelector('meter')
  meter.value=level;meter.classList.toggle('safe',water>=20)
  if(water<20){
   if(!root.querySelector('#refill')){
    const b=document.createElement('button');b.id='refill';b.className='btn primary'
    b.textContent='탱크 다시 채우기'
    b.onclick=()=>{stopped=0;water=100;b.remove();c.hit(false,'다시 도전해요');check()}
    root.append(b)
   }
  }else root.querySelector('#refill')?.remove()
  const win=stopped>=target&&water>=20
  c.status('차단 '+stopped+' / '+target,win?1:Math.min(.8,stopped/target)*water/100,win)
 }
 function draw(s){
  const {kind:k,b}=s
  b.ariaLabel=['잠김','한 번 잠그기','컵에 물 받는 중','두 번 잠그기'][k]
  b.innerHTML=`<svg viewBox="0 0 180 162" class="tapart">
  <ellipse cx="90" cy="134" rx="83" ry="20" fill="#94cde5" stroke="#fff" stroke-width="9"/>
  <path d="M28 120V55Q28 43 42 43H92Q104 43 104 57V64M61 43V20" fill="none" stroke="#2f5572" stroke-width="28"/>
  <path d="M28 120V55Q28 43 42 43H92Q104 43 104 57V64M61 43V20" fill="none" stroke="#cbebff" stroke-width="20"/>
  <rect x="28" y="7" width="66" height="17" rx="8" fill="${k?'#ffac53':'#4589b2'}" stroke="#315974" stroke-width="4"/>
  ${k?`<path class="flow" d="M${k===3?95:104} 69v66${k===3?'M113 69v66':''}"/>`:''}
  ${k===2?'<path fill="#ffde71" stroke="#965434" stroke-width="4" d="M78 95h52l-5 44H83Z"/><path fill="none" stroke="#965434" stroke-width="6" d="M128 103q32 11-2 23"/>':''}</svg>
  <b>${['잠김','물 잠그기','물 받는 중','두 번'][k]}</b>`

 }
 function spawn(k){
  const s=pick(slots.filter(x=>!x.kind))
  if(s){s.kind=k;s.time=k===2?3:6-grade*.23;draw(s)}
 }
 if(round>1){spawn(2);spawn(3)}
 if(final)check()
 return dt=>{
  if(final&&water<20){check();return}
  for(const s of slots){
   if(!s.kind)continue
   if(final&&s.kind!==2)water=Math.max(0,water-dt*(s.kind===3?6:2.5))
   if((s.time-=dt)<=0){
    if(s.kind!==2)c.hit(false,'누수가 계속됐어요')
    s.kind=0;draw(s)
   }
  }
  if((until-=dt)<=0){
   if(final&&spawned===surge){
    spawn(3);spawn(3);c.message('수압 급상승! 두 줄기부터 막아요','loss',2)
   }else spawn(round===1||spawned%2===0?1:pick([1,1,3,2]))
   until=final?1.14:1.8-grade*.115;spawned++
  }
  if(final)check()
 }
}
