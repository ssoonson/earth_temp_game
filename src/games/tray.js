import { scaleByGrade } from '../config/balance.js';

const DISHES = [
  { icon: '🍚', name: '잡곡밥' },
  { icon: '🍲', name: '미역국' },
  { icon: '🥬', name: '시금치나물' },
  { icon: '🥚', name: '계란말이' },
  { icon: '🐟', name: '생선구이' },
  { icon: '🍎', name: '사과 조각' }
];

export function create(boardEl, ctx) {
  let round = 1;
  let paused = false;
  let locked = false;
  let rafId = null;
  let lastTime = 0;

  let dishIdx = 0;
  let pos = 50;
  let dir = 1;
  let targetStart = 35;
  let targetWidth = 30;

  boardEl.innerHTML = `
    <div class="tray-wrap">
      <div class="tray-dish">
        <span id="tray-icon" class="tray-icon">🍚</span>
        <strong id="tray-name" class="tray-name">잡곡밥</strong>
        <p class="tray-sub">먹을 만큼만 초록 구간에 맞춰 담아 주세요!</p>
      </div>
      <div class="gauge-track">
        <div id="gauge-zone" class="gauge-zone"></div>
        <div id="gauge-cursor" class="gauge-cursor"></div>
      </div>
      <button id="btn-scoop" class="btn btn-primary btn-lg tray-btn">🥄 여기에서 멈추기!</button>
    </div>
  `;

  const iconEl = boardEl.querySelector('#tray-icon');
  const nameEl = boardEl.querySelector('#tray-name');
  const zoneEl = boardEl.querySelector('#gauge-zone');
  const cursorEl = boardEl.querySelector('#gauge-cursor');
  const btnEl = boardEl.querySelector('#btn-scoop');

  function setupDish() {
    const dish = DISHES[dishIdx % DISHES.length];
    dishIdx += 1;
    iconEl.textContent = dish.icon;
    nameEl.textContent = dish.name;

    const baseWidth = scaleByGrade(ctx.grade, 34, 16);
    targetWidth = Math.max(12, Math.round(baseWidth - (round - 1) * 2.5));

    if (ctx.grade <= 2) {
      targetStart = (100 - targetWidth) / 2;
    } else {
      targetStart = 10 + Math.random() * (80 - targetWidth);
    }

    zoneEl.style.left = `${targetStart}%`;
    zoneEl.style.width = `${targetWidth}%`;
  }

  btnEl.addEventListener('pointerdown', () => {
    if (paused || locked) return;
    locked = true;

    const dishName = nameEl.textContent;
    if (pos >= targetStart && pos <= targetStart + targetWidth) {
      ctx.addSuccess(`${dishName}을(를) 딱 알맞게 담았어요!`);
    } else if (pos < targetStart) {
      ctx.addFail(`${dishName}이(가) 너무 적어요!`);
    } else {
      ctx.addFail(`${dishName}을(를) 너무 많이 담으면 잔반이 생겨요!`);
    }

    setTimeout(() => {
      locked = false;
      setupDish();
    }, 450);
  });

  function loop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (!paused && !locked) {
      const baseSpeed = scaleByGrade(ctx.grade, 65, 135);
      const roundMul = round === 1 ? 0.9 : round === 2 ? 1.15 : 1.4;
      pos += dir * baseSpeed * roundMul * dt;
      if (pos >= 100) {
        pos = 100;
        dir = -1;
      } else if (pos <= 0) {
        pos = 0;
        dir = 1;
      }
      cursorEl.style.left = `${pos}%`;
    }

    rafId = requestAnimationFrame(loop);
  }

  setupDish();
  rafId = requestAnimationFrame(loop);

  return {
    onRoundChange(newRound) {
      round = newRound;
      setupDish();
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
