import { scaleByGrade } from '../config/balance.js';

export function create(boardEl, ctx) {
  const count = ctx.grade <= 2 ? 6 : ctx.grade <= 4 ? 9 : 12;
  const cols = count === 12 ? 4 : 3;

  let round = 1;
  let paused = false;
  let tickTimer = null;

  const plots = Array.from({ length: count }, (_, i) => ({
    index: i,
    state: 'empty',
    timer: 0
  }));

  boardEl.innerHTML = `<div class="tile-grid" style="grid-template-columns: repeat(${cols}, 1fr);"></div>`;
  const gridEl = boardEl.querySelector('.tile-grid');

  const btnEls = plots.map((p) => {
    const btn = document.createElement('button');
    btn.className = 'game-tile plot-empty';
    btn.addEventListener('pointerdown', () => handleTap(p, btn));
    gridEl.appendChild(btn);
    renderPlot(p, btn);
    return btn;
  });

  function renderPlot(p, btn) {
    if (p.state === 'empty') {
      btn.className = 'game-tile plot-empty';
      btn.innerHTML = `<span class="tile-icon">🟫</span><span class="tile-label">씨앗 심기</span>`;
    } else if (p.state === 'sprout') {
      btn.className = 'game-tile plot-sprout';
      btn.innerHTML = `<span class="tile-icon">🌱</span><span class="tile-label">자라는 중</span>`;
    } else if (p.state === 'thirsty') {
      btn.className = 'game-tile plot-thirsty';
      btn.innerHTML = `<span class="tile-icon">💧🌱</span><span class="tile-label">물 주세요!</span>`;
    } else if (p.state === 'tree') {
      btn.className = 'game-tile plot-tree';
      btn.innerHTML = `<span class="tile-icon">🌳</span><span class="tile-label">나무 완성!</span>`;
    }
  }

  function handleTap(p, btn) {
    if (paused) return;
    if (p.state === 'empty') {
      p.state = 'sprout';
      p.timer = 1.6 + Math.random() * 1.4;
      renderPlot(p, btn);
    } else if (p.state === 'thirsty') {
      p.state = 'tree';
      p.timer = 1.2;
      ctx.addSuccess('나무가 쑥쑥 자라 이산화탄소를 흡수해요!');
      renderPlot(p, btn);
    }
  }

  function tick() {
    if (paused) return;
    const dryTime = scaleByGrade(ctx.grade, 6.5, 3.0) * (round === 1 ? 1.15 : round === 2 ? 0.95 : 0.78);

    plots.forEach((p, idx) => {
      if (p.state === 'empty') return;
      p.timer -= 0.2;

      if (p.timer <= 0) {
        if (p.state === 'sprout') {
          p.state = 'thirsty';
          p.timer = dryTime;
        } else if (p.state === 'thirsty') {
          p.state = 'empty';
          p.timer = 0;
          ctx.addFail('새싹이 목말라서 시들어 버렸어요!');
        } else if (p.state === 'tree') {
          p.state = 'empty';
          p.timer = 0;
        }
        renderPlot(p, btnEls[idx]);
      }
    });
  }

  tickTimer = setInterval(tick, 200);

  return {
    onRoundChange(newRound) {
      round = newRound;
    },
    setPaused(isPaused) {
      paused = isPaused;
    },
    destroy() {
      clearInterval(tickTimer);
    }
  };
}
