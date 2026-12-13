import { scaleByGrade } from '../config/balance.js';

const BINS_LOW = [
  { id: 'paper', label: '종이', icon: '📄' },
  { id: 'plastic', label: '플라스틱', icon: '🧴' },
  { id: 'can', label: '캔', icon: '🥫' }
];

const BINS_HIGH = [
  ...BINS_LOW,
  { id: 'glass', label: '유리', icon: '🍾' },
  { id: 'general', label: '일반쓰레기', icon: '🗑️' }
];

const ITEMS_BASIC = [
  { icon: '📦', name: '택배 상자', bin: 'paper', ok: '종이 상자는 펼쳐서 종이류로!', err: '깨끗한 상자는 종이류예요.' },
  { icon: '📰', name: '신문지', bin: 'paper', ok: '신문지는 종이류로 잘 분리했어요!', err: '신문지는 종이 통에 넣어요.' },
  { icon: '🥤', name: '투명 페트병', bin: 'plastic', ok: '페트병은 플라스틱으로!', err: '페트병은 플라스틱 통에 넣어요.' },
  { icon: '🧴', name: '샴푸통', bin: 'plastic', ok: '헹군 샴푸통은 플라스틱이에요!', err: '플라스틱 통에 넣어야 해요.' },
  { icon: '🥫', name: '음료수 캔', bin: 'can', ok: '알루미늄 캔을 잘 분류했어요!', err: '음료수 캔은 캔 통에 넣어요.' },
  { icon: '🐟', name: '참치캔', bin: 'can', ok: '기름을 닦은 캔은 캔류예요!', err: '참치캔은 캔 통에 넣어요.' }
];

const ITEMS_EXTRA = [
  { icon: '🍾', name: '유리병', bin: 'glass', ok: '유리병은 유리류로 분리했어요!', err: '유리병은 유리 통에 넣어요.' },
  { icon: '🫙', name: '잼 병', bin: 'glass', ok: '씻은 잼 병은 유리류예요!', err: '유리 통에 넣어야 해요.' }
];

const ITEMS_TRICKY = [
  { icon: '🍕', name: '기름 묻은 피자상자', bin: 'general', ok: '기름 묻은 종이는 일반쓰레기예요!', err: '기름이 묻어 재활용이 안 돼요(일반쓰레기).' },
  { icon: '🧾', name: '영수증', bin: 'general', ok: '영수증(감열지)은 일반쓰레기예요!', err: '영수증은 코팅되어 일반쓰레기예요.' },
  { icon: '🧻', name: '물티슈', bin: 'general', ok: '물티슈는 일반쓰레기예요!', err: '물티슈에는 플라스틱 섬유가 들어 있어요.' },
  { icon: '🪞', name: '깨진 거울', bin: 'general', ok: '거울은 유리가 아니라 일반쓰레기예요!', err: '거울은 재활용이 안 되는 일반쓰레기예요.' }
];

export function create(boardEl, ctx) {
  const bins = ctx.grade <= 2 ? BINS_LOW : BINS_HIGH;
  let round = 1;
  let paused = false;
  let rafId = null;
  let lastTime = 0;
  let spawnAcc = 0;
  let nextId = 1;
  let falling = [];

  boardEl.innerHTML = `
    <div class="recycle-wrap">
      <div id="recycle-sky" class="recycle-sky"></div>
      <div class="recycle-bins" style="grid-template-columns: repeat(${bins.length}, 1fr);">
        ${bins.map((b) => `
          <button class="recycle-bin" data-bin="${b.id}">
            <span class="bin-icon">${b.icon}</span>
            <span class="bin-label">${b.label}</span>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  const skyEl = boardEl.querySelector('#recycle-sky');

  function pickItem() {
    let pool = [...ITEMS_BASIC];
    if (ctx.grade >= 3) pool = pool.concat(ITEMS_EXTRA);
    if (ctx.grade >= 3 && round >= 2) pool = pool.concat(ITEMS_TRICKY);
    if (ctx.grade >= 5 && round >= 2) pool = pool.concat(ITEMS_TRICKY);
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function spawnItem() {
    const item = pickItem();
    const el = document.createElement('div');
    el.className = 'falling-item';
    el.innerHTML = `<span class="fi-icon">${item.icon}</span><span class="fi-name">${item.name}</span>`;
    const x = 15 + Math.random() * 70;
    el.style.left = `${x}%`;
    skyEl.appendChild(el);
    falling.push({ id: nextId++, item, x, y: 0, el });
    highlightTarget();
  }

  function highlightTarget() {
    falling.forEach((f) => f.el.classList.remove('active-target'));
    if (falling.length > 0) {
      const lowest = falling.reduce((a, b) => (a.y > b.y ? a : b));
      lowest.el.classList.add('active-target');
      return lowest;
    }
    return null;
  }

  function removeItem(target) {
    target.el.remove();
    falling = falling.filter((f) => f.id !== target.id);
    highlightTarget();
  }

  boardEl.querySelectorAll('.recycle-bin').forEach((btn) => {
    btn.addEventListener('pointerdown', () => {
      if (paused || falling.length === 0) return;
      const target = highlightTarget();
      if (!target) return;
      const chosenBin = btn.dataset.bin;
      if (chosenBin === target.item.bin) {
        ctx.addSuccess(target.item.ok);
      } else {
        ctx.addFail(target.item.err);
      }
      removeItem(target);
    });
  });

  function loop(now) {
    if (!lastTime) lastTime = now;
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    if (!paused) {
      const baseSpeed = scaleByGrade(ctx.grade, 11, 22);
      const roundMul = round === 1 ? 0.9 : round === 2 ? 1.1 : 1.35;
      const spawnInterval = scaleByGrade(ctx.grade, 2.6, 1.35) / roundMul;

      spawnAcc += dt;
      if (spawnAcc >= spawnInterval || falling.length === 0) {
        spawnAcc = 0;
        if (falling.length < 4) spawnItem();
      }

      const skyHeight = Math.max(200, (skyEl.clientHeight || 320) - 70);
      const toDrop = [];
      for (const f of falling) {
        f.y += baseSpeed * roundMul * dt;
        f.el.style.transform = `translate(-50%, ${(f.y / 100) * skyHeight}px)`;
        if (f.y >= 100) toDrop.push(f);
      }

      for (const missed of toDrop) {
        ctx.addFail(`${missed.item.name}을(를) 놓쳤어요!`);
        removeItem(missed);
      }
      highlightTarget();
    }

    rafId = requestAnimationFrame(loop);
  }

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
