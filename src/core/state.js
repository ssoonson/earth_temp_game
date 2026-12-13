import { INITIAL_HEAT, MIN_HEAT, MAX_HEAT } from '../config/balance.js';
import { storage } from './storage.js';

export const gameState = {
  data: null,

  // 새 게임 시작
  createNew({ playerName, grade, settings }) {
    const shuffledGames = [...settings.enabledGames];
    for(let i=shuffledGames.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [shuffledGames[i],shuffledGames[j]]=[shuffledGames[j],shuffledGames[i]];
    }
    // 7일보다 활성 게임이 적으면 순환해서 채움
    const gamePlan = Array.from({ length: settings.totalDays }, (_, i) =>
      shuffledGames[i % shuffledGames.length]
    );

    this.data = {
      playerName: playerName.trim() || '익명',
      grade,
      totalDays: settings.totalDays,
      currentDay: 0, // 0 ~ totalDays - 1
      heat: INITIAL_HEAT,
      score: 0,
      gamePlan,
      stage: "story", choices: [], duration: settings.minigameDuration,
      usedCardIds: [],
      results: [],   // { day, gameId, success, fail, score, heatDelta }
      startedAt: Date.now()
    };
    storage.saveLastUser(this.data.playerName, grade);
    this.persist();
    return this.data;
  },

  // 이어하기 복원
  resume() {
    const saved = storage.getSession();
    if (!saved) return null;
    this.data = saved;
    return this.data;
  },

  // 지구 열기 및 점수 갱신
  updateHeat(delta) {
    this.data.heat = Math.max(MIN_HEAT, Math.min(MAX_HEAT, this.data.heat + delta));
  },

  addScore(points) {
    this.data.score = Math.max(0, this.data.score + Math.round(points));
  },

  recordMinigame(result) {
    this.data.results.push({ day: this.data.currentDay, ...result });
    this.persist();
  },

  nextDay() {
    this.data.currentDay += 1;
    this.persist();
    return this.data.currentDay < this.data.totalDays;
  },

  persist() {
    if (this.data) storage.saveSession(this.data);
  },

  finish() {
    storage.clearSession();
  }
};
