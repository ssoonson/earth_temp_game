import {pick} from '../ui/common.js'
// One clock drives all objects, including their lifetime during pauses.
export function tiles(ctx,count,create,draw,press,interval,life){
 const {root,hit}=ctx
 const slots=Array.from({length:count},(_,i)=>{
  const b=document.createElement('button')
  root.append(b)
  const s={i,b,kind:0}
  b.onclick=()=>{if(s.kind){press(s);draw(s)}}
  draw(s);return s
 })
 let until=0,last=0
 return (dt,r)=>{
  if(last!==r){last=r;until=0}
  for(const s of slots)if(s.kind&&(s.time-=dt)<=0){
   if(s.kind!==2)hit(false,'놓쳤어요')
   s.kind=0;draw(s)
  }
  if((until-=dt)<=0){
   const s=pick(slots.filter(v=>!v.kind))
   if(s){s.kind=create(r);s.time=life;draw(s)}
   until=interval*[1.1,.94,.76][r-1]
  }
 }
}
