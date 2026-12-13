const oak=`<svg viewBox="0 0 100 100"><path d="M43 94L46 43H54L59 94" fill="#9c593a" stroke="#734632" stroke-width="4"/><path d="M48 76 29 54M53 68 73 48" stroke="#874229" stroke-width="6"/><path d="M23 68C-3 61 5 31 23 30C18-4 76-3 77 29C105 31 94 73 72 67Q45 84 23 68" fill="#169469" stroke="#14574d" stroke-width="3"/><path d="M12 47Q11 32 27 30C23 0 76 0 74 29Q93 30 87 48Q71 38 61 48Q44 59 35 47Q19 40 12 47" fill="#83cf4a"/><path d="M35 22q8-10 18-6" stroke="#dcf67d" stroke-linecap="round" stroke-width="6"/></svg>`
const bud='<svg viewBox="0 0 100 100"><path d="M50 94V47" stroke="#236444" stroke-width="8"/><path d="M50 67Q5 67 5 24Q52 24 50 67M50 54Q48 8 95 11Q94 52 50 54" fill="#a1e259" stroke="#236444" stroke-width="5"/></svg>'
const drop='<svg class="drop" viewBox="0 0 50 60"><path d="M25 4Q67 58 25 57Q-17 58 25 4" stroke="white" stroke-width="4" fill="#12a4ff"/><path d="M15 39q0 7 7 7" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/></svg>'
export function tree(c){
 const {root,grade}=c,n=grade<3?6:grade<5?9:12
 root.innerHTML=`<div class="wood"></div><div class="land">${'<button></button>'.repeat(n)}</div>`
 root.lastElementChild.style.setProperty('--cols',n===12?4:3)
 const forest=root.firstElementChild
 const cells=[...root.querySelectorAll('button')].map(b=>{
  const p={state:0,time:0}
  p.set=(s,time=0)=>{
   p.state=s;p.time=time;b.ariaLabel=['심기','새싹','물 주기','다 자란 나무'][s]
   b.innerHTML=['<b>＋</b>',bud,bud+drop,oak][s]
  }
  p.set(0)
  b.onclick=()=>{
   if(!p.state)p.set(1,1+Math.random()*1.6)
   else if(p.state===2){
    p.set(3,2);c.hit(true,'나무 한 그루')
    const i=forest.childElementCount
    if(i<60)forest.insertAdjacentHTML('beforeend',`<i style="left:${i*37%96}%;bottom:${i*13%35}%;height:${60+i*7%38}%">${oak}</i>`)
   }
  }
  return p
 })
 return (dt,r)=>cells.forEach(p=>{
  if(!p.state||(p.time-=dt)>0)return
  if(p.state===1)p.set(2,7-grade*.42-r*.48)
  else{if(p.state===2)c.hit(false,'물이 부족해요');p.set(0)}
 })
}
