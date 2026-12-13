import { scaleByGrade } from '../config/balance.js';

const NORMAL_ITEMS = [
  { icon: '💡', name: '전등', msg: '안 쓰는 전등을 껐어요!' },
  { icon: '📺', name: 'TV', msg: '안 보는 TV를 껐어요!' },
  { icon: '💻', name: '컴퓨터', msg: '컴퓨터 대기전력을 줄였어요!' }
];

const TRAP_ITEMS = [
  { icon: '🧊', name: '냉장고', msg: '냉장고를 끄면 음식이 상해요!' },
  { icon: '🐠', name: '어항', msg: '어항 산소기는 끄면 안 돼요!' }
];

export function create(boardEl, ctx) {
  const tileCount = ctx.grade <= 2 ? 6 : ctx.grade <= 4 ? 9 : 12;
  const cols = tileCount === 6 ? 3 : tileCount === 9 ? 3 : 4;

  let round = 1;
  let paused = false;
  let spawnTimer = null;

  const tiles = Array.from({ length: tileCount }, (_, i) => ({
    index: i,
    state: 'off', // 'off' | 'on' | 'trap'
    item: null
  }));

  boardEl.innerHTML = `<div class="tile-grid" style="grid-template-columns: repeat(${cols}, 1fr);"></div>`;
  const gridEl = boardEl.querySelector('.tile-grid');

  const btnEls = tiles.map((tile) => {
    const btn = document.createElement('button');
    btn.className = 'game-tile tile-off';
    btn.innerHTML = `<span class="tile-icon">🌙</span><span class="tile-label">꺼짐</span>`;
    btn.addEventListener('pointerdown', () => handleTap(tile, btn));
    gridEl.appendChild(btn);
    return btn;
  });

  function renderTile(tile, btn) {
    if (tile.state === 'off') {
      btn.className = 'game-tile tile-off';
      btn.innerHTML = `<span class="tile-icon">🌙</span><span class="tile-label">꺼짐</span>`;
    } else if (tile.state === 'on') {
      btn.className = 'game-tile tile-on';
      btn.innerHTML = `<span class="tile-icon">${tile.item.icon}</span><span class="tile-label">${tile.item.name} 켜짐</span>`;
    } else {
      btn.className = 'game-tile tile-trap';
      btn.innerHTML = `<span class="tile-icon">${tile.item.icon}</span><span class="tile-label">${tile.item.name}</span>`;
    }
  }

  function handleTap(tile, btn) {
    if (paused || tile.state === 'off') return;
    if (tile.state === 'on') {
      ctx.addSuccess(tile.item.msg);
    } else if (tile.state === 'trap') {
      ctx.addFail(tile.item.msg);
    }
    tile.state = 'off';
    tile.item = null;
    renderTile(tile, btn);
  }

  function spawnOne() {
    if (paused) return;
    const offTiles = tiles.filter((t) => t.state === 'off');
    if (offTiles.length === 0) return;

    const target = offTiles[Math.floor(Math.random() * offTiles.length)];
    const canTrap = ctx.grade >= 3 && round >= 2;
    const trapChance = canTrap ? (ctx.grade >= 5 ? 0.3 : 0.18) : 0;

    if (Math.random() < trapChance) {
      target.state = 'trap';
      target.item = TRAP_ITEMS[Math.floor(Math.random() * TRAP_ITEMS.length)];
      setTimeout(() => {
        if (target.state === 'trap') {
          target.state = 'off';
          target.item = null;
          renderTile(target, btnEls[target.index]);
        }
      }, 2800);
    } else {
      target.state = 'on';
      target.item = NORMAL_ITEMS[Math.floor(Math.random() * NORMAL_ITEMS.length)];
    }
    renderTile(target, btnEls[target.index]);
  }

  function schedule() {
    clearInterval(spawnTimer);
    const baseMs = scaleByGrade(ctx.grade, 1300, 650);
    const roundFactor = round === 1 ? 1.15 : round === 2 ? 0.95 : 0.72;
    spawnTimer = setInterval(spawnOne, Math.max(350, Math.round(baseMs * roundFactor)));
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
