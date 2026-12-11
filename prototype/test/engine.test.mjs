import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEngine } from '../engine.js';
import { CH1, CLUES, CLUE_ORDER, FRAGMENTS, ENDINGS, ENDING_ORDER, STEPS } from '../data.js';

const G = makeEngine(CH1);

// 인생 하나를 끝까지 산다. picks: { major, jia, job, breaker, final } 중 필요한 것
function live(state, start, prefix, plant, picks) {
  let s = G.startLife(state, { start, prefix, plant });
  for (let i = 0; i < 50; i++) {
    s = G.skip(s);
    const v = G.view(s);
    if (v.done) break;
    const want = picks[v.gate.key];
    const value = want !== undefined ? want : v.gate.options[0].value;
    s = G.choose(s, value);
  }
  assert.ok(G.view(s).done, '인생이 끝까지 가야 함');
  return s;
}
const ending = (s) => G.currentLife(s).ending;
const start = () => G.finishPrologue(G.newState());

test('데이터: 단서·조각·엔딩 목록이 서로 맞는다', () => {
  assert.equal(CLUE_ORDER.length, 14);
  assert.deepEqual([...CLUE_ORDER].sort(), Object.keys(CLUES).sort());
  for (const f of Object.values(FRAGMENTS)) for (const c of f.clues) assert.ok(CLUES[c], c);
  assert.deepEqual([...ENDING_ORDER].sort(), Object.keys(ENDINGS).sort());
  const ids = STEPS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, '단계 id 중복');
});

test('프롤로그를 보면 의뢰서(Q)를 얻는다', () => {
  assert.deepEqual(start().clues, ['Q']);
});

test('기본 인생은 고정점(E1)으로 끝나고, 고백 가지면 지아의 목격(B)을 얻는다', () => {
  let s = live(start(), 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  assert.equal(ending(s), 'E1');
  for (const c of ['C', 'D', 'H', 'L', 'N', 'B']) assert.ok(s.clues.includes(c), c);
  s = live(s, 'n17', {}, null, { major: 'art', jia: 'silent', job: 'decline' });
  assert.equal(ending(s), 'E1');
  for (const c of ['J', 'E', 'F', 'A']) assert.ok(s.clues.includes(c), c);
  assert.ok(!s.clues.includes('G'), '미대 가지엔 도윤이 없다');
});

test('갈림길 전에는 고를 수 없고, 없는 선택지도 못 고른다', () => {
  let s = G.startLife(start());
  assert.throws(() => G.choose(s, 'art'));
  s = G.skip(s);
  assert.equal(G.view(s).gate.key, 'major');
  assert.throws(() => G.choose(s, 'none'));
});

test('대본 8장의 최단 경로로 1장을 깬다 (E4)', () => {
  let s = live(start(), 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  s = live(s, 'n17', {}, null, { major: 'art', jia: 'silent', job: 'decline' });

  let r = G.connect(s, ['A', 'B', 'C']); assert.equal(r.fragment, 'F1'); s = r.state;
  r = G.connect(s, ['F', 'E', 'D']); assert.equal(r.fragment, 'F2'); s = r.state;

  // 29 갈림길에서 화재 조사 결과를 심고 수락 → 불 없는 세상
  s = live(s, 'n29', { major: 'art', jia: 'silent' }, 'A', { job: 'accept', breaker: 'yes' });
  assert.equal(ending(s), 'E2');
  assert.ok(s.clues.includes('I') && s.clues.includes('K'));
  assert.equal(s.lastLine, 'firstPlant');

  r = G.connect(s, ['J', 'K', 'L']); assert.equal(r.fragment, 'F4'); s = r.state;
  assert.ok(!G.chapterCleared(s));

  // 행복한 가지의 고정점 앞에 진실 조각 4를 심는다
  s = live(s, 'n34', { major: 'eng', jia: 'confess', job: 'accept' }, 'F4', { final: 'stay' });
  assert.equal(ending(s), 'E4');
  assert.ok(G.chapterCleared(s));
});

test('조각 3은 공대·거절 가지와 데자뷔 실험이 있어야 열린다', () => {
  let s = live(start(), 'n17', {}, null, { major: 'eng', jia: 'silent', job: 'decline' });
  assert.ok(s.clues.includes('G'));
  s = live(s, 'n29', { major: 'eng', jia: 'silent' }, 'C', { job: 'accept' }); // 효과 없는 데자뷔
  assert.equal(ending(s), 'E1');
  assert.ok(G.view(s).steps.some((st) => st.type === 'flinch'), '멈칫 장면이 나와야 함');
  assert.equal(G.connect(s, ['G', 'H', 'I']).fragment, null, 'I가 아직 없음');
  s = live(s, 'n29', { major: 'eng', jia: 'silent' }, 'A', { job: 'accept', breaker: 'yes' });
  assert.equal(G.connect(s, ['G', 'H', 'I']).fragment, 'F3');
});

test('잘못 짝지은 단서는 조각이 되지 않는다', () => {
  let s = live(start(), 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  assert.equal(G.connect(s, ['C', 'D', 'H']).fragment, null);
  assert.equal(G.connect(s, ['C', 'D']).fragment, null);
  assert.equal(G.connect(s, ['A', 'B', 'C']).fragment, null, '갖지 않은 단서는 못 씀');
});

test('나머지 엔딩: E0, E3, E3b, E5 와 효과 없는 B', () => {
  let s = live(start(), 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  s = live(s, 'n17', {}, 'Q', { major: 'none' });
  assert.equal(ending(s), 'E0');
  assert.equal(G.currentLife(s).choices.jia, undefined, '못 고른 인생엔 24 갈림길이 없다');

  s = live(s, 'n34', { major: 'eng', jia: 'confess', job: 'accept' }, 'B', { final: 'call' });
  assert.equal(ending(s), 'E3');

  s = live(s, 'n17', {}, null, { major: 'art', jia: 'silent', job: 'decline' });
  s = live(s, 'n34', { major: 'art', jia: 'silent', job: 'decline' }, 'N', { final: 'cross' });
  assert.equal(ending(s), 'E5');

  s = live(s, 'n34', { major: 'art', jia: 'silent', job: 'decline' }, 'B', {});
  assert.equal(ending(s), 'E1', '침묵 가지엔 지아가 없다');

  // 조각 4를 침묵 가지에 심으면 멈칫하지만 못 버틴다
  s = live(s, 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'decline' });
  s = live(s, 'n29', { major: 'art', jia: 'silent' }, 'A', { job: 'accept', breaker: 'yes' });
  s = G.connect(s, ['J', 'K', 'L']).state;
  assert.ok(s.fragments.includes('F4'));
  s = live(s, 'n34', { major: 'art', jia: 'silent', job: 'decline' }, 'F4', {});
  assert.equal(ending(s), 'E3b');
});

test('모든 단서는 어떤 인생에서든 얻을 수 있다', () => {
  let s = start();
  for (const major of ['art', 'eng']) for (const jia of ['confess', 'silent']) for (const job of ['accept', 'decline']) {
    s = live(s, 'n17', {}, null, { major, jia, job });
  }
  s = live(s, 'n29', { major: 'art', jia: 'silent' }, 'A', { job: 'accept', breaker: 'yes' });
  assert.deepEqual([...s.clues].sort(), [...CLUE_ORDER].sort());
});

test('데자뷔 규칙: 갖지 않은 것, 관-13, 안 열린 조각은 못 심는다', () => {
  const s = start();
  assert.throws(() => G.startLife(s, { plant: 'A' }));
  assert.throws(() => G.startLife(s, { plant: 'F4' }));
  const t = live(s, 'n17', {}, 'Q', { major: 'none' });
  assert.ok(t.clues.includes('K'));
  assert.ok(!G.plantableItems(t).includes('K'));
  assert.throws(() => G.startLife(t, { start: 'n29', prefix: { major: 'art' } }), '앞 선택이 다 있어야 함');
});

test('되감은 인생은 그 갈림길부터 보여 준다', () => {
  let s = live(start(), 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  s = G.startLife(s, { start: 'n29', prefix: { major: 'eng', jia: 'confess' } });
  s = G.advance(s);
  const v = G.view(s);
  assert.equal(v.steps[0].id, 'c29_0e');
});

test('나무: 갈림길별로 묶이고 차단기 가지는 따로 표시된다', () => {
  let s = live(start(), 'n17', {}, null, { major: 'art', jia: 'silent', job: 'decline' });
  s = live(s, 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  s = live(s, 'n29', { major: 'eng', jia: 'confess' }, 'A', { job: 'accept', breaker: 'yes' });
  const tree = G.buildTree(s);
  assert.equal(tree.children.length, 2);
  const eng = tree.children.find((c) => c.via.v === 'eng');
  const n29 = eng.children[0].children;
  assert.equal(eng.children[0].node, 'n29');
  assert.equal(n29.length, 2, '수락, 수락+차단기');
  assert.ok(n29.some((c) => c.via.sub === 'breaker'));
  assert.equal(n29[0].node, 'n34');
});

test('나란히 보기: 같은 나이끼리 맞추고 다른 줄을 표시한다', () => {
  let s = live(start(), 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  s = live(s, 'n17', {}, null, { major: 'art', jia: 'silent', job: 'decline' });
  const [a, b] = s.lives;
  const cmp = G.compareLives(a, b);
  const at = (age) => cmp.rows.find((r) => r.age === age);
  assert.deepEqual(at(17).a, ['이과 공대반']);
  assert.deepEqual(at(17).b, ['미대 화실', '꿈속 도장 관-07']);
  assert.equal(at(17).same, false);
  assert.deepEqual(at(29).a, ['세움전자로 이직', '생일 밤 화재, 구조됨']);
  assert.deepEqual(at(34).a, ['지아·도윤과 생일 저녁']);
  assert.equal(cmp.a.ending, 'E1');
  assert.equal(cmp.b.ending, 'E1');
  const ages = cmp.rows.map((r) => r.age);
  assert.deepEqual(ages, [...ages].sort((x, y) => x - y), '나이 순');
  // 같은 인생끼리는 모든 줄이 같다
  assert.ok(G.compareLives(a, a).rows.every((r) => r.same));
});

test('나란히 보기: 진행 중인 인생은 본 데까지만 줄인다', () => {
  let s = G.startLife(start());
  s = G.skip(s);
  s = G.choose(s, 'art');
  const rows = G.lifeRows(G.currentLife(s)).rows;
  assert.deepEqual(Object.keys(rows).map(Number), [17]);
  assert.deepEqual(rows[17], ['미대 화실']);
});

test('힌트: 진행에 맞춰 반 관리관의 한마디가 바뀐다', () => {
  let s = start();
  assert.equal(G.hint(s), 'firstLife');
  s = live(s, 'n17', {}, null, { major: 'eng', jia: 'confess', job: 'accept' });
  assert.equal(G.hint(s), 'art');
  s = live(s, 'n17', {}, null, { major: 'art', jia: 'silent', job: 'decline' });
  assert.equal(G.hint(s), 'connect', 'A·B·C를 이미 가짐');
  s = G.connect(s, ['A', 'B', 'C']).state;
  s = G.connect(s, ['D', 'E', 'F']).state;
  assert.equal(G.hint(s), 'doyun');
  s = live(s, 'n29', { major: 'eng', jia: 'confess' }, null, { job: 'decline' });
  assert.equal(G.hint(s), 'plant');
  s = live(s, 'n29', { major: 'eng', jia: 'confess' }, 'A', { job: 'accept', breaker: 'yes' });
  assert.equal(ending(s), 'E2');
  assert.equal(G.hint(s), 'connect', 'G·H·I와 J·K·L');
  s = G.connect(s, ['G', 'H', 'I']).state;
  s = G.connect(s, ['J', 'K', 'L']).state;
  assert.equal(G.hint(s), 'final');
  s = live(s, 'n34', { major: 'eng', jia: 'confess', job: 'accept' }, 'F4', { final: 'stay' });
  assert.equal(ending(s), 'E4');
  assert.equal(G.hint(s), 'lonely', 'N은 첫 인생에서 이미 봄');
});

test('힌트: 고르는 열쇠는 모두 대사가 있고, 다 보면 done', async () => {
  const { HINTS } = await import('../data.js');
  const full = { ...G.newState(), prologueSeen: true, clues: [...CLUE_ORDER], fragments: Object.keys(FRAGMENTS), plantsMade: 3, lives: [{ ending: 'E1' }] };
  const cases = [];
  for (let i = 0; i <= ENDING_ORDER.length; i++) {
    const endings = ['E1', 'E2', 'E4', 'E5', 'E3', 'E3b', 'E0'].slice(0, i);
    cases.push({ ...full, endings });
    cases.push({ ...full, endings, clues: full.clues.filter((c) => c !== 'N') });
  }
  for (const missing of CLUE_ORDER) cases.push({ ...full, endings: [], fragments: [], clues: full.clues.filter((c) => c !== missing) });
  cases.push({ ...full, endings: [], fragments: [], plantsMade: 0, clues: full.clues.filter((c) => c !== 'I' && c !== 'K') });
  cases.push(G.finishPrologue(G.newState()));
  const keys = new Set(cases.map((c) => G.hint(c)));
  for (const k of keys) assert.ok(HINTS[k], '대사 없음: ' + k);
  assert.equal(G.hint({ ...full, endings: [...ENDING_ORDER] }), 'done');
});

test('오프라인 목록: sw.js가 받아 두는 파일이 모두 있다', async () => {
  const { readFile, access } = await import('node:fs/promises');
  const src = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const files = [...src.matchAll(/'\.\/([^']*)'/g)].map((m) => m[1]).filter(Boolean);
  assert.ok(files.length >= 8);
  for (const f of files) await access(new URL('../' + f, import.meta.url));
  const manifest = JSON.parse(await readFile(new URL('../manifest.webmanifest', import.meta.url), 'utf8'));
  for (const i of manifest.icons) assert.ok(files.includes(i.src), '오프라인 목록에 없는 아이콘: ' + i.src);
});
