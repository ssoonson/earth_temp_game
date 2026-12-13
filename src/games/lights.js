import {tiles} from './tiles.js'
import {pick} from '../ui/common.js'
const reader=`<svg viewBox="0 0 120 120" class="reader"><g stroke="#492f40" stroke-width="3" stroke-linejoin="round"><path fill="#55d6bc" d="M24 119Q22 69 60 68T96 119"/><circle cx="60" cy="45" r="34" fill="#ffc89f"/><path fill="#553441" d="M25 55Q10 7 51 7Q103 -2 96 55L78 28Q71 42 50 40L55 31Q43 45 25 45Z"/><path d="M46 49v5m25-5v5m-18 9q6 6 12 0" stroke-linecap="round" fill="none"/><path fill="#fff0bd" d="M28 80L60 90L92 80V107L60 117L28 107Z"/><path d="M60 90v26"/><g fill="#ffc89f"><circle cx="27" cy="95" r="9"/><circle cx="93" cy="95" r="9"/></g></g></svg>`
export function lights(c){
 const n=c.grade<=2?6:c.grade<=4?9:12
 c.root.style.setProperty('--cols',n===12?4:3)
 return tiles(c,n,r=>r>1&&Math.random()<.28?2:r===3?pick([1,3,4]):1,s=>{
  const {kind:k,b,i}=s
  b.className=k?'on':'off'
  b.style.setProperty('--pos',(i%3*50)+'% '+Math.floor((i%9)/3)*50+'%')
  b.ariaLabel=['꺼진 방','빈방 전등','책 읽는 사람','빈방 TV','빈방 컴퓨터'][k]
  b.innerHTML=k===2?reader:k>2?`<span class="device">${k===3?'TV':'PC'}</span>`:''
 },s=>{
  if(s.kind===2){c.hit(false,'쓰는 중이에요');s.kind=2;s.time=.6}
  else{c.hit(true,'전기 절약');s.kind=0}
 },1.55-c.grade*.106,6-c.grade*.28)
}
