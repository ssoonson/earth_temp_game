const QUESTIONS = [
  {
    prompt: '장볼 때 어떤 가방을 쓸까요?',
    good: { icon: '🛍️', label: '장바구니', msg: '장바구니는 여러 번 쓸 수 있어요!' },
    mid:  { icon: '📦', label: '종이봉투', msg: '종이봉투보다 장바구니가 더 좋아요.' },
    bad:  { icon: '🧴', label: '비닐봉지', msg: '비닐봉지는 썩는 데 수백 년이 걸려요.' }
  },
  {
    prompt: '음료수를 살 때 무엇이 더 좋을까요?',
    good: { icon: '🥤', label: '내 텀블러', msg: '텀블러로 일회용 컵을 줄였어요!' },
    mid:  { icon: '🥫', label: '알루미늄 캔', msg: '캔보다 다회용 텀블러가 더 친환경적이에요.' },
    bad:  { icon: '🧃', label: '일회용 플라스틱컵', msg: '일회용 플라스틱 쓰레기가 늘어나요.' }
  },
  {
    prompt: '건전지가 필요해요. 무엇을 고를까요?',
    good: { icon: '🔋', label: '충전지', msg: '충전지는 다시 충전해 오래 쓸 수 있어요!' },
    mid:  { icon: '🔌', label: '대용량 묶음', msg: '일회용 건전지보다 충전지가 좋아요.' },
    bad:  { icon: '⚡', label: '일회용 건전지', msg: '다 쓴 건전지는 환경오염을 일으켜요.' }
  },
  {
    prompt: '과일을 고를 때 어떤 것이 좋을까요?',
    good: { icon: '🍎', label: '우리 지역 사과', msg: '가까운 곳에서 온 음식은 탄소가 적게 나와요!' },
    mid:  { icon: '🍊', label: '국내산 귤', msg: '우리 지역 농산물이 운송 거리가 가장 짧아요.' },
    bad:  { icon: '✈️', label: '비행기 탄 수입 과일', msg: '멀리서 운반할수록 이산화탄소가 많이 나와요.' }
  },
  {
    prompt: '세제가 다 떨어졌어요. 무엇을 살까요?',
    good: { icon: '♻️', label: '리필용 세제', msg: '리필 제품은 플라스틱 용기를 아낄 수 있어요!' },
    mid:  { icon: '🧴', label: '큰 통 세제', msg: '새 통보다 리필용이 쓰레기가 더 적어요.' },
    bad:  { icon: '🎁', label: '과대포장 선물세트', msg: '포장재 쓰레기가 너무 많이 나와요.' }
  },
  {
    prompt: '가전제품을 고를 때 어떤 표시를 볼까요?',
    good: { icon: '1️⃣', label: '에너지효율 1등급', msg: '1등급 제품은 전기를 가장 적게 써요!' },
    mid:  { icon: '3️⃣', label: '에너지효율 3등급', msg: '숫자가 작을수록 전기를 덜 써요.' },
    bad:  { icon: '5️⃣', label: '에너지효율 5등급', msg: '5등급은 전기를 훨씬 많이 소비해요.' }
  }
];

export function create(boardEl, ctx) {
  let paused = false;
  let locked = false;
  let lastIndex = -1;

  function renderQuestion() {
    let idx = Math.floor(Math.random() * QUESTIONS.length);
    if (idx === lastIndex) idx = (idx + 1) % QUESTIONS.length;
    lastIndex = idx;

    const q = QUESTIONS[idx];
    const options = ctx.grade <= 2
      ? [
          { ...q.good, isGood: true },
          { ...q.bad, isGood: false }
        ]
      : [
          { ...q.good, isGood: true },
          { ...q.mid, isGood: false },
          { ...q.bad, isGood: false }
        ];

    options.sort(() => Math.random() - 0.5);

    boardEl.innerHTML = `
      <div class="basket-wrap">
        <h3 class="basket-prompt">${q.prompt}</h3>
        <div class="basket-grid">
          ${options.map((opt, i) => `
            <button class="basket-card" data-idx="${i}">
              <span class="basket-icon">${opt.icon}</span>
              <span class="basket-label">${opt.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;

    boardEl.querySelectorAll('.basket-card').forEach((btn) => {
      btn.addEventListener('pointerdown', () => {
        if (paused || locked) return;
        locked = true;
        const picked = options[Number(btn.dataset.idx)];
        if (picked.isGood) {
          btn.classList.add('card-good');
          ctx.addSuccess(picked.msg);
        } else {
          btn.classList.add('card-bad');
          ctx.addFail(picked.msg);
        }
        setTimeout(() => {
          locked = false;
          if (!paused) renderQuestion();
        }, 420);
      });
    });
  }

  renderQuestion();

  return {
    onRoundChange() {},
    setPaused(isPaused) {
      paused = isPaused;
    },
    destroy() {}
  };
}
