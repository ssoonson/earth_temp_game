import { storage } from './storage.js';

let audioCtx = null;

function getCtx() {
  if (!audioCtx) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) audioCtx = new AudioContext();
  }
  if (audioCtx?.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function beep(freq, duration = 0.12, type = 'sine', volume = 0.15) {
  if (!storage.getSettings().soundEnabled) return;
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

export const audio = {
  correct() {
    beep(587.33, 0.08, 'triangle'); // D5
    setTimeout(() => beep(880, 0.14, 'triangle'), 70); // A5
  },
  wrong() {
    beep(220, 0.18, 'sawtooth', 0.1);
  },
  roundChange() {
    beep(523.25, 0.1, 'sine');
    setTimeout(() => beep(659.25, 0.1, 'sine'), 90);
    setTimeout(() => beep(783.99, 0.18, 'sine'), 180);
  },
  // 사용자 터치 이벤트 안에서 호출해야 안드로이드 태블릿에서 정상 작동
  speak(text) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ko-KR';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  },
  stopSpeak() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  }
};
