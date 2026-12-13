import {item,shuffle} from '../ui/common.js'
import {draggable} from './drag.js'
const goods=[
 ['장을 볼 때 집에서 챙겨 갈 가방은?','쓰던 가방을 다시 써요.',[0,'쓰던 장바구니'],[2,'새 비닐봉지'],[1,'새 종이봉투']],
 ['음료를 받아서 여러 번 쓸 용기는?','내 물병으로 일회용품을 줄여요.',[3,'내 물병'],[4,'일회용 컵'],[5,'음료 캔']],
 ['장난감에 오래 반복해서 쓸 건전지는?','충전지는 다시 충전해 써요.',[23,'충전지'],[24,'일회용 건전지']],
 ['같은 방법으로 키웠다면 운송 거리가 가장 짧은 과일은?','거리가 짧으면 운송을 줄일 수 있어요.',[20,'사과 · 5km'],[22,'바나나 · 3000km'],[21,'귤 · 300km']],
 ['종이를 새로 사지 않고 선물 포장을 하려면?','깨끗한 상자를 다시 써요.',[6,'집에 있던 상자'],[1,'새 종이봉투'],[2,'새 비닐봉지']],
 ['잼을 보관하려고 해. 새 포장 없이 다시 쓸 물건은?','깨끗이 씻은 잼 병을 다시 써요.',[14,'씻어 둔 잼 병'],[2,'새 비닐봉지'],[4,'새 일회용 컵']],
 ['간식으로 사과 한 개가 필요해. 포장이 가장 적은 건?','필요한 만큼 낱개로 사요.',[20,'낱개 사과'],[6,'상자 포장 사과'],[2,'비닐 포장 사과']]
]
export function basket(c){
 const {root}=c
 let deck=[],locked=0
 function next(){
  if(!deck.length)deck=shuffle(goods)
  const [q,why,...opts]=deck.pop()
  const list=shuffle(opts.slice(0,c.grade<3?2:3))
  root.innerHTML=`<h2 class="question">${q}</h2><div class="shelf">${list.map(([n,label])=>`<button class="product">${item(n)}${label}</button>`).join('')}</div>
  <div class="bag"><svg viewBox="0 0 120 70"><path d="M17 27H103L93 65H27Z" fill="#ffc74e" stroke="#95491c" stroke-width="5"/><path d="M31 30 51 5m38 25L69 5" stroke="#24496a" stroke-width="9" stroke-linecap="round"/><path stroke="#ea8024" stroke-width="6" d="M43 35v22m17-22v22m17-22v22"/></svg><b>장바구니에 담기</b></div>`
  root.querySelectorAll('.product').forEach((el,i)=>draggable(el,'.bag',()=>{
   if(locked)return
   const ok=list[i]===opts[0]
   locked=1.55;el.classList.add(ok?'right':'wrong')
   root.querySelector('.question').textContent=why;c.hit(ok,ok?'담았어요':'다시 생각해요')
  }))
 }
 next()
 return dt=>{if(locked&&(locked=Math.max(0,locked-dt))===0)next()}
}
