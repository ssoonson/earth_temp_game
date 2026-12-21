export const DEFAULT_SETTINGS = {
  totalDays: 7,                // 기본 7일 (3, 5, 7 선택 가능)
  minigameDuration: 0, // 0은 장소별 권장 시간
  enabledGames: [
    'lights', 'recycle', 'faucet', 'tray', 'road', 'basket', 'tree'
  ],
  fixedGrade: null,            // null이면 학생 선택, 1~6 숫자 입력 시 고정
  groupTurnNotice: false,      // 모둠 순환 안내("다음 친구에게 넘겨 주세요")
  musicEnabled: true,
  soundEnabled: true,          // 효과음 켜기/끄기
  sheetsEnabled: true,        // 구글 시트 전송 켜기/끄기
  sheetsUrl: 'https://script.google.com/macros/s/AKfycbx09mFwTCzz4pbufxsGaZXD2AZcoBT6egrC7NzEOobjhSErS0pv4hK2H5gGUlrrua18/exec',               // Apps Script 웹앱 배포 URL
  teacherPassword: '0000'      // 선생님 설정 비밀번호
};

export const DAYS_OF_WEEK = ['월요일', '화요일', '수요일', '목요일', '금요일', '토요일', '일요일'];
