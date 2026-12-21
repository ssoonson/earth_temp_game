import { storage } from './storage.js';

export const sheets = {
  async sendRecord(record) {
    const { sheetsEnabled, sheetsUrl } = storage.getSettings();
    if (!sheetsEnabled || !sheetsUrl) return false;

    const ok = await this._post(sheetsUrl, record);
    if (!ok) {
      storage.enqueueRecord(record);
      return false;
    }

    // 전송 성공 시 밀려 있던 오프라인 큐도 함께 비움
    await this.flushQueue();
    return true;
  },

  async flushQueue() {
    const { sheetsEnabled, sheetsUrl } = storage.getSettings();
    if (!sheetsEnabled || !sheetsUrl) return;

    const queue = storage.getPendingQueue();
    if (queue.length === 0) return;

    const remaining = [];
    for (const item of queue) {
      const ok = await this._post(sheetsUrl, item);
      if (!ok) remaining.push(item);
    }
    storage.setPendingQueue(remaining);
  },

  async fetchLeaderboard() {
    const { sheetsEnabled, sheetsUrl } = storage.getSettings();
    if (!sheetsEnabled || !sheetsUrl) return [];

    try {
      const res = await fetch(`${sheetsUrl}?action=top20`);
      if (!res.ok) return null;
      const data = await res.json();
      return Array.isArray(data.rows) ? data.rows : null;
    } catch {
      return null;
    }
  },

  async _post(url, payload) {
    try {
      // text/plain으로 전송해 Apps Script CORS preflight 에러 방지
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      return res.ok && (await res.json()).success === true;
    } catch {
      return false;
    }
  }
};
