export const $=s=>document.querySelector(s)
export const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export const pick=a=>a[Math.floor(Math.random()*a.length)]
export function shuffle(a){
 a=[...a]
 for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
export const icon=(id)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="${{
 next:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7 7-7-7 7-7',play:'M7 4v16l13-8Z',pause:'M8 5v14M16 5v14',
 mute:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5',sound:'M3 9h4l6-5v16l-6-5H3zM16 9q3 3 0 6m3-9q6 6 0 12',
 cup:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-5 0h10',
 settings:'M3 6h8m4 0h6M3 17h4m4 0h10M15 6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
 clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 9v4l3 2M10 1h4',heat:'M9 13V5a3 3 0 0 1 6 0v8a5 5 0 1 1-6 0M12 9v9',
 leaf:'M4 20 15 9M6 17C-2 2 15 6 21 2c0 12-5 21-15 15Z',check:'M4 12l5 5L20 6',
 star:'m12 2 3.2 6.3 6.8 1-5 5 1.2 7-6.2-3.4-6.2 3.4L7 14.3l-5-5 6.8-1Z',
 lock:'M5 10H19V21H5Z M8 10V7a4 4 0 0 1 8 0v3'
 }[id]}"/></svg>`
export const item=n=>`<span aria-hidden="true" class="item i${n}"></span>`
export const stars=n=>`<span class="stars" aria-label="별 ${n}개">${[1,2,3].map(i=>`<i class="${i<=n?'gold':''}">${icon('star')}</i>`).join('')}</span>`
export const sign=n=>n>0?'+'+n:String(n)
export const tap=(id,fn)=>{const el=$(id);if(el)el.onclick=fn}
export const clock=s=>[Math.floor(s/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')
export const action=(id,label,ico='next',cls='primary')=>`<button class="btn ${cls}" id="${id}">${label}${icon(ico)}</button>`
