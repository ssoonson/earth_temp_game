import {item,pick} from '../ui/common.js'
import {draggable} from './drag.js'
const waste=[[6,'택배 상자',0],[10,'신문지',0],[13,'헹군 샴푸통',1],[5,'음료 캔',2],[8,'씻은 참치캔',2],[9,'유리병',3],[14,'잼 병',3],[11,'기름 묻은 상자',4],[12,'감열 영수증',4]]
export function recycle(c){
 if(c.round===3)return processBottle(c)
 const {root,grade,round}=c,bins=['종이','플라스틱','캔','유리','일반']
 root.innerHTML=`<div class="belt"></div><div class="bins">${bins.slice(0,round===1||grade<=2?3:5).map((name,i)=>`<button class="bin" data-bin="${i}">${name}</button>`).join('')}</div>`
 const belt=root.querySelector('.belt')
 if(round===2&&grade<=2)root.querySelector('.bins').insertAdjacentHTML('beforeend','<button class="bin" data-bin="4">일반</button>')
 let tricky=true,current,progress=0,wait=0,obj
 function answer(n){
  if(!current)return
  const ok=n===current[2];c.hit(ok,ok?'분류 성공':current[1]+' → '+bins[current[2]])
  obj.classList.add(ok?'right':'wrong');current=null;wait=ok?.58:1.25
 }
 root.querySelectorAll('.bin').forEach(b=>b.onclick=()=>answer(+b.dataset.bin))
 return (dt,r)=>{
  if((wait-=dt)>0)return
  if(!current){
   current=round===2&&tricky?pick(waste.slice(7)):pick(waste.slice(0,grade<=2||r===1?5:7))
   tricky=!tricky;progress=0
   belt.innerHTML=`<button class="cargo">${item(current[0])}${current[1]}</button>`
   obj=belt.firstElementChild;draggable(obj,'.bin',b=>{if(b)answer(+b.dataset.bin)})
  }
  progress+=dt/(9-grade*.55-r*.55)
  obj.style.left=14+progress*72+'%'
  if(progress>=1){obj.dispatchEvent(new Event('pointercancel'));answer(-1)}
 }
}

function processBottle(c){
 const {root}=c
 const actions=['내용물 비우기','물로 헹구기','라벨 떼기','눌러서 압축','투명 페트병 통']
 let step=0,strokes=0
 const directions=['먼저 남은 음료를 비워 줘.','병을 문지르거나 헹구기 버튼을 눌러 줘.','라벨을 옆으로 끌거나 떼기 버튼을 눌러 줘.','병을 아래로 누르듯 끌거나 압축 버튼을 눌러 줘.','투명 페트병을 따로 모으는 통을 골라 줘.']
 root.classList.add('workshop')
 function draw(){
  c.status(step+' / 5',step/5,step===5)
  const tools=step<4?[0,1,2,3]:[5,4,6]
  root.innerHTML=`<div class="bottle-station"><div class="bottle step${step}">
   ${item(7)}${step===0?'<i></i>':''}${step<3?'<b>보리수</b>':''}</div>
   <div><small>투명 페트병 · ${step}/5</small><h2>${directions[step]||'배출 완료!'}</h2>
   <div class="steps">${actions.map((a,i)=>`<i class="${i<step?'filled':''}"></i>`).join('')}</div></div></div>
   <div class="tools">${step===5?'':tools.map(i=>`<button data-tool="${i}" ${i<step?'disabled':''}>${actions[i]||(i===5?'유리병 통':'캔 통')}</button>`).join('')}</div>`
  root.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>use(+b.dataset.tool))
  const bottle=root.querySelector('.bottle')
  let start
  bottle.onpointerdown=e=>{start=[e.clientX,e.clientY];bottle.setPointerCapture(e.pointerId)}
  bottle.onpointermove=e=>{
   if(!start)return
   const dx=Math.abs(e.clientX-start[0]),dy=e.clientY-start[1]
   if(step===1&&Math.hypot(dx,dy)>22){
    start=[e.clientX,e.clientY]
    if(++strokes>=3)use(1)
   }else if(step===2&&dx>35)use(2)
   else if(step===3&&dy>28)use(3)
  }
  bottle.onpointercancel=bottle.onpointerup=()=>{start=null}
 }
 function use(i){
  if(i!==step){c.hit(false,'다음 순서를 다시 확인해 줘');return}
  c.hit(true,actions[step]);step++;draw()
 }
 draw()
}
