// 게임 규칙. 화면과 저장은 app.js가 맡고, 여기는 상태만 다룬다(순수 함수).
// 장마다 다른 것(갈림길 이름, 엔딩 판정, 힌트)은 장 데이터(data.js의 CH1, data2.js의 CH2)에 있고,
// makeEngine(장)이 그 장에 맞는 규칙 함수들을 만들어 준다.

const clone = (s) => JSON.parse(JSON.stringify(s));

export function matchCond(cond, ctx) {
  if (!cond) return true;
  return Object.entries(cond).every(([k, v]) => (Array.isArray(v) ? v.includes(ctx[k]) : ctx[k] === v));
}

export function makeEngine(ch) {
  const { STEPS, PLANT_EFFECTS, CLUES, FRAGMENTS, ENDINGS, ENDING_ORDER, NODES, PROLOGUE, FLINCH_TEXT } = ch;
  const NODE_ORDER = ch.nodeOrder;
  const PATH_KEYS = ch.pathKeys;
  const SUB_KEYS = ch.subKeys || {}; // 갈림길 뒤에 붙는 작은 갈림길 (예: 1장 job → breaker)
  const FIRST = PATH_KEYS[0];

  function newState() {
    return { clues: [], fragments: [], endings: [], lives: [], current: null, plantsMade: 0, prologueSeen: false, lastLine: null, unlocked: [] };
  }

  function context(life) {
    return ch.context ? ch.context({ ...life.choices }) : { ...life.choices };
  }

  const plantIs = (life, p) => !!life.plant && life.plant.node === p.node && life.plant.item === p.item;

  function plantEffective(life) {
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

  // 지워진 가지: erased에 열쇠 단서가 적힌 선택지는, 이 인생에서 되살리지 않았으면 잠겨 있다.
  const unlockId = (node, value) => `${node}:${value}`;

  function gateOptions(step, life) {
    let opts = step.options;
    if (step.plantOptions && life.plant && life.plant.node === step.node && step.plantOptions[life.plant.item]) {
      opts = step.plantOptions[life.plant.item];
    }
    const open = life.unlocks || [];
    return opts.map((o) => (o.erased && !open.includes(unlockId(step.node, o.value)) ? { ...o, locked: true } : o));
  }

  function endingOf(life) {
    return ch.endingOf(life, { plantIs });
  }

  function endingClue(life, ending) {
    if (ENDINGS[ending].clue) return ENDINGS[ending].clue;
    return ch.endingClue ? ch.endingClue(life, ending) : null;
  }

  // 한 인생의 단계를 처음부터 계산한다. 아직 안 고른 갈림길에서 멈춘다.
  function runLife(life) {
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

  function currentLife(state) {
    return state.lives.find((l) => l.id === state.current) || null;
  }

  // 화면에 보여 줄 현재 인생.
  function view(state) {
    const life = currentLife(state);
    if (!life) return null;
    const run = runLife(life);
    const from = startIndex(run.steps, life.start);
    const shownSteps = run.steps.slice(from, life.shown);
    const allShown = life.shown >= run.steps.length;
    return { life, steps: shownSteps, gate: allShown ? run.gate : null, canAdvance: !allShown, done: allShown && !run.gate };
  }

  function addClue(state, id) {
    if (id && !state.clues.includes(id)) state.clues.push(id);
  }

  function finishPrologue(state) {
    const s = clone(state);
    s.prologueSeen = true;
    for (const p of PROLOGUE) addClue(s, p.clue);
    return s;
  }

  function plantableItems(state) {
    const clues = state.clues.filter((id) => CLUES[id].plantable !== false);
    return [...clues, ...state.fragments];
  }

  function itemName(id) {
    if (CLUES[id]) return CLUES[id].name;
    if (FRAGMENTS[id]) return '진실 조각 · ' + FRAGMENTS[id].name;
    return id;
  }

  function flinchText(life) {
    const p = life.plant;
    return FLINCH_TEXT[`${p.node}:${p.item}`] || FLINCH_TEXT[`${p.node}:*`] || FLINCH_TEXT.default;
  }

  // 갈림길에 있는 지워진 가지들과, 되살렸는지 여부
  function erasedAt(state, node) {
    const out = [];
    for (const st of STEPS) {
      if (st.type !== 'gate' || st.node !== node) continue;
      for (const o of st.options) {
        if (o.erased) out.push({ value: o.value, label: o.label, key: o.erased, unlocked: (state.unlocked || []).includes(unlockId(node, o.value)) });
      }
    }
    return out;
  }

  // start: 다시 시작할 갈림길, prefix: 그 앞에서 이미 고른 것, plant: 심을 것(없으면 null)
  function startLife(state, { start = NODE_ORDER[0], prefix = {}, plant = null } = {}) {
    if (!NODES[start]) throw new Error('없는 갈림길: ' + start);
    const need = PATH_KEYS.slice(0, NODE_ORDER.indexOf(start));
    for (const k of need) if (prefix[k] === undefined) throw new Error('앞 선택이 비었음: ' + k);
    if (plant && !plantableItems(state).includes(plant)) throw new Error('심을 수 없는 것: ' + plant);
    const s = clone(state);
    s.unlocked = s.unlocked || [];
    const choices = {};
    for (const k of need) {
      choices[k] = prefix[k];
      const sub = SUB_KEYS[k];
      if (sub && prefix[sub] !== undefined) choices[sub] = prefix[sub];
    }
    // 심은 것이 이 갈림길의 지워진 가지 열쇠면 칠이 벗겨진다(그 뒤로 계속 열림)
    if (plant) {
      for (const e of erasedAt(s, start)) {
        if (e.key === plant && !e.unlocked) s.unlocked.push(unlockId(start, e.value));
      }
    }
    const life = { id: 'L' + (s.lives.length + 1), start, choices, plant: plant ? { node: start, item: plant } : null, shown: 0, ending: null, unlocks: [...s.unlocked] };
    life.shown = startIndex(runLife(life).steps, start);
    s.lives.push(life);
    s.current = life.id;
    s.lastLine = null;
    if (plant) {
      s.plantsMade += 1;
      if (s.plantsMade === 1 && ch.firstPlant) {
        addClue(s, ch.firstPlant.clue);
        s.lastLine = ch.firstPlant.line;
      }
    }
    return s;
  }

  function advance(state) {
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

  function choose(state, value) {
    const s = clone(state);
    const life = currentLife(s);
    if (!life) throw new Error('진행 중인 인생 없음');
    const run = runLife(life);
    if (!run.gate || life.shown < run.steps.length) throw new Error('지금은 고를 때가 아님');
    const opt = run.gate.options.find((o) => o.value === value);
    if (!opt) throw new Error('없는 선택: ' + value);
    if (opt.locked) throw new Error('지워진 가지: ' + value);
    life.choices[run.gate.key] = value;
    life.shown += 1; // 고른 갈림길도 지나온 단계로 친다
    return s;
  }

  // 빨리감기: 다음 갈림길이나 끝까지 넘긴다.
  function skip(state) {
    let s = state;
    for (let i = 0; i < 100; i++) {
      const v = view(s);
      if (!v || !v.canAdvance) break;
      s = advance(s);
    }
    return s;
  }

  function connect(state, ids) {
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

  function chapterCleared(state) {
    return Object.entries(ENDINGS).some(([id, e]) => e.success && state.endings.includes(id));
  }

  // 나무: 지나온 인생들을 갈림길별로 묶는다.
  function buildTree(state) {
    const root = { node: NODE_ORDER[0], key: NODE_ORDER[0], prefix: {}, children: [], leaves: [] };
    const index = { [root.key]: root };
    for (const life of state.lives) {
      const c = life.choices;
      let parent = root;
      if (c[FIRST] === 'none') {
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
        const sub = SUB_KEYS[k];
        const subOn = !!sub && c[sub] === 'yes';
        if (subOn) { prefix[sub] = 'yes'; label += '+' + sub; }
        const key = parent.key + '|' + label;
        if (!index[key]) {
          index[key] = { node: nextNode, key, via: { k, v: c[k], sub: subOn ? sub : null }, prefix: { ...prefix }, children: [], leaves: [] };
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
  function lifeRows(life) {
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
  function compareLives(a, b) {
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
  // 지금 상태에서 반 관리관이 할 한마디의 열쇠(장 데이터의 HINTS)를 고른다.
  function hint(state) {
    const has = (id) => state.clues.includes(id);
    const seen = (e) => state.endings.includes(e);
    const unlocked = (node, value) => (state.unlocked || []).includes(unlockId(node, value));
    if (!state.lives.some((l) => l.ending)) return 'firstLife';
    for (const [fid, f] of Object.entries(FRAGMENTS)) {
      if (!state.fragments.includes(fid) && f.clues.every(has)) return 'connect';
    }
    const key = ch.hint(state, { has, seen, unlocked });
    if (key) return key;
    return ENDING_ORDER.every(seen) ? 'done' : 'firstLife';
  }

  return {
    ch, NODE_ORDER, PATH_KEYS,
    newState, plantEffective, gateOptions, endingOf, endingClue, runLife, currentLife, view,
    finishPrologue, plantableItems, itemName, flinchText, erasedAt, startLife, advance, choose, skip,
    connect, chapterCleared, buildTree, lifeRows, compareLives, hint,
  };
}
