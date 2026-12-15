// A short tap and keyboard click work alongside touch drag.
export function draggable(el,target,done){
 let start,ghost,suppress=false
 function clear(){ghost?.remove();start=ghost=null}
 el.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  suppress=false;start=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
  if(!start||!e.isPrimary)return
  if(!ghost&&Math.hypot(start[0]-e.clientX,start[1]-e.clientY)>9){
   ghost=el.cloneNode(true);ghost.removeAttribute('id');ghost.classList.add('ghost')
   el.closest('.board').append(ghost);suppress=true
  }
  if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}
 }
 el.onpointerup=e=>{
  if(!start)return
  const dest=ghost&&document.elementFromPoint(e.clientX,e.clientY)?.closest(target)
  clear();if(dest)done(dest)
 }
 el.onpointercancel=el.onlostpointercapture=clear
 el.onclick=e=>{if(!suppress||!e.detail)done(null);suppress=false}
}
