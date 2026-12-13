import {item,pick} from '../ui/common.js'
import {draggable} from './drag.js'
const waste=[[6,'택배 상자',0],[10,'신문지',0],[13,'헹군 샴푸통',1],[5,'음료 캔',2],[8,'씻은 참치캔',2],[9,'유리병',3],[14,'잼 병',3],[11,'기름 묻은 상자',4],[12,'감열 영수증',4]]
export function recycle(c){
 const {root,grade}=c,bins=['종이','플라스틱','캔','유리','일반']
 root.innerHTML=`<div class="belt"></div><div class="bins">${bins.slice(0,grade<=2?3:5).map((name,i)=>`<button class="bin" data-bin="${i}">${name}</button>`).join('')}</div>`
 const belt=root.querySelector('.belt')
 let current,progress=0,wait=0,obj
 function answer(n){
  if(!current)return
  const ok=n===current[2];c.hit(ok,ok?'분류 성공':current[1]+' → '+bins[current[2]])
  obj.classList.add(ok?'right':'wrong');current=null;wait=ok?.58:1.25
 }
 root.querySelectorAll('.bin').forEach(b=>b.onclick=()=>answer(+b.dataset.bin))
 return (dt,r)=>{
  if((wait-=dt)>0)return
  if(!current){
   current=pick(waste.slice(0,grade<=2?5:r===1?7:9));progress=0
   belt.innerHTML=`<button class="cargo">${item(current[0])}${current[1]}</button>`
   obj=belt.firstElementChild;draggable(obj,'.bin',b=>{if(b)answer(+b.dataset.bin)})
  }
  progress+=dt/(9-grade*.55-r*.55)
  obj.style.left=14+progress*72+'%'
  if(progress>=1){obj.dispatchEvent(new Event('pointercancel'));answer(-1)}
 }
}
