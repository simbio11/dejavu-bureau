// 게임 규칙. 화면과 저장은 app.js가 맡고, 여기는 상태만 다룬다(순수 함수).
import { STEPS, PLANT_EFFECTS, CLUES, FRAGMENTS, ENDINGS, ENDING_ORDER, NODES } from './data.js';

export const NODE_ORDER = ['n17', 'n24', 'n29', 'n34'];
const PATH_KEYS = ['major', 'jia', 'job'];

export function newState() {
  return { clues: [], fragments: [], endings: [], lives: [], current: null, plantsMade: 0, prologueSeen: false, lastLine: null };
}

const clone = (s) => JSON.parse(JSON.stringify(s));

function context(life) {
  const c = { ...life.choices };
  c.happy = c.major === 'eng' && c.jia === 'confess' && c.job === 'accept';
  return c;
}

export function matchCond(cond, ctx) {
  if (!cond) return true;
  return Object.entries(cond).every(([k, v]) => (Array.isArray(v) ? v.includes(ctx[k]) : ctx[k] === v));
}

const plantIs = (life, p) => !!life.plant && life.plant.node === p.node && life.plant.item === p.item;

export function plantEffective(life) {
  if (!life.plant) return false;
  const ctx = context(life);
  return PLANT_EFFECTS.some((e) => plantIs(life, e) && matchCond(e.cond, ctx));
}

function visible(step, life, ctx) {
  if (!matchCond(step.cond, ctx)) return false;
  if (step.plant && !plantIs(life, step.plant)) return false;
  if (step.plantOnly && !plantIs(life, step.plantOnly)) return false;
  if (step.type === 'flinch') return !!life.plant && life.plant.node === step.node && !plantEffective(life);
  return true;
}

export function gateOptions(step, life) {
  if (step.plantOptions && life.plant && life.plant.node === step.node && step.plantOptions[life.plant.item]) {
    return step.plantOptions[life.plant.item];
  }
  return step.options;
}

export function endingOf(life) {
  const c = life.choices;
  if (c.major === 'none') return 'E0';
  if (c.final === 'stay') return 'E4';
  if (c.final === 'call') return 'E3';
  if (c.final === 'cross') return 'E5';
  if (c.final === 'up') return 'E1';
  if (plantIs(life, { node: 'n34', item: 'F4' }) && c.jia === 'silent') return 'E3b';
  if (c.breaker === 'yes') return 'E2';
  return 'E1';
}

export function endingClue(life, ending) {
  if (ENDINGS[ending].clue) return ENDINGS[ending].clue;
  if (ending === 'E1' && life.choices.jia === 'confess') return 'B';
  return null;
}

// 한 인생의 단계를 처음부터 계산한다. 아직 안 고른 갈림길에서 멈춘다.
export function runLife(life) {
  const ctx = context(life);
  const steps = [];
  for (const step of STEPS) {
    if (!visible(step, life, ctx)) continue;
    if (step.type === 'gate') {
      const chosen = life.choices[step.key];
      if (chosen === undefined) return { steps, gate: { ...step, options: gateOptions(step, life) }, ending: null };
      const opt = gateOptions(step, life).find((o) => o.value === chosen);
      steps.push({ ...step, chosen, chosenLabel: opt ? opt.label : String(chosen) });
    } else {
      steps.push(step);
    }
  }
  const ending = endingOf(life);
  steps.push({ id: 'end_' + ending, type: 'ending', ending, clue: endingClue(life, ending) });
  return { steps, gate: null, ending };
}

function startIndex(steps, start) {
  const i = steps.findIndex((s) => s.node === start);
  return i < 0 ? 0 : i;
}

export function currentLife(state) {
  return state.lives.find((l) => l.id === state.current) || null;
}

// 화면에 보여 줄 현재 인생.
export function view(state) {
  const life = currentLife(state);
  if (!life) return null;
  const run = runLife(life);
  const from = startIndex(run.steps, life.start);
  const shownSteps = run.steps.slice(from, life.shown);
  const allShown = life.shown >= run.steps.length;
  return {
    life,
    steps: shownSteps,
    gate: allShown ? run.gate : null,
    canAdvance: !allShown,
    done: allShown && !run.gate,
  };
}

function addClue(state, id) {
  if (id && !state.clues.includes(id)) state.clues.push(id);
}

export function finishPrologue(state) {
  const s = clone(state);
  s.prologueSeen = true;
  addClue(s, 'Q');
  return s;
}

export function plantableItems(state) {
  const clues = state.clues.filter((id) => CLUES[id].plantable !== false);
  return [...clues, ...state.fragments];
}

export function itemName(id) {
  if (CLUES[id]) return CLUES[id].name;
  if (FRAGMENTS[id]) return '진실 조각 · ' + FRAGMENTS[id].name;
  return id;
}

// start: 다시 시작할 갈림길, prefix: 그 앞에서 이미 고른 것, plant: 심을 것(없으면 null)
export function startLife(state, { start = 'n17', prefix = {}, plant = null } = {}) {
  if (!NODES[start]) throw new Error('없는 갈림길: ' + start);
  const need = PATH_KEYS.slice(0, NODE_ORDER.indexOf(start));
  for (const k of need) if (prefix[k] === undefined) throw new Error('앞 선택이 비었음: ' + k);
  if (plant && !plantableItems(state).includes(plant)) throw new Error('심을 수 없는 것: ' + plant);
  const s = clone(state);
  const choices = {};
  for (const k of need) choices[k] = prefix[k];
  if (start === 'n34' && prefix.breaker === 'yes') choices.breaker = 'yes';
  const life = { id: 'L' + (s.lives.length + 1), start, choices, plant: plant ? { node: start, item: plant } : null, shown: 0, ending: null };
  life.shown = startIndex(runLife(life).steps, start);
  s.lives.push(life);
  s.current = life.id;
  s.lastLine = null;
  if (plant) {
    s.plantsMade += 1;
    if (s.plantsMade === 1) {
      addClue(s, 'K');
      s.lastLine = 'firstPlant';
    }
  }
  return s;
}

export function advance(state) {
  const s = clone(state);
  const life = currentLife(s);
  if (!life) return s;
  const run = runLife(life);
  if (life.shown >= run.steps.length) return s;
  const step = run.steps[life.shown];
  life.shown += 1;
  addClue(s, step.clue);
  if (step.type === 'ending') {
    life.ending = step.ending;
    if (!s.endings.includes(step.ending)) s.endings.push(step.ending);
  }
  return s;
}

export function choose(state, value) {
  const s = clone(state);
  const life = currentLife(s);
  if (!life) throw new Error('진행 중인 인생 없음');
  const run = runLife(life);
  if (!run.gate || life.shown < run.steps.length) throw new Error('지금은 고를 때가 아님');
  if (!run.gate.options.some((o) => o.value === value)) throw new Error('없는 선택: ' + value);
  life.choices[run.gate.key] = value;
  life.shown += 1; // 고른 갈림길도 지나온 단계로 친다
  return s;
}

// 빨리감기: 다음 갈림길이나 끝까지 넘긴다.
export function skip(state) {
  let s = state;
  for (let i = 0; i < 100; i++) {
    const v = view(s);
    if (!v || !v.canAdvance) break;
    s = advance(s);
  }
  return s;
}

export function connect(state, ids) {
  const set = [...new Set(ids)].sort();
  if (set.length !== 3 || !set.every((id) => state.clues.includes(id))) return { state, fragment: null };
  const hit = Object.entries(FRAGMENTS).find(([, f]) => [...f.clues].sort().join() === set.join());
  if (!hit) return { state, fragment: null };
  const [fid] = hit;
  if (state.fragments.includes(fid)) return { state, fragment: fid, already: true };
  const s = clone(state);
  s.fragments.push(fid);
  return { state: s, fragment: fid };
}

export function chapterCleared(state) {
  return state.endings.includes('E4');
}

// 나무: 지나온 인생들을 갈림길별로 묶는다.
export function buildTree(state) {
  const root = { node: 'n17', key: 'n17', prefix: {}, children: [], leaves: [] };
  const index = { n17: root };
  for (const life of state.lives) {
    const c = life.choices;
    let parent = root;
    if (c.major === 'none') {
      parent.leaves.push(life);
      continue;
    }
    const prefix = {};
    for (let i = 0; i < PATH_KEYS.length; i++) {
      const k = PATH_KEYS[i];
      if (c[k] === undefined) break;
      prefix[k] = c[k];
      const nextNode = NODE_ORDER[i + 1];
      let label = c[k];
      if (k === 'job' && c.breaker === 'yes') { prefix.breaker = 'yes'; label += '+brk'; }
      const key = parent.key + '|' + label;
      if (!index[key]) {
        index[key] = { node: nextNode, key, via: { k, v: c[k], breaker: k === 'job' && c.breaker === 'yes' }, prefix: { ...prefix }, children: [], leaves: [] };
        parent.children.push(index[key]);
      }
      parent = index[key];
    }
    parent.leaves.push(life);
  }
  return root;
}

// ---------- 나란히 보기 ----------
// 한 인생에서 플레이어가 본 장면을 나이별 한 줄로 줄인다.
export function lifeRows(life) {
  const run = runLife(life);
  const rows = {};
  for (const st of run.steps.slice(0, life.shown)) {
    let text = null;
    if (st.type === 'gate' && st.age) {
      const opt = gateOptions(st, life).find((o) => o.value === st.chosen);
      text = (opt && opt.brief) || st.chosenLabel;
    } else if (st.brief) {
      text = st.brief;
    }
    if (text) (rows[st.age] = rows[st.age] || []).push(text);
  }
  return { rows, ending: life.ending, plant: life.plant };
}

// 두 인생을 같은 나이끼리 맞춰 놓는다. same은 그 나이에 두 인생이 같았는지.
export function compareLives(a, b) {
  const ra = lifeRows(a);
  const rb = lifeRows(b);
  const ages = [...new Set([...Object.keys(ra.rows), ...Object.keys(rb.rows)].map(Number))].sort((x, y) => x - y);
  const rows = ages.map((age) => {
    const ta = ra.rows[age] || [];
    const tb = rb.rows[age] || [];
    return { age, a: ta, b: tb, same: ta.join('|') === tb.join('|') };
  });
  return { rows, a: ra, b: rb };
}

// ---------- 막힐 때 힌트 ----------
// 지금 상태에서 반 관리관이 할 한마디의 열쇠(data.js HINTS)를 고른다.
export function hint(state) {
  const has = (id) => state.clues.includes(id);
  const seen = (e) => state.endings.includes(e);
  if (!state.lives.some((l) => l.ending)) return 'firstLife';
  for (const [fid, f] of Object.entries(FRAGMENTS)) {
    if (!state.fragments.includes(fid) && f.clues.every(has)) return 'connect';
  }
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
  return ENDING_ORDER.every(seen) ? 'done' : 'none';
}
