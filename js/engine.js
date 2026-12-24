/* Pure portfolio logic: no DOM access, so it can be unit tested in Node. */
(function (root) {
  const FACTORS = ['value', 'growth', 'quality', 'momentum'];
  const PICKS = 3, LIST_CUTOFF = 70, BOTH_BONUS = 5, TILT_STEP = 0.04;

  const onBoth = s => s.broker >= LIST_CUTOFF && s.valuation >= LIST_CUTOFF;

  // blend: % weight on the Broker Focus List. Each tilt runs 0-10.
  function score(s, st) {
    const b = st.blend / 100;
    let v = b * s.broker + (1 - b) * s.valuation + (onBoth(s) ? BOTH_BONUS : 0);
    for (const f of FACTORS) v += st.tilts[f] * TILT_STEP * (s[f] - 50);
    return v;
  }

  // Pins go first, then the best scores that respect the industry-group cap.
  // If exclusions leave too few groups, the cap is relaxed and `relaxed` is set.
  function pickSector(sector, st) {
    const ranked = sector.stocks.map(s => ({ ...s, score: score(s, st), status: '' }))
      .sort((a, b) => b.score - a.score || a.ticker.localeCompare(b.ticker));
    const picks = [], count = {};
    const take = (s, status) => { s.status = status; picks.push(s); count[s.group] = (count[s.group] || 0) + 1; };
    ranked.forEach(s => { if (st.excluded.includes(s.ticker)) s.status = 'excluded'; });
    ranked.forEach(s => { if (!s.status && st.pinned.includes(s.ticker) && picks.length < PICKS) take(s, 'pinned'); });
    ranked.forEach(s => {
      if (s.status || picks.length >= PICKS) return;
      if ((count[s.group] || 0) >= st.cap) s.status = 'capped'; else take(s, 'picked');
    });
    let relaxed = false;
    ranked.forEach(s => { if (s.status === 'capped' && picks.length < PICKS) { take(s, 'picked'); relaxed = true; } });
    picks.sort((a, b) => b.score - a.score);
    return { picks, ranked, relaxed };
  }

  // Sectors with a tilt land on benchmark + tilt; the untouched ones absorb the
  // difference in proportion. If they can't, everything is rescaled to 100.
  function sectorWeights(sectors, tilts) {
    const w = {}; let fixed = 0, free = 0;
    for (const s of sectors) {
      const t = tilts[s.name] || 0;
      if (t) { w[s.name] = Math.max(0, s.bench + t); fixed += w[s.name]; } else free += s.bench;
    }
    const canAbsorb = free > 0 && fixed <= 100;
    for (const s of sectors) if (!(tilts[s.name] || 0)) w[s.name] = canAbsorb ? s.bench * (100 - fixed) / free : s.bench;
    const total = Object.values(w).reduce((a, b) => a + b, 0);
    for (const k in w) w[k] = w[k] * 100 / total;
    return w;
  }

  function stockReturn(s, sc) {
    let r = s.group in sc.groupRet ? sc.groupRet[s.group] : sc.sectorRet[s.sector];
    for (const f of FACTORS) r += sc.factorRet[f] * (s[f] - 50) / 50;
    return r;
  }

  function build(sectors, st) {
    const weights = sectorWeights(sectors, st.sectors);
    return sectors.map(sec => {
      const r = pickSector(sec, st);
      r.picks.forEach(p => { p.weight = weights[sec.name] / r.picks.length; });
      return { name: sec.name, bench: sec.bench, weight: weights[sec.name], ...r };
    });
  }

  const portfolioReturn = (pf, sc) => pf.reduce((t, sec) => t + sec.picks.reduce((a, p) => a + p.weight / 100 * stockReturn(p, sc), 0), 0);
  // Reference portfolio: every candidate, equally weighted within its sector, at benchmark sector weights.
  const benchmarkReturn = (sectors, sc) => sectors.reduce((t, sec) =>
    t + sec.bench / 100 * sec.stocks.reduce((a, s) => a + stockReturn(s, sc), 0) / sec.stocks.length, 0);

  const fromScenario = sc => ({ blend: sc.blend, tilts: { ...sc.tilts }, sectors: { ...sc.sectors }, cap: 1, pinned: [], excluded: [] });

  const api = { FACTORS, PICKS, onBoth, score, pickSector, sectorWeights, stockReturn, build, portfolioReturn, benchmarkReturn, fromScenario };
  if (typeof module !== 'undefined') module.exports = api; else root.ENGINE = api;
})(this);
