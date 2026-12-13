export const INITIAL_HEAT = 50;
export const MIN_HEAT = 0;
export const MAX_HEAT = 100;

// 7일 기준 기본 변화량 (일수가 달라지면 비율로 자동 보정)
export const BASE_HEAT_DELTA = {
  minigameMax: 3,   // 성공률에 따라 -3 ~ +3
  cardGood: -4,
  cardNeutral: -1,
  cardBad: 4
};

// 3라운드 시간 비율 (합계 1.0: 35s + 5s + 40s + 5s + 35s = 120s 기준)
export const ROUND_TIMELINE = [
  { type: 'play', round: 1, ratio: 35 / 120, label: '1라운드 · 워밍업', scoreMultiplier: 1 },
  { type: 'rest', round: 1, ratio: 5 / 120,  label: '잠깐 쉬어가기', nextHint: '2라운드부터 함정이 나와요!' },
  { type: 'play', round: 2, ratio: 40 / 120, label: '2라운드 · 본격전', scoreMultiplier: 1 },
  { type: 'rest', round: 2, ratio: 5 / 120,  label: '잠깐 쉬어가기', nextHint: '마지막 피버타임! 점수 2배!' },
  { type: 'play', round: 3, ratio: 35 / 120, label: '3라운드 · 피버타임', scoreMultiplier: 2 }
];

// 학년(1~6)에 따라 1단계(min)와 6단계(max) 사이 값을 균등 계산
export function scaleByGrade(grade, grade1Val, grade6Val) {
  const t = Math.max(0, Math.min(1, (grade - 1) / 5));
  return grade1Val + (grade6Val - grade1Val) * t;
}

// 진행 일수(3, 5, 7일)에 맞춰 지구 열기 변화량 보정
export function getScaledHeatDelta(baseDelta, totalDays) {
  const factor = 7 / Math.max(1, totalDays);
  return Math.round(baseDelta * factor);
}

// 미니게임 성공률(0~1)에 따른 지구 열기 변화 (-3 ~ +3)
export function calcMinigameHeatDelta(success, fail, totalDays) {
  const total = success + fail;
  if (total === 0) return getScaledHeatDelta(BASE_HEAT_DELTA.minigameMax, totalDays);
  const rate = success / total; // 0.0 ~ 1.0
  // 50% 기준: 100%면 -3, 50%면 0, 0%면 +3
  const raw = (0.5 - rate) * 2 * BASE_HEAT_DELTA.minigameMax;
  return getScaledHeatDelta(raw, totalDays);
}

// 최종 지구 열기에 따른 엔딩 판정
export function getEnding(finalHeat) {
  if (finalHeat <= 25) {
    return { id: 'best', title: '빙하가 되살아났어요', desc: '넓은 빙하 위에서 북극곰 가족이 신나게 놀아요!', emoji: '🐻‍❄️❄️✨' };
  }
  if (finalHeat <= 45) {
    return { id: 'good', title: '빙하를 지켰어요', desc: '튼튼한 빙하 위에서 북극곰이 편하게 쉬고 있어요.', emoji: '🐻‍❄️🧊' };
  }
  if (finalHeat <= 60) {
    return { id: 'warn', title: '조금만 더 힘내요', desc: '빙하에 금이 가고 있어요. 작은 실천을 더 모아 봐요.', emoji: '🐻‍❄️💧' };
  }
  return { id: 'bad', title: '빙하가 녹고 있어요', desc: '작은 얼음 조각 위에 북극곰이 서 있어요. 다시 도전해 볼까요?', emoji: '🐻‍❄️🌊' };
}
