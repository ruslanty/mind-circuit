const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

function segment(file, start, end) {
  const source = read(file);
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  assert.ok(from >= 0 && to > from, `Could not locate ${start} in ${file}`);
  return source.slice(from, to);
}

function evaluate(source, exportExpression, globals = {}) {
  const context = { module: { exports: {} }, ...globals };
  vm.runInNewContext(`${source}\nmodule.exports = ${exportExpression};`, context);
  return context.module.exports;
}

const predict = evaluate(
  segment('predict-me/index.html', 'const N=30, KEY=', 'function isInt'),
  '{ fresh, estimate, play, next }',
);
const deduction = evaluate(
  segment('deduction/index.html', 'function rng(seed)', 'const $=id=>'),
  '{ makeCase, makeInvestigation, peopleOf, rankSources, applyEvidence, solveAssistant, shortestProof }',
);
const hunter = evaluate(
  segment('hunter/index.html', 'const HunterCore=(()=>{', '\nif(typeof module'),
  'HunterCore',
);
const five = evaluate(
  segment('five/game.js', 'const gestures=', 'let fs='),
  '{ gestures, payoff, probs, regretUpdate }',
);
const tactics = evaluate(
  segment('tactics/game.js', '// 6×6 Reversi', 'const coord='),
  '{ newBoard, flips, legalMoves, applyMove, count, minimax, chooseAI }',
);

function classifier(data, saved = { samples: [], checked: 0, right: 0 }) {
  return evaluate(
    segment('classifier/game.js', '// Real Quick Draw bitmap', 'function thumb(v)'),
    '{ getSamples, classify, sampleRecord, feature, heldout: () => heldout, personal: () => personal }',
    {
      window: { QUICKDRAW_DATA: data },
      symbols: Array.from({ length: 10 }, (_, i) => `label-${i}`),
      load: () => saved,
      atob: value => Buffer.from(value, 'base64').toString('binary'),
    },
  );
}

test('Predict Me locks each prediction before a move and carries learning across sessions', () => {
  const state = predict.fresh();
  state.pending = predict.estimate(state, () => 0);
  for (let i = 0; i < 30; i++) {
    const prediction = state.pending.pred;
    assert.ok(predict.play(state, i % 3, () => 0));
    assert.equal(state.rounds[i].pred, prediction);
    if (state.rounds.length < 30) state.pending = predict.estimate(state, () => 0);
  }
  assert.equal(state.blocks.length, 1);
  assert.equal(state.total, 30);
  assert.ok(predict.next(state));
  assert.equal(state.total, 30);
  assert.equal(state.rounds.length, 0);
  assert.equal(predict.next(state), false);
});

test('Deduction assistant filters evidence to one culprit in a deterministic case', () => {
  const c = deduction.makeInvestigation(40853862);
  assert.equal(deduction.peopleOf(c.worlds).length, 8);
  assert.equal(c.worlds.length, 32);
  const solution = deduction.solveAssistant(c);
  let remaining = c.worlds;
  for (const step of solution.steps) {
    remaining = deduction.applyEvidence(remaining, step.source, step.value);
    assert.equal(remaining.length, step.worldAfter);
  }
  assert.deepEqual(Array.from(deduction.peopleOf(remaining)), [solution.answer]);
  assert.equal(solution.answer, c.secret.person);
  assert.ok(deduction.shortestProof(c).time <= solution.time);
});

test('Hunter movement respects walls and Q-learning updates persist', () => {
  const p = 4 * hunter.W + 1;
  assert.equal(hunter.move(p, 1), p);
  assert.deepEqual(JSON.parse(JSON.stringify(hunter.turn(p, 2, 1))), { dir: 2, queued: 1 });
  const brain = new hunter.Brain();
  const d = brain.choose(5 * hunter.W + 15, 5 * hunter.W + 1, () => 0, 0, new Set(), 0);
  const learned = brain.learn(d, 5 * hunter.W + 15, 5 * hunter.W + 1, 0.5, true, new Set(), 0);
  assert.equal(learned.updated, hunter.ALPHA * 0.5);
  const restored = new hunter.Brain(brain.export());
  assert.equal(restored.steps, 1);
  assert.equal(restored.q[d.id * 4 + d.a], learned.updated);
});

test('Classifier uses the checked-in 3,500/300 train and held-out split', () => {
  const dataContext = { window: {} };
  vm.runInNewContext(read('classifier/data.js'), dataContext);
  const data = dataContext.window.QUICKDRAW_DATA;
  assert.equal(data.license, 'CC BY 4.0');
  assert.equal(data.classes.length * data.trainCount, 3500);
  assert.equal(data.classes.length * data.testCount, 300);
  const c = classifier(data);
  const train = c.getSamples();
  const heldout = c.heldout();
  assert.equal(train.length, 3500);
  assert.equal(heldout.length, 300);
  const training = new Set(train.map(s => Buffer.from(s.v).toString('base64')));
  assert.equal(heldout.filter(s => training.has(Buffer.from(s.v).toString('base64'))).length, 0);
});

test('Classifier KNN accepts personal labelled examples when starter data is absent', () => {
  const v = new Uint8Array(784);
  for (let y = 12; y < 17; y++) for (let x = 12; x < 17; x++) v[y * 28 + x] = 255;
  const saved = { samples: Array.from({ length: 5 }, () => ({ label: 2, v: Array.from(v) })), checked: 0, right: 0 };
  const c = classifier(null, saved);
  assert.equal(c.personal().length, 5);
  assert.equal(c.classify(v).label, 2);
});

test('Page titles and descriptions change for every page and supported language', () => {
  for (const page of ['home', 'predict-me', 'deduction', 'hunter', 'classifier', 'five', 'tactics']) {
    const meta = { setAttribute(_name, value) { this.content = value; } };
    const document = {
      body: { dataset: { experiment: page } },
      title: '',
      addEventListener() {},
      querySelectorAll: () => [],
      querySelector: () => meta,
    };
    const window = {};
    vm.runInNewContext(read('assets/site.js'), {
      document, window, URL, URLSearchParams,
      location: { search: '' },
      localStorage: { getItem: () => null, setItem() {} },
      history: { replaceState() {} },
    });
    const values = [];
    for (const lang of ['en', 'ru', 'lv']) {
      window.siteUpdate(lang);
      values.push([document.title, meta.content]);
    }
    const pageHtml = read(page === 'home' ? 'index.html' : page + '/index.html');
    const [defaultTitle, defaultDescription] = values[0];
    assert.ok(pageHtml.includes(`<title>${defaultTitle}</title>`), `${page} static title`);
    for (const tag of ['name="description"', 'property="og:description"', 'name="twitter:description"']) {
      assert.ok(pageHtml.includes(`<meta ${tag} content="${defaultDescription}">`), `${page} ${tag}`);
    }
    for (const tag of ['property="og:title"', 'name="twitter:title"']) {
      assert.ok(pageHtml.includes(`<meta ${tag} content="${defaultTitle}">`), `${page} ${tag}`);
    }
    for (const [title, description] of values) {
      assert.ok(title.length > 10);
      assert.ok(description.length > 30);
    }
    assert.equal(new Set(values.map(([title]) => title)).size, 3, `${page} titles must be localized: ${JSON.stringify(values)}`);
    assert.equal(new Set(values.map(([, description]) => description)).size, 3, `${page} descriptions must be localized`);
  }
  const html = read('deduction/index.html');
  for (const label of ['Correct guesses without proof', 'Верные догадки без доказательств', 'Pareizi minējumi bez pierādījumiem']) assert.ok(html.includes(label));
});

test('Five gesture payoffs are complementary and regret matching raises profitable replies', () => {
  for (let a = 0; a < 5; a++) {
    assert.equal(five.payoff(a, a), 0);
    assert.equal(five.gestures.filter((_, b) => five.payoff(a, b) === 1).length, 2);
    for (let b = 0; b < 5; b++) assert.equal(five.payoff(a, b) + five.payoff(b, a), 0);
  }
  const p = [0.2, 0.2, 0.2, 0.2, 0.2];
  const next = five.probs(five.regretUpdate([0, 0, 0, 0, 0], p, 0));
  assert.ok(Math.abs(next.reduce((a, b) => a + b, 0) - 1) < 1e-12);
  assert.ok(next[1] > 0.2 && next[4] > 0.2);
});

test('Tactics follows 6x6 Reversi legality, handles a pass, and searches legal moves', () => {
  const board = tactics.newBoard();
  assert.deepEqual(Array.from(tactics.legalMoves(board, 1), m => m.i), [8, 13, 22, 27]);
  const move = tactics.legalMoves(board, 1)[0];
  const after = tactics.applyMove(board, move, 1);
  assert.equal(tactics.count(after, 1), 4);
  assert.equal(tactics.count(after, -1), 1);

  const passBoard = Array(36).fill(1);
  passBoard[1] = -1;
  passBoard[2] = 0;
  assert.equal(tactics.legalMoves(passBoard, -1).length, 0);
  assert.deepEqual(Array.from(tactics.legalMoves(passBoard, 1), m => m.i), [2]);
  assert.doesNotThrow(() => tactics.minimax(passBoard, -1, 3, -Infinity, Infinity, { nodes: 0, cut: 0 }));

  const decision = tactics.chooseAI(board, 3);
  assert.ok(tactics.legalMoves(board, -1).some(m => m.i === decision.choice.i));
  assert.ok(decision.nodes > 0);
  assert.equal(decision.depth, 3);
});

