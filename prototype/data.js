// 1장 「한서진, 34세에 사라지다」 데이터.
// 원본: docs/01-chapter1-script.md. 문장을 고치면 이 파일도 같이 고친다.

const MAJORS = ['art', 'eng'];

// 말하는 사람이 있는 줄은 [이름, 대사], 없는 줄은 문자열.
export const PROLOGUE = [
  { lines: ['형광등 하나가 깜빡이는 사무실. 책상 위에 서류철 하나.', ['반 관리관', '신입, 관-13. 자리 거기. 첫 건이야.']] },
  { lines: ['서류철을 연다. 한 사람의 인생이 나무 한 그루로 그려져 있다. 줄기는 하나, 맨 끝에 빨간 핀.', ['반 관리관', '한서진. 서른넷 생일 밤에 사라져. 어느 가지로 가도. 그런 걸 고정점이라고 해.']] },
  { lines: ['서류철 맨 뒤에 봉투가 끼어 있다. 관리국 양식이지만 발신인 칸이 비어 있다.', '의뢰서 — 한서진이 34세 생일을 넘기게 하라.', ['반 관리관', '…그거 누가 넣었어. 고정점은 건드리는 거 아니야. 뭐, 보는 건 자유고.']], clue: 'Q' },
  { lines: [['반 관리관', '가지는 마음대로 쳐. 공짜야. 대신 그 사람한테 말은 못 걸어. 우리가 할 수 있는 건 하나뿐이야. 다른 가지에서 본 걸, 기억처럼 심는 거. 데자뷔.'], '나무 탭에서 지나온 갈림길로 돌아가 새 가지를 칠 수 있다. 그때 수첩에 있는 것 하나를 데자뷔로 심을 수 있다.'] },
];

export const NODES = {
  n17: { age: 17, label: '17세 · 진로' },
  n24: { age: 24, label: '24세 · 지아' },
  n29: { age: 29, label: '29세 · 이직' },
  n34: { age: 34, label: '34세 · 고정점 앞' },
};

export const CHOICE_LABELS = {
  major: { art: '미대', eng: '공대', none: '못 고름' },
  jia: { confess: '고백', silent: '침묵' },
  job: { accept: '수락', decline: '거절' },
};

// 대본 순서대로 늘어놓은 단계.
// type: card(장면) | gate(갈림길) | flinch(효과 없는 데자뷔)
// cond: 이 단계가 나오는 가지 조건. 값이 배열이면 그중 하나.
// plant: 이 갈림길은 해당 데자뷔를 심은 가지에서만 나온다.
export const STEPS = [
  { id: 'c17_0', type: 'card', node: 'n17', year: 2009, lines: ['2009년 10월 10일. 서진의 열일곱 번째 생일. 지아가 편의점 케이크에 초를 하나만 꽂아 왔다.', ['지아', '소원 빌어. 근데 진로 상담 종이부터 써. 내일까지래.']], clue: 'C' },
  { id: 'c17_q', type: 'card', plantOnly: { node: 'n17', item: 'Q' }, lines: ['그날 밤 서진은 꿈을 꾼다. 누가 귓가에서 말한다. "너 서른넷에 사라져." 깨어나서도 그 목소리가 남아 있다.'] },
  { id: 'g17', age: 17, type: 'gate', node: 'n17', key: 'major', lines: ['담임이 내민 종이. 미대 입시를 하려면 이번 주에 화실에 등록해야 한다. 아니면 내년부터 이과 공대반이다. 서진은 연필을 오래 쥐고 있다.'],
    options: [{ label: '화실에 등록한다', value: 'art', brief: '미대 화실' }, { label: '이과반에 이름을 쓴다', value: 'eng', brief: '이과 공대반' }],
    plantOptions: { Q: [{ label: '아무것도 못 고른다', value: 'none', brief: '아무것도 못 고름' }] } },
  { id: 'f17', type: 'flinch', node: 'n17' },

  // 17에 아무것도 못 고른 인생 (잘못 심은 데자뷔)
  { id: 'e0_1', age: 18, brief: '재수, 삼수', type: 'card', cond: { major: 'none' }, year: 2010, lines: ['서진은 종이를 내지 못한다. 재수, 삼수. 무엇을 골라도 서른넷에 끝날 것 같아서 아무것도 시작하지 않는다.'] },
  { id: 'e0_2', type: 'card', cond: { major: 'none' }, year: 2026, lines: ['2026년 10월 10일. 서진은 저녁도 먹지 않고 23시가 되자마자 집을 나선다. 어디로 가야 하는지는 알고 있다.'] },

  { id: 'c17_1a', age: 17, brief: '꿈속 도장 관-07', type: 'card', cond: { major: 'art' }, year: 2010, lines: ['2010년 봄, 화실. 서진은 그림 일기를 쓴다. 어느 날 일기에 이렇게 적혀 있다.', '"이상한 꿈. 하얀 사무실에서 누가 서류에 도장을 찍으면서 \'10월 10일, 3층\'이라고 했다. 도장에 \'관-07\'이라고 쓰여 있었다. 관이 뭐지."'], clue: 'J' },
  { id: 'c17_1e', type: 'card', cond: { major: 'eng' }, year: 2010, lines: ['2010년 봄, 이과반. 서진은 수학 문제집 귀퉁이에 낙서를 한다. 3이라는 숫자가 자꾸 나온다. 본인은 모른다.'] },
  { id: 'c21_e', age: 21, brief: '도윤을 보자마자 알아봄', type: 'card', cond: { major: 'eng' }, year: 2013, lines: ['전자공작 동아리 첫 모임. 납땜 연기 사이로 2년 선배가 손을 든다. 왼쪽 눈썹에 흉터가 있다. 서진이 먼저 말한다.', ['서진', '도윤 선배죠?'], ['도윤', '어…? 나 너 처음 보는데. 누가 내 얘기 했어?'], '서진도 모른다. 그냥 알았다.'], clue: 'D' },
  { id: 'c21_a', age: 21, brief: '모르는 얼굴만 그림', type: 'card', cond: { major: 'art' }, year: 2013, lines: ['대학 2학년 크로키 수업. 서진의 스케치북은 같은 얼굴로 가득하다. 만난 적 없는 남자. 왼쪽 눈썹에 흉터가 있다.', ['교수', '모델 누구야? 실제로 있는 사람 같은데.']], clue: 'E' },

  { id: 'c24_0', type: 'card', node: 'n24', cond: { major: MAJORS }, year: 2016, lines: ['지아가 베를린 회사에 붙었다. 다음 달에 떠난다. 송별회가 끝난 밤, 둘만 남은 버스 정류장.', ['지아', '너는 나 안 가면 좋겠어, 가면 좋겠어?']] },
  { id: 'g24', age: 24, type: 'gate', node: 'n24', key: 'jia', cond: { major: MAJORS }, lines: ['서진은 대답을 고른다.'],
    options: [{ label: '"가지 마. 너 좋아해."', value: 'confess', brief: '지아에게 고백' }, { label: '"잘 됐다. 가서 잘 살아."', value: 'silent', brief: '지아를 보냄' }] },
  { id: 'f24', type: 'flinch', node: 'n24' },
  { id: 'c24_1c', type: 'card', cond: { jia: 'confess' }, lines: ['지아는 한참 웃다가 운다. 베를린 입사를 1년 미루기로 한다. 그 1년은 다시 오지 않는다. 지아는 서울에 남는다.'] },
  { id: 'c24_1s', type: 'card', cond: { jia: 'silent' }, lines: ['지아는 고개를 끄덕이고 버스에 탄다. 공항에는 서진만 안 나왔다.'] },
  { id: 'c26_c', age: 26, brief: '지아와 같이 삶', type: 'card', cond: { jia: 'confess' }, year: 2018, lines: ['둘이 사는 작은 집. 새벽에 지아가 서진을 깨운다.', ['지아', '너 또 잠꼬대 했어. \'3층, 3층\' 하던데. 3층이 뭐야?']] },
  { id: 'c26_s', age: 26, brief: '새벽, 베를린에 메시지', type: 'card', cond: { jia: 'silent' }, year: 2018, lines: ['새벽 4시, 서진이 베를린의 지아에게 메시지를 보낸다. 읽음 표시는 오후에야 뜬다.', '"나 가끔 살아본 적 없는 인생이 기억나. 너랑 같이 사는 집 같은 거. 이상하지."'], clue: 'F' },

  { id: 'c29_0e', type: 'card', node: 'n29', cond: { major: 'eng' }, year: 2021, lines: ['도윤에게서 연락이 온다. 세움전자 시설팀에 있는데, 하드웨어팀에 자리가 났다고. 연봉이 지금보다 20% 많다.'] },
  { id: 'c29_0a', type: 'card', node: 'n29', cond: { major: 'art' }, year: 2021, lines: ['헤드헌터에게서 연락이 온다. 세움전자 디자인팀. 성수동 세움빌딩 3층이라고 한다. 서진은 "3층"에서 잠깐 말을 멈춘다.'] },
  { id: 'g29', age: 29, type: 'gate', node: 'n29', key: 'job', cond: { major: MAJORS }, lines: ['세움전자로 갈까.'],
    options: [{ label: '간다', value: 'accept', brief: '세움전자로 이직' }, { label: '지금 회사에 남는다', value: 'decline', brief: '회사에 남음' }] },
  { id: 'g29b', type: 'gate', key: 'breaker', cond: { job: 'accept' }, plant: { node: 'n29', item: 'A' }, lines: ['2021년 10월 10일, 일요일. 생일인데 출시 전이라 3층에서 야근 중이다. 22시. 서진은 이유 없이 복도 배전반 쪽을 자꾸 본다.'],
    options: [{ label: '평소처럼 야근한다', value: 'no' }, { label: '오늘은 3층 차단기를 내리고 퇴근한다', value: 'yes' }] },
  { id: 'f29', type: 'flinch', node: 'n29' },
  { id: 'c29_brk', age: 29, brief: '차단기를 내리고 퇴근', type: 'card', cond: { breaker: 'yes' }, lines: ['서진은 3층 배전반 차단기를 내리고 퇴근한다. 왜 그랬는지는 본인도 설명하지 못한다. 그날 밤, 세움빌딩에는 아무 일도 없다.'] },
  { id: 'c29_1a', type: 'card', cond: { job: 'accept', breaker: [undefined, 'no'] }, lines: ['2021년 10월 10일, 일요일. 서진의 스물아홉 번째 생일인데 출시 전이라 3층에서 혼자 야근 중이다. 23시 46분. 복도 끝 비상등 아래 누가 서 있다. 서진과 똑같은 얼굴, 똑같은 옷.'], clue: 'H' },
  { id: 'c29_2a', age: 29, brief: '생일 밤 화재, 구조됨', type: 'card', cond: { job: 'accept', breaker: [undefined, 'no'] }, lines: ['그 사람이 입을 움직인다. 소리는 서진의 머릿속에서 난다.', '"아직 아니야. 5년 뒤에."', '23시 47분, 복도 배전반이 터진다. 서진은 연기를 마시고 쓰러졌다가 구조된다. 다친 사람은 없다.'], clue: 'L' },
  { id: 'c29_1d', age: 29, brief: '화재 뉴스를 세 번 봄', type: 'card', cond: { job: 'decline' }, lines: ['그날 밤 서진은 집에서 생일 미역국을 먹는다. 다음 날 뉴스에 성수동 세움빌딩 화재가 나온다. 서진은 이유 없이 뉴스를 세 번 돌려 본다.'] },

  { id: 'c31_d', age: 31, brief: '화재 보고서를 읽음', type: 'card', cond: { job: 'decline' }, year: 2023, lines: ['세움빌딩 화재 조사 결과가 공개된다. 서진은 처음부터 끝까지 읽는다.', '"발화 2021년 10월 10일 23시 47분, 3층 복도 배전반. 외부 과부하 흔적 없음. 원인 미상."'], clue: 'A' },
  { id: 'c31_ed', age: 31, brief: '도윤: 배전반은 멀쩡했다', type: 'card', cond: { major: 'eng', job: 'decline' }, lines: ['도윤과 술자리. 도윤은 아직 세움전자에 있다.', ['도윤', '그 배전반, 불나기 전날 내가 점검했어. 멀쩡했어. 진짜로. 근데 아무도 안 믿어.']], clue: 'G' },
  { id: 'c31_a', age: 31, brief: '3층 계단참에서 멈춤', type: 'card', cond: { job: 'accept', breaker: [undefined, 'no'] }, year: 2023, lines: ['회사는 2층으로 옮겼고 3층은 닫혔다. 서진은 출근할 때마다 3층 계단참에서 잠깐 선다. 왜 서는지 모른다.'] },
  { id: 'c31_b', age: 31, brief: '불 없는 3층', type: 'card', cond: { breaker: 'yes' }, year: 2023, lines: ['3층은 평범한 사무실이다. 그래도 서진은 가끔 복도 끝 비상등 아래에서 멈춰 선다. 누가 서 있었던 것 같아서.'] },

  { id: 'c34_0', type: 'card', node: 'n34', cond: { major: MAJORS }, year: 2026, lines: ['2026년 10월 10일, 토요일. 서진의 서른네 번째 생일.'] },
  { id: 'c34_1h', age: 34, brief: '지아·도윤과 생일 저녁', type: 'card', cond: { happy: true }, lines: ['지아가 끓인 미역국, 도윤이 사 온 케이크. 셋이 식탁에서 사진을 찍는다. 서진이 제일 크게 웃고 있다.', '23시 30분.', ['서진', '잠깐 바람 좀 쐬고 올게.'], '도윤은 소파에서 잠들었다. 지아는 왠지 그 말이 싫어서, 몰래 따라 나선다.'], clue: 'N' },
  { id: 'c34_1c', age: 34, brief: '지아와 생일 저녁', type: 'card', cond: { jia: 'confess', happy: false }, lines: ['지아와 둘이 먹는 저녁. 23시 30분, 서진이 겉옷을 챙긴다.', ['서진', '금방 올게.'], '지아는 왠지 그 말이 싫어서, 몰래 따라 나선다.'] },
  { id: 'c34_1s', age: 34, brief: '혼자 생일 저녁', type: 'card', cond: { jia: 'silent' }, lines: ['혼자 먹는 저녁. 베를린의 지아에게서 생일 축하 메시지가 와 있다. 23시 30분, 서진은 답장을 쓰다 말고 일어난다.'] },
  { id: 'c34_2', type: 'card', cond: { major: MAJORS }, lines: ['재건축을 앞둔 세움빌딩. 입구에 공고문이 붙어 있다. 서진은 공고문을 읽지 않고 계단을 오른다. 2층, 그리고 3층.'] },

  { id: 'g34B', type: 'gate', key: 'final', cond: { jia: 'confess' }, plant: { node: 'n34', item: 'B' }, lines: ['계단참에서 서진이 휴대폰을 꺼낸다. 오늘 밤, 지아가 아래에 있을 것 같다.'],
    options: [{ label: '지아에게 전화한다', value: 'call' }, { label: '그냥 올라간다', value: 'up' }] },
  { id: 'g34F', type: 'gate', key: 'final', cond: { jia: 'confess' }, plant: { node: 'n34', item: 'F4' }, lines: ['계단참에서 서진이 멈춘다. 머릿속 목소리가 또 부른다. 그런데 처음으로 이상하다는 생각이 든다. 이건 내 목소리가 아니다.'],
    options: [{ label: '지아에게 전화한다', value: 'stay' }, { label: '그래도 올라간다', value: 'up' }] },
  { id: 'c34_Fs', type: 'card', cond: { jia: 'silent' }, plantOnly: { node: 'n34', item: 'F4' }, lines: ['계단참에서 서진이 멈춘다. 이건 내 목소리가 아니다. 그런데 부를 사람이 없다. 서진은 한참 서 있다가, 휴대폰 화면을 끄고 오른다.'] },
  { id: 'g34N', type: 'gate', key: 'final', cond: { jia: 'silent' }, plant: { node: 'n34', item: 'N' }, lines: ['3층 복도 끝에서, 지아와 도윤과 웃고 있는 자기 모습이 데자뷔처럼 스친다. 서진은 처음으로 겁내지 않고 웃는다.'],
    options: [{ label: '저쪽으로 간다', value: 'cross' }] },
  { id: 'f34', type: 'flinch', node: 'n34' },
];

export const FLINCH_TEXT = {
  default: '서진은 잠깐 멈칫했다. 그뿐이었다.',
  'n34:B': '서진은 휴대폰을 꺼냈다가 다시 넣는다. 지아는 여기 없다.',
  'n34:N': '사진 속 자신이 낯설다. 서진은 고개를 젓는다.',
};

// 데자뷔가 효과를 내는 조합. 여기 없는 조합은 flinch.
export const PLANT_EFFECTS = [
  { node: 'n17', item: 'Q' },
  { node: 'n29', item: 'A', cond: { job: 'accept' } },
  { node: 'n34', item: 'B', cond: { jia: 'confess' } },
  { node: 'n34', item: 'F4' },
  { node: 'n34', item: 'N', cond: { jia: 'silent' } },
];

export const CLUES = {
  Q: { name: '의뢰서', text: '서진은 34세 생일 밤에 사라진다. 발신인 불명.' },
  C: { name: '생일', text: '서진의 생일은 10월 10일.' },
  J: { name: '관-07 꿈', text: '17살 서진의 꿈. 누가 도장을 찍으며 "10월 10일, 3층". 도장은 관-07.' },
  D: { name: '먼저 부른 이름', text: '처음 본 도윤의 이름을 서진이 먼저 불렀다.' },
  E: { name: '모르는 얼굴', text: '만난 적 없는 사람(왼쪽 눈썹 흉터)을 서진이 계속 그린다.' },
  F: { name: '살아본 적 없는 인생', text: '"가끔 살아본 적 없는 인생이 기억나."' },
  H: { name: '복도 끝의 나', text: '화재 1분 전, 3층 복도 끝에 서진과 똑같은 사람.' },
  L: { name: '5년 뒤에', text: '머릿속 목소리: "아직 아니야. 5년 뒤에."' },
  A: { name: '화재 조사 결과', text: '2021.10.10 23:47, 3층 배전반 발화. 원인 미상.' },
  G: { name: '전날의 점검', text: '도윤이 화재 전날 배전반을 점검했고, 멀쩡했다.' },
  N: { name: '웃는 사진', text: '34세 생일, 지아·도윤과 크게 웃는 서진.' },
  B: { name: '지아의 목격', text: '"23:40 서진이 들어가는 걸 봤어. 23:47 3층 창이 번쩍했고, 올라가 보니 아무도 없었어."' },
  I: { name: '불 없는 3층', text: '불이 나지 않은 세상에서도, 5년 뒤 서진은 같은 자리에서 사라졌다.' },
  K: { name: '관-13', text: '내가 심은 데자뷔 기록에 관-13 도장이 찍혔다. 관리번호가 도장으로 남는다.', plantable: false },
};

export const CLUE_ORDER = ['Q', 'C', 'J', 'D', 'E', 'F', 'H', 'L', 'A', 'G', 'N', 'B', 'I', 'K'];

export const FRAGMENTS = {
  F1: { name: '같은 날, 같은 시각', clues: ['A', 'B', 'C'], text: '화재와 실종은 서진의 생일, 같은 시각, 같은 자리에서 일어난다. 우연이 아니다.' },
  F2: { name: '서진도 기억한다', clues: ['D', 'E', 'F'], text: '서진은 다른 가지의 기억을 받고 있다. 관리자가 가지를 칠수록 더 또렷해진다.' },
  F3: { name: '불은 사고가 아니다', clues: ['G', 'H', 'I'], text: '세움빌딩 3층은 시간선이 새는 이음매다. 29세의 불은 첫 번째 건너감이었고, 실패했다.' },
  F4: { name: '먼저 심은 사람', clues: ['J', 'K', 'L'], text: '서진을 부르는 목소리는 서진의 것이 아니다. 누군가 17살 서진에게 "10월 10일, 3층"을 심었다. 도장은 관-07.' },
};

export const TRUTH = '세움빌딩 3층은 시간선이 새는 이음매다. 서진은 다른 가지의 기억을 받아 왔고, 그 틈으로 누군가 "10월 10일, 3층"을 심었다. 관리국의 도장, 관-07. 서진은 사라지는 게 아니라 불려 가는 것이다.';

export const ENDINGS = {
  E0: { name: '잘못 심은 데자뷔', success: false, lines: ['서진은 23시가 되자마자 3층에 올라가 사라진다. 아무것도 고르지 못한 인생이었다.', ['반 관리관', '알려 준다고 사람이 살아지는 게 아니야. 겁만 먹지.']] },
  E1: { name: '고정점', success: false, lines: ['23시 47분. 3층 복도 끝이 하얗게 번쩍인다. 거기 서 있던 서진은 이제 없다.', '사후 기록: 한서진, 34세 생일 23:47 소재 불명.', ['반 관리관', '봤지. 고정점이야.']] },
  E2: { name: '불 없는 세상', success: false, lines: ['불은 나지 않았다. 그래도 23시 47분, 서진은 똑같이 3층 복도 끝에서 사라진다.', '사후 기록: 화재 없음. 3층 계량기는 5년 동안 혼자 돌고 있었다.', ['반 관리관', '불이 원인이었으면 좋았겠지. 쉬웠을 테니까.']], clue: 'I' },
  E3: { name: '전화', success: false, lines: ['지아가 받는다. "어디야?" 서진은 "금방 갈게" 하고 계단을 마저 오른다. 23시 47분.', ['반 관리관', '붙잡을 사람만으론 안 돼. 왜 가는지를 모르면.']] },
  E3b: { name: '멈칫한 서진', success: false, lines: ['23시 47분. 서진은 끝내 복도 끝에 선다.', ['반 관리관', '왜 가는지는 알았는데, 붙잡을 사람이 없었네.']] },
  E4: { name: '생일을 넘긴 밤', success: true, lines: ['서진은 지아에게 전화한다. 지아는 건물 바로 앞에 있다.', ['지아', '나 아래 있어. 너 따라왔어. 미안.'], ['서진', '…내려갈게.'], '23시 47분, 3층 복도 끝이 하얗게 번쩍인다. 거기엔 아무도 없다. 0시. 서진은 서른다섯이 된다. 둘은 편의점 앞에서 초 하나 꽂은 케이크를 먹는다.', '사무실의 경보등이 처음으로 빨갛게 돈다.', ['반 관리관', '고정점이 깨졌어. 축하해, 관-13. …이제 관-07이 널 찾을 거야.']] },
  E5: { name: '건너간 서진', success: false, lines: ['서진은 그쪽으로 걸어간다. 23시 47분, 복도 끝이 하얗게 번쩍인다.', '사후 기록: 의뢰 실패. 한서진, 소재 불명. 수첩 여백에 누군가 적었다. "서진은 웃었다."', ['반 관리관', '의뢰서엔 실패라고 쓰여. 근데 넌 뭐라고 쓸래.']] },
};

export const ENDING_ORDER = ['E1', 'E0', 'E2', 'E3', 'E3b', 'E5', 'E4'];

export const LINES = {
  firstPlant: ['반 관리관', '심었네. 기록에 네 도장이 찍혀. 관-13. 수첩에 넣어 둬.'],
  wrongLink: '연결이 맞지 않는다.',
};

// 나란히 보기에서 같은 나이 줄 아래에 붙는 반 관리관 한마디
export const COMPARE_LINE = ['반 관리관', '의뢰서는 서른넷 생일 하나만 봐. 그 앞의 줄들은 안 봐.'];

// 막힐 때 반 관리관 힌트. engine.hint()가 순서대로 하나를 고른다.
export const HINTS = {
  firstLife: '일단 한 인생을 끝까지 살아. 빨리감기 써도 돼.',
  connect: '수첩 봐. 이미 이을 수 있는 게 있어.',
  art: '17살로 돌아가서 화실 쪽으로 살아 봐. 그쪽 일기가 이상해.',
  eng: '17살로 돌아가서 이과 쪽으로 살아 봐. 동아리에 누가 있어.',
  silent: '지아를 보낸 인생은 봤어? 서진이 새벽에 뭘 보내.',
  confess: '지아한테 고백한 가지를 끝까지 가 봐. 마지막에 지아가 뭘 봐.',
  decline: '이직 제안을 거절한 인생도 살아 봐. 2년 뒤에 뭐가 공개돼.',
  accept: '세움전자로 간 인생의 스물아홉 번째 생일 밤을 봐.',
  doyun: '이과로 가서 이직을 거절한 인생. 도윤이 술 마시고 할 말이 있대.',
  plant: '나무에서 갈림길 하나 골라 "여기서 다시". 다른 가지에서 본 걸 심을 수 있어.',
  fire: '불을 막아 보면 어때. 화재 기록을 스물아홉에 심어서, 세움전자로 가는 가지로.',
  final: '그 목소리가 서진 게 아니라는 걸 서진이 안다면. 지아가 곁에 있는 가지의, 고정점 바로 앞에서.',
  happy: '공대로 가서, 고백하고, 이직까지 한 가지가 있어. 거기 서진이 제일 크게 웃어.',
  lonely: '혼자인 가지의 서진은 뭘 원할까. 행복했던 가지에서 본 걸 고정점 앞에 보여 줘 봐.',
  call: '지아가 곁에 있는 가지에서, 마지막에 지아가 본 걸 고정점 앞에 심어 봐.',
  alone: '먼저 심은 사람 얘기를 혼자인 서진한테 해 주면 어떻게 될까.',
  none: '프롤로그의 의뢰서를 열일곱 살 서진한테 심어 봐. 결과는 장담 못 해.',
  done: '다 봤네. 2장 서류철은 아직 안 왔어.',
};

// ---------- 1장 묶음: 엔진(makeEngine)이 읽는 장 정보 ----------
export const CH1 = {
  id: 'ch1',
  number: 1,
  title: '한서진, 34세에 사라지다',
  birthYear: 1992,
  PROLOGUE, NODES, CHOICE_LABELS, STEPS, FLINCH_TEXT, PLANT_EFFECTS, CLUES, CLUE_ORDER, FRAGMENTS, TRUTH,
  ENDINGS, ENDING_ORDER, LINES, HINTS, COMPARE_LINE,
  nodeOrder: ['n17', 'n24', 'n29', 'n34'],
  pathKeys: ['major', 'jia', 'job'],
  subKeys: { job: 'breaker' },
  subLabels: { breaker: '차단기' },
  firstPlant: { clue: 'K', line: 'firstPlant' },
  context(c) {
    return { ...c, happy: c.major === 'eng' && c.jia === 'confess' && c.job === 'accept' };
  },
  endingOf(life, { plantIs }) {
    const c = life.choices;
    if (c.major === 'none') return 'E0';
    if (c.final === 'stay') return 'E4';
    if (c.final === 'call') return 'E3';
    if (c.final === 'cross') return 'E5';
    if (c.final === 'up') return 'E1';
    if (plantIs(life, { node: 'n34', item: 'F4' }) && c.jia === 'silent') return 'E3b';
    if (c.breaker === 'yes') return 'E2';
    return 'E1';
  },
  endingClue(life, ending) {
    return ending === 'E1' && life.choices.jia === 'confess' ? 'B' : null;
  },
  hint(state, { has, seen }) {
    if (!has('J') || !has('E')) return 'art';
    if (!has('D')) return 'eng';
    if (!has('F')) return 'silent';
    if (!has('B')) return 'confess';
    if (!has('A')) return 'decline';
    if (!has('H') || !has('L')) return 'accept';
    if (!has('G')) return 'doyun';
    if (state.plantsMade === 0) return 'plant';
    if (!has('I')) return 'fire';
    if (!seen('E4')) return 'final';
    if (!seen('E5')) return has('N') ? 'lonely' : 'happy';
    if (!seen('E3')) return 'call';
    if (!seen('E3b')) return 'alone';
    if (!seen('E0')) return 'none';
    return null;
  },
};
