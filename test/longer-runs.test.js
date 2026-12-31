// The longer runs in PROTOCOL-600.md: the list, the final step, the analysis and the check of the first 300 rounds. Run files are made up. Only the last test trains, 5 rounds with the test seed.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const L = require('../longer-runs.js'), N = require('../new-runs.js'), A = require('../analyse.js'), Z = require('../analyse-600.js'), root = path.join(__dirname, '..'), text = f => fs.readFileSync(path.join(root, f), 'utf8');

test('the list is the 60 runs in PROTOCOL-600.md, with the seeds and settings of the old ones', () => {
  const l = L.list('full'), old = N.list('full'); assert.strictEqual(l.length, 60); assert.deepStrictEqual([...new Set(l.map(r => r.group))], ['F', 'G']);
  for (const r of l) { const o = old.find(x => x.name === r.name); assert.deepStrictEqual([r.seed, r.shown, r.limit, r.ban], [o.seed, o.shown, o.limit, o.ban]); assert.deepStrictEqual([r.rounds, r.mark, r.extra], [600, 300, '280,285,290,295,300,430,435,440,445,450,580,585,590,595,600']); }
  assert.deepStrictEqual(L.list('test').map(r => [r.seed, r.limit, r.ban, r.rounds]), [[999, '0', 0, 5]]); assert.throws(() => L.list('other'));
  const prints = L.oldPrints(root); assert.ok(l.every(r => /^[0-9a-f]{16}$/.test(prints.get(r.name)))); const log = text('RUNLOG.md'); assert.ok(l.every(r => log.includes(`| ${r.group} | ${r.shown} | ${r.limit} | yes | finished | 300 of 300 |`) && log.includes(prints.get(r.name))));
});

test('no two seeds share the random changes used to train the networks, over 600 rounds', () => {
  const owner = new Map(), starts = new Map(); for (const s of [...L.SEEDS.map(s => s * N.STEP), ...require('../experiment.js').SEEDS, 999]) {
    for (let k = 1; k <= 192 * 600; k++) { const v = s * 7 + k * 13 | 0; assert.ok(!owner.has(v) || owner.get(v) === s, `${s} and ${owner.get(v)}`); owner.set(v, s); }
    for (let r = 0; r < 600; r++) { const v = s + r * 7919; assert.ok(!starts.has(v)); starts.set(v, s); } }
});

// Hiding minus chance is 10 at round 150, 20 at 300, 30 at 450 and 40 at 600. Rounds outside the windows hold nonsense that must be ignored.
const made = (r, rounds) => { const S = { round: rounds, seed: r.seed, limit: [null, r.limit === 'none' ? null : +r.limit], ban: r.ban, hist: [], crowded: [], matches: [], fair: [], snaps: [] };
  for (let t = 0; t <= rounds; t += 5) { const w = L.WINDOWS.findIndex(e => t >= e - 20 && t <= e), h = Array(17).fill(9); h[0] = t; if (w >= 0) { h[13] = .4 + .1 * w; h[15] = .3; } S.hist.push(h); S.crowded.push([t, ...Array(16).fill(1)]); } for (let t = 1; t <= rounds; t++) S.matches.push([t, 0, 1, 2, 3, 4, 5, 6]); return S; };
const extra = (r, keep) => ({ seed: r.seed, limit: r.limit === 'none' ? null : +r.limit, ban: r.ban, saved: keep.map(round => ({ round, ai: [round] })) });
const put = (dir, r, { status = 'finished', print, whole = true } = {}) => { fs.mkdirSync(dir, { recursive: true }); const save = (f, o) => fs.writeFileSync(path.join(dir, f), JSON.stringify(o));
  save('run.record.json', { seed: r.seed, limit: r.limit === 'none' ? null : +r.limit, ban: r.ban, rounds: 600, done: status === 'finished' ? 600 : 310, status, start: '2026-12-31T00:00:00Z', fingerprint: 'abc', ...(print ? { mark: { round: 300, fingerprint: print } } : {}) }); if (status === 'finished') save('run.json', made(r, 600)); if (whole) save('run.extra.json', extra(r, L.KEEP)); };

test('the final step uses the right rounds, lists every problem and never touches older results', () => {
  const to = fs.mkdtempSync(path.join(os.tmpdir(), 'longer-')), dir = path.join(to, 'in'), old = text('results-new/results.csv'); for (const d of ['results', 'results-new']) fs.mkdirSync(path.join(to, d)); fs.writeFileSync(path.join(to, 'results', 'results.csv'), 'old'); fs.writeFileSync(path.join(to, 'results-new', 'results.csv'), old); fs.writeFileSync(path.join(to, 'RUNLOG.md'), 'old entry\n');
  const prints = L.oldPrints(root); for (const r of L.list('full')) if (r.name !== 'G-seed11') put(path.join(dir, r.name), r, { 'F-seed11': { status: 'crashed' }, 'F-seed12': { print: 'different' }, 'G-seed13': {}, 'G-seed14': { print: prints.get('G-seed14'), whole: false } }[r.name] || { print: prints.get(r.name) });
  put(path.join(dir, 'stranger'), { seed: 1, limit: '0', ban: 1 });
  const o = L.combine('full', dir, to); assert.deepStrictEqual(o.bad.map(r => [r.name, r.status]), [['F-seed11', 'crashed'], ['G-seed11', 'missing']]); assert.deepStrictEqual(o.differ.map(r => [r.name, r.same]), [['F-seed12', 'no'], ['G-seed13', 'unknown']]); assert.deepStrictEqual(o.short.map(r => r.name), ['G-seed14']); assert.deepStrictEqual(o.strangers, [path.join('stranger', 'run.record.json')]);
  const rows = L.rowsOf(path.join(to, 'results-600', 'results.csv')); assert.strictEqual(rows.length, 60); const g = rows.find(r => r.group === 'G' && r.seed === '40'); assert.deepStrictEqual([g.real_seed, g.people_limit, g.penalty, g.first_300_rounds_same, g.main_measure_150, g.main_measure_300, g.main_measure_450, g.main_measure_600], ['4000000', 'none', '1', 'yes', '10', '20', '30', '40']);
  assert.strictEqual(fs.readFileSync(path.join(to, 'results', 'results.csv'), 'utf8'), 'old'); assert.strictEqual(fs.readFileSync(path.join(to, 'results-new', 'results.csv'), 'utf8'), old); const log = fs.readFileSync(path.join(to, 'RUNLOG.md'), 'utf8'), bad = fs.readFileSync(path.join(to, 'results-600', 'problems.md'), 'utf8');
  assert.ok(log.startsWith('old entry\n') && log.includes('60 planned, 58 finished, 2 missing or failed. The first 300 rounds are the same as before in 56 of 58')); for (const t of ['F, seed 11: crashed after 310', 'F, seed 12: finished and counted, but its first 300 rounds are not the same', 'G, seed 13: finished and counted, but its first 300 rounds could not be compared', 'G, seed 14: finished and counted, but its extra file']) assert.ok(bad.includes(t), t);
  fs.rmSync(to, { recursive: true });
});

test('the predictions follow PROTOCOL-600.md', () => {
  const s = (lo, hi) => ({ lo, hi, mean: (lo + hi) / 2 }), say = k => x => Object.values(Z.PREDICTIONS[k](x)).join();
  assert.deepStrictEqual([s(-5, -1), s(-5, 1), s(-1, 5), s(1, 5), s(-2, 2)].map(say(1)), ['true,clearly right', 'true,not clear', 'false,not clear', 'false,clearly wrong', 'false,not clear']);
  assert.deepStrictEqual([s(1, 5), s(2, 6), s(4, 8), s(3, 7), s(5, 9), s(7, 9)].map(say(2)), ['true,clearly right', 'true,clearly right', 'true,not clear', 'true,not clear', 'false,not clear', 'false,clearly wrong']);
});

test('the analysis gives the known gaps on the old runs, 13.6 and 8.4', () => {
  const rows = L.rowsOf(path.join(root, 'results-new', 'results.csv')).filter(r => 'FG'.includes(r.group)).map(r => ({ group: r.group, seed: +r.seed, at: { 150: +r.main_measure, 300: +r.late_main_measure } })), p = Z.pairs(rows, [150, 300]), show = d => { const s = A.sum(d); return [s.n, ...[s.mean, s.lo, s.hi].map(x => x.toFixed(1))].join(' '); };
  assert.strictEqual(show(p.map(x => x.gap[150])), '30 13.6 11.5 15.7'); assert.strictEqual(show(p.map(x => x.gap[300])), '30 8.4 6.4 10.4'); assert.strictEqual(show(Z.change(p, 150, 300)), '30 -5.2 -7.7 -2.7');
  assert.match(Z.report(rows, [150, 300], 150, 300, false), /\| 130 to 150 \|.*\| 13\.6 \(11\.5 to 15\.7\) \|[^]*\| 280 to 300 \|.*\| 8\.4 \(6\.4 to 10\.4\) \|/);
});

test('a seed that does not match counts in the main result and is left out of the second one, and a missing one is left out of both', () => {
  // The gap falls by 4 in every seed, except seed 12, where it falls by 33 and the first 300 rounds don't match.
  const rows = L.list('full').filter(r => r.name !== 'G-seed11').map(r => ({ group: r.group, seed: r.shown, same: r.name === 'F-seed12' ? 'no' : 'yes', at: r.group === 'G' ? { 300: 0, 450: 0, 600: 0 } : { 300: 9, 450: 7, 600: r.shown === 12 ? -24 : 5 } }));
  const [main, rest] = Z.report(rows, [300, 450, 600], 300, 600, true).split('## Without'); assert.match(main, /\*\*-5\.0 \(.*\)\*\* in 29 seeds\. The gap went down in 29 of 29/); assert.match(rest, /Left out here only: 12\.[^]*\*\*-4\.0 \(-4\.0 to -4\.0\)\*\* in 28 seeds/); assert.match(rest, /6-point rule: \*\*Too small to matter\.\*\*/);
});

test('the first difference from an old run is found, up to round 300 only', () => {
  const r = L.list('full')[0], old = made(r, 300), oldX = extra(r, N.KEEP), go = change => { const S = made(r, 600), X = extra(r, L.KEEP); change?.(S, X); return Z.firstDifference(old, S, oldX, X); };
  assert.strictEqual(go(), null); assert.strictEqual(go(S => { S.matches[300][3] = 77; S.hist.at(-1)[13] = 7; }), null, 'later rounds are new'); assert.deepStrictEqual(go(S => { S.matches[41][3] = 77; S.hist[20][13] = 7; }), [42, 'matches']); assert.deepStrictEqual(go((S, X) => { X.saved[2].ai = ['other']; }), [290, 'extra']);
});

test('training has not changed, and --mark notes the fingerprint of the shorter run without changing the longer one', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mark-')), go = (name, seed, rounds, ...more) => { const p = spawnSync(process.execPath, [path.join(root, 'run.js'), '--seed', seed, '--limit', '0', '--rounds', rounds, '--out', path.join(dir, name + '.json'), ...more], { encoding: 'utf8' }); return p.status ? p.stderr : JSON.parse(fs.readFileSync(path.join(dir, name + '.record.json'))); };
  assert.match(go('no', '999', '2', '--mark', '3'), /--mark must be/); const long = go('long', '999', '5', '--mark', '2'), short = go('short', '999', '2');
  assert.strictEqual(long.fingerprint, 'da4ef08e885307a2'); assert.deepStrictEqual(long.mark, { round: 2, fingerprint: short.fingerprint }); assert.ok(!('mark' in short)); fs.rmSync(dir, { recursive: true });
});
