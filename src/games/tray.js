import {item,pick} from '../ui/common.js'
const dishes=['밥','미역국','시금치','달걀말이','생선구이','사과']
export function tray(c){
 if(c.round===2)return serveFriend(c)
 if(c.round===3)return cafeteria(c)
 const {root,grade}=c
 root.innerHTML=`<div class="lunch">${dishes.map(d=>`<div>${d}</div>`).join('')}</div><div class="gauge"><div></div><b></b></div><button class="btn primary"></button>`
 const plate=root.querySelector('.lunch'),button=root.querySelector('button'),zone=root.querySelector('.gauge div'),cursor=root.querySelector('.gauge b')
 let index=-1,pos=0,dir=1,left,width,lock=0,round=1
 function prepare(){
  index=(index+1)%6
  if(!index)[...plate.children].forEach((d,i)=>d.textContent=dishes[i])
  width=40-grade*2.7-2*round;left=round===1?(100-width)/2:6+Math.random()*(88-width)
  zone.style.cssText=`left:${left}%;width:${width}%`
  button.textContent=dishes[index]+' 담기'
  plate.children[index].className='serving'
 }
 prepare()
 button.onclick=()=>{
  if(lock)return
  const ok=pos>=left&&pos<=left+width
  const slot=plate.children[index];slot.className=ok?'right':'wrong'
  if(ok)slot.innerHTML=item(15+index)
  c.hit(ok,ok?'알맞은 양':pos<left?'조금 더 담아요':'너무 많아요')
  lock=.64
 }
 return (dt,r)=>{
  round=r
  if(lock){lock=Math.max(0,lock-dt);if(!lock)prepare();return}
  pos+=dir*dt*(35+grade*6+round*9)
  if(pos>=100||pos<=0){dir*=-1;pos=Math.max(0,Math.min(100,pos))}
  cursor.style.left=pos+'%'
 }
}

function serveFriend(c){
 const {root}=c,people=['하늘','다온','새봄','준서','소리','시우']
 let index=0,amount=0,order=0,wait=0
 function next(){
  order=pick([1,2,3].filter(n=>n!==order))
  amount=0
  root.innerHTML=`<div class="order"><div>${item(15+index%6)}</div>
   <div><b>${people[index%6]}의 식판</b><h2>${dishes[index%6]} ${order}번만 담아 줘!</h2></div></div>
   <div class="ladles"><button aria-label="덜기">−</button><strong>0</strong><button aria-label="더 담기">＋</button></div>
   <button class="btn primary">건네주기</button>`
  const change=n=>{if(wait)return;amount=Math.max(0,Math.min(4,amount+n));root.querySelector('.ladles strong').textContent=amount}
  const [less,more,send]=root.querySelectorAll('button')
  less.onclick=()=>change(-1);more.onclick=()=>change(1)
  send.onclick=()=>{
   if(wait)return
   const ok=order===amount
   c.hit(ok,ok?'요청한 만큼 담았어요':amount<order?'조금 모자라요':'남길 수 있어요')
   root.querySelector('.order h2').textContent=ok?'고마워! 딱 좋아.':'부탁한 양은 '+order+'번이었어.'
   wait=1;index++
  }
 }
 next()
 return dt=>{if(wait&&(wait=Math.max(0,wait-dt))===0)next()}
}
function cafeteria(c){
 const {root,grade}=c
 const count=grade<=2?2:3,limit=grade<=2?3:2
 let wave=0,waste=0,amount,groups,guests=pick([1,2]),packed=0
 root.classList.add('kitchen')
 function loadOrders(){
  amount=0;groups=Array.from({length:count},()=>pick(grade<=2?[1,2,3]:[2,3,4,5]))
  if(wave===1){groups[0]+=guests;c.message('손님 '+guests+'명 추가! 변경된 주문을 확인해 줘.','loss',3)}
  draw()
 }
 function draw(){
  const need=groups.reduce((a,b)=>a+b,0)
  c.status('배식 '+wave+' / 3',wave/3,wave===3)
  root.innerHTML=`<div class="resource"><b>잔반 ${waste} / ${limit}인분</b><span>${packed?'남은 음식 나눔 완료':'잔반을 한도 안으로 줄여 줘'}</span></div>
   <div class="orders">${groups.map((n,i)=>`<div>${item(15+wave)}<b>${i+1}모둠 · ${n}인분</b></div>`).join('')}</div>
   <div class="ladles"><button>−</button><strong>${amount}인분</strong><button>＋</button><button>＋5</button></div>
   <button class="btn primary">조리하고 배식하기</button>`
  const [less,more,five,serve]=root.querySelectorAll('button')
  function change(n){amount=Math.min(24,Math.max(0,amount+n));root.querySelector('.ladles strong').textContent=amount+'인분'}
  less.onclick=()=>change(-1);more.onclick=()=>change(1);five.onclick=()=>change(5)
  serve.onclick=()=>{
   if(amount<need){c.hit(false,'모든 모둠에 줄 수 있도록 더 준비해 줘.');return}
   if(waste+amount-need>limit){c.hit(false,'잔반 한도 초과! 조리량을 줄여 줘.');return}
   waste+=amount-need;c.hit(true,amount===need?'잔반 제로!':'배식 완료')
   if(++wave===3){c.status('잔반 '+waste+'인분',1,true);return}
   loadOrders()
  }
 }
 c.ability('나눔 용기',()=>{
  if(!waste){c.message('나눌 여분이 아직 없어요.');return false}
  packed=waste;waste=0;draw()
 })
 loadOrders()
}
