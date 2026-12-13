import {tiles} from './tiles.js'
export function faucet(c){
 const n=c.grade<=2?3:c.grade<=4?4:6
 c.root.style.setProperty('--cols',n===4?2:3)
 return tiles(c,n,r=>r>1&&Math.random()<.24?2:r===3&&Math.random()<.46?3:1,s=>{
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
 },s=>{
  if(s.kind===3){s.kind=1;return}
  c.hit(s.kind!==2,s.kind===2?'물을 받고 있어요':'물 절약');s.kind=0
 },1.8-c.grade*.13,5.4-c.grade*.22)
}
