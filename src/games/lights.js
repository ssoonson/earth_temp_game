import {tiles} from './tiles.js'
import {pick,shuffle} from '../ui/common.js'
const reader=`<svg viewBox="0 0 120 120" class="reader"><g stroke="#492f40" stroke-width="3" stroke-linejoin="round"><path fill="#55d6bc" d="M24 119Q22 69 60 68T96 119"/><circle cx="60" cy="45" r="34" fill="#ffc89f"/><path fill="#553441" d="M25 55Q10 7 51 7Q103 -2 96 55L78 28Q71 42 50 40L55 31Q43 45 25 45Z"/><path d="M46 49v5m25-5v5m-18 9q6 6 12 0" stroke-linecap="round" fill="none"/><path fill="#fff0bd" d="M28 80L60 90L92 80V107L60 117L28 107Z"/><path d="M60 90v26"/><g fill="#ffc89f"><circle cx="27" cy="95" r="9"/><circle cx="93" cy="95" r="9"/></g></g></svg>`

export function lights(c){
 if(c.round===3)return powerGrid(c)
 const {root,round,grade}=c
 root.style.setProperty('--cols',3)
 if(round===1)return tiles(c,6,()=>1,s=>roomArt(s.b,s.i,s.kind,''),s=>{
  s.kind=0;c.hit(true,'전기 절약')
 },1.5-grade*.1,6-grade*.25)

 // Occupied rooms turn into actionable empty rooms as each resident moves.
 const rooms=Array.from({length:9},(_,i)=>{
  const b=document.createElement('button')
  root.append(b)
  const room={b,i,lit:false,person:'',time:0}
  b.onclick=()=>{
   if(!room.lit)return
   if(room.person){c.hit(false,room.person+'이에요. 불이 필요해요!');return}
   c.hit(true,'빈방 절전');room.lit=false;paint(room)
  }
  return room
 })
 function paint(s){roomArt(s.b,s.i,s.lit,s.person)}
 const people=['독서 중','요리 중','TV 시청 중'].slice(0,grade<=2?2:3)
 const movers=shuffle(rooms).slice(0,people.length)
 movers.forEach((s,i)=>{s.lit=true;s.person=people[i]})
 pick(rooms.filter(s=>!s.lit)).lit=true
 rooms.forEach(s=>{s.time=5;paint(s)})
 let timer=1.8,turn=0
 return dt=>{
  for(const s of rooms)if(s.lit&&!s.person&&(s.time-=dt)<=0){
   s.lit=false;paint(s);c.hit(false,'빈방을 놓쳤어요')
  }
  if((timer-=dt)>0)return
  const i=turn++%people.length,from=movers[i]
  const dest=pick(rooms.filter(s=>!s.lit))||pick(rooms.filter(s=>!s.person))
  if(!dest)return
  from.person='';from.time=6-grade*.25
  dest.person=people[i];dest.lit=true;movers[i]=dest
  paint(from);paint(dest);timer=2.2-grade*.16
 }
}
function roomArt(b,i,on,person){
 b.className=on?'on':'off'
 b.style.setProperty('--pos',i%3*50+'% '+Math.floor(i/3)*50+'%')
 b.ariaLabel=person||(on?'빈방 전등':'꺼진 방')
 b.innerHTML=person?reader+'<b class="resident">'+person+'</b>':''
}
export function powerTotal(devices){
 return devices.reduce((sum,d)=>sum+d.load,0)
}
function powerGrid(c){
 const {root,grade}=c
 root.classList.add('power-grid')
 const limit=grade<=2?65:grade<=4?55:45
 const devices=shuffle([
  ['전등',5],['TV',15],['컴퓨터',20],['에어컨',40],['냉장고',15,true],
  ['어항',10,true],['전등',5],['컴퓨터',20],['TV',15]
 ]).map(([name,load,required],i)=>({name,load,required,i}))
 const event=pick(['폭염','퇴근 시간'])
 let actions=0,hold=0,boost=0,extra=0
 root.innerHTML=`<div class="resource"><b id="watts"></b><meter min="0" max="175"></meter><span>목표 ${limit} 이하</span></div><div class="devices"></div>`
 const meter=root.querySelector('meter'),display=root.querySelector('#watts')
 function update(){
  const total=powerTotal(devices)+extra-boost
  display.textContent='전력 '+total
  meter.value=total;meter.classList.toggle('safe',total<=limit)
  c.status(total<=limit?'유지 '+Math.min(3,Math.floor(hold))+' / 3초':'전력 낮추기',Math.min(.92,(145-total)/(145-limit)),false)
  return total
 }
 function render(d){
  const cooling=d.name==='에어컨'
  d.b.className=d.load?'on':'off'
  d.b.innerHTML=`<b>${d.name} ${d.load||'꺼짐'}</b>
   ${d.load?`<small>${d.required?'가동 필수':cooling&&d.load===20?'28℃ · 조절 완료':cooling?(18+Math.round((40-d.load)/2))+'℃ · 온도 올리기':'빈방 · 끄기'}</small>`:''}`
 }
 for(const d of devices){
  const b=document.createElement('button');d.b=b
  b.style.setProperty('--pos',d.i%3*50+'% '+Math.floor(d.i/3)*50+'%')
  root.lastElementChild.append(b);render(d)
  b.onclick=()=>{
   if(!d.load)return
   if(d.required){c.hit(false,d.name+'는 계속 켜 두세요');hold=0;return}
   if(d.name==='에어컨'&&d.load<=20){c.message('냉방 설정이 28℃에 도달했어요');return}
   d.load=d.name==='에어컨'?d.load-5:0
   c.hit(true,d.name==='에어컨'?'냉방 조절':'절전 성공')
   if(++actions===3){
    extra=event==='폭염'?10:5
    c.message(event+'! 공용 전력 +'+extra+' · 절전 모드를 써 봐요','loss',3)
   }
   render(d);update()
  }
 }
 c.ability('절전 모드',()=>{boost=10;c.message('공용 전력 10을 줄였어요.','gain');update()})
 update()
 return dt=>{
  if(powerTotal(devices)+extra-boost<=limit){
   hold+=dt;update()
   if(hold>=3)c.status('전력 '+meter.value+' 유지',1,true)
  }else hold=0
 }
}
