import cardsData from '../data/cards.json';
import { BASE_HEAT_DELTA, getScaledHeatDelta } from '../config/balance.js';
import { gameState } from '../core/state.js';
import { audio } from '../core/audio.js';
import { updateHud } from './hud.js';

export function renderCardScreen(container, { onDone }) {
  const { grade, totalDays, usedCardIds } = gameState.data;
  const available = cardsData.filter((c) => !usedCardIds.includes(c.id));
  const pool = available.length > 0 ? available : cardsData;
  const card = pool[Math.floor(Math.random() * pool.length)];
  usedCardIds.push(card.id);

  // 1~2학년은 2지선다(good, bad), 3~6학년은 3지선다
  const rawChoices = grade <= 2
    ? [
        { type: 'good', text: card.good.text, reason: card.good.reasonLow || card.good.reason, baseDelta: BASE_HEAT_DELTA.cardGood, bonus: 30 },
        { type: 'bad',  text: card.bad.text,  reason: card.bad.reasonLow || card.bad.reason,   baseDelta: BASE_HEAT_DELTA.cardBad,  bonus: 0 }
      ]
    : [
        { type: 'good',    text: card.good.text,    reason: card.good.reason,    baseDelta: BASE_HEAT_DELTA.cardGood,    bonus: 30 },
        { type: 'neutral', text: card.neutral.text, reason: card.neutral.reason, baseDelta: BASE_HEAT_DELTA.cardNeutral, bonus: 15 },
        { type: 'bad',     text: card.bad.text,     reason: card.bad.reason,     baseDelta: BASE_HEAT_DELTA.cardBad,     bonus: 0 }
      ];

  const choices = rawChoices.sort(() => Math.random() - 0.5);

  container.innerHTML = `
    <section class="panel card-panel">
      <p class="badge">${card.time} · 선택 카드</p>
      <h2 class="card-situation">${card.situation}</h2>
      ${grade <= 2 ? '<button id="btn-card-speak" class="btn btn-ghost">🔊 상황 듣기</button>' : ''}
      <div id="choice-list" class="choice-list">
        ${choices.map((ch, idx) => `
          <button class="choice-btn" data-idx="${idx}">${ch.text}</button>
        `).join('')}
      </div>
      <div id="card-feedback" class="card-feedback hidden"></div>
    </section>
  `;

  if (grade <= 2) {
    document.getElementById('btn-card-speak').addEventListener('click', () => audio.speak(card.situation));
  }

  container.querySelectorAll('.choice-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = choices[Number(btn.dataset.idx)];
      const delta = getScaledHeatDelta(choice.baseDelta, totalDays);
      gameState.updateHeat(delta);
      gameState.addScore(choice.bonus);
      gameState.persist();

      if (choice.type === 'bad') audio.wrong();
      else audio.correct();

      updateHud({ heat: gameState.data.heat, score: gameState.data.score });

      container.querySelectorAll('.choice-btn').forEach((b) => (b.disabled = true));
      btn.classList.add(`selected-${choice.type}`);

      const sign = delta > 0 ? `+${delta}` : `${delta}`;
      const fb = document.getElementById('card-feedback');
      fb.innerHTML = `
        <p class="reason-text">${choice.reason}</p>
        <p class="delta-text">지구 열기 <strong class="${delta <= 0 ? 'text-good' : 'text-bad'}">${sign}</strong> · 보너스 +${choice.bonus}점</p>
        <button id="btn-card-next" class="btn btn-primary btn-lg">다음으로</button>
      `;
      fb.classList.remove('hidden');
      document.getElementById('btn-card-next').addEventListener('click', onDone);
    });
  });
}
