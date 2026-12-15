import {item,icon,shuffle} from '../ui/common.js'

// Each column offers a trade-off between the two resource limits.
export function planTotals(picks,limits){
 const sums=[0,0]
 for(const p of picks)if(p){sums[0]+=p.a;sums[1]+=p.b}
 const valid=sums.every((n,i)=>n<=limits[i])
 return {sums,valid,complete:valid&&picks.length===3&&picks.every(Boolean)}
}
export function planner(c,{title,groups,limits,units,labels,power,bonus,event,submit}){
 const root=c.root, selected=groups.map(()=>null)
 const format=(value,j)=>(value*(units[j]==='원'?1000:1)).toLocaleString('ko-KR')+units[j]
 const rows=groups.map(([name,...opts])=>({name,opts:shuffle(opts.map(([n,label,a,b])=>({n,label,a,b})))}))
 root.classList.add('planner')
 root.innerHTML=`<div class="plan-header"><strong>${title}</strong><div class="budgets"></div></div>
 <div class="groups">${rows.map(({name,opts},i)=>`<div class="group"><b>${name}</b>${opts.map((o,j)=>`<button data-row="${i}" data-index="${j}" aria-pressed="false">
 ${o.n===null?icon('next'):item(o.n)}<span>${o.label}<small>${format(o.a,0)} · ${labels[1]} ${o.b}</small></span></button>`).join('')}</div>`).join('')}</div>
 <button class="btn primary" id="submit-plan">${submit}</button>`
 const button=root.querySelector('#submit-plan')
 let last='',surprise=true
 function draw(){
  const {sums,valid}=planTotals(selected,limits)
  const count=selected.filter(Boolean).length
  root.querySelector('.budgets').innerHTML=sums.map((sum,j)=>`<div class="${sum>limits[j]?'over':''}">${labels[j]} ${format(sum,j)} / ${format(limits[j],j)}</div>`).join('')
  button.disabled=count<3
  root.querySelectorAll('[data-row]').forEach(b=>{
   const {row:i,index:j}=b.dataset
   b.setAttribute('aria-pressed',String(selected[i]===rows[i].opts[j]))
  })
  c.status('선택 '+count+' / 3',count/3*(valid ? .7 : .4))
 }
 c.ability(power,()=>{limits[0]+=bonus;draw();c.message(labels[0]+' 한도 +'+format(bonus,0),'gain')})
 root.querySelectorAll('[data-row]').forEach(b=>b.onclick=()=>{
  const {row:i,index:j}=b.dataset
  selected[i]=rows[i].opts[j]
  if(surprise&&selected.filter(Boolean).length===2){
   surprise=false
   const k=Math.random()<.5?0:1
   limits[k]--;c.message(event[k]+' · '+labels[k]+' 한도 감소','loss',3)
  }
  draw()
 })
 button.onclick=()=>{
  const {sums,complete}=planTotals(selected,limits)
  if(!complete){
   const key=JSON.stringify(selected)
   const msg=labels[sums[0]>limits[0]?0:1]+' 초과! 선택을 바꿔 봐.'
   if(key!==last)c.hit(false,msg)
   else c.message(msg,'loss')
   last=key;return
  }
  c.hit(true,submit)
  c.status(format(sums[0],0)+' · '+labels[1]+' '+sums[1],1,true)
 }
 draw()
}
