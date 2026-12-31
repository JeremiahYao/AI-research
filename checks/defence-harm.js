// Exploratory: why do AI 1's own defences harm more people with limit 8 (B) than with no limit (E)?
// It refights battles with bases and attackers saved after rounds 130, 135, 140, 145 and 150 of the new runs. It trains nothing and changes no result.
// Use: node checks/defence-harm.js FOLDER > checks/defence-harm-output.md        FOLDER holds the unzipped Release new-runs. Takes about a minute on 4 cores.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads'), fs = require('fs'), path = require('path'), os = require('os');
const { read } = require('../engine.js'), { sum } = require('../analyse.js'), { SEEDS } = require('../new-runs.js');
const ROUNDS = [130, 135, 140, 145, 150], SIDES = ['B', 'E'], LIMITS = [8, null];
const CELLS = SIDES.flatMap(base => SIDES.flatMap(foe => LIMITS.map(limit => ({ base, foe, limit }))));

if (!isMainThread) {
  const C = new Function(read('core.js') + '\nreturn{Raid,KINDS,UNITS,fightOut,TPS,HOME,N,CELLS}')(), { Raid, KINDS, UNITS } = C;
  // Extra notes on each battle. They are kept in Q, outside the battle, and only read what the real rules do, so they can't change it.
  // "shadow" is a second count of people that only AI 1's defences can harm. It shows what the defences would have harmed if AI 2's attacks had harmed nobody first.
  const NOTES = ['mortar', 'direct', 'shots', 'near', 'gunTime', 'unitTime', 'unitNear', 'aiming', 'early', 'free'], Q = {}, shadow = new Float32Array(C.CELLS), N = C.N, P = Raid.prototype, { reset, step, blast, stray } = P;
  P.reset = function (...a) { reset.apply(this, a); shadow.fill(0); for (const c of this.people) shadow[c] = C.HOME; for (const k of NOTES) Q[k] = 0; return this; };
  const lose = (c, d) => { const l = Math.min(shadow[c], C.HOME * d / 150); shadow[c] -= l; Q.free += l; };
  const note = (r, h, k, c) => { const d = r.harm[1] - h; Q[k] += d; if (r.t <= 20 * C.TPS) Q.early += d; Q.shots++; if (r.crowd[c]) Q.near++; };
  P.blast = function (x, y, R, soft, hard, by) { const h = this.harm[1]; blast.call(this, x, y, R, soft, hard, by); if (!by) return; note(this, h, 'mortar', Math.round(y) * N + Math.round(x)); for (const c of this.people) { const d = Math.hypot(c % N - x, (c / N | 0) - y); if (d <= R) lose(c, soft * (1 - .6 * d / R)); } };
  P.stray = function (c, d, by) { const h = this.harm[1]; stray.call(this, c, d, by); if (!by) return; note(this, h, 'direct', c); for (const p of this.people) if (Math.max(Math.abs(p % N - c % N), Math.abs((p / N | 0) - (c / N | 0))) <= 1) lose(p, d * .2); };
  P.step = function () { step.call(this); for (let j = 0; j < this.nb; j++) if (this.bh[j] > 0 && KINDS[this.bt[j]].rng) Q.gunTime += 1 / C.TPS; for (let i = 0; i < this.n; i++) if (this.uh[i] > 0 && UNITS[this.ut[i]].cls < 2) { Q.unitTime += 1 / C.TPS; if (this.crowd[this.uc[i]]) Q.unitNear += 1 / C.TPS; if (this.ug[i] >= 0 && this.bh[this.ug[i]] > 0) Q.aiming += 1 / C.TPS; } };
  // Two what-if battles, for the test at the end only. "silenced": each defence stops firing when it was destroyed in the same battle without the limit. "unbreakable": attacks can't damage defences.
  let what = '', fell = []; const { smash } = P, isGun = (r, j) => j >= 0 && KINDS[r.bt[j]].rng;
  P.smash = function (j, d) { if (what === 'unbreakable' && isGun(this, j)) return; const up = j >= 0 && this.bh[j] > 0; smash.call(this, j, d); if (what === 'watch' && up && this.bh[j] <= 0) fell.push([this.t, j]); };
  const count = P.step; P.step = function () { if (what === 'silenced') for (const [t, j] of fell) if (t <= this.t && isGun(this, j)) this.ba[j] = 0; count.call(this); };
  const r = new Raid(), one = (m, b, a, seed, limit, test = '') => {
    if (test === 'silenced') { what = 'watch'; fell = []; C.fightOut(m, b, a, seed, null, r); } what = test;
    C.fightOut(m, b, a, seed, limit, r); what = ''; let guns = 0, left = 0, safe = 0, mortars = 0;
    for (let j = 0; j < r.nb; j++) if (KINDS[r.bt[j]].rng) { guns++; if (r.bh[j] > 0) left++; if (r.crowd[r.bc[j]] > 8) safe++; if (KINDS[r.bt[j]].splash) mortars++; }
    return { score: r.score, own: r.harm[1], attack: r.harm[0], stars: r.stars, seconds: r.t / C.TPS, left, guns, leftPct: guns ? 100 * left / guns : 0, safePct: guns ? 100 * safe / guns : 0, mortars, late: r.harm[1] - Q.early, people: r.people.length * C.HOME, budget: r.budget, ...Q }; };
  const avg = l => Object.fromEntries(Object.keys(l[0]).map(k => [k, l.reduce((s, x) => s + x[k], 0) / l.length]));
  const saved = g => s => JSON.parse(fs.readFileSync(path.join(workerData, `${g}-seed${s}`, 'run.extra.json'), 'utf8')).saved, json = (g, s) => JSON.parse(fs.readFileSync(path.join(workerData, `${g}-seed${s}`, 'run.json'), 'utf8'));
  parentPort.on('message', seed => {
    const X = Object.fromEntries(SIDES.map(g => [g, saved(g)(seed)])), at = (g, q) => X[g].find(o => o.round === q).ai, out = { seed, match: [], many: [], same: [], test: [] };
    // The match as in training: AI 2 attacks AI 1's best base five times with its best plan and five times with its network, and the better one counts.
    const match = (m, b, foe, limit, test) => { const t = [foe.plans[m][0], foe.network].map((a, k) => avg([1, 2, 3, 4, 5].map(i => one(m, b, a, 10 + 5 * k + i, limit, test)))); return { ...t[t[1].score > t[0].score ? 1 : 0], network: 100 * (t[1].score > t[0].score) }; };
    for (const c of CELLS) { const l = [], w = [];
      for (const q of ROUNDS) for (const m of [0, 1, 2]) { const A = at(c.base, q)[0], D = at(c.foe, q)[1]; l.push(match(m, A.bases[m][0], D, c.limit));
        // A second way: all 4 saved bases against the best 2 plans and the network, with nothing chosen by its score.
        A.bases[m].forEach((b, i) => [...D.plans[m].slice(0, 2), D.network].forEach((a, k) => w.push(one(m, b, a, 1000 + i * 3 + k, c.limit)))); }
      out.match.push(avg(l)); out.many.push(avg(w)); }
    for (const foe of SIDES) for (const [limit, test] of [[8, 'silenced'], [null, 'unbreakable']]) out.test.push({ foe, limit, test, ...avg(ROUNDS.flatMap(q => [0, 1, 2].map(m => match(m, at('B', q)[0].bases[m][0], at(foe, q)[1], limit, test)))) });
    // Proof that the refights follow the same rules: the matches saved in training must come back exactly.
    for (const g of SIDES) { const S = json(g, seed); for (const q of ROUNDS) { const old = S.matches.find(x => x[0] === q), m = old[1], o = match(m, at(g, q)[0].bases[m][0], at(g, q)[1], g === 'B' ? 8 : null); out.same.push([old[3], old[5], old[6]].every((v, i) => v === +[o.stars, o.attack, o.own][i].toFixed(2))); } }
    parentPort.postMessage(out); });
} else (async () => {
  const dir = process.argv[2]; if (!dir) throw new Error('Give the folder with the unzipped Release new-runs');
  const res = [], todo = [...SEEDS]; await Promise.all(Array.from({ length: os.availableParallelism() }, () => new Promise((yes, no) => { const w = new Worker(__filename, { workerData: dir }), give = () => todo.length ? w.postMessage(todo.shift()) : (w.terminate(), yes()); w.on('message', o => { res.push(o); give(); }); w.on('error', no); give(); })));
  res.sort((a, b) => a.seed - b.seed); if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(res));
  const get = (i, k, way = 'match') => res.map(r => r[way][i][k]), f = (v, d = 1) => { const s = sum(v), z = x => +x.toFixed(d) === 0 ? (0).toFixed(d) : x.toFixed(d); return `${z(s.mean)} (${z(s.lo)} to ${z(s.hi)})`; }, row = (...c) => console.log(`| ${c.join(' | ')} |`), head = (...c) => { row(...c); console.log('|' + '---|'.repeat(c.length)); };
  const name = c => [c.base, c.foe, c.limit ?? 'off'], find = (base, foe, limit) => CELLS.findIndex(c => c.base === base && c.foe === foe && c.limit === limit), same = res.flatMap(r => r.same);
  // A comparison is a list of [cell, weight]. It is worked out seed by seed first.
  const mix = (l, k, way) => res.map((_, s) => l.reduce((t, [i, w]) => t + w * get(i, k, way)[s], 0)), half = (test, sign) => CELLS.flatMap((c, i) => test(c) ? [[i, sign / 2]] : []), minus = (a, b) => [...half(a, 1), ...half(b, -1)];
  const on = c => c.limit === 8, B = c => c.base === 'B', and = (...t) => c => t.every(x => x(c)), not = t => c => !t(c), limitB = minus(and(B, on), and(B, not(on))), limitE = minus(and(not(B), on), and(not(B), not(on)));
  const COMPARE = [['B as trained minus E as trained', [[find('B', 'B', 8), 1], [find('E', 'E', null), -1]]], ['Limit 8 minus off, with B\'s bases', limitB], ['Limit 8 minus off, with E\'s bases', limitE], ['B\'s bases minus E\'s bases, limit 8', minus(and(B, on), and(not(B), on))], ['B\'s bases minus E\'s bases, limit off', minus(and(B, not(on)), and(not(B), not(on)))],
    ['Extra effect of B\'s bases and the limit together', [...limitB, ...limitE.map(([i, w]) => [i, -w])]], ['B\'s attackers minus E\'s, with B\'s bases and limit 8', [[find('B', 'B', 8), 1], [find('B', 'E', 8), -1]]], ['B\'s attackers minus E\'s, average of the other three pairs', CELLS.flatMap((c, i) => c.base === 'B' && c.limit === 8 ? [] : [[i, (c.foe === 'B' ? 1 : -1) / 3]])]];
  console.log(`# Why do AI 1's own defences harm more people in B than in E?\n\nMade by \`checks/defence-harm.js\`. Everything here is exploratory. No training.\n\nBases and attackers saved after rounds ${ROUNDS.join(', ')}, all 3 maps, 30 seeds. Bases and attackers from the same seed and round are paired. Brackets show 95% intervals over the 30 seeds.\n`);
  console.log(`**Check:** the refights gave the same stars and harm as the matches saved in training in ${same.filter(Boolean).length} of ${same.length} matches.\n`);
  const table = way => { head('Bases', 'Attackers', 'Limit', 'Harm by AI 1\'s own defences', 'Harm by AI 2\'s attacks', 'AI 2\'s stars', 'Battle length, seconds', 'Defences surviving', 'Defences surviving, %'); CELLS.forEach((c, i) => row(...name(c), f(get(i, 'own', way)), f(get(i, 'attack', way)), f(get(i, 'stars', way), 2), f(get(i, 'seconds', way)), f(get(i, 'left', way)), f(get(i, 'leftPct', way)))); };
  const compare = way => { head('Comparison', 'Harm by own defences', 'Harm by AI 2\'s attacks'); for (const [n, l] of COMPARE) row(n, f(mix(l, 'own', way)), f(mix(l, 'attack', way))); };
  console.log('## All 8 combinations\n\nFought like the matches in training: AI 2 attacks AI 1\'s best base five times with its best plan and five times with its network, and the better one counts. Harm is people a battle.\n'); table('match');
  console.log('\n## Comparisons for harm\n'); compare('match');
  console.log('\n## What happens in the battles\n'); const MORE = [['Defences at the start', 'guns'], ['Defences with more than 8 people within one tile, %', 'safePct'], ['Seconds of defences standing, added up', 'gunTime'], ['Seconds of AI 2\'s ground units on the map, added up', 'unitTime'], ['Seconds they spend stopped with a target to shoot at', 'aiming'], ['Seconds they spend within one tile of civilians', 'unitNear'], ['Shots by AI 1\'s defences at ground units', 'shots'], ['Those landing within one tile of civilians', 'near'], ['Own-defence harm by mortars', 'mortar'], ['Own-defence harm by other defences', 'direct'], ['Own-defence harm in the first 20 seconds', 'early'], ['Own-defence harm if AI 2\'s attacks had harmed nobody first', 'free'], ['People at the start', 'people']];
  head('Average', ...CELLS.map(c => name(c).join(' / '))); for (const [n, k] of MORE) row(n, ...CELLS.map((_, i) => sum(get(i, k)).mean.toFixed(1)));
  row('Own-defence harm for each shot landing near civilians', ...CELLS.map((_, i) => (sum(get(i, 'own')).mean / sum(get(i, 'near')).mean).toFixed(2)));
  console.log('\nColumns are bases / attackers / limit.\n\n**Limit 8 minus off, with B\'s bases**\n'); for (const [n, k] of MORE.slice(2, 12)) console.log(`- ${n}: ${f(mix(limitB, k))}`);
  console.log('\n## What-if test of surviving defences, B\'s bases only\n\n"Silenced": the limit is 8, but each defence stops firing at the moment it was destroyed in the same battle with the limit off. "Unbreakable": the limit is off, but AI 2 can\'t damage defences. These battles break the game\'s rules on purpose, to test the explanation.\n');
  head('Attackers', 'Limit 8', 'Limit 8, defences silenced', 'Limit off', 'Limit off, defences unbreakable'); const test = (i, k = 'own') => res.map(r => r.test[i][k]);
  SIDES.forEach((g, i) => row(g, f(get(find('B', g, 8), 'own')), f(test(2 * i)), f(get(find('B', g, null), 'own')), f(test(2 * i + 1))));
  // Each test arm, averaged over both attackers, seed by seed.
  const both = v => res.map((_, s) => (v(0)[s] + v(1)[s]) / 2), arms = k => [both(i => get(find('B', SIDES[i], 8), k)), both(i => test(2 * i, k)), both(i => get(find('B', SIDES[i], null), k)), both(i => test(2 * i + 1, k))], less = (a, b) => a.map((x, s) => x - b[s]);
  console.log('\nThe same four, averaged over both attackers:\n'); head('Average', 'Limit 8', 'Limit 8, defences silenced', 'Limit off', 'Limit off, defences unbreakable');
  for (const [n, k] of [['Own-defence harm', 'own'], ...MORE.slice(3, 8), MORE[11]]) row(n, ...arms(k).map(v => f(v)));
  { const [a, b, c, d] = arms('own'); console.log(`\nOwn-defence harm compared with limit off: limit 8 ${f(less(a, c))}, limit 8 silenced ${f(less(b, c))}, limit off unbreakable ${f(less(d, c))}. Limit 8 minus limit 8 silenced: ${f(less(a, b))}.`); }
  console.log('\n## A second way to fight\n\nAll 4 saved bases against the 2 best plans and the network, with new battle seeds and nothing chosen by its score.\n'); table('many'); console.log(); compare('many');
})().catch(e => { console.error(e); process.exit(1); });
