// 화면. 규칙은 engine.js, 대본은 data.js.
import * as G from './engine.js';
import { PROLOGUE, NODES, CHOICE_LABELS, CLUES, CLUE_ORDER, FRAGMENTS, ENDINGS, ENDING_ORDER, FLINCH_TEXT, TRUTH, LINES, HINTS, COMPARE_LINE } from './data.js';

const KEY = 'dejavu-bureau-ch1-v1';
let state = load();
let tab = 'life';
let prologueAt = 0;
let picked = [];
let noteMsg = '';
let resetArmed = false;
let cmpPick = []; // 나란히 볼 인생 id 두 개
let hintShown = false;

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* 저장이 깨졌으면 새로 시작 */ }
  return G.newState();
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 저장 못 해도 진행 */ }
}
function set(next) { state = next; hintShown = false; save(); render(); }

// 작은 DOM 도우미
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
  return el;
}
function lines(arr) {
  return arr.map((l) => (Array.isArray(l) ? h('p', { class: 'say' }, h('b', {}, l[0]), l[1]) : h('p', {}, l)));
}
const panel = document.getElementById('panel');

function render() {
  const s = state;
  const stats = document.getElementById('stats');
  stats.replaceChildren(
    G.chapterCleared(s) ? h('div', { class: 'clear' }, '1장 클리어') : null,
    h('div', {}, `단서 ${s.clues.length}/${CLUE_ORDER.length} · 조각 ${s.fragments.length}/4`),
  );
  for (const b of document.querySelectorAll('#tabs button')) b.classList.toggle('on', b.dataset.tab === tab);
  panel.replaceChildren(...(tab === 'life' ? lifeView() : tab === 'tree' ? treeView() : noteView()));
}

// ---------- 인생 ----------
function lifeView() {
  const s = state;
  if (!s.prologueSeen) {
    const shown = PROLOGUE.slice(0, prologueAt + 1);
    const last = prologueAt >= PROLOGUE.length - 1;
    return [
      ...shown.map((p) => h('div', { class: 'card bureau' }, lines(p.lines), p.clue ? h('div', { class: 'got' }, `단서 획득 · ${CLUES[p.clue].name}`) : null)),
      h('div', { class: 'actions' },
        h('button', { class: 'btn', onclick: () => {
          if (!last) { prologueAt += 1; render(); scrollDown(); return; }
          set(G.startLife(G.finishPrologue(s)));
        } }, last ? '첫 인생 열기 ▸' : '다음 ▸')),
    ];
  }
  const v = G.view(s);
  if (!v) {
    return [h('div', { class: 'card bureau' }, lines([['반 관리관', '서류철은 그대로야. 나무에서 아무 갈림길이나 골라.']])),
      h('div', { class: 'actions' }, h('button', { class: 'btn', onclick: () => openRewind({ node: 'n17', prefix: {} }) }, '17세부터 새 인생 ▸'))];
  }
  const out = [];
  const life = v.life;
  if (life.plant) out.push(h('div', { class: 'planted' }, `심은 데자뷔 · ${G.itemName(life.plant.item)} (${NODES[life.plant.node].label})`));
  if (s.lastLine === 'firstPlant') out.push(h('div', { class: 'card bureau' }, lines([LINES.firstPlant]), h('div', { class: 'got' }, `단서 획득 · ${CLUES.K.name}`)));
  if (life.start !== 'n17') out.push(h('p', { class: 'hint' }, `${NODES[life.start].label}로 되감아 새 가지를 쳤다. ${pathText(life.choices)}`));
  for (const st of v.steps) out.push(stepCard(st, life));
  if (v.gate) {
    out.push(h('div', { class: 'card' }, lines(v.gate.lines)));
    out.push(h('div', { class: 'actions' }, v.gate.options.map((o) => h('button', { class: 'btn', onclick: () => { set(G.choose(state, o.value)); set(G.advance(state)); scrollDown(); } }, o.label))));
  } else if (v.canAdvance) {
    out.push(h('div', { class: 'row actions' },
      h('button', { class: 'btn', onclick: () => { set(G.advance(state)); scrollDown(); } }, '다음 ▸'),
      h('button', { class: 'btn ghost', onclick: () => { set(G.skip(state)); scrollDown(); } }, '빨리감기 ⏩')));
  } else {
    out.push(h('div', { class: 'row actions' },
      h('button', { class: 'btn', onclick: () => { tab = 'tree'; render(); window.scrollTo(0, 0); } }, '나무로'),
      h('button', { class: 'btn ghost', onclick: () => { tab = 'note'; render(); window.scrollTo(0, 0); } }, '수첩으로')));
  }
  return out;
}

function stepCard(st, life) {
  if (st.type === 'flinch') {
    const t = FLINCH_TEXT[`${life.plant.node}:${life.plant.item}`] || FLINCH_TEXT.default;
    return h('div', { class: 'card flinch' }, h('p', {}, t));
  }
  if (st.type === 'ending') {
    const e = ENDINGS[st.ending];
    return h('div', { class: 'card ending' },
      h('h3', {}, e.name, h('span', { class: 'tag ' + (e.success ? 'ok' : 'fail') }, e.success ? '의뢰 성공' : '의뢰 실패')),
      lines(e.lines),
      st.clue ? h('div', { class: 'got' }, `단서 획득 · ${CLUES[st.clue].name}`) : null);
  }
  return h('div', { class: 'card' },
    st.year ? h('div', { class: 'year' }, `${st.year} · ${st.year - 1992}세`) : null,
    lines(st.lines),
    st.type === 'gate' ? h('div', { class: 'chosen' }, st.chosenLabel) : null,
    st.clue ? h('div', { class: 'got' }, `단서 획득 · ${CLUES[st.clue].name}`) : null);
}

function pathText(c) {
  const parts = [];
  for (const k of ['major', 'jia', 'job']) if (c[k] !== undefined) parts.push(CHOICE_LABELS[k][c[k]]);
  if (c.breaker === 'yes') parts.push('차단기');
  return parts.join(' · ');
}

function scrollDown() { requestAnimationFrame(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })); }

// ---------- 나무 ----------
function treeView() {
  const s = state;
  if (!s.prologueSeen) return [h('p', { class: 'hint' }, '인생 탭에서 프롤로그를 먼저 보세요.')];
  const root = G.buildTree(s);
  return [
    h('p', { class: 'hint' }, '갈림길의 "여기서 다시"를 누르면 그 지점으로 되감아 새 가지를 친다. 이때 데자뷔를 하나 심을 수 있다. 끝난 인생을 누르면 다시 읽는다.'),
    hintBox(),
    h('ul', { class: 'tree' }, treeNode(root)),
    ...compareView(),
  ];
}

// ---------- 막힐 때 ----------
function hintBox() {
  if (!hintShown) {
    return h('div', { class: 'actions' }, h('button', { class: 'btn ghost small', onclick: () => { hintShown = true; render(); } }, '막혔다 · 반 관리관에게 묻기'));
  }
  return h('div', { class: 'card bureau' }, lines([['반 관리관', HINTS[G.hint(state)]]]),
    h('button', { class: 'btn ghost small', onclick: () => { hintShown = false; render(); } }, '접기'));
}

// ---------- 나란히 보기 ----------
function compareView() {
  const done = state.lives.filter((l) => l.ending);
  const out = [h('h2', {}, '나란히 보기')];
  if (done.length < 2) {
    out.push(h('p', { class: 'hint' }, '끝난 인생이 두 개 이상이면, 둘을 골라 같은 나이끼리 비교할 수 있다.'));
    return out;
  }
  cmpPick = cmpPick.filter((id) => done.some((l) => l.id === id));
  out.push(h('p', { class: 'hint' }, '끝난 인생 두 개를 고르면 같은 나이끼리 맞춰 놓는다. 다른 줄은 밝게 보인다.'));
  out.push(h('div', { class: 'picks' }, done.map((l) => h('button', {
    class: 'pick' + (cmpPick.includes(l.id) ? ' sel' : ''),
    onclick: () => {
      cmpPick = cmpPick.includes(l.id) ? cmpPick.filter((x) => x !== l.id) : [...cmpPick.slice(-1), l.id];
      render();
    },
  }, `${l.id} · ${ENDINGS[l.ending].name}`))));
  if (cmpPick.length !== 2) return out;
  const [a, b] = cmpPick.map((id) => state.lives.find((l) => l.id === id));
  const cmp = G.compareLives(a, b);
  const cell = (arr) => h('div', { class: 'c' }, arr.length ? arr.map((t) => h('div', {}, t)) : h('span', { class: 'dim' }, '—'));
  const plantText = (p) => (p ? `✦ ${G.itemName(p.item)} · ${NODES[p.node].age}세` : '—');
  const grid = h('div', { class: 'cmp' },
    h('div', { class: 'r head' }, h('div', { class: 'age' }, ''), h('div', { class: 'c' }, a.id), h('div', { class: 'c' }, b.id)),
    (a.plant || b.plant) ? h('div', { class: 'r diff' }, h('div', { class: 'age' }, '심음'), h('div', { class: 'c' }, plantText(a.plant)), h('div', { class: 'c' }, plantText(b.plant))) : null,
    cmp.rows.map((r) => h('div', { class: 'r' + (r.same ? '' : ' diff') }, h('div', { class: 'age' }, `${r.age}세`), cell(r.a), cell(r.b))),
    h('div', { class: 'r end' + (a.ending === b.ending ? '' : ' diff') }, h('div', { class: 'age' }, '끝'),
      h('div', { class: 'c' }, ENDINGS[a.ending].name), h('div', { class: 'c' }, ENDINGS[b.ending].name)));
  out.push(grid);
  if (a.ending === b.ending && ENDINGS[a.ending].success === false) out.push(h('div', { class: 'card bureau' }, lines([COMPARE_LINE])));
  return out;
}

function treeNode(n) {
  const kids = [];
  const via = n.via ? h('span', { class: 'via' }, CHOICE_LABELS[n.via.k][n.via.v] + (n.via.breaker ? '·차단기' : '')) : null;
  kids.push(h('div', { class: 'thead' },
    h('span', {}, via, NODES[n.node].label),
    h('button', { class: 'btn ghost small', onclick: () => openRewind({ node: n.node, prefix: n.prefix }) }, '여기서 다시')));
  for (const l of n.leaves) kids.push(leafRow(l));
  if (n.children.length) kids.push(h('ul', { class: 'tree' }, n.children.map(treeNode)));
  return h('li', { class: 'tnode' }, kids);
}

function leafRow(life) {
  const name = life.ending ? `${life.choices.major === 'none' ? '못 고름 · ' : ''}${ENDINGS[life.ending].name}` : '진행 중';
  return h('button', { class: 'leaf' + (life.id === state.current ? ' cur' : ''), onclick: () => { set({ ...state, current: life.id, lastLine: null }); tab = 'life'; render(); } },
    h('span', {}, `${life.id} · ${name}`),
    life.plant ? h('span', { class: 'pl' }, `✦ ${G.itemName(life.plant.item)}`) : null);
}

function openRewind({ node, prefix }) {
  const sheet = document.getElementById('sheet');
  const items = G.plantableItems(state);
  let choice = '';
  const opts = [h('label', { class: 'opt' }, h('input', { type: 'radio', name: 'plant', value: '', checked: true, onchange: () => { choice = ''; } }), h('span', {}, '심지 않는다'))];
  for (const id of items) {
    const desc = CLUES[id] ? CLUES[id].text : FRAGMENTS[id].text;
    opts.push(h('label', { class: 'opt' },
      h('input', { type: 'radio', name: 'plant', value: id, onchange: () => { choice = id; } }),
      h('span', {}, G.itemName(id), h('small', {}, desc))));
  }
  const prefixText = pathText(prefix);
  sheet.replaceChildren(h('div', { class: 'inner' },
    h('h3', {}, `${NODES[node].label}에서 새 가지`),
    h('p', { class: 'hint' }, (prefixText ? `지나온 길: ${prefixText}. ` : '') + '데자뷔는 한 가지에 하나만 심을 수 있다.'),
    h('div', { class: 'opts' }, opts),
    h('div', { class: 'row' },
      h('button', { class: 'btn ghost', onclick: () => sheet.close() }, '닫기'),
      h('button', { class: 'btn', onclick: () => {
        sheet.close();
        tab = 'life';
        set(G.advance(G.startLife(state, { start: node, prefix, plant: choice || null })));
        window.scrollTo(0, 0);
      } }, '가지 치기'))));
  sheet.showModal();
}

// ---------- 수첩 ----------
function noteView() {
  const s = state;
  const out = [hintBox(), h('h2', {}, `단서 (${s.clues.length}/${CLUE_ORDER.length}) · 3개를 골라 잇기`)];
  const clueBtns = CLUE_ORDER.filter((id) => s.clues.includes(id)).map((id) => h('button', {
    class: 'clue' + (picked.includes(id) ? ' sel' : ''),
    onclick: () => {
      picked = picked.includes(id) ? picked.filter((x) => x !== id) : picked.length < 3 ? [...picked, id] : picked;
      noteMsg = '';
      render();
    },
  }, h('span', { class: 'id' }, id), h('b', {}, CLUES[id].name), h('span', {}, CLUES[id].text)));
  out.push(h('div', { class: 'clues' }, clueBtns));
  out.push(h('div', { class: 'msg' }, noteMsg));
  out.push(h('div', { class: 'actions' }, h('button', {
    class: 'btn', disabled: picked.length !== 3,
    onclick: () => {
      const r = G.connect(state, picked);
      noteMsg = r.fragment ? (r.already ? `이미 연 조각이다 · ${FRAGMENTS[r.fragment].name}` : `진실 조각이 열렸다 · ${FRAGMENTS[r.fragment].name}`) : LINES.wrongLink;
      picked = [];
      set(r.state);
    },
  }, `잇기 (${picked.length}/3)`)));

  out.push(h('h2', {}, `진실 조각 (${s.fragments.length}/4)`));
  for (const [id, f] of Object.entries(FRAGMENTS)) {
    const on = s.fragments.includes(id);
    out.push(h('div', { class: 'frag ' + (on ? 'on' : 'off') }, on ? [h('b', {}, f.name), h('div', {}, f.text)] : `조각 ${id.slice(1)} · ???`));
  }
  if (s.fragments.length === 4) out.push(h('h2', {}, '1장의 진실'), h('div', { class: 'truth' }, TRUTH));

  out.push(h('h2', {}, `엔딩 (${s.endings.length}/${ENDING_ORDER.length})`));
  out.push(h('div', { class: 'endings' }, ENDING_ORDER.map((id) => h('span', { class: s.endings.includes(id) ? 'seen' : '' }, s.endings.includes(id) ? ENDINGS[id].name : '???'))));

  out.push(h('h2', {}, '기록'));
  out.push(h('button', { class: 'btn ghost small', onclick: () => {
    // 확인 창은 일부 화면에서 막혀 있어, 두 번 누르게 한다
    if (!resetArmed) { resetArmed = true; render(); return; }
    resetArmed = false; prologueAt = 0; picked = []; noteMsg = ''; cmpPick = [];
    set(G.newState());
    tab = 'life'; render();
  } }, resetArmed ? '한 번 더 누르면 나무와 수첩이 모두 지워진다' : '처음부터 다시'));
  return out;
}

document.getElementById('tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  tab = b.dataset.tab;
  resetArmed = false;
  render();
  window.scrollTo(0, 0);
});

render();

// 폰 홈 화면에 설치했을 때 오프라인으로도 돌게 한다. 막힌 곳(일부 미리보기 화면 등)에서는 조용히 건너뛴다.
try {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
} catch (e) { /* 설치 기능 없이도 게임은 돈다 */ }
