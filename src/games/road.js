import {planner} from './planner.js'
import {icon} from '../ui/common.js'
export function road(c){
 if(c.round===2)return crossroads(c)
 if(c.round===3)return planner(c,{
  title:'집에서 학교까지 · 세 구간',limits:[18,c.grade<=2?6:5],labels:['시간','탄소'],units:['분','점'],
  power:'지름길',bonus:2,submit:'학교로 출발',event:['공사로 1분 지연','탄소 줄이기 캠페인'],
  groups:[
   ['집 → 공원',[null,'걷기',8,0],[null,'마을버스',5,2],[null,'자동차',3,5]],
   ['공원 → 다리',[null,'자전거',6,0],[null,'버스',4,2],[null,'자동차',3,4]],
   ['다리 → 학교',[null,'걷기',7,0],[null,'자전거',6,0],[null,'버스',4,2]]
  ]
 })
 const {root,grade}=c,count=grade>3?4:3
 root.innerHTML=`<div class="track">${Array.from({length:count},(_,i)=>`<button class="lane" aria-label="${i+1}번 길"></button>`).join('')}
 <svg class="bike" viewBox="0 0 96 120"><rect x="40" y="66" width="16" height="50" rx="8" fill="#172c48"/><path d="M11 48H85M35 72L26 95M60 72L70 95" stroke="#203758" stroke-width="12" stroke-linecap="round"/><path d="M15 50Q48 17 81 50L65 86H31Z" stroke="#183450" stroke-width="4" fill="#22cbb7"/><rect x="30" y="43" width="36" height="33" rx="10" fill="#ffad37" stroke="#bf5527" stroke-width="4"/><circle cx="48" cy="25" r="23" fill="#ffe460" stroke="#2f4156" stroke-width="4"/><path d="M37 9v10M57 9v10M29 31h38" stroke="#e58d26" stroke-width="7" stroke-linecap="round"/></svg>
 </div><div class="arrows"><button aria-label="왼쪽">${icon('back')}</button><button aria-label="오른쪽">${icon('next')}</button></div>`
 const track=root.firstElementChild,bike=track.querySelector('.bike')
 let lane=1,t=0,objects=[]
 const center=i=>(i+.5)*100/count+'%'
 function move(i){lane=Math.max(0,Math.min(count-1,i));bike.style.left=center(lane)}
 move(lane)
 root.querySelectorAll('.lane').forEach((el,i)=>el.onclick=()=>move(i))
 root.querySelectorAll('.arrows button').forEach((el,i)=>el.onclick=()=>move(lane+(i?1:-1)))
 c.key=k=>{if(k==='ArrowLeft')move(lane-1);if(k==='ArrowRight')move(lane+1)}
 return (dt,r)=>{
  if((t-=dt)<=0){
   const i=Math.floor(Math.random()*count),good=Math.random()>.12+r*.045
   const el=document.createElement('div')
   el.className='object';el.innerHTML=good?icon('leaf'):'<svg viewBox="0 0 50 50"><path d="M20 5h10l13 37H7Z" fill="#ff722f" stroke="#ae4522" stroke-width="3"/><path d="M17 17H33L36 26H14Z" fill="white"/><rect x="2" y="40" width="46" height="7" rx="3" fill="#e75214"/></svg>'
   el.style.left=center(i);track.append(el);objects.push({i,el,y:-7,good})
   t=1.74-grade*.087-r*.135
  }
  objects=objects.filter(o=>{
   o.y+=dt*(18+grade*2.5+6*r);o.el.style.top=o.y+'%'
   if(o.y<83)return true
   if(o.i===lane)c.hit(o.good,o.good?'잎 획득':'고깔 조심')
   else if(o.good)c.hit(false,'잎을 놓쳤어요')
   o.el.remove();return false
  })
 }
}

function crossroads(c){
 const {root,grade}=c
 let red=true,blocked=0,remaining=0,wait=0
 root.innerHTML=`<div class="signal"><i></i><b></b></div><div class="fork">
  <button></button><button></button></div>
  <button id="brake" class="btn primary">멈춤</button>`
 const lanes=[...root.querySelectorAll('.fork button')]
 function change(){
  blocked=Math.random()<.5?0:1;remaining=5-grade*.3;wait=0
  root.querySelector('.signal').classList.toggle('go',!red)
  root.querySelector('.signal b').textContent=red?'빨간불':'초록불'
  lanes.forEach((el,i)=>{el.innerHTML=icon(i?'next':'back')+(i?'오른쪽':'왼쪽')+'<b>'+(blocked===i?'공사 중':'열린 길')+'</b>'})
 }
 function answer(lane){
  if(wait)return
  const ok=red?lane===-1:lane>=0&&lane!==blocked
  c.hit(ok,ok?(red?'안전하게 멈췄어요':'갈림길 통과'):red?'빨간불엔 멈춰요':'열린 길로 가요')
  wait=.83
 }
 root.querySelector('#brake').onclick=()=>answer(-1)
 lanes.forEach((el,i)=>el.onclick=()=>answer(i))
 c.key=k=>{if(k==='ArrowLeft')answer(0);if(k==='ArrowRight')answer(1);if(k==='ArrowDown')answer(-1)}
 change()
 return dt=>{
  if(wait){if((wait-=dt)<=0){red=red?false:Math.random()<.8;change()}}
  else if((remaining-=dt)<=0)answer(-2)
 }
}
