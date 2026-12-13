export const DEFAULT_SETTINGS = {
  totalDays: 7,                // 기본 7일 (3, 5, 7 선택 가능)
  minigameDuration: 120,       // 기본 120초(2분) (60, 90, 120, 180 선택 가능)
  enabledGames: [
    'lights', 'recycle', 'faucet', 'tray', 'road', 'basket', 'tree'
  ],
  fixedGrade: null,            // null이면 학생 선택, 1~6 숫자 입력 시 고정
  groupTurnNotice: false,      // 모둠 순환 안내("다음 친구에게 넘겨 주세요")
  musicEnabled: true,
  soundEnabled: true,          // 효과음 켜기/끄기
  sheetsEnabled: false,        // 구글 시트 전송 켜기/끄기
  sheetsUrl: '',               // Apps Script 웹앱 배포 URL
  teacherPassword: '0000'      // 선생님 설정 비밀번호
};

export const DAYS_OF_WEEK = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];
