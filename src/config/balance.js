export const INITIAL_HEAT=50, MIN_HEAT=0, MAX_HEAT=100
export const tier=h=>h<=25?0:h<=45?1:h<=60?2:h<=80?3:4
export const climates=['오로라가 빛나는 얼음섬','넓고 튼튼한 얼음섬','금이 간 얼음섬','작아진 얼음섬','얼마 남지 않은 얼음']
export const endings=['오로라 아래, 다시 만난 친구들','보리의 집을 지켰어요','얼음에 아직 금이 있어요','보리의 얼음이 작아졌어요','보리에게 도움이 필요해요']
export const scale=(n,days)=>Math.round(n*7/days)
export function evaluate(ok,miss,target,days){
  const accuracy=ok/Math.max(1,ok+miss)
  const completion=Math.min(1,ok/target)
  const rate=accuracy*completion
  return {accuracy,completion,stars:rate>=.85?3:rate>=.6?2:rate>=.25?1:0,
    heatDelta:scale(Math.round(3-6*rate),days)}
}
export function phases(seconds){
  const t=[0,25,30,65,70,120].map(v=>Math.round(v*seconds/120))
  return t.slice(1).map((end,i)=>({start:t[i],end,rest:i%2===1,round:1+Math.floor(i/2)}))
}

export function stageScore(results,days){
 const stages=results.map(s=>Math.min(1,s.progress)*s.ok/Math.max(1,s.ok+s.miss))
 const rate=.25*stages[0]+.30*stages[1]+.45*stages[2]
 return {stars:rate>=.85&&results[2].cleared?3:rate>=.6?2:rate>=.25?1:0,
  heatDelta:scale(Math.round(3-6*rate),days)}
}
