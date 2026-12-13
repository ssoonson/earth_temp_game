import { getEnding } from '../config/balance.js';
import { gameState } from '../core/state.js';
import { storage } from '../core/storage.js';
import { sheets } from '../core/sheets.js';

export function renderEndingScreen(container, { onRestart, onOpenRecords }) {
  const { playerName, grade, totalDays, heat, score, results } = gameState.data;
  const ending = getEnding(heat);

  const record = {
    timestamp: new Date().toISOString(),
    name: playerName,
    grade,
    totalDays,
    score,
    heat,
    ending: ending.title,
    summary: results.map((r) => `${r.title}:${r.success}/${r.success + r.fail}`).join(', ')
  };

  storage.addHistory(record);
  gameState.finish();
  sheets.sendRecord(record); // 백그라운드 전송 (실패 시 자동 큐 저장)

  container.innerHTML = `
    <section class="panel ending-panel">
      <div class="hero-emoji">${ending.emoji}</div>
      <h1>${ending.title}</h1>
      <p class="sub-text">${ending.desc}</p>

      <div class="result-stats">
        <div class="stat-box"><span>최종 지구 열기</span><strong>${heat}점</strong></div>
        <div class="stat-box"><span>최종 점수</span><strong>${score}점</strong></div>
      </div>

      <div class="ending-list">
        ${results.map((r) => `
          <div class="ending-row">
            <span>${r.title}</span>
            <span>성공 ${r.success} / 실수 ${r.fail}</span>
          </div>
        `).join('')}
      </div>

      <div class="btn-row">
        <button id="btn-ending-records" class="btn btn-secondary">🏆 기록 보기</button>
        <button id="btn-ending-restart" class="btn btn-primary btn-lg">처음으로</button>
      </div>
    </section>
  `;

  document.getElementById('btn-ending-records').addEventListener('click', onOpenRecords);
  document.getElementById('btn-ending-restart').addEventListener('click', onRestart);
}

export async function openRecordsModal() {
  const modalRoot = document.getElementById('modal-root');
  const settings = storage.getSettings();
  const localHistory = storage.getHistory().sort((a, b) => b.score - a.score).slice(0, 20);

  modalRoot.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <h2>🏆 기록 보기</h2>
        <button id="btn-close-modal" class="btn btn-ghost">닫기</button>
      </div>
      ${settings.sheetsEnabled ? `
        <div class="tab-row">
          <button id="tab-local" class="btn btn-secondary active">이 기기 기록</button>
          <button id="tab-class" class="btn btn-ghost">우리 반 순위</button>
        </div>` : ''}
      <div id="records-body" class="records-body"></div>
    </div>
  `;
  modalRoot.classList.remove('hidden');

  const renderRows = (rows) => {
    const body = document.getElementById('records-body');
    if (!rows.length) {
      body.innerHTML = '<p class="empty-note">아직 저장된 기록이 없어요.</p>';
      return;
    }
    body.innerHTML = rows.map((r, i) => `
      <div class="record-row">
        <span class="rank">${i + 1}위</span>
        <span class="name">${r.name} (${r.grade}학년)</span>
        <span class="score">${r.score}점</span>
        <span class="heat">열기 ${r.heat}</span>
      </div>
    `).join('');
  };

  renderRows(localHistory);

  document.getElementById('tab-local')?.addEventListener('click', () => renderRows(localHistory));
  document.getElementById('tab-class')?.addEventListener('click', async () => {
    document.getElementById('records-body').innerHTML = '<p class="empty-note">우리 반 순위를 불러오는 중...</p>';
    const rows = await sheets.fetchLeaderboard();
    renderRows(rows);
  });
  document.getElementById('btn-close-modal').addEventListener('click', () => {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
  });
}
