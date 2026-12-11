import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeEngine } from '../engine.js';
import { CH2, CLUES, CLUE_ORDER, FRAGMENTS, ENDINGS, ENDING_ORDER, STEPS, HINTS } from '../data2.js';

const G = makeEngine(CH2);

function live(state, start, prefix, plant, picks) {
  let s = G.startLife(state, { start, prefix, plant });
  for (let i = 0; i < 50; i++) {
    s = G.skip(s);
    const v = G.view(s);
    if (v.done) break;
    const want = picks[v.gate.key];
    const value = want !== undefined ? want : v.gate.options.find((o) => !o.locked).value;
    s = G.choose(s, value);
  }
  assert.ok(G.view(s).done, '인생이 끝까지 가야 함');
  return s;
}
const ending = (s) => G.currentLife(s).ending;
const start = () => G.finishPrologue(G.newState());

// 대본의 최단 경로(인생 5개)
function shortest() {
  let s = start();
  s = live(s, 'n19', {}, null, { youth: 'arch', sol: 'work', crisis: 'team', door: 'no' }); // R S T Z Y H
  s = live(s, 'n19', {}, null, { youth: 'army', sol: 'work', crisis: 'team', door: 'no' }); // M
  s = live(s, 'n23', { youth: 'arch' }, 'T', { sol: 'stay', crisis: 'team', door: 'no' }); // V K
  s = live(s, 'n26', { youth: 'arch', sol: 'stay' }, 'Y', { crisis: 'busan' }); // N L
  return s;
}

test('2장 데이터: 단서·조각·엔딩 목록이 서로 맞는다', () => {
  assert.deepEqual([...CLUE_ORDER].sort(), Object.keys(CLUES).sort());
  for (const f of Object.values(FRAGMENTS)) for (const c of f.clues) assert.ok(CLUES[c], c);
  assert.deepEqual([...ENDING_ORDER].sort(), Object.keys(ENDINGS).sort());
  const ids = STEPS.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length, '단계 id 중복');
  assert.deepEqual(start().clues, ['Q']);
});

test('지워진 가지: 처음엔 잠겨 있어 고를 수 없다', () => {
  let s = G.startLife(start(), {});
  s = G.skip(s);
  s = G.choose(s, 'arch');
  s = G.skip(s);
  const gate = G.view(s).gate;
  assert.equal(gate.key, 'sol');
  assert.ok(gate.options.find((o) => o.value === 'stay').locked);
  assert.throws(() => G.choose(s, 'stay'), /지워진 가지/);
  assert.deepEqual(G.erasedAt(s, 'n23'), [{ value: 'stay', label: '해솔 곁에 있는다', key: 'T', unlocked: false }]);
});

test('지워진 가지: 열쇠 단서를 그 갈림길에 심으면 칠이 벗겨지고 계속 열려 있다', () => {
  let s = live(start(), 'n19', {}, null, { youth: 'arch', sol: 'work', crisis: 'team', door: 'no' });
  assert.ok(s.clues.includes('T'));
  s = live(s, 'n23', { youth: 'arch' }, 'T', { sol: 'stay', crisis: 'team', door: 'no' });
  assert.ok(s.clues.includes('K'), '말소 도장');
  assert.ok(s.clues.includes('V'));
  assert.equal(G.erasedAt(s, 'n23')[0].unlocked, true);
  // 다음 인생은 아무것도 안 심어도 곁에 가지를 고를 수 있다
  s = live(s, 'n19', {}, null, { youth: 'army', sol: 'stay', crisis: 'team', door: 'no' });
  assert.equal(G.currentLife(s).choices.sol, 'stay');
  // 26세 부산은 아직 잠김
  assert.equal(G.erasedAt(s, 'n26')[0].unlocked, false);
});

test('K(말소 도장)는 심을 수 없다', () => {
  const s = shortest();
  assert.ok(s.clues.includes('K'));
  assert.ok(!G.plantableItems(s).includes('K'));
});

test('대본의 최단 경로(인생 5개)로 2장을 깬다 (E4)', () => {
  let s = shortest();
  assert.equal(ending(s), 'E1', '부산 가지도 고정점');
  for (const id of ['R', 'M', 'V', 'L', 'W', 'H', 'K', 'T', 'Y']) assert.ok(s.clues.includes(id), id);
  let r = G.connect(s, ['R', 'M', 'V']);
  assert.equal(r.fragment, 'F1');
  r = G.connect(r.state, ['L', 'W', 'H']);
  assert.equal(r.fragment, 'F4');
  r = G.connect(r.state, ['K', 'T', 'Y']);
  assert.equal(r.fragment, 'F3');
  s = live(r.state, 'n28', { youth: 'arch', sol: 'stay', crisis: 'team', door: 'no' }, 'F4', { final: 'down' });
  assert.equal(ending(s), 'E4');
  assert.ok(G.chapterCleared(s));
  assert.equal(s.lives.length, 5);
});

test('나머지 엔딩: E0, E2, E3, E3b, E5', () => {
  let s = shortest();
  s = G.connect(s, ['L', 'W', 'H']).state;
  // E0: 의뢰서를 19살에
  s = live(s, 'n19', {}, 'Q', {});
  assert.equal(ending(s), 'E0');
  // E2: 3층 도면을 26살 설계팀에 → 문을 지운다
  s = live(s, 'n26', { youth: 'arch', sol: 'work' }, 'Z', { crisis: 'team', door: 'yes' });
  assert.equal(ending(s), 'E2');
  assert.ok(s.clues.includes('I'));
  assert.equal(G.connect(s, ['S', 'Z', 'I']).fragment, 'F2');
  // E3: 0시의 해솔을 설계팀 고정점 앞에
  s = live(s, 'n28', { youth: 'arch', sol: 'work', crisis: 'team', door: 'no' }, 'H', { final: 'call' });
  assert.equal(ending(s), 'E3');
  // E3b: 부르는 목소리를, 해솔이 곁에 없는 해온에게
  s = live(s, 'n28', { youth: 'arch', sol: 'work', crisis: 'team', door: 'no' }, 'F4', {});
  assert.equal(ending(s), 'E3b');
  // E5: 바다 그림을 부산 가지 고정점 앞에
  s = live(s, 'n28', { youth: 'arch', sol: 'stay', crisis: 'busan' }, 'N', { final: 'walk' });
  assert.equal(ending(s), 'E5');
});

test('효과 없는 데자뷔는 멈칫으로 끝난다', () => {
  let s = shortest();
  s = live(s, 'n23', { youth: 'arch' }, 'W', { sol: 'work', crisis: 'team', door: 'no' });
  assert.ok(G.runLife(G.currentLife(s)).steps.some((st) => st.type === 'flinch'));
  assert.equal(G.flinchText(G.currentLife(s)), CH2.FLINCH_TEXT['n23:*']);
  assert.equal(ending(s), 'E1');
});

test('모든 단서는 어떤 인생에서든 얻을 수 있다', () => {
  let s = shortest();
  s = live(s, 'n26', { youth: 'arch', sol: 'work' }, 'Z', { crisis: 'team', door: 'yes' });
  for (const id of CLUE_ORDER) assert.ok(s.clues.includes(id), '못 얻은 단서: ' + id);
});

test('나무: 19세 "아무것도 안 함"은 뿌리에 붙고, 문 지운 가지는 따로 표시된다', () => {
  let s = shortest();
  s = live(s, 'n19', {}, 'Q', {});
  s = live(s, 'n26', { youth: 'arch', sol: 'work' }, 'Z', { crisis: 'team', door: 'yes' });
  const tree = G.buildTree(s);
  assert.equal(tree.leaves.length, 1);
  const arch = tree.children.find((c) => c.via.v === 'arch');
  const work = arch.children.find((c) => c.via.v === 'work');
  assert.ok(work.children.some((c) => c.via.sub === 'door'));
});

test('2장 힌트: 고르는 열쇠는 모두 대사가 있다', () => {
  let s = start();
  const keys = new Set([G.hint(s)]);
  s = live(s, 'n19', {}, null, { youth: 'arch', sol: 'work', crisis: 'team', door: 'no' });
  keys.add(G.hint(s));
  s = live(s, 'n19', {}, null, { youth: 'army', sol: 'work', crisis: 'team', door: 'no' });
  assert.equal(G.hint(s), 'unlockStay');
  s = live(s, 'n23', { youth: 'arch' }, 'T', { sol: 'stay', crisis: 'team', door: 'no' });
  keys.add(G.hint(s));
  s = live(s, 'n26', { youth: 'arch', sol: 'stay' }, 'Y', { crisis: 'busan' });
  keys.add(G.hint(s));
  s = G.connect(s, ['R', 'M', 'V']).state;
  s = G.connect(s, ['L', 'W', 'H']).state;
  s = G.connect(s, ['K', 'T', 'Y']).state;
  assert.equal(G.hint(s), 'final');
  for (const k of ['arch', 'army', 'work', 'team', 'teamEnd', 'unlockStay', 'stay', 'unlockBusan', 'busan', 'final', 'door', 'smile', 'call', 'alone', 'none', 'done', 'firstLife', 'connect']) keys.add(k);
  for (const k of keys) assert.ok(HINTS[k], '대사 없음: ' + k);
});
