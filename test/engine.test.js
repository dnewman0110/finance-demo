const test = require('node:test'), assert = require('node:assert');
const { SECTORS, SCENARIOS } = require('../js/data.js');
const E = require('../js/engine.js');
const base = () => E.fromScenario(SCENARIOS[0]);
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`);

test('data: 11 sectors, weights total 100, unique tickers, enough groups', () => {
  assert.equal(SECTORS.length, 11);
  near(SECTORS.reduce((a, s) => a + s.bench, 0), 100);
  const t = SECTORS.flatMap(s => s.stocks.map(x => x.ticker));
  assert.equal(new Set(t).size, t.length);
  for (const s of SECTORS) {
    assert.ok(new Set(s.stocks.map(x => x.group)).size >= 3, s.name);
    for (const x of s.stocks) for (const k of ['broker', 'valuation', ...E.FACTORS]) assert.ok(x[k] >= 0 && x[k] <= 100, x.ticker + k);
  }
  const groups = new Set(SECTORS.flatMap(s => s.stocks.map(x => x.group)));
  for (const sc of SCENARIOS) {
    for (const s of SECTORS) assert.ok(s.name in sc.sectorRet);
    for (const n in sc.sectors) assert.ok(SECTORS.some(s => s.name === n), n);
    for (const g in sc.groupRet) assert.ok(groups.has(g), g);
  }
});
test('every scenario: 33 picks, one per group per sector, weights total 100', () => {
  for (const sc of SCENARIOS) {
    const pf = E.build(SECTORS, E.fromScenario(sc));
    assert.equal(pf.flatMap(s => s.picks).length, 33);
    near(pf.flatMap(s => s.picks).reduce((a, p) => a + p.weight, 0), 100);
    for (const s of pf) { assert.equal(new Set(s.picks.map(p => p.group)).size, 3); assert.equal(s.relaxed, false); }
  }
});
test('base case is benchmark neutral', () => {
  for (const s of E.build(SECTORS, base())) near(s.weight, s.bench);
});
test('tilts hit their target, others absorb, total stays 100', () => {
  const w = E.sectorWeights(SECTORS, { Technology: 5 });
  near(w.Technology, 38); near(sum(w), 100); near(w.Energy / w.Utilities, 3 / 2.5);
  const all = E.sectorWeights(SECTORS, Object.fromEntries(SECTORS.map(s => [s.name, -10])));
  near(sum(all), 100); assert.ok(Object.values(all).every(x => x >= 0));
});
test('cap 3 lets a sector concentrate; pins and exclusions are honoured', () => {
  const st = base(); st.cap = 3; st.blend = 100;
  const tech = () => E.build(SECTORS, st)[0].picks.map(p => p.ticker);
  assert.deepEqual(tech(), ['MSFT', 'NVDA', 'AVGO']);
  st.cap = 1; st.pinned = ['AMD']; st.excluded = ['MSFT'];
  assert.ok(tech().includes('AMD')); assert.ok(!tech().includes('NVDA')); assert.ok(!tech().includes('MSFT'));
});
test('cap relaxes, and says so, when exclusions leave too few groups', () => {
  const st = base();
  st.excluded = SECTORS[0].stocks.filter(s => s.group !== 'Semiconductors').map(s => s.ticker);
  const t = E.build(SECTORS, st)[0];
  assert.equal(t.picks.length, 3); assert.equal(t.relaxed, true);
});
test('AI slump scenario holds no semiconductor stock', () => {
  const pf = E.build(SECTORS, E.fromScenario(SCENARIOS.find(s => s.id === 'ai')));
  assert.ok(pf.flatMap(s => s.picks).every(p => p.group !== 'Semiconductors'));
});
