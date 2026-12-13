import {item} from '../ui/common.js'
const dishes=['밥','미역국','시금치','달걀말이','생선구이','사과']
export function tray(c){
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
