import { DEFAULT_SETTINGS } from '../config/defaults.js';

const KEYS = {
  SETTINGS: 'etg_settings_v1',
  SESSION: 'etg_session_v1',
  HISTORY: 'etg_history_v1',
  QUEUE: 'etg_sheets_queue_v1',
  LAST_USER: 'etg_last_user_v1'
};

const practice = new URLSearchParams(location.search).has('demo');
if(practice) for(const key of Object.keys(KEYS))KEYS[key]='practice_'+KEYS[key];
function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('localStorage 저장 실패:', err);
  }
}

export const storage = {
  // 선생님 설정
  getSettings() {
    const saved = readJSON(KEYS.SETTINGS, {}) || {};
    // 이전 버전의 빈 주소는 미설정 상태. 직접 지정한 주소와 이후의 끄기 선택은 유지한다.
    if (!saved.sheetsUrl && !saved.sheetsConfigured) {
      delete saved.sheetsUrl;
      delete saved.sheetsEnabled;
    }
    return { ...DEFAULT_SETTINGS, ...saved, ...(practice ? {sheetsEnabled:false,sheetsUrl:''} : {}) };
  },
  saveSettings: (settings) => writeJSON(KEYS.SETTINGS, settings),

  // 마지막 입력 이름·학년
  getLastUser: () => readJSON(KEYS.LAST_USER, { name: '', grade: 3 }),
  saveLastUser: (name, grade) => writeJSON(KEYS.LAST_USER, { name, grade }),

  // 진행 중 게임 자동 저장 (이어하기)
  getSession: () => readJSON(KEYS.SESSION, null),
  saveSession: (session) => writeJSON(KEYS.SESSION, session),
  clearSession: () => localStorage.removeItem(KEYS.SESSION),

  // 완료 기록 (최대 200개 유지)
  getHistory: () => readJSON(KEYS.HISTORY, []),
  addHistory(record) {
    const list = this.getHistory();
    list.unshift(record);
    writeJSON(KEYS.HISTORY, list.slice(0, 200));
  },

  // 구글 시트 미전송 큐
  getPendingQueue: () => readJSON(KEYS.QUEUE, []),
  enqueueRecord(record) {
    const queue = this.getPendingQueue();
    queue.push(record);
    writeJSON(KEYS.QUEUE, queue);
  },
  setPendingQueue: (queue) => writeJSON(KEYS.QUEUE, queue),

  // 전체 기록 초기화 (선생님 설정용)
  clearAllRecords() {
    localStorage.removeItem(KEYS.HISTORY);
    localStorage.removeItem(KEYS.SESSION);
    localStorage.removeItem(KEYS.QUEUE);
  }
};
