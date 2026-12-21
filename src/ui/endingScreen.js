import {storage} from '../core/storage.js'
import {sheets} from '../core/sheets.js'
import {esc} from './common.js'
export async function openRecordsModal() {
  const modalRoot = document.getElementById('modal-root');
  const settings = storage.getSettings();
  const localHistory = storage.getHistory().sort((a, b) => b.score - a.score).slice(0, 20);

  modalRoot.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <h2>기록 보기</h2>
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
    if (!body) return;
    if (!rows) {
      body.textContent = '우리 반 순위를 불러오지 못했어요. 인터넷과 시트 연결 설정을 확인해 주세요.';
      return;
    }
    if (!rows.length) {
      body.innerHTML = '<p class="empty-note">아직 저장된 기록이 없어요.</p>';
      return;
    }
    body.innerHTML = rows.map((r, i) => `
      <div class="record-row">
        <span class="rank">${i + 1}위</span>
        <span class="name">${esc(r.name)} (${esc(r.grade)}학년)</span>
        <span class="score">${esc(r.score)}점</span>
        <span class="heat">열기 ${esc(r.heat)}</span>
      </div>
    `).join('');
  };

  renderRows(localHistory);

  document.getElementById('tab-local')?.addEventListener('click', () => renderRows(localHistory));
  document.getElementById('tab-class')?.addEventListener('click', async () => {
    document.getElementById('records-body').innerHTML = '<p class="empty-note">우리 반 순위를 불러오는 중...</p>';
    const loading = document.getElementById('records-body').firstElementChild;
    const rows = await sheets.fetchLeaderboard();
    if (loading.isConnected) renderRows(rows);
  });
  document.getElementById('btn-close-modal').addEventListener('click', () => {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
  });
}
