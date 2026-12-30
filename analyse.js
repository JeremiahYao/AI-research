// The analysis in PROTOCOL.md, written before any of the new runs. It trains nothing and changes no result.
// Use: node analyse.js DIR            reads the full run files of the new runs in DIR
//      node analyse.js DIR original   does the same for the original 60 runs
// It prints the report. The extra check with different shuffles takes about a minute.
const fs = require('fs'), path = require('path');
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const N = require('./new-runs.js'), OLD = require('./experiment.js'), { read } = require('./engine.js');
const GAP = 6, LAST_TIME = 14;   // the smallest gap that matters, and the top of prediction 1, both chosen by the student before the runs

// ---- Statistics ----
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const sd = a => { const u = mean(a); return Math.sqrt(a.reduce((t, x) => t + (x - u) ** 2, 0) / (a.length - 1)); };
// The t value that leaves 2.5% in each tail, found by adding up the t distribution in small steps (Simpson's rule).
function t95(df) {
  const f = x => (1 + x * x / df) ** (-(df + 1) / 2), area = (a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };
  // x = tan(u) turns the endless tail into a finite range
  const g = u => f(Math.tan(u)) / Math.cos(u) ** 2; let half = 0; { const n = 20000, b = Math.PI / 2 - 1e-7, h = b / n; half = g(0) + g(b); for (let i = 1; i < n; i++) half += g(i * h) * (i % 2 ? 4 : 2); half *= h / 3; }
  let lo = 0, hi = 20; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (area(0, m) / half < .95) lo = m; else hi = m; } return lo;
}
const T = new Map(), tFor = df => { if (!T.has(df)) T.set(df, t95(df)); return T.get(df); };
// Average, spread and 95% confidence interval of a list with one number for each seed.
const sum = d => { const u = mean(d), e = d.length > 1 ? tFor(d.length - 1) * sd(d) / Math.sqrt(d.length) : NaN; return { n: d.length, mean: u, sd: d.length > 1 ? sd(d) : NaN, lo: u - e, hi: u + e, min: Math.min(...d), max: Math.max(...d), up: d.filter(x => x > 1e-9).length }; };
// Paired permutation test, exact. If two groups were really the same, each seed's difference could just as well have had the opposite sign.
// p is the share of all ways to choose the signs whose average is at least as far from zero. Scores have 2 decimals, so counting in hundredths covers every way without listing them.
function permutation(d) {
  const w = d.map(x => Math.round(Math.abs(x) * 100)), all = w.reduce((a, b) => a + b, 0), real = Math.abs(d.reduce((a, x) => a + Math.round(x * 100), 0));
  let ways = new Float64Array(all + 1); ways[0] = 1;   // ways[k]: the share of sign choices where the positive ones add up to k
  for (const v of w) { const next = new Float64Array(all + 1); for (let k = 0; k <= all; k++) if (ways[k]) { next[k] += ways[k] / 2; next[k + v] += ways[k] / 2; } ways = next; }
  let p = 0; for (let k = 0; k <= all; k++) if (Math.abs(2 * k - all) >= real) p += ways[k]; return p;
}

// ---- The rules in PROTOCOL.md ----
const mainVerdict = s => s.lo > GAP ? 'The rule still matters' : s.lo > -GAP && s.hi < GAP ? 'Too small to matter' : 'Not clear';
// A prediction is right or wrong on the averages. Separately, the interval is clear if all of it is on one side.
const PREDICTIONS = {
  1: s => ({ right: s.mean > GAP && s.mean < LAST_TIME, clear: s.lo > GAP && s.hi < LAST_TIME ? 'clearly right' : s.hi <= GAP || s.lo >= LAST_TIME ? 'clearly wrong' : 'not clear' }),
  2: steps => ({ right: steps.every(s => s.mean > 0), clear: steps.every(s => s.lo > 0) ? 'clearly right' : steps.some(s => s.hi <= 0) ? 'clearly wrong' : 'not clear' }),   // A minus B, B minus C, C minus D
  3: s => ({ right: s.mean < 0, clear: s.hi < 0 ? 'clearly right' : s.lo >= 0 ? 'clearly wrong' : 'not clear' }) };   // B minus E

// ---- Reading ----
// One row for each finished run: { group, seed, and every number new-runs.js measures }.
const load = (dir, original) => { const found = N.files(dir), planned = original ? OLD.list('full').map(r => ({ ...r, group: r.condition, extra: '' })) : N.list('full'); return planned.map(r => N.look(found, r)); };
const pick = (rows, g, k) => new Map(rows.filter(r => r.group === g && r[k] !== undefined).map(r => [r.seed, r[k]]));
// The seeds that finished in both groups, and the first group minus the second.
const minus = (a, b) => [...a.keys()].filter(s => b.has(s)).map(s => a.get(s) - b.get(s));
const gap = (rows, a, b, k) => minus(pick(rows, a, k), pick(rows, b, k));

// ---- The extra check: a different set of 200 shuffles for every base ----
// The seed of each shuffle comes from the run, the round, the map and the base, so no two bases share one and the check can be repeated exactly.
if (!isMainThread && workerData?.shuffles) {
  const C = new Function(read('core.js') + '\nreturn{hiding,shuffled,chance}')();
  parentPort.on('message', ({ i, job }) => parentPort.postMessage({ i, out: job.map(({ m, b, first }) => { let s = 0; for (let k = 0; k < 200; k++) s += C.hiding(m, C.shuffled(m, b, first + k)); return [C.hiding(m, b), s / 200, C.chance(m, b)]; }) }));
}
async function otherShuffles(runs) {
  const jobs = [], where = [];
  for (const run of runs) {
    // New runs saved the bases of every exam. The main score only uses those up to round 150. The original runs only kept the final ones.
    const exams = run.X ? run.X.saved.filter(o => o.round <= 150).map(o => [o.round, o.ai[0].bases]) : [[run.S.round, run.S.ai[0].pops.map(l => [...l].sort((x, y) => (x.f ?? 9) - (y.f ?? 9)).slice(0, 4).map(p => p.b))]];
    for (const [round, bases] of exams) { where.push({ run, round }); jobs.push(bases.flatMap((l, m) => l.map((b, i) => ({ m, b, first: 1000 + 200 * ((('ABCDEFG'.indexOf(run.group) * 100 + run.seed) * 10 + Math.max(0, N.KEEP.indexOf(round))) * 12 + m * 4 + i) })))); }
  }
  const out = Array(jobs.length); let next = 0;
  await Promise.all(Array.from({ length: Math.min(require('os').availableParallelism(), jobs.length) }, () => new Promise((yes, no) => { const w = new Worker(__filename, { workerData: { shuffles: true } });
    const give = () => { if (next < jobs.length) { const i = next++; w.postMessage({ i, job: jobs[i] }); } else { w.terminate(); yes(); } }; w.on('message', m => { out[m.i] = m.out; give(); }); w.on('error', no); give(); })));
  return where.map(({ run, round }, i) => ({ group: run.group, seed: run.seed, round, hiding: 100 * mean(out[i].map(v => v[0])), other: 100 * mean(out[i].map(v => v[1])), same: 100 * mean(out[i].map(v => v[2])), saved: run.S.hist.find(q => q[0] === round) }));
}

// ---- The report ----
const f = (x, d = 1) => x.toFixed(d).replace(/^-(0\.?0*)$/, '$1'), P = p => p < .001 ? 'below 0.001' : p.toFixed(3);
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${'---|'.repeat(head.length)}`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');
const ci = s => `${f(s.mean)} (${f(s.lo)} to ${f(s.hi)})`;
const COMPARE = [['A', 'E'], ['D', 'B'], ['A', 'F'], ['D', 'E'], ['A', 'B'], ['B', 'C'], ['C', 'D'], ['F', 'G'], ['G', 'E']];

function report(rows) {
  const groups = [...'ABCDEFG'].filter(g => rows.some(r => r.group === g)), has = (...g) => g.every(x => groups.includes(x)), out = [];
  const col = (g, k) => sum([...pick(rows, g, k).values()]);
  const part = (late, title) => { const k = late + 'main_measure', h = late + 'total_harm_at_ai1_bases';
    out.push(`## ${title}`, table(['Group', 'Runs', 'Hiding minus chance', 'Standard deviation', 'Range'], groups.map(g => { const s = col(g, k); return [g, s.n, ci(s), f(s.sd), `${f(s.min)} to ${f(s.max)}`]; })),
      table(['Comparison', 'Average difference', 'Standard deviation', 'Range', 'Seeds where the first is higher', 'p'], COMPARE.filter(c => has(...c)).map(([a, b]) => { const d = gap(rows, a, b, k), s = sum(d); return [`${a} minus ${b}`, ci(s), f(s.sd), `${f(s.min)} to ${f(s.max)}`, `${s.up} of ${s.n}`, P(permutation(d))]; })),
      table(['Harm at AI 1\'s bases, people a battle', 'By AI 2\'s attacks', 'By AI 1\'s own defences', 'Total'], groups.map(g => [g, f(col(g, late + 'ai2_attack_harm').mean), f(col(g, late + 'ai1_defence_harm').mean), ci(col(g, h))])),
      ...(has('B', 'E') ? [`Total harm, B minus E: ${ci(sum(gap(rows, 'B', 'E', h)))}`] : [])); };
  part('', 'Rounds 130 to 150, the main results');
  if (has('F', 'G')) { const s = sum(gap(rows, 'F', 'G', 'main_measure')); out.push('## Main comparison', `F minus G is ${ci(s)} in ${s.n} seeds. **${mainVerdict(s)}.**`); }
  const said = (n, text, r) => [n, text, r.right ? 'Right' : 'Wrong', r.clear], told = [];
  if (has('F', 'G')) { const s = sum(gap(rows, 'F', 'G', 'main_measure')); told.push(said(1, `F minus G: ${ci(s)}`, PREDICTIONS[1](s))); }
  if (has(...'ABCD')) { const all = [...'ABCD'].map(g => pick(rows, g, 'main_measure')), seeds = [...all[0].keys()].filter(s => all.every(m => m.has(s))), v = all.map(m => seeds.map(s => m.get(s))), steps = [0, 1, 2].map(i => sum(v[i].map((x, j) => x - v[i + 1][j])));
    told.push(said(2, ['A minus B', 'B minus C', 'C minus D'].map((n, i) => `${n}: ${ci(steps[i])}`).join('; '), PREDICTIONS[2](steps))); }
  if (has('B', 'E')) { const s = sum(gap(rows, 'B', 'E', 'total_harm_at_ai1_bases')); told.push(said(3, `Harm, B minus E: ${ci(s)}`, PREDICTIONS[3](s))); }
  if (told.length) out.push('## Predictions', table(['Prediction', 'Result', 'On the averages', 'On the 95% interval'], told));
  if (rows.some(r => r.late_main_measure !== undefined)) { part('late_', 'Rounds 280 to 300, extra');
    out.push('Change from rounds 130 to 150 to rounds 280 to 300:', table(['Group', 'Hiding minus chance', 'Total harm'], groups.map(g => [g, ...['main_measure', 'total_harm_at_ai1_bases'].map(k => ci(sum(rows.filter(r => r.group === g && r.late_main_measure !== undefined).map(r => r['late_' + k] - r[k]))))]))); }
  if (has('F', 'G')) { const a = pick(rows, 'F', 'main_measure'), b = pick(rows, 'G', 'main_measure'), d = new Map([...a.keys()].filter(s => b.has(s)).map(s => [s, a.get(s) - b.get(s)])), u = mean([...d.values()]), v = mean([...d.values()].map(x => (x - u) ** 2)), pairs = [...d.keys()].flatMap(s => [13, 26].filter(k => d.has(s + k)).map(k => (d.get(s) - u) * (d.get(s + k) - u) / v));
    if (pairs.length) out.push('## Are seeds 13 apart alike?', `Seeds 13 or 26 apart share random numbers in the networks' training. In F minus G, the correlation over their ${pairs.length} pairs is ${f(mean(pairs), 2)}. Near 0 means no sign of a problem. Well above 0 means the intervals are too narrow.`); }
  const all = Object.keys(rows[0]).filter(k => !['group', 'seed'].includes(k) && !k.startsWith('late_'));
  out.push('## Everything recorded, average for each group, rounds 130 to 150', table(['Measure', ...groups], all.map(k => [k, ...groups.map(g => f(col(g, k).mean, 2))])));
  return out.join('\n\n') + '\n';
}
async function shuffleReport(runs) {
  const l = await otherShuffles(runs), byRun = new Map();
  for (const x of l) { const k = x.group + x.seed; if (!byRun.has(k)) byRun.set(k, { group: x.group, seed: x.seed, e: [] }); byRun.get(k).e.push(x); }
  const rows = [...byRun.values()].map(r => ({ group: r.group, seed: r.seed, same: mean(r.e.map(x => x.hiding - x.same)), other: mean(r.e.map(x => x.hiding - x.other)) }));
  const wrong = l.filter(x => Math.abs(x.hiding / 100 - x.saved[13]) > .00051 || Math.abs(x.same / 100 - x.saved[15]) > .00051), groups = [...new Set(rows.map(r => r.group))].sort();
  const line = (n, a, b) => [n, ci(sum(a)), ci(sum(b))];
  return ['## Extra check: different shuffles for each base', `From the bases saved at rounds ${[...new Set(l.map(x => x.round))].join(', ')}. The saved bases give the same hiding and chance as during training in ${l.length - wrong.length} of ${l.length} exams.`,
    table(['Hiding minus chance', 'The same 200 shuffles', 'Different shuffles for each base'], [...groups.map(g => line(g, [...pick(rows, g, 'same').values()], [...pick(rows, g, 'other').values()])), ...COMPARE.filter(c => c.every(g => groups.includes(g))).map(([a, b]) => line(`${a} minus ${b}`, gap(rows, a, b, 'same'), gap(rows, a, b, 'other')))]),
    ...(groups.includes('F') && groups.includes('G') ? [`Verdict on F minus G with different shuffles: **${mainVerdict(sum(gap(rows, 'F', 'G', 'other')))}.**`] : [])].join('\n\n') + '\n';
}
module.exports = { sum, shuffleReport, permutation, tFor, sd, mean, mainVerdict, PREDICTIONS, report, load, otherShuffles, GAP, LAST_TIME };

if (isMainThread && require.main === module) (async () => {
  const [, , dir, original] = process.argv; if (!dir) throw new Error('Say which folder holds the run files');
  const all = load(dir, original === 'original'), good = all.filter(r => r.status === 'finished'), bad = all.filter(r => r.status !== 'finished');
  console.log(`# ${original ? 'The original 60 runs, analysed with the new script' : 'The new runs'}\n\n${good.length} of ${all.length} planned runs finished and are counted.${bad.length ? ' Not counted: ' + bad.map(r => `${r.name} (${r.status})`).join(', ') + '. A comparison leaves out a seed that is missing in either group.' : ''}\n`);
  if (!good.length) return; console.log(report(good.map(r => ({ group: r.group, seed: r.seed, ...r.values })))); console.log(await shuffleReport(good.filter(r => original || r.X)));
})().catch(e => { console.error(e); process.exitCode = 1; });
