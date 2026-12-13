import { DAYS_OF_WEEK } from './config/defaults.js';
import { calcMinigameHeatDelta } from './config/balance.js';
import { storage } from './core/storage.js';
import { gameState } from './core/state.js';
import { audio } from './core/audio.js';
import { RoundEngine, showFeedback } from './core/roundEngine.js';
import { getGameMeta, loadGame } from './games/registry.js';
import { renderStartScreen } from './ui/startScreen.js';
import { showHud, hideHud, updateHud, updateTimer } from './ui/hud.js';
import { renderCardScreen } from './ui/cardScreen.js';
import { renderEndingScreen, openRecordsModal } from './ui/endingScreen.js';
import { openTeacherModal } from './ui/teacherModal.js';

const screenEl = document.getElementById('screen');
let activeEngine = null;
let activeGameInstance = null;

function cleanupGame() {
  audio.stopSpeak();
  if (activeEngine) {
    activeEngine.stop();
    activeEngine = null;
  }
  if (activeGameInstance?.destroy) {
    activeGameInstance.destroy();
    activeGameInstance = null;
  }
}

export function goStart() {
  cleanupGame();
  hideHud();
  renderStartScreen(screenEl, {
    onStart: (playerName, grade) => {
      const settings = storage.getSettings();
      gameState.createNew({ playerName, grade, settings });
      showDayIntro();
    },
    onResume: () => {
      if (gameState.resume()) showDayIntro();
    },
    onOpenRecords: () => openRecordsModal(),
    onOpenSettings: () => openTeacherModal(() => goStart())
  });
}

function showDayIntro() {
  cleanupGame();
  const { currentDay, heat, totalDays } = gameState.data;
  const settings = storage.getSettings();
  const dayLabel = DAYS_OF_WEEK[currentDay % 7];

  showHud();
  updateHud({ dayLabel, heat, score: gameState.data.score, roundLabel: '하루 시작' });
  updateTimer(0);

  const glacierEmoji = heat <= 30 ? '🐻‍❄️🧊✨' : heat <= 60 ? '🐻‍❄️🧊' : '🐻‍❄️💧';

  screenEl.innerHTML = `
    <section class="panel center-panel">
      <p class="badge">${currentDay + 1}일차 / ${totalDays}일 · ${dayLabel}</p>
      <div class="hero-emoji">${glacierEmoji}</div>
      <h2>${dayLabel} 아침이 밝았어요!</h2>
      <p class="sub-text">현재 지구 열기 <strong>${heat}점</strong></p>
      ${settings.groupTurnNotice ? '<p class="turn-notice">👉 다음 친구에게 태블릿을 넘겨 주세요!</p>' : ''}
      <button id="btn-next-intro" class="btn btn-primary btn-lg">오늘의 미션 보기</button>
    </section>
  `;
  document.getElementById('btn-next-intro').addEventListener('click', showMinigameIntro);
}

async function showMinigameIntro() {
  const { currentDay, gamePlan, grade } = gameState.data;
  const gameId = gamePlan[currentDay];
  const meta = getGameMeta(gameId);
  const desc = grade <= 2 ? meta.descLow : meta.descHigh;

  screenEl.innerHTML = `
    <section class="panel center-panel">
      <p class="badge">${meta.timePlace}</p>
      <div class="hero-emoji">${meta.icon}</div>
      <h2>${meta.title}</h2>
      <p class="guide-text">${desc}</p>
      <div class="btn-row">
        ${grade <= 2 ? '<button id="btn-speak" class="btn btn-secondary">🔊 설명 듣기</button>' : ''}
        <button id="btn-play" class="btn btn-primary btn-lg">시작하기</button>
      </div>
    </section>
  `;

  if (grade <= 2) {
    document.getElementById('btn-speak').addEventListener('click', () => {
      audio.speak(`${meta.title}. ${desc}`);
    });
  }
  document.getElementById('btn-play').addEventListener('click', () => startMinigame(gameId, meta));
}

async function startMinigame(gameId, meta) {
  cleanupGame();
  const settings = storage.getSettings();
  const { currentDay, grade, heat } = gameState.data;
  const dayLabel = DAYS_OF_WEEK[currentDay % 7];

  screenEl.innerHTML = `
    <div class="game-stage">
      <div id="game-board" class="game-board"></div>
      <div id="rest-overlay" class="rest-overlay hidden"></div>
    </div>
  `;

  const boardEl = document.getElementById('game-board');
  const restEl = document.getElementById('rest-overlay');

  let success = 0;
  let fail = 0;
  let gainedScore = 0;
  let currentMultiplier = 1;

  const ctx = {
    grade,
    addSuccess: (msg = '잘했어요!') => {
      success += 1;
      const pts = 10 * currentMultiplier;
      gainedScore += pts;
      gameState.addScore(pts);
      audio.correct();
      showFeedback(msg, true);
      updateHud({ dayLabel, heat: gameState.data.heat, score: gameState.data.score });
    },
    addFail: (msg = '아쉬워요!') => {
      fail += 1;
      audio.wrong();
      showFeedback(msg, false);
    }
  };

  const gameModule = await loadGame(gameId);
  activeGameInstance = gameModule.create(boardEl, ctx);

  activeEngine = new RoundEngine({
    totalSeconds: settings.minigameDuration,
    onPhaseChange: (phase) => {
      currentMultiplier = phase.scoreMultiplier || 1;
      updateHud({ dayLabel, heat, score: gameState.data.score, roundLabel: phase.label });

      if (phase.type === 'rest') {
        activeGameInstance?.setPaused?.(true);
        restEl.innerHTML = `
          <div class="rest-card">
            <h3>${phase.label}</h3>
            <p class="rest-hint">${phase.nextHint}</p>
            <p class="rest-stat">지금까지 성공 ${success}회</p>
          </div>
        `;
        restEl.classList.remove('hidden');
      } else {
        restEl.classList.add('hidden');
        activeGameInstance?.setPaused?.(false);
        activeGameInstance?.onRoundChange?.(phase.round);
      }
    },
    onTick: ({ totalRemaining, progress }) => {
      updateTimer(progress, Math.ceil(totalRemaining));
    },
    onFinish: () => {
      cleanupGame();
      finishMinigame({ gameId, meta, success, fail, gainedScore });
    }
  });

  activeEngine.start();
}

function finishMinigame({ gameId, meta, success, fail, gainedScore }) {
  const { totalDays } = gameState.data;
  const heatDelta = calcMinigameHeatDelta(success, fail, totalDays);
  gameState.updateHeat(heatDelta);
  gameState.recordMinigame({ gameId, title: meta.title, success, fail, score: gainedScore, heatDelta });

  const dayLabel = DAYS_OF_WEEK[gameState.data.currentDay % 7];
  updateHud({ dayLabel, heat: gameState.data.heat, score: gameState.data.score, roundLabel: '결과' });

  const sign = heatDelta > 0 ? `+${heatDelta}` : `${heatDelta}`;
  screenEl.innerHTML = `
    <section class="panel center-panel">
      <p class="badge">${meta.title} 완료</p>
      <div class="result-stats">
        <div class="stat-box"><span>성공</span><strong>${success}</strong></div>
        <div class="stat-box"><span>실수</span><strong>${fail}</strong></div>
        <div class="stat-box"><span>지구 열기</span><strong class="${heatDelta <= 0 ? 'text-good' : 'text-bad'}">${sign}</strong></div>
      </div>
      <button id="btn-to-card" class="btn btn-primary btn-lg">오늘의 선택 카드 뽑기</button>
    </section>
  `;
  document.getElementById('btn-to-card').addEventListener('click', showCardScreen);
}

function showCardScreen() {
  renderCardScreen(screenEl, {
    onDone: () => {
      const hasNext = gameState.nextDay();
      if (hasNext) showDayIntro();
      else showEnding();
    }
  });
}

function showEnding() {
  hideHud();
  renderEndingScreen(screenEl, {
    onRestart: () => goStart(),
    onOpenRecords: () => openRecordsModal()
  });
}

// 앱 시작
goStart();
