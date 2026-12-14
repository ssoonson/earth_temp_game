import { storage } from './storage.js'
let soundCtx,beat=0,track='ice',muted=false
const tunes={
 ice:[0,4,7,11,12,11,7,4,2,5,9,12,14,9,5,2],
 map:[0,7,9,7,4,7,12,7,5,9,12,9,7,11,14,11],
 play:[0,4,7,4,9,7,4,2,5,9,12,9,7,4,2,4],
 rush:[12,7,12,14,16,12,14,7,9,5,9,12,14,11,7,11],
 worry:[0,3,7,10,8,7,3,2,0,5,8,12,10,7,5,2],
 win:[0,4,7,12,16,14,12,7,5,9,12,17,16,14,12,7]}
function note(n,d=.22,v=.04,wave='sine',delay=0){
 if(!soundCtx||muted||document.hidden)return
 const t=soundCtx.currentTime+delay,o=soundCtx.createOscillator(),g=soundCtx.createGain()
 o.type=wave;o.frequency.value=261.63*2**(n/12)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.018)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(soundCtx.destination);o.start(t);o.stop(t+d+.01)
}
let loopTimer
function music(){
 clearTimeout(loopTimer)
 if(!track||!soundCtx||muted||!storage.getSettings().musicEnabled)return
 const melody=tunes[track],i=beat++%16
 note(melody[i]+12,.56,.022)
 if(i%4===0)note(melody[i]-12,1,.032,'triangle')
 loopTimer=setTimeout(music,{ice:410,map:280,play:235,rush:145,worry:460,win:300}[track])
}
export const audio={
 unlock(){
  try{const AC=window.AudioContext||window.webkitAudioContext
   if(!soundCtx&&AC){soundCtx=new AC();music()}
   if(soundCtx?.state==='suspended')soundCtx.resume().catch(()=>{})
  }catch{}
 },
 theme(name){track=name;beat=0;music()},
 toggle(){muted=!muted;this.stopSpeak();music();return muted},
 get muted(){return muted},
 fx(type){
  if(!storage.getSettings().soundEnabled)return
  const ns=type==='alarm'?[12,7,12,7]:type==='win'?[7,12,16,19]:type==='bad'?[3,-2]:type==='tap'?[12]:[14,19]
  ns.forEach((n,i)=>note(n,.23,.072,'triangle',i*.085))
 },
 speak(s){
  if(!window.speechSynthesis||muted)return
  this.stopSpeak();const u=new SpeechSynthesisUtterance(s);u.lang='ko-KR';u.rate=.95;window.speechSynthesis.speak(u)
 },
 stopSpeak(){window.speechSynthesis?.cancel()}
}
