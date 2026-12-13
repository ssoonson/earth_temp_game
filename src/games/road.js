import { scaleByGrade } from '../config/balance.js';

const GOOD_OBJS = [
  { icon: '🍃', msg: '초록 나뭇잎을 모았어요!' },
  { icon: '♻️', msg: '길가의 쓰레기를 주웠어요!' }
];

const BAD_OBJS = [
  { icon: '💨', msg: '자동차 매연을 피해야 해요!' },
  { icon: '🚗', msg: '차 조심! 안전한 길로 가요.' }
];

export function create(boardEl, ctx) {
  const laneCount = ctx.grade <= 2 ? 3 : 4;
  const playerIcon = ctx.grade <= 2 ? '🚶' : '🚲';

  let round = 1;
  let paused = false;
  let rafId = null;
  let lastTime = 0;
  let spawnAcc = 0;
  let playerLane = Math.floor(laneCount / 2);
  let objs = [];

  boardEl.innerHTML = `
    <div class="road-wrap">
      <div id="road-track" class="road-track" style="grid-template-columns: repeat(${laneCount}, 1fr);">
        ${Array.from({ length: laneCount }, (_, i) => `<div class="road-lane" data-lane="${i}"></div>`).join('')}
        <div id="road-player" class="road-player">${playerIcon}</div>
      </div>
      <div class="road-controls">
        <button id="btn-left" class="btn btn-secondary btn-lg">⬅️ 왼쪽</button>
        <button id="btn-right" class="btn btn-secondary btn-lg">오른쪽 ➡️</button>
      </div>
    </div>
  `;

  const trackEl = boardEl.querySelector('#road-track');
  const playerEl = boardEl.querySelector('#road-player');

  function updatePlayerPos() {
    const laneCenter = ((playerLane + 0.5) / laneCount) * 100;
    playerEl.style.left = `${laneCenter}%`;
  }

  function movePlayer(delta) {
    if (paused) return;
    playerLane = Math.max(0, Math.min(laneCount - 1, playerLane + delta));
    updatePlayerPos();
  }

  trackEl.querySelectorAll('.road-lane').forEach((laneEl) => {
    laneEl.addEventListener('pointerdown', () => {
      if (paused) return;
      playerLane = Number(laneEl.dataset.lane);
      updatePlayerPos();
    });
  });
  boardEl.querySelector('#btn-left').addEventListener('pointerdown', () => movePlayer(-1));
  boardEl.querySelector('#btn-right').addEventListener('pointerdown', () => movePlayer(1));

  function spawnObj() {
    const lane = Math.floor(Math.random() * laneCount);
    const badChance = round === 1 ? 0.25 : round === 2 ? 0.4 : 0.48;
    const isGood = Math.random() > badChance;
    const pool = isGood ? GOOD_OBJS : BAD_OBJS;
    const data = pool[Math.floor(Math.random() * pool.length)];

    const el = document.createElement('div');
    el.className = `road-obj ${isGood ? 'obj-good' : 'obj-bad'}`;
    el.textContent = data.icon;
    el.style.left = `${((lane + 0.5) / laneCount) * 100}%`;
    trackEl.appendChild(el);

    objs.push({ lane, y: -10, isGood, data, el });
  }

  function loop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (!paused) {
      const baseSpeed = scaleByGrade(ctx.grade, 28, 52);
      const roundMul = round === 1 ? 0.9 : round === 2 ? 1.15 : 1.38;
      const spawnInterval = scaleByGrade(ctx.grade, 1.2, 0.62) / roundMul;

      spawnAcc += dt;
      if (spawnAcc >= spawnInterval) {
        spawnAcc = 0;
        spawnObj();
      }

      const trackHeight = trackEl.clientHeight || 360;
      const remaining = [];

      for (const o of objs) {
        o.y += baseSpeed * roundMul * dt;
        o.el.style.transform = `translate(-50%, ${(o.y / 100) * trackHeight}px)`;

        if (o.y >= 76 && o.y <= 92 && o.lane === playerLane) {
          if (o.isGood) ctx.addSuccess(o.data.msg);
          else ctx.addFail(o.data.msg);
          o.el.remove();
          continue;
        }
        if (o.y > 105) {
          o.el.remove();
          continue;
        }
        remaining.push(o);
      }
      objs = remaining;
    }

    rafId = requestAnimationFrame(loop);
  }

  updatePlayerPos();
  rafId = requestAnimationFrame(loop);

  return {
    onRoundChange(newRound) {
      round = newRound;
    },
    setPaused(isPaused) {
      paused = isPaused;
      if (!isPaused) lastTime = performance.now();
    },
    destroy() {
      cancelAnimationFrame(rafId);
    }
  };
}
