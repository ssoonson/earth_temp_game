import { scaleByGrade } from '../config/balance.js';

export function create(boardEl, ctx) {
  const count = ctx.grade <= 2 ? 3 : ctx.grade <= 4 ? 4 : 6;
  const cols = count <= 4 ? count : 3;

  let round = 1;
  let paused = false;
  let spawnTimer = null;

  const faucets = Array.from({ length: count }, (_, i) => ({
    index: i,
    type: 'closed', // 'closed' | 'normal' | 'shower' | 'cup'
    tapsLeft: 0
  }));

  boardEl.innerHTML = `<div class="tile-grid" style="grid-template-columns: repeat(${cols}, 1fr);"></div>`;
  const gridEl = boardEl.querySelector('.tile-grid');

  const btnEls = faucets.map((f) => {
    const btn = document.createElement('button');
    btn.className = 'game-tile tile-off';
    btn.addEventListener('pointerdown', () => handleTap(f, btn));
    gridEl.appendChild(btn);
    renderFaucet(f, btn);
    return btn;
  });

  function renderFaucet(f, btn) {
    if (f.type === 'closed') {
      btn.className = 'game-tile tile-off';
      btn.innerHTML = `<span class="tile-icon">🚰</span><span class="tile-label">잠김</span>`;
    } else if (f.type === 'normal') {
      btn.className = 'game-tile tile-water';
      btn.innerHTML = `<span class="tile-icon">💧</span><span class="tile-label">물 콸콸!</span>`;
    } else if (f.type === 'shower') {
      btn.className = 'game-tile tile-water';
      btn.innerHTML = `<span class="tile-icon">🚿</span><span class="tile-label">샤워기 (${f.tapsLeft}번)</span>`;
    } else if (f.type === 'cup') {
      btn.className = 'game-tile tile-trap';
      btn.innerHTML = `<span class="tile-icon">🥛</span><span class="tile-label">물 받는 중</span>`;
    }
  }

  function handleTap(f, btn) {
    if (paused || f.type === 'closed') return;

    if (f.type === 'cup') {
      ctx.addFail('컵에 물 받는 꼭지는 잠그면 안 돼요!');
      f.type = 'closed';
      renderFaucet(f, btn);
      return;
    }

    f.tapsLeft -= 1;
    if (f.tapsLeft <= 0) {
      const msg = f.type === 'shower' ? '샤워기 물을 꼭 잠갔어요!' : '흐르는 물을 아꼈어요!';
      f.type = 'closed';
      ctx.addSuccess(msg);
    }
    renderFaucet(f, btn);
  }

  function spawnOne() {
    if (paused) return;
    const closed = faucets.filter((f) => f.type === 'closed');
    if (closed.length === 0) return;

    const target = closed[Math.floor(Math.random() * closed.length)];
    const r = Math.random();

    if (ctx.grade >= 3 && round >= 2 && r < 0.22) {
      target.type = 'cup';
      target.tapsLeft = 1;
      setTimeout(() => {
        if (target.type === 'cup') {
          target.type = 'closed';
          renderFaucet(target, btnEls[target.index]);
        }
      }, 2600);
    } else if (ctx.grade >= 5 && round >= 2 && r < 0.55) {
      target.type = 'shower';
      target.tapsLeft = 2;
    } else {
      target.type = 'normal';
      target.tapsLeft = 1;
    }
    renderFaucet(target, btnEls[target.index]);
  }

  function schedule() {
    clearInterval(spawnTimer);
    const baseMs = scaleByGrade(ctx.grade, 1400, 700);
    const roundFactor = round === 1 ? 1.15 : round === 2 ? 0.95 : 0.72;
    spawnTimer = setInterval(spawnOne, Math.max(380, Math.round(baseMs * roundFactor)));
  }

  return {
    onRoundChange(newRound) {
      round = newRound;
      schedule();
    },
    setPaused(isPaused) {
      paused = isPaused;
    },
    destroy() {
      clearInterval(spawnTimer);
    }
  };
}
