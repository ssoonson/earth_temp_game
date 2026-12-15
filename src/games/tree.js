import {pick} from '../ui/common.js'
const oak=`<svg viewBox="0 0 100 100"><path d="M43 94L46 43H54L59 94" fill="#9c593a" stroke="#734632" stroke-width="4"/><path d="M48 76 29 54M53 68 73 48" stroke="#874229" stroke-width="6"/><path d="M23 68C-3 61 5 31 23 30C18-4 76-3 77 29C105 31 94 73 72 67Q45 84 23 68" fill="#169469" stroke="#14574d" stroke-width="3"/><path d="M12 47Q11 32 27 30C23 0 76 0 74 29Q93 30 87 48Q71 38 61 48Q44 59 35 47Q19 40 12 47" fill="#83cf4a"/><path d="M35 22q8-10 18-6" stroke="#dcf67d" stroke-linecap="round" stroke-width="6"/></svg>`
const bud='<svg viewBox="0 0 100 100"><path d="M50 94V47" stroke="#236444" stroke-width="8"/><path d="M50 67Q5 67 5 24Q52 24 50 67M50 54Q48 8 95 11Q94 52 50 54" fill="#a1e259" stroke="#236444" stroke-width="5"/></svg>'
const drop='<svg class="drop" viewBox="0 0 50 60"><path d="M25 4Q67 58 25 57Q-17 58 25 4" stroke="white" stroke-width="4" fill="#12a4ff"/><path d="M15 39q0 7 7 7" fill="none" stroke="white" stroke-width="5" stroke-linecap="round"/></svg>'
export function tree(c){
 if(c.round===2)return treeCare(c)
 if(c.round===3)return restoreForest(c)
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

const pine='<svg viewBox="0 0 100 100"><path fill="#86472b" d="M44 70h12v27H44z"/><path d="M50 3 18 42H32L11 62H24L6 82H94L76 62H89L68 42H82Z" fill="#147765" stroke="#0e5141" stroke-width="4"/><path fill="#56be86" d="M50 4 19 41 50 32 81 41Z"/></svg>'
const beetle='<svg class="drop" viewBox="0 0 60 60"><circle cx="30" cy="15" r="12" fill="#24324b"/><circle cx="30" cy="34" r="21" fill="#ff8c50" stroke="#24324b" stroke-width="4"/><path d="M30 15V54M15 29h9m11 9h9M6 15l12 8m24 0 12-8" stroke="#24324b" stroke-width="4"/></svg>'
function treeCare(c){
 const {root,grade}=c
 root.innerHTML=`<div class="tools"><button>물뿌리개</button><button>벌레 털기</button></div><div class="land orchard" style="--cols:3">${'<button></button>'.repeat(6)}</div>`
 let selected=0,next=1,turn=0
 const tools=root.querySelectorAll('.tools button')
 function choose(i){selected=i;tools.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))}
 tools.forEach((b,i)=>b.onclick=()=>choose(i));choose(0)
 const trees=[...root.querySelectorAll('.land button')].map(b=>{
  const s={need:-1,b}
  b.onclick=()=>{
   if(s.need<0)return
   if(s.need!==selected){c.hit(false,s.need?'벌레는 솔로 털어 줘.':'물이 필요해.');return}
   c.hit(true,'나무 회복');set(s,-1)
  }
  set(s,-1);return s
 })
 function set(s,need){
  s.need=need;s.life=8-grade*.4
  s.b.innerHTML=oak+([drop,beetle][need]||'')
  s.b.ariaLabel=['건강한 나무','목마른 나무','벌레가 있는 나무'][need+1]
 }
 set(trees[0],1);set(trees[4],0)
 return dt=>{
  for(const s of trees)if(s.need>=0&&(s.life-=dt)<=0){set(s,-1);c.hit(false,'나무를 제때 돌봐 줘.')}
  if((next-=dt)<=0){
   const s=pick(trees.filter(x=>x.need<0))
   if(s)set(s,turn++%2)
   next=2.9-grade*.19
  }
 }
}
function restoreForest(c){
 const {root,grade}=c,goal=grade<=2?4:6
 let selected=0,water=goal+2,event=false
 const stock=[goal-1,goal-2],birds='<svg viewBox="0 0 105 50"><path d="M4 10Q25 8 34 25Q42 8 62 10M57 30Q69 28 76 42Q85 30 99 29" stroke="#143650" stroke-width="6" fill="none" stroke-linecap="round"/></svg>'
 root.classList.add('restore')
 root.innerHTML=`<div class="tools"><button></button><button></button><b></b></div><div class="land" style="--cols:3">${'<button></button>'.repeat(6)}</div>`
 const tools=root.querySelectorAll('.tools button')
 const plots=[...root.querySelectorAll('.land button')].map(b=>({b,state:'empty'}))
 const names=['참나무','소나무']
 const required=[1,2]
 const irrigate=()=>{water+=3;c.message('빗물 3칸 보충','gain');draw()}
 c.ability('빗물 받기',irrigate)
 function draw(){
  tools.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===selected))
   b.innerHTML=(i?pine:oak)+names[i]+' '+stock[i]+'개 · 물 '+required[i]
  })
  root.querySelector('.tools b').textContent='남은 물 '+water
  const grown=plots.filter(p=>p.state==='grown')
  const diverse=new Set(grown.map(p=>p.kind)).size===2
  if(grown.length>=2&&!event){
   event=true
   if(Math.random()<.5){water=Math.max(0,water-1);c.message('가뭄으로 물 1칸 감소!','loss',3)}
   else{water++;c.message('소나기 덕분에 물 1칸 추가!','gain',3)}
   root.querySelector('.tools b').textContent='남은 물 '+water
  }
  const ready=grown.length>=goal&&diverse
  if(ready){root.insertAdjacentHTML('beforeend','<i class="birds">'+birds+'</i>');c.hit(true,'새들이 돌아왔어요')}
  c.status('두 종류 · '+grown.length+' / '+goal,ready?1:Math.min(.9,grown.length/goal),ready)
 }
 function show(p){
  p.b.innerHTML=p.state==='empty'?'<b>＋</b>':p.state==='grown'?(p.kind?pine:oak):p.state==='growing'?bud+'<small>자라는 중</small>':bud+drop+'<small>물 '+p.cost+'</small>'
  p.b.ariaLabel=p.state==='empty'?'심기':names[p.kind]+(p.state==='grown'?' 완성':' 물 주기')
 }
 tools.forEach((b,i)=>b.onclick=()=>{selected=i;draw()})
 for(const p of plots){
  show(p)
  p.b.onclick=()=>{
   if(p.state==='grown'||p.state==='growing')return
   if(p.state==='empty'){
    if(!stock[selected]){c.message('다른 종류의 묘목을 골라 줘.');return}
    const committed=plots.reduce((a,x)=>a+(x.cost||0),0)
    if(committed+required[selected]>water){c.message('물이 모자라. 빗물을 받거나 물이 적게 드는 묘목을 골라 줘.');return}
    p.kind=selected;stock[selected]--;p.state='planted';p.cost=required[selected]
   }else{
    if(!water){c.message('빗물 받기를 눌러 줘.');return}
    water--
    if(!--p.cost){p.state='growing';p.time=p.kind?1.6:.8}
   }
   show(p);draw()
  }
 }
 draw()
 return dt=>{
  for(const p of plots)if(p.state==='growing'&&(p.time-=dt)<=0){
   p.state='grown';c.hit(true,names[p.kind]+' 복원')
   show(p);draw()
  }
 }
}
