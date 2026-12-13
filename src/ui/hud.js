const hudEl = document.getElementById('hud');

export function showHud() {
  hudEl.classList.remove('hidden');
  if (!hudEl.innerHTML) {
    hudEl.innerHTML = `
      <div class="hud-left">
        <span id="hud-day" class="hud-pill"></span>
        <span id="hud-round" class="hud-pill hud-round"></span>
      </div>
      <div class="hud-center">
        <span class="hud-label">지구 열기</span>
        <div class="heat-bar"><div id="hud-heat-fill" class="heat-fill"></div></div>
        <strong id="hud-heat-val">50</strong>
      </div>
      <div class="hud-right">
        <span class="hud-label">점수</span>
        <strong id="hud-score">0</strong>
        <span id="hud-time" class="hud-time"></span>
      </div>
      <div class="timer-track"><div id="hud-timer-fill" class="timer-fill"></div></div>
    `;
  }
}

export function hideHud() {
  hudEl.classList.add('hidden');
}

export function updateHud({ dayLabel, heat, score, roundLabel }) {
  if (dayLabel !== undefined) document.getElementById('hud-day').textContent = dayLabel;
  if (roundLabel !== undefined) document.getElementById('hud-round').textContent = roundLabel;
  if (score !== undefined) document.getElementById('hud-score').textContent = score;
  if (heat !== undefined) {
    document.getElementById('hud-heat-val').textContent = heat;
    const fill = document.getElementById('hud-heat-fill');
    fill.style.width = `${heat}%`;
    fill.dataset.level = heat <= 30 ? 'cool' : heat <= 60 ? 'mid' : 'hot';
  }
}

export function updateTimer(progress, remainSec = null) {
  const fill = document.getElementById('hud-timer-fill');
  if (fill) fill.style.width = `${Math.max(0, (1 - progress) * 100)}%`;
  const timeEl = document.getElementById('hud-time');
  if (timeEl) timeEl.textContent = remainSec !== null ? `⏱ ${remainSec}초` : '';
}
