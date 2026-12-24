(function () {
  const { SECTORS, SCENARIOS } = DATA, E = ENGINE;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const signed = (v, d = 1) => { const t = Math.abs(v).toFixed(d); return (+t === 0 ? '' : v > 0 ? '+' : '−') + t; };
  const base = SCENARIOS[0];
  const recommended = new Set(E.build(SECTORS, E.fromScenario(base)).flatMap(s => s.picks.map(p => p.ticker)));
  let scenario = base, st = E.fromScenario(base), notice = '';

  // ---- sliders ----
  const sliders = [];
  function slider(host, o) {
    const id = 'r-' + sliders.length, div = document.createElement('div');
    div.className = 'slider';
    div.innerHTML = `<label for="${id}"><span>${esc(o.label)}</span><output for="${id}"></output></label>
      <input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.step}">`;
    $(host).append(div);
    const input = div.querySelector('input'), out = div.querySelector('output');
    const sync = () => { input.value = o.get(); out.textContent = o.fmt(o.get()); input.setAttribute('aria-valuetext', o.fmt(o.get())); };
    input.addEventListener('input', () => { o.set(+input.value); render(); });
    sliders.push(sync);
  }
  slider('s-select', { label: 'Lists', min: 0, max: 100, step: 5, get: () => st.blend, set: v => { st.blend = v; }, fmt: v => `Broker ${v}% / Valuation ${100 - v}%` });
  slider('s-select', { label: 'Max picks per industry', min: 1, max: 3, step: 1, get: () => st.cap, set: v => { st.cap = v; }, fmt: v => String(v) });
  E.FACTORS.forEach(f => slider('s-tilts', { label: f[0].toUpperCase() + f.slice(1), min: 0, max: 10, step: 1, get: () => st.tilts[f], set: v => { st.tilts[f] = v; }, fmt: v => String(v) }));
  SECTORS.forEach(s => slider('s-sectors', { label: s.name, min: -Math.min(10, Math.floor(s.bench * 2) / 2), max: 10, step: 0.5, get: () => st.sectors[s.name] || 0, set: v => { st.sectors[s.name] = v; }, fmt: v => signed(v) }));

  // ---- scenarios and reset ----
  SCENARIOS.forEach(sc => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = sc.name; b.dataset.id = sc.id;
    b.addEventListener('click', () => {
      const { pinned, excluded } = st;          // your stock choices survive a scenario change
      scenario = sc; st = { ...E.fromScenario(sc), pinned, excluded }; notice = ''; render();
    });
    $('scenario-buttons').append(b);
  });
  $('reset').addEventListener('click', () => { scenario = base; st = E.fromScenario(base); notice = ''; render(); });

  const drop = (list, t) => list.filter(x => x !== t);
  function toggle(kind, ticker) {
    const sec = SECTORS.find(s => s.stocks.some(x => x.ticker === ticker));
    const inSec = list => sec.stocks.filter(x => list.includes(x.ticker)).length;
    const other = kind === 'pinned' ? 'excluded' : 'pinned';
    notice = '';
    if (st[kind].includes(ticker)) st[kind] = drop(st[kind], ticker);
    else if (kind === 'pinned' && inSec(st.pinned) >= E.PICKS) notice = `${sec.name} already has three pinned stocks. Unpin one first.`;
    else if (kind === 'excluded' && sec.stocks.length - inSec(st.excluded) <= E.PICKS) notice = `${sec.name} needs at least three stocks to choose from.`;
    else { st[kind] = [...st[kind], ticker]; st[other] = drop(st[other], ticker); }
    render();
    document.querySelector(`#sectors [data-kind="${kind}"][data-t="${ticker}"]`)?.focus();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-kind]');
    if (b) toggle(b.dataset.kind, b.dataset.t);
  });

  const isModified = () => {
    const d = E.fromScenario(scenario);
    return st.blend !== d.blend || st.cap !== d.cap || st.pinned.length > 0 || st.excluded.length > 0 ||
      E.FACTORS.some(f => st.tilts[f] !== d.tilts[f]) || SECTORS.some(s => (st.sectors[s.name] || 0) !== (d.sectors[s.name] || 0));
  };

  // ---- rendering ----
  const STATUS = { picked: 'Picked', pinned: 'Pinned', excluded: 'Excluded', capped: 'Industry limit', '': '' };
  function card(sec) {
    const picks = sec.picks.map(p => `<div class="pick">
        <div><b>${esc(p.ticker)}</b> ${esc(p.company)}${p.status === 'pinned' ? '<span class="tag">Pinned</span>' : ''}${recommended.has(p.ticker) ? '' : '<span class="tag">New</span>'}<br>
          <small>${esc(p.group)}${E.onBoth(p) ? ' · strong on both lists' : ''}</small></div>
        <div class="num"><b>${p.weight.toFixed(1)}%</b><br><small>Score ${p.score.toFixed(0)}</small></div></div>`).join('');
    const rows = sec.ranked.map(s => `<tr><td><b>${esc(s.ticker)}</b><small>${esc(s.group)}</small><small>${STATUS[s.status]}</small></td>
        <td class="n">${s.broker}</td><td class="n">${s.valuation}</td><td class="n">${s.score.toFixed(0)}</td>
        <td>${['pinned', 'excluded'].map(k => `<button type="button" data-kind="${k}" data-t="${esc(s.ticker)}" aria-pressed="${st[k].includes(s.ticker)}" aria-label="${k === 'pinned' ? 'Pin' : 'Exclude'} ${esc(s.company)}">${k === 'pinned' ? 'Pin' : 'Exclude'}</button>`).join('')}</td></tr>`).join('');
    return `<article class="card"><header><h3>${esc(sec.name)}</h3><span>${sec.weight.toFixed(1)}% (${signed(sec.weight - sec.bench)} vs. bench.)</span></header>
      ${picks}${sec.relaxed ? '<p class="warn">Your exclusions left too few industries, so the industry limit was relaxed here.</p>' : ''}
      <details data-sec="${esc(sec.name)}"><summary>Compare or change ${sec.ranked.length} candidates</summary>
      <table><thead><tr><th>Stock</th><th class="n">Broker</th><th class="n">Valuation</th><th class="n">Score</th><th>Override</th></tr></thead><tbody>${rows}</tbody></table></details></article>`;
  }

  // Horizontal paired bars. rows: [{label, a, b, tip, selected}]
  function bars(host, rows, names, lo, hi, step) {
    const W = Math.max(280, $(host).clientWidth), narrow = W < 520;
    const left = narrow ? 0 : 180, right = 48, rowH = narrow ? 58 : 40, top = narrow ? 20 : 4, bar = 12;
    const pad = lo < 0 ? 44 : 0, x0 = left + pad, x = v => x0 + (v - lo) / (hi - lo) * (W - x0 - right);
    const H = rows.length * rowH, zero = x(0);
    const path = (v, y) => {
      const e = x(v), w = Math.abs(e - zero), r = Math.min(4, w), d = v < 0 ? -1 : 1;
      if (w < 0.5) return '';
      return `M${zero},${y}H${e - d * r}Q${e},${y} ${e},${y + r}V${y + bar - r}Q${e},${y + bar} ${e - d * r},${y + bar}H${zero}Z`;
    };
    let grid = '';
    for (let t = lo; t <= hi + 1e-9; t += step) grid += `<line x1="${x(t)}" x2="${x(t)}" y1="0" y2="${H}" stroke="var(--${t === 0 ? 'axis' : 'line'})"/><text class="muted" x="${x(t)}" y="${H + 18}" text-anchor="middle">${t < 0 ? '−' : ''}${Math.abs(t)}%</text>`;
    const body = rows.map((r, i) => {
      const y = i * rowH + top + (narrow ? 4 : 3);
      const lab = v => `${lo < 0 ? signed(v) : v.toFixed(1)}%`;
      return `<g class="row" tabindex="0" role="img" aria-label="${esc(r.label + '. ' + r.tip.replace(/\n/g, '. '))}" data-tip="${esc(r.label + '\n' + r.tip)}">
        <rect class="hit" x="0" y="${i * rowH}" width="${W}" height="${rowH}" fill="transparent"/>
        <text x="0" y="${narrow ? y - 7 : y + 17}" class="${r.selected ? 'sel' : ''}">${esc(r.label)}</text>
        <path d="${path(r.a, y)}" fill="var(--accent)"/><path d="${path(r.b, y + bar + 2)}" fill="var(--ref)"/>
        <text class="muted" x="${x(r.a) + (r.a < 0 ? -5 : 5)}" y="${y + 10}" text-anchor="${r.a < 0 ? 'end' : 'start'}">${lab(r.a)}</text></g>`;
    }).join('');
    $(host).innerHTML = `<div class="legend"><span><i style="background:var(--accent)"></i>${names[0]}</span><span><i style="background:var(--ref)"></i>${names[1]}</span></div>
      <svg viewBox="0 0 ${W} ${H + 24}" height="${H + 24}" role="group">${grid}${body}</svg>`;
  }

  function charts(pf) {
    const top = Math.max(...pf.flatMap(s => [s.weight, s.bench])), wStep = top > 50 ? 20 : 10;
    bars('chart-weights', pf.map(s => ({ label: s.name, a: s.weight, b: s.bench, tip: `Portfolio ${s.weight.toFixed(1)}%\nBenchmark ${s.bench.toFixed(1)}%\nDifference ${signed(s.weight - s.bench)} points` })),
      ['Portfolio', 'Benchmark'], 0, Math.ceil(top / wStep) * wStep, wStep);
    const rows = SCENARIOS.map(sc => {
      const a = E.portfolioReturn(pf, sc), b = E.benchmarkReturn(SECTORS, sc);
      return { label: sc.name, a, b, selected: sc === scenario, tip: `Portfolio ${signed(a)}%\nReference ${signed(b)}%\nDifference ${signed(a - b)} points` };
    });
    const all = rows.flatMap(r => [r.a, r.b]);
    bars('chart-returns', rows, ['Current portfolio', 'Reference portfolio'], Math.floor(Math.min(...all, 0) / 10) * 10, Math.ceil(Math.max(...all, 0) / 10) * 10, 10);
  }

  let current;
  function render() {
    const pf = current = E.build(SECTORS, st), picks = pf.flatMap(s => s.picks);
    sliders.forEach(f => f());
    document.querySelectorAll('#scenario-buttons button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === scenario.id));
    $('scenario-text').textContent = scenario.text + (isModified() ? ' You have changed these settings.' : '');

    const ret = E.portfolioReturn(pf, scenario), ref = E.benchmarkReturn(SECTORS, scenario);
    const big = picks.reduce((a, b) => b.weight > a.weight ? b : a);
    const active = pf.reduce((a, s) => a + Math.abs(s.weight - s.bench), 0) / 2;
    const fresh = picks.filter(p => !recommended.has(p.ticker)), now = new Set(picks.map(p => p.ticker));
    const gone = [...recommended].filter(t => !now.has(t));
    const tile = (l, v, s) => `<div class="tile"><span>${l}</span><b>${v}</b><small>${s}</small></div>`;
    $('tiles').innerHTML = tile('Illustrative return', signed(ret) + '%', `${signed(ret - ref)} points vs. reference`) +
      tile('Largest position', big.weight.toFixed(1) + '%', `${esc(big.ticker)}, ${esc(big.sector)}`) +
      tile('Sector shift', active.toFixed(1) + '%', 'moved away from benchmark') +
      tile('Changed picks', `${fresh.length} of ${picks.length}`, 'vs. recommended');
    $('changes').textContent = fresh.length ? `Added vs. recommended: ${fresh.map(p => p.ticker).join(', ')}. Removed: ${gone.join(', ')}.` : 'These are the recommended picks.';

    const chips = (k, label) => st[k].length ? `<p>${label} (select to remove)</p>` + st[k].map(t => `<button type="button" class="chip" data-kind="${k}" data-t="${esc(t)}" aria-label="Remove ${esc(t)} from ${label.toLowerCase()}">${esc(t)} ×</button>`).join('') : '';
    $('overrides').innerHTML = (notice ? `<p role="alert"><strong>${esc(notice)}</strong></p>` : '') + chips('pinned', 'Pinned') + chips('excluded', 'Excluded');

    const open = new Set([...document.querySelectorAll('#sectors details[open]')].map(d => d.dataset.sec));
    $('sectors').innerHTML = pf.map(card).join('');
    document.querySelectorAll('#sectors details').forEach(d => { d.open = open.has(d.dataset.sec); });
    charts(pf);
  }

  // ---- chart tooltip ----
  const tip = $('tip');
  const show = (row, x, y) => { tip.textContent = row.dataset.tip; tip.hidden = false;
    tip.style.left = Math.max(8, Math.min(x + 14, innerWidth - tip.offsetWidth - 8)) + 'px';
    tip.style.top = Math.max(8, Math.min(y + 14, innerHeight - tip.offsetHeight - 8)) + 'px'; };
  document.addEventListener('pointermove', e => { const r = e.target.closest?.('.row'); r ? show(r, e.clientX, e.clientY) : (tip.hidden = true); });
  document.addEventListener('focusin', e => { const r = e.target.closest('.row'); if (r) { const b = r.getBoundingClientRect(); show(r, b.left + b.width / 2, b.top); } else tip.hidden = true; });

  let lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== lastW) { lastW = innerWidth; charts(current); } });
  if (matchMedia('(max-width: 860px)').matches) $('controls').open = false;
  render();
})();
