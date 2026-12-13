import { storage } from '../core/storage.js';

export function renderStartScreen(container, { onStart, onResume, onOpenRecords, onOpenSettings }) {
  const settings = storage.getSettings();
  const lastUser = storage.getLastUser();
  const savedSession = storage.getSession();
  let selectedGrade = settings.fixedGrade || lastUser.grade || 3;

  container.innerHTML = `
    <section class="panel start-panel">
      <div class="start-top-actions">
        <button id="btn-records" class="btn btn-ghost">🏆 기록 보기</button>
        <button id="btn-settings" class="btn btn-ghost">⚙️ 선생님 설정</button>
      </div>
      <div class="hero-emoji">🐻‍❄️🧊</div>
      <h1 class="game-title">지구 온도 지키기</h1>
      <p class="sub-text">일주일 동안 지구의 열기를 낮춰 북극곰의 빙하를 지켜요!</p>

      <div class="form-group">
        <label for="input-name">번호 또는 모둠 이름</label>
        <input id="input-name" type="text" maxlength="16" placeholder="예: 6-3 12번 또는 초록모둠" value="${lastUser.name}" />
      </div>

      ${settings.fixedGrade ? `<p class="fixed-grade-note">선생님이 <strong>${settings.fixedGrade}학년</strong> 난이도로 설정했어요.</p>` : `
      <div class="form-group">
        <label>학년 선택</label>
        <div id="grade-grid" class="grade-grid">
          ${[1, 2, 3, 4, 5, 6].map((g) => `
            <button type="button" class="grade-btn ${g === selectedGrade ? 'active' : ''}" data-grade="${g}">${g}학년</button>
          `).join('')}
        </div>
      </div>`}

      <div class="btn-row">
        ${savedSession ? `<button id="btn-resume" class="btn btn-secondary btn-lg">이어하기 (${savedSession.currentDay + 1}일차)</button>` : ''}
        <button id="btn-start" class="btn btn-primary btn-lg">새로 시작하기</button>
      </div>
    </section>
  `;

  if (!settings.fixedGrade) {
    container.querySelectorAll('.grade-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedGrade = Number(btn.dataset.grade);
        container.querySelectorAll('.grade-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
      });
    });
  }

  document.getElementById('btn-start').addEventListener('click', () => {
    const name = document.getElementById('input-name').value.trim();
    onStart(name, selectedGrade);
  });
  document.getElementById('btn-resume')?.addEventListener('click', onResume);
  document.getElementById('btn-records').addEventListener('click', onOpenRecords);
  document.getElementById('btn-settings').addEventListener('click', onOpenSettings);
}
