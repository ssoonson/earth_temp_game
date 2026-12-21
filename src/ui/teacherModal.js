import { storage } from '../core/storage.js';
import { GAME_LIST } from '../games/registry.js';

export function openTeacherModal(onSaved) {
  const modalRoot = document.getElementById('modal-root');
  const settings = storage.getSettings();

  modalRoot.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <h2>선생님 설정</h2>
        <button id="btn-close-teacher" class="btn btn-ghost">닫기</button>
      </div>
      <div id="teacher-body">
        <p class="sub-text">비밀번호를 입력해 주세요.</p>
        <div class="btn-row">
          <input id="teacher-pw" type="password" inputmode="numeric" placeholder="비밀번호" />
          <button id="btn-pw-ok" class="btn btn-primary">확인</button>
        </div>
      </div>
    </div>
  `;
  modalRoot.classList.remove('hidden');

  const close = () => {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
  };
  document.getElementById('btn-close-teacher').addEventListener('click', close);

  document.getElementById('btn-pw-ok').addEventListener('click', () => {
    const pw = document.getElementById('teacher-pw').value;
    if (pw !== settings.teacherPassword) {
      alert('비밀번호가 맞지 않습니다.');
      return;
    }
    renderForm(document.getElementById('teacher-body'), settings, () => {
      close();
      onSaved?.();
    });
  });
}

function renderForm(body, s, onDone) {
  body.innerHTML = `
    <div class="settings-form">
      <label>진행 일수
        <select id="set-days">
          ${[3, 5, 7].map((d) => `<option value="${d}" ${s.totalDays === d ? 'selected' : ''}>${d}일</option>`).join('')}
        </select>
      </label>
      <label>미니게임 시간
        <select id="set-duration">
          <option value="0" ${!s.minigameDuration ? 'selected' : ''}>게임별 권장 시간 (90~180초)</option>
          ${[60, 90, 120, 180].map((sec) => `<option value="${sec}" ${s.minigameDuration === sec ? 'selected' : ''}>${sec}초</option>`).join('')}
        </select>
      </label>
      <label>난이도 고정
        <select id="set-grade">
          <option value="" ${!s.fixedGrade ? 'selected' : ''}>학생이 선택</option>
          ${[1, 2, 3, 4, 5, 6].map((g) => `<option value="${g}" ${s.fixedGrade === g ? 'selected' : ''}>${g}학년 고정</option>`).join('')}
        </select>
      </label>
      <label class="check-row"><input id="set-group" type="checkbox" ${s.groupTurnNotice ? 'checked' : ''} /> 모둠 순환 안내 표시</label>
      <label class="check-row"><input id="set-sound" type="checkbox" ${s.soundEnabled ? 'checked' : ''} /> 효과음 켜기</label>
      <label class="check-row"><input id="set-music" type="checkbox" ${s.musicEnabled ? 'checked' : ''} /> 배경음악 켜기</label>
      <label class="check-row"><input id="set-sheets" type="checkbox" ${s.sheetsEnabled ? 'checked' : ''} /> 구글 시트 저장 켜기</label>
      <label>구글 시트 웹앱 URL
        <input id="set-url" type="url"  placeholder="https://script.google.com/macros/s/.../exec" />
      </label>
      <div class="game-checks">
        <span>사용할 미니게임</span>
        ${GAME_LIST.map((g) => `
          <label class="check-row"><input type="checkbox" name="enabled-game" value="${g.id}" ${s.enabledGames.includes(g.id) ? 'checked' : ''} /> ${g.title}</label>
        `).join('')}
      </div>
      <div class="btn-row">
        <button id="btn-clear-records" class="btn btn-danger">기록 모두 삭제</button>
        <button id="btn-save-settings" class="btn btn-primary">저장하기</button>
      </div>
    </div>
  `;

  document.getElementById('set-url').value=s.sheetsUrl
  document.getElementById('btn-clear-records').addEventListener('click', () => {
    if (confirm('이 기기의 모든 기록과 이어하기 데이터를 삭제할까요?')) {
      storage.clearAllRecords();
      onDone();
    }
  });

  document.getElementById('btn-save-settings').addEventListener('click', () => {
    const enabledGames = [...body.querySelectorAll('input[name="enabled-game"]:checked')].map((el) => el.value);
    if (enabledGames.length === 0) return alert('미니게임을 1개 이상 선택해 주세요.');

    const fixedVal = document.getElementById('set-grade').value;
    storage.saveSettings({
      ...s,
      totalDays: Number(document.getElementById('set-days').value),
      minigameDuration: Number(document.getElementById('set-duration').value),
      fixedGrade: fixedVal ? Number(fixedVal) : null,
      groupTurnNotice: document.getElementById('set-group').checked,
      musicEnabled: document.getElementById('set-music').checked,
      soundEnabled: document.getElementById('set-sound').checked,
      sheetsConfigured: true,
      sheetsEnabled: document.getElementById('set-sheets').checked,
      sheetsUrl: document.getElementById('set-url').value.trim(),
      enabledGames
    });
    onDone();
  });
}
