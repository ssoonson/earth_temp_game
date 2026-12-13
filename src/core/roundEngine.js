import { ROUND_TIMELINE } from '../config/balance.js';
import { audio } from './audio.js';

export class RoundEngine {
  constructor({ totalSeconds, onTick, onPhaseChange, onFinish }) {
    this.totalSeconds = totalSeconds;
    this.onTick = onTick;
    this.onPhaseChange = onPhaseChange;
    this.onFinish = onFinish;

    this.phases = ROUND_TIMELINE.map((p) => ({
      ...p,
      duration: Math.max(3, Math.round(totalSeconds * p.ratio))
    }));

    this.phaseIndex = 0;
    this.phaseElapsed = 0;
    this.totalElapsed = 0;
    this.rafId = null;
    this.lastTimestamp = null;
    this.running = false;
  }

  start() {
    this.running = true;
    this.lastTimestamp = performance.now();
    this.onPhaseChange?.(this.phases[0]);
    this.loop(this.lastTimestamp);
  }

  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
  }

  getCurrentPhase() {
    return this.phases[this.phaseIndex];
  }

  loop(now) {
    if (!this.running) return;
    const dt = (now - this.lastTimestamp) / 1000;
    this.lastTimestamp = now;

    this.phaseElapsed += dt;
    this.totalElapsed += dt;

    const current = this.phases[this.phaseIndex];
    const phaseRemaining = Math.max(0, current.duration - this.phaseElapsed);
    const totalRemaining = Math.max(0, this.totalSeconds - this.totalElapsed);

    this.onTick?.({
      phase: current,
      phaseRemaining,
      totalRemaining,
      progress: Math.min(1, this.totalElapsed / this.totalSeconds)
    });

    if (this.phaseElapsed >= current.duration) {
      this.phaseIndex += 1;
      this.phaseElapsed = 0;

      if (this.phaseIndex >= this.phases.length) {
        this.stop();
        this.onFinish?.();
        return;
      }

      audio.roundChange();
      this.onPhaseChange?.(this.phases[this.phaseIndex]);
    }

    this.rafId = requestAnimationFrame((ts) => this.loop(ts));
  }
}

// 1초 학습 피드백 토스트
let toastTimer = null;
export function showFeedback(message, isPositive = true) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.className = `toast ${isPositive ? 'toast-good' : 'toast-bad'}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 1200);
}
