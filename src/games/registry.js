export const GAME_LIST = [
  {
    id: 'lights',
    title: '불 끄기 대작전',
    icon: '💡',
    timePlace: '저녁 · 우리 집',
    descLow: '켜진 전등과 TV를 눌러서 꺼 주세요!',
    descHigh: '안 쓰는 전등·TV·컴퓨터는 끄고, 냉장고·어항은 끄지 마세요!'
  },
  {
    id: 'faucet',
    title: '수도꼭지 잠그기',
    icon: '🚰',
    timePlace: '아침 · 화장실',
    descLow: '물이 나오는 수도꼭지를 눌러 잠가 주세요!',
    descHigh: '새는 물을 잠그세요! 컵에 물 받는 꼭지는 건드리지 말고, 샤워기는 두 번 누르세요.'
  },
  {
    id: 'basket',
    title: '장바구니 고르기',
    icon: '🛒',
    timePlace: '하교 · 마트',
    descLow: '지구를 지키는 착한 물건을 골라 주세요!',
    descHigh: '에너지효율, 지역 농산물, 다회용품 등 가장 친환경적인 물건을 고르세요!'
  },
  {
    id: 'recycle',
    title: '분리배출 달인',
    icon: '♻️',
    timePlace: '학교 · 급식 뒤',
    descLow: '쓰레기를 알맞은 분리배출 통에 넣어 주세요!',
    descHigh: '쓰레기를 알맞은 통에 분류하세요. 기름 묻은 상자·영수증은 일반쓰레기예요!'
  },
  {
    id: 'tray',
    title: '잔반 제로 식판',
    icon: '🍱',
    timePlace: '학교 · 점심',
    descLow: '초록색 칸에 왔을 때 버튼을 눌러 반찬을 담아요!',
    descHigh: '반찬마다 다른 목표 구간에 딱 맞춰 잔반 없이 담아 주세요!'
  },
  {
    id: 'road',
    title: '초록 등굣길',
    icon: '🚲',
    timePlace: '아침 · 등굣길',
    descLow: '좌우로 움직여 나뭇잎과 쓰레기를 주워요!',
    descHigh: '자전거로 나뭇잎·쓰레기는 줍고 자동차 매연과 장애물을 피하세요!'
  },
  {
    id: 'tree',
    title: '나무 심기',
    icon: '🌱',
    timePlace: '저녁 · 동네 공원',
    descLow: '빈 땅에 씨앗을 심고 목마른 새싹에 물을 줘요!',
    descHigh: '땅이 마르기 전에 씨앗을 심고 새싹에 물을 주어 숲을 만드세요!'
  }
];

export function getGameMeta(id) {
  return GAME_LIST.find((g) => g.id === id) || GAME_LIST[0];
}

// Vite 동적 import (접속 시 해당 게임만 지연 로딩)
const LOADERS = {
  lights: () => import('./lights.js'),
  faucet: () => import('./faucet.js'),
  basket: () => import('./basket.js'),
  recycle: () => import('./recycle.js'),
  tray: () => import('./tray.js'),
  road: () => import('./road.js'),
  tree: () => import('./tree.js')
};

export async function loadGame(id) {
  const loader = LOADERS[id] || LOADERS.lights;
  return loader();
}
