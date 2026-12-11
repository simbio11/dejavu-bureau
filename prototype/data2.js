// 2장 「관-07」 데이터. 원본은 docs/02-chapter2-script.md. 대본을 고치면 여기도 고친다.
// 모양은 1장(data.js)과 같다. 새로 생긴 것: 선택지의 erased(지워진 가지, 값은 칠을 벗기는 단서).

const YOUTHS = ['arch', 'army'];

export const PROLOGUE = [
  { lines: ['1장을 깬 다음 날. 사무실 경보등은 꺼져 있다. 책상 위에 서류철이 하나 더 놓여 있다. 표지에 이름 대신 번호만 있다. 관-07.', ['반 관리관', '그거 내가 갖다 놓은 거 아니야. …관리자 서류는 원래 없어야 해.']] },
  { lines: ['서류철을 연다. 정해온, 1971년생. 나무는 반쯤 검게 칠해져 있다. 맨 끝 빨간 핀에 날짜가 있다. 1999년 12월 31일 23시 59분.', ['반 관리관', '관리자도 처음엔 다 누구였어. 그 얘긴 하는 거 아니고.']] },
  { lines: ['서류철 맨 뒤에 봉투. 같은 양식, 같은 빈 발신인 칸.', '의뢰서 — 정해온이 관리국에 오지 않게 하라.', ['반 관리관', '이번 건 보는 것도 안 돼. 관-07이 안 오면, 관-07이 한 일도 없어지는 거야. 알아들어?']], clue: 'Q' },
  { lines: ['나무의 검은 가지를 누르면 손끝이 미끄러진다.', ['반 관리관', '칠한 데는 못 가. 칠은 이유가 있어서 칠한 거야. …뭐, 벗겨지는 칠도 있긴 해.']] },
];

export const NODES = {
  n19: { age: 19, label: '19세 · 진로' },
  n23: { age: 23, label: '23세 · 해솔의 수술' },
  n26: { age: 26, label: '26세 · 외환위기' },
  n28: { age: 28, label: '28세 · 고정점 앞' },
};

export const CHOICE_LABELS = {
  youth: { arch: '건축과', army: '입대', none: '아무것도 안 함' },
  sol: { work: '현장', stay: '곁에' },
  crisis: { team: '설계팀', busan: '부산' },
};

export const STEPS = [
  // 19세 — 1990
  { id: 'c19_0', type: 'card', node: 'n19', year: 1990, lines: ['1990년 10월 3일. 해온의 열아홉 번째 생일. 열세 살 해솔이 동네 빵집 카스텔라에 초를 꽂아 왔다.', ['해솔', '누나, 2000년 되면 몇 살이야?'], ['해온', '스물여덟.'], ['해솔', '그럼 2000년 되는 0시에 같이 있자. 약속. 새끼손가락.']], clue: 'W' },
  { id: 'c19_q', type: 'card', plantOnly: { node: 'n19', item: 'Q' }, lines: ['그날 밤 해온은 꿈을 꾼다. 누가 귓가에서 말한다. "너는 2000년을 못 본다." 깨어나서도 그 목소리가 남아 있다.'] },
  { id: 'g19', age: 19, type: 'gate', node: 'n19', key: 'youth', lines: ['학력고사 점수표. 건축과에 겨우 걸리는 점수다. 등록금은 빠듯하다. 먼저 군대를 다녀오면 집이 한숨 돌린다. 해온은 귀에 꽂은 연필을 뺐다 꽂았다 한다.'],
    options: [{ label: '건축과에 원서를 낸다', value: 'arch', brief: '건축과' }, { label: '입대 신청서를 쓴다', value: 'army', brief: '측량병 입대' }],
    plantOptions: { Q: [{ label: '아무것도 하지 않는다', value: 'none', brief: '아무것도 안 함' }] } },
  { id: 'f19', type: 'flinch', node: 'n19' },

  // 19에 아무것도 안 한 인생 (잘못 심은 데자뷔)
  { id: 'e0_1', age: 20, brief: '10년을 기다리기만 함', type: 'card', cond: { youth: 'none' }, year: 1991, lines: ['해온은 원서도 신청서도 내지 않는다. 무엇을 시작해도 2000년 전에 끝날 것 같아서, 아무것도 시작하지 않는다. 해솔과의 약속도 대답하지 않는다.'] },
  { id: 'e0_2', type: 'card', cond: { youth: 'none' }, year: 1999, lines: ['1999년 12월 31일. 해온은 22시가 되자마자 집을 나선다. 어디로 가야 하는지는 알고 있다.'] },

  { id: 'c19_1a', age: 20, brief: '도면마다 3층 끝에 문', type: 'card', cond: { youth: 'arch' }, year: 1991, lines: ['1991년, 1학년 설계 수업. 과제는 아무 건물이나 3층짜리.', ['교수', '3층 복도 끝에 문이 왜 있어? 문 너머엔 아무것도 안 그렸잖아.'], ['해온', '…있어야 할 것 같아서요.'], '그 뒤로도 해온이 그리는 건물마다 3층 복도 끝엔 문이 하나 있다.'], clue: 'R' },
  { id: 'c19_1m', age: 20, brief: '섬광 속 하얀 사무실', type: 'card', cond: { youth: 'army' }, year: 1991, lines: ['1991년 겨울, 측량병. 야간 측량 중 기준점 말뚝 옆에서 하얀 섬광이 터진다. 1초쯤, 형광등 켜진 하얀 사무실이 보인다. 책상마다 번호가 붙은 사람들이 앉아 있다.', ['선임', '정 일병, 왜 그래. 뭐 봤어?']], clue: 'M' },

  // 23세 — 1994
  { id: 'c23_0', type: 'card', node: 'n23', cond: { youth: YOUTHS }, year: 1994, lines: ['1994년 봄. 열일곱 해솔의 심장 수술 날짜가 잡혔다. 수술비가 모자란다. 세움건설이 성수동에 큰 건물을 올린다며 현장 인부를 구한다. 일당이 세다.'] },
  { id: 'c23_t', type: 'card', cond: { youth: YOUTHS }, plantOnly: { node: 'n23', item: 'T' }, lines: ['"다음엔 옆에 있어 줘." 해온의 손끝에서 검은 칠이 한 꺼풀 벗겨진다. 칠 밑에 도장이 찍혀 있다. 말소 · 관-02.', ['반 관리관', '…그거 벗기지 말랬지.']], clue: 'K' },
  { id: 'g23', age: 23, type: 'gate', node: 'n23', key: 'sol', cond: { youth: YOUTHS }, lines: ['엄마가 통장을 펼쳐 놓고 말이 없다.'],
    options: [{ label: '휴학하고 현장에 나간다', value: 'work', brief: '현장 일' }, { label: '해솔 곁에 있는다', value: 'stay', brief: '해솔 곁에', erased: 'T' }] },
  { id: 'f23', type: 'flinch', node: 'n23' },
  { id: 'c23_1w', age: 23, brief: '시계방 주인 이야기', type: 'card', cond: { sol: 'work' }, lines: ['성수동 빈 땅. 수술 날에도 해온은 현장에서 측량 말뚝을 박고 있다. 반장이 땅을 보며 말한다.', ['반장', '이 자리 원래 시계방이었어. 79년 마지막 날 밤에 주인이 가게에서 없어졌대. 문은 안에서 잠겨 있고.']], clue: 'S' },
  { id: 'c23_2w', age: 23, brief: '해솔의 쪽지', type: 'card', cond: { sol: 'work' }, lines: ['저녁, 병원. 수술은 잘 끝났다. 해솔은 자고 있다. 머리맡에 쪽지가 있다.', '"누나 안 와도 돼. 돈 버는 거 알아. 근데 다음엔 옆에 있어 줘."'], clue: 'T' },
  { id: 'c23_1s', age: 23, brief: '해솔의 꿈: 칠 번', type: 'card', cond: { sol: 'stay' }, lines: ['해온은 휴학하고 병원 복도 의자에서 보름을 잔다. 수술비는 빚으로 메운다. 수술 전날 밤, 해솔이 말한다.', ['해솔', '누나, 이상한 꿈 꿨어. 누나가 하얀 방에 있었어. 옷에 번호가 붙어 있었어. 칠 번.'], ['해온', '꿈이야. 자.']], clue: 'V' },
  { id: 'c23_2s', age: 23, brief: '수술실 앞까지 손을 잡음', type: 'card', cond: { sol: 'stay' }, lines: ['수술실 문이 닫히기 직전까지 해온은 해솔의 손을 잡고 있다. 해솔이 웃는다.'] },

  // 26세 — 1997
  { id: 'c26_0', type: 'card', node: 'n26', cond: { youth: YOUTHS }, year: 1997, lines: ['1997년 겨울, 외환위기. 세움건설은 성수동 공사를 멈췄다가 다시 시작한다고 한다. 설계팀이 막내를 뽑는다. 같은 주에 해솔이 부산 미대에 붙었다.'] },
  { id: 'c26_debt', type: 'card', cond: { sol: 'stay' }, lines: ['병원 빚이 아직 남아 있다. 해온은 빚 갚는 날짜를 달력에 빨간 동그라미로 친다.'] },
  { id: 'c26_y', type: 'card', cond: { youth: YOUTHS }, plantOnly: { node: 'n26', item: 'Y' }, lines: ['서랍 속 합격통지서가 떠오른다. 해온의 손끝에서 검은 칠이 한 꺼풀 벗겨진다. 칠 밑에 도장이 찍혀 있다. 말소 · 관-02.', ['반 관리관', '그 애가 곁에 있는 가지는 다 지웠어. 그래야 오거든.']], clue: 'K' },
  { id: 'g26', age: 26, type: 'gate', node: 'n26', key: 'crisis', cond: { youth: YOUTHS }, lines: ['세움건설 설계팀 면접 날. 해솔의 등록금 고지서가 같은 날 마감이다.'],
    options: [{ label: '세움건설 설계팀에 들어간다', value: 'team', brief: '세움건설 설계팀' }, { label: '해솔과 부산으로 간다', value: 'busan', brief: '해솔과 부산으로', erased: 'Y' }] },
  { id: 'g26b', type: 'gate', key: 'door', cond: { crisis: 'team' }, plant: { node: 'n26', item: 'Z' }, lines: ['1998년, 3층 평면도. 해온의 연필이 복도 끝 문 위에서 멈춘다. 이 문이 왜 여기 있는지, 처음으로 이상하다.'],
    options: [{ label: '문을 그대로 둔다', value: 'no' }, { label: '도면에서 문을 지운다', value: 'yes' }] },
  { id: 'f26', type: 'flinch', node: 'n26' },
  { id: 'c26_1t', age: 26, brief: '3층 도면에 없는 문', type: 'card', cond: { crisis: 'team', door: [undefined, 'no'] }, lines: ['1998년, 해온은 세움빌딩 설계팀 막내다. 3층 평면도를 맡는다. 해온의 도면에는 3층 복도 끝에 문이 하나 더 있다.', ['시공 과장', '이 문 뭐야? 이 뒤는 외벽이야. 지워.'], '1999년 12월, 골조만 3층까지 올라간 현장에 가 보면 그 자리엔 벽뿐이다.'], clue: 'Z' },
  { id: 'c26_door', age: 26, brief: '도면에서 문을 지움', type: 'card', cond: { door: 'yes' }, lines: ['해온은 지우개로 문을 지운다. 수정본 도면에는 3층 복도 끝이 벽으로 끝난다. 시공 과장이 처음으로 칭찬한다.'] },
  { id: 'c26_2t', age: 26, brief: '해솔의 부산 합격통지', type: 'card', cond: { crisis: 'team' }, lines: ['해솔은 부산 미대 합격통지서를 서랍에 넣어 둔다. 해온이 찾아낸다.', ['해솔', '안 가. 누나 혼자 두고 어딜 가.']], clue: 'Y' },
  { id: 'c26_1b', age: 26, brief: '부산, 바다 그림', type: 'card', cond: { crisis: 'busan' }, lines: ['해운대 근처 단칸방. 해솔은 미대에 다니고, 해온은 작은 설계사무소에서 일한다. 해솔은 매일 바다를 그린다. 그림 속 바다 앞엔 늘 해온이 서 있다.'], clue: 'N' },
  { id: 'c26_2b', age: 28, brief: '"누가 자꾸 불러"', type: 'card', cond: { crisis: 'busan' }, year: 1999, lines: ['1999년 12월 30일 밤. 해온이 잠꼬대를 한다. 해솔이 깨운다.', ['해솔', '누나 또 그래. "12월 31일, 3층. 12월 31일, 3층." 누가 불러?'], ['해온', '…몰라. 누가 자꾸 불러.'], '다음 날 아침, 해온은 서울 가는 기차표를 끊는다. 이유를 말하지 않는다.'], clue: 'L' },

  // 28세 — 1999 (고정점)
  { id: 'c28_0', type: 'card', node: 'n28', cond: { youth: YOUTHS }, year: 1999, lines: ['1999년 12월 31일, 금요일. 거리마다 새천년 카운트다운 전광판.'] },
  { id: 'c28_1s', age: 28, brief: '해솔과 라면, 해솔이 따라 나섬', type: 'card', cond: { held: true }, lines: ['해온과 해솔이 작은 방에서 라면에 계란을 두 개 넣어 먹는다. 텔레비전에서 보신각 중계가 시작된다. 23시 30분.', ['해온', '현장에 뭐 두고 왔어. 금방 올게.'], ['해솔', '0시 전에 와. 약속했잖아.'], '해솔은 왠지 그 말이 싫어서, 겉옷을 들고 따라 나선다.'] },
  { id: 'c28_1w', age: 28, brief: '혼자 도면을 펼침', type: 'card', cond: { sol: 'work', crisis: 'team' }, lines: ['해솔은 친구들과 종로에서 놀다가 0시 직전에 현장 앞으로 오겠다고 했다. "약속은 지켜." 해온은 혼자 남은 사무실에서 3층 도면을 펼친다. 23시 30분, 해온이 먼저 현장으로 간다.'] },
  { id: 'c28_1b', age: 28, brief: '서울행 기차', type: 'card', cond: { crisis: 'busan' }, lines: ['해온은 서울행 기차 안에 있다. 해솔은 부산 단칸방에서 혼자 텔레비전을 켠다. 해온은 서울역에서 택시를 타고 성수동으로 간다.'] },
  { id: 'c28_2', type: 'card', cond: { youth: YOUTHS }, lines: ['가림막 너머 세움빌딩 골조. 공사 중단 표지판이 바람에 덜컹인다. 해온은 표지판을 보지 않고 임시 계단을 오른다. 2층, 그리고 3층. 도면에만 있던 문이 복도 끝에 서 있다. 하얗다.'] },

  { id: 'g28H', type: 'gate', key: 'final', cond: { crisis: 'team' }, plant: { node: 'n28', item: 'H' }, lines: ['계단참에서 해온이 공중전화 카드를 만지작거린다. 오늘 밤, 해솔이 아래에 와 줬으면 좋겠다.'],
    options: [{ label: '해솔에게 3층으로 와 달라고 한다', value: 'call' }, { label: '그냥 오른다', value: 'up' }] },
  { id: 'g28F', type: 'gate', key: 'final', cond: { held: true }, plant: { node: 'n28', item: 'F4' }, lines: ['계단참에서 해온이 멈춘다. 머릿속 목소리가 부른다. 그런데 처음으로 이상하다는 생각이 든다. 이건 내 목소리가 아니다.'],
    options: [{ label: '아래를 내려다본다', value: 'down' }, { label: '그래도 오른다', value: 'up' }] },
  { id: 'c28_Fx', type: 'card', cond: { held: false }, plantOnly: { node: 'n28', item: 'F4' }, lines: ['계단참에서 해온이 멈춘다. 이건 내 목소리가 아니다. 아래를 본다. 가림막 아래엔 아직 아무도 없다. 해온은 한참 서 있다가, 오른다.'] },
  { id: 'g28N', type: 'gate', key: 'final', cond: { crisis: 'busan' }, plant: { node: 'n28', item: 'N' }, lines: ['3층 계단에서 해솔의 바다 그림이 데자뷔처럼 스친다. 그림 속 자기는 바다 앞에서 웃고 있다. 해솔은 괜찮을 거다. 해온은 처음으로 겁내지 않고 웃는다.'],
    options: [{ label: '문으로 걸어간다', value: 'walk' }] },
  { id: 'f28', type: 'flinch', node: 'n28' },
];

export const FLINCH_TEXT = {
  default: '해온은 잠깐 멈칫했다. 그뿐이었다.',
  'n23:*': '검은 칠 위로 손끝이 미끄러진다. 맞는 기억이 아니다.',
  'n26:*': '검은 칠 위로 손끝이 미끄러진다. 맞는 기억이 아니다.',
  'n28:H': '해온은 공중전화 쪽을 본다. 해솔은 부산에 있다.',
  'n28:N': '본 적 없는 바다다. 해온은 고개를 젓는다.',
};

// 데자뷔가 효과를 내는 조합. 여기 없는 조합은 flinch.
export const PLANT_EFFECTS = [
  { node: 'n19', item: 'Q' },
  { node: 'n23', item: 'T' },
  { node: 'n26', item: 'Y' },
  { node: 'n26', item: 'Z', cond: { crisis: 'team' } },
  { node: 'n28', item: 'H', cond: { crisis: 'team' } },
  { node: 'n28', item: 'F4' },
  { node: 'n28', item: 'N', cond: { crisis: 'busan' } },
];

export const CLUES = {
  Q: { name: '의뢰서', text: '정해온이 관리국에 오지 않게 하라. 발신인 불명.' },
  W: { name: '새천년 약속', text: '열아홉 생일, 해솔과 새끼손가락: "2000년 되는 0시에 같이 있자."' },
  R: { name: '꿈속 도면', text: '해온이 그리는 건물마다 3층 복도 끝에 문이 하나 있다.' },
  M: { name: '하얀 사무실', text: '측량 중 섬광 속에, 번호 붙은 사람들이 앉은 하얀 사무실이 보였다.' },
  S: { name: '시계방 주인', text: '세움빌딩 터의 시계방 주인이 1979년 12월 31일 밤, 잠긴 가게에서 사라졌다.' },
  T: { name: '다음엔 옆에', text: '해솔의 쪽지: "근데 다음엔 옆에 있어 줘."' },
  V: { name: '칠 번', text: '해솔의 꿈: 하얀 방, 번호 붙은 옷을 입은 누나. 칠 번.' },
  Z: { name: '3층 도면', text: '해온의 3층 도면에만 있는 문. 실제로는 외벽 자리.' },
  Y: { name: '부산 합격통지', text: '해솔은 부산 미대에 붙었지만 누나 때문에 안 간다.' },
  N: { name: '바다 그림', text: '부산의 해솔이 매일 그리는 바다. 그 앞에 늘 해온이 서 있다.' },
  L: { name: '누가 불러', text: '해온의 잠꼬대: "12월 31일, 3층." "누가 자꾸 불러."' },
  H: { name: '0시의 해솔', text: '"23:58 해솔이 가림막 아래서 누나를 불렀다. 0시가 지나도 아무도 내려오지 않았다."' },
  I: { name: '문 없는 도면', text: '도면에서 문을 지운 세상에서도, 그 밤 3층 복도 끝엔 하얀 문이 섰다.' },
  K: { name: '말소 도장', text: '검은 칠 밑의 도장: "말소 · 관-02". 지운 사람도 관리자다.', plantable: false },
};

export const CLUE_ORDER = ['Q', 'W', 'R', 'M', 'S', 'T', 'V', 'Z', 'Y', 'N', 'L', 'H', 'I', 'K'];

export const FRAGMENTS = {
  F1: { name: '해온도 보고 있었다', clues: ['R', 'M', 'V'], text: '해온은 오래전부터 관리국을 보고 있었다. 도면의 문, 섬광 속 사무실, 해솔의 꿈속 칠 번.' },
  F2: { name: '문은 원래 있었다', clues: ['S', 'Z', 'I'], text: '세움빌딩 자리는 해온보다 먼저 사람을 불렀다. 문은 해온이 설계한 게 아니라 해온이 본 것을 그린 것이다.' },
  F3: { name: '지워진 가지', clues: ['K', 'T', 'Y'], text: '관리국은 해온을 붙잡을 가지를 지웠다. 지워진 가지에는 모두 해솔이 곁에 있다. 말소 도장은 관-02.' },
  F4: { name: '부르는 목소리', clues: ['L', 'W', 'H'], text: '해온을 부르는 목소리는 해온의 것이 아니다. 관리국이 고정점에서 사람을 부른다. 그 밤 해온을 붙잡을 수 있는 건 0시의 약속뿐이다.' },
};

export const TRUTH = '관리국은 고정점을 지키는 곳이 아니라, 고정점에서 사람을 불러 관리자로 만드는 곳이다. 그리고 그 사람을 붙잡을 가지를 지운다. 해온의 지워진 가지에는 모두 해솔이 있었다. 지운 도장은 관-02.';

export const ENDINGS = {
  E0: { name: '기다리기만 한 10년', success: false, lines: ['1999년 12월 31일 23시, 해온은 이미 3층에 서 있다. 아무것도 시작하지 않은 10년이었다.', '사후 기록: 정해온, 23:00 소재 불명.', ['반 관리관', '겁준다고 안 오는 사람은 없어. 더 일찍 올 뿐이지.']] },
  E1: { name: '새천년', success: false, lines: ['23시 59분. 하얀 문이 열린다. 해온은 걸어 들어간다. 0시, 종소리가 울릴 때 3층엔 아무도 없다.', '사후 기록: 정해온, 1999.12.31 23:59 소재 불명.', ['반 관리관', '봤지. 고정점이야. …그 애는 그 뒤로도 매년 12월 31일에 거기 서 있었어.']] },
  E2: { name: '문 없는 도면', success: false, lines: ['공사는 문 없이 3층 골조를 올렸다. 그래도 그 밤, 복도 끝에 하얀 문이 선다. 23시 59분.', '사후 기록: 3층 도면 수정본에 문 없음. 현장 사진에 문 있음.', ['반 관리관', '문은 그리는 게 아니야. 원래 있는 거야.']], clue: 'I' },
  E3: { name: '약속한 0시', success: false, lines: ['해온은 공중전화로 해솔을 부른다. "3층으로 와. 0시 전에." 해솔은 23시 58분에 가림막 앞에 도착한다. 해온은 계단 위에서 손을 흔들고, 문으로 들어간다.', '사후 기록: 해솔이 3층에 올라왔을 때 아무도 없었다. 바닥에 연필 하나.', ['반 관리관', '부른 게 누군지 모르면, 약속도 그냥 소리야.']] },
  E3b: { name: '아무도 없는 계단', success: false, lines: ['23시 59분. 해온은 끝내 복도 끝 문 앞에 선다.', ['반 관리관', '누가 부르는지는 알았는데, 붙잡아 줄 사람이 아직 안 왔네.']] },
  E4: { name: '2000년 0시', success: true, lines: ['해온이 아래를 내려다본다. 가림막 아래, 해솔이 손전등을 들고 서 있다.', ['해솔', '누나, 0시 약속. 새끼손가락.'], ['해온', '…내려갈게.'], '23시 59분, 3층 복도 끝이 하얗게 번쩍이고 사라진다. 0시. 멀리서 종소리와 폭죽 소리가 난다. 둘은 가림막 아래 앉아 편의점 컵라면으로 2000년을 맞는다.', '관리국. 책상 위 관-07 서류철이 끝에서부터 하얗게 비어 간다. 반 관리관이 오래 식힌 커피를 처음으로 다 마신다.', ['반 관리관', '의뢰 성공이야, 관-13. …근데 관-07이 없으면, 2009년에 열일곱 살 한서진한테 심은 건 누구야.'], '수첩의 1장 쪽, 단서 "관-07 꿈"의 도장 글씨가 번진다. "관-1…"'] },
  E5: { name: '웃으며 온 사람', success: false, lines: ['해온은 문으로 걸어간다. 23시 59분, 복도 끝이 하얗게 번쩍인다.', '사후 기록: 의뢰 실패. 정해온, 관리국 도착. 관리번호 관-07.', ['반 관리관', '그날 온 사람 중에 웃으면서 들어온 건 걔 하나였어.']] },
};

export const ENDING_ORDER = ['E1', 'E0', 'E2', 'E3', 'E3b', 'E5', 'E4'];

export const LINES = {
  wrongLink: '연결이 맞지 않는다.',
};

export const COMPARE_LINE = ['반 관리관', '서류엔 마지막 밤만 남아. 그 앞에 누가 곁에 있었는지는 안 남고.'];

export const HINTS = {
  firstLife: '일단 한 인생을 끝까지 살아. 빨리감기 써도 돼.',
  connect: '수첩 봐. 이미 이을 수 있는 게 있어.',
  arch: '19살로 돌아가서 건축과로 가 봐. 해온이 그리는 도면이 이상해.',
  army: '19살로 돌아가서 입대해 봐. 측량하다가 뭘 봐.',
  work: '해솔의 수술 날, 누나는 어디 있었어? 현장으로 나간 가지를 끝까지 봐.',
  team: '세움건설 설계팀으로 간 가지를 봐. 3층 도면이랑, 해솔의 서랍.',
  teamEnd: '설계팀 가지를 끝까지 가 봐. 0시에 누가 기다려.',
  unlockStay: '검은 가지 봤지. 해솔이 쪽지에 뭐라고 썼어? 그걸 23살 갈림길에 심어 봐.',
  stay: '되살린 가지, "곁에"로 살아 봐. 해솔이 꿈 얘기를 해.',
  unlockBusan: '26살의 검은 가지도 벗겨져. 해솔이 서랍에 숨긴 걸 심어 봐.',
  busan: '부산으로 간 가지를 끝까지 봐. 바다랑, 잠꼬대.',
  final: '그 목소리가 해온 게 아니라는 걸 해온이 안다면. 해솔이 곁에 있는 가지의, 고정점 바로 앞에서.',
  door: '문을 지워 보면 어때. 3층 도면을 26살 설계팀 가지에 심어서.',
  smile: '부산의 해온은 뭘 보고 싶을까. 해솔이 그린 걸 고정점 앞에 보여 줘 봐.',
  call: '설계팀 가지의 고정점 앞에, 0시에 해솔이 기다린 기록을 심어 봐.',
  alone: '부르는 목소리 얘기를, 해솔이 곁에 없는 해온한테 해 주면 어떻게 될까.',
  none: '의뢰서를 열아홉 살 해온한테 심어 봐. 결과는 장담 못 해.',
  done: '다 봤네. 3장 서류철은 아직 안 왔어.',
};

// ---------- 2장 묶음: 엔진(makeEngine)이 읽는 장 정보 ----------
export const CH2 = {
  id: 'ch2',
  number: 2,
  title: '관-07',
  birthYear: 1971,
  requires: 'ch1', // 1장을 깨야 열린다
  PROLOGUE, NODES, CHOICE_LABELS, STEPS, FLINCH_TEXT, PLANT_EFFECTS, CLUES, CLUE_ORDER, FRAGMENTS, TRUTH,
  ENDINGS, ENDING_ORDER, LINES, HINTS, COMPARE_LINE,
  nodeOrder: ['n19', 'n23', 'n26', 'n28'],
  pathKeys: ['youth', 'sol', 'crisis'],
  subKeys: { crisis: 'door' },
  subLabels: { door: '문 지움' },
  context(c) {
    return { ...c, held: c.sol === 'stay' && c.crisis === 'team' };
  },
  endingOf(life, { plantIs }) {
    const c = life.choices;
    if (c.youth === 'none') return 'E0';
    if (c.final === 'down') return 'E4';
    if (c.final === 'call') return 'E3';
    if (c.final === 'walk') return 'E5';
    if (c.final === 'up') return 'E1';
    if (plantIs(life, { node: 'n28', item: 'F4' })) return 'E3b';
    if (c.door === 'yes') return 'E2';
    return 'E1';
  },
  endingClue(life, ending) {
    return ending === 'E1' && life.choices.crisis === 'team' ? 'H' : null;
  },
  hint(state, { has, seen, unlocked }) {
    if (!has('R')) return 'arch';
    if (!has('M')) return 'army';
    if (!has('S') || !has('T')) return 'work';
    if (!has('Z') || !has('Y')) return 'team';
    if (!has('H')) return 'teamEnd';
    if (!unlocked('n23', 'stay')) return 'unlockStay';
    if (!has('V')) return 'stay';
    if (!unlocked('n26', 'busan')) return 'unlockBusan';
    if (!has('L') || !has('N')) return 'busan';
    if (!seen('E4')) return 'final';
    if (!has('I')) return 'door';
    if (!seen('E5')) return 'smile';
    if (!seen('E3')) return 'call';
    if (!seen('E3b')) return 'alone';
    if (!seen('E0')) return 'none';
    return null;
  },
};
