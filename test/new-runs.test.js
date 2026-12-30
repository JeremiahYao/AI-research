// The list of new runs, the final step and the analysis. Run files are made up; the check against RESULTS.md uses the original results.csv. Nothing trains.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
const N = require('../new-runs.js'), A = require('../analyse.js'), root = path.join(__dirname, '..'), text = f => fs.readFileSync(path.join(root, f), 'utf8');

test('the list is the 210 runs in PROTOCOL.md', () => {
  const l = N.list('full'), p = text('PROTOCOL.md'); assert.strictEqual(l.length, 210); assert.strictEqual(new Set(l.map(r => r.name)).size, 210);
  for (const [g, [limit, ban]] of Object.entries(N.GROUPS)) { assert.ok(p.includes(`| ${g} | ${limit === 'none' ? 'No limit' : limit} | ${ban ? 'Yes' : 'No'} |`), g); const mine = l.filter(r => r.group === g); assert.deepStrictEqual(mine.map(r => r.shown), Array.from({ length: 30 }, (_, i) => i + 11)); assert.deepStrictEqual(mine.map(r => r.seed), Array.from({ length: 30 }, (_, i) => 1100000 + 100000 * i)); }
  assert.ok(l.every(r => r.rounds === 300 && r.extra === '130,135,140,145,150,280,285,290,295,300')); assert.ok(l.every(r => !require('../experiment.js').SEEDS.includes(r.seed)));
  assert.deepStrictEqual(N.list('test').map(r => [r.seed, r.rounds]), [[999, 5]]); assert.throws(() => N.list('other'));
});

test('no two seeds share the random changes used to train the networks, over 300 rounds', () => {
  // Every change has its own number, made from the seed and a counter. This checks that the training code still works that way (test/extra.test.js checks the counter in a real run).
  const code = text('src/learn.js'), set = k => +code.match(new RegExp(`${k}:(\\d+)`))[1]; assert.ok(code.includes('seed:S.seed*7+S.seedN++*13|0')); const each = 2 * set('brainSteps') * set('pairs'); assert.strictEqual(each, 192);
  const shared = (seeds, rounds) => { const owner = new Map(), pairs = new Set(); for (const s of seeds) for (let k = 1; k <= each * rounds; k++) { const v = s * 7 + k * 13 | 0; if (owner.has(v)) pairs.add(owner.get(v) + ' ' + s); else owner.set(v, s); } return pairs.size; };
  const real = N.SEEDS.map(s => s * N.STEP); assert.strictEqual(shared([...require('../experiment.js').SEEDS, 999, ...real], 300), 0, 'the new seeds, the original ones and the test seed');
  assert.ok(shared(N.SEEDS, 300) > 0, 'the check is sensitive: seeds 11 to 40 themselves do share changes');
  // The other random numbers restart every round from seed + round x 7919. Those starting points are all different too.
  assert.ok(code.includes('R=rng(S.seed+S.round*7919')); const starts = real.flatMap(s => Array.from({ length: 300 }, (_, r) => s + r * 7919)); assert.strictEqual(new Set(starts).size, starts.length);
});

// Rounds outside the two windows hold nonsense that must be ignored.
const made = r => { const S = { round: 300, seed: r.seed, limit: [null, r.limit === 'none' ? null : +r.limit], ban: r.ban, hist: [], crowded: [], matches: [] };
  for (let t = 0; t <= 300; t += 5) { const main = t >= 130 && t <= 150, ok = main || t >= 280, h = Array(17).fill(9); h[0] = t; if (ok) { h[5] = 1; h[13] = main ? .8 : .9; h[14] = .4; h[15] = h[16] = .3; } S.hist.push(h); S.crowded.push([t, ...Array(16).fill(ok ? .5 : 9)]); }
  for (let t = 1; t <= 300; t++) S.matches.push([t, 0, ...(t >= 130 && t <= 150 ? [1, 2, 3, 4, 5, 6] : t >= 280 ? [1, 2, 3, 7, 8, 6] : Array(6).fill(99))]); return S; };
const put = (dir, r, status = 'finished', { extra = true } = {}) => { fs.mkdirSync(dir, { recursive: true }); const limit = r.limit === 'none' ? null : +r.limit;
  fs.writeFileSync(path.join(dir, 'run.record.json'), JSON.stringify({ seed: r.seed, limit, ban: r.ban, rounds: 300, done: status === 'finished' ? 300 : 7, status, start: '2026-12-31T00:00:00Z', fingerprint: 'abc' }));
  if (status === 'finished') fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify(made(r))); if (extra) fs.writeFileSync(path.join(dir, 'run.extra.json'), JSON.stringify({ seed: r.seed, limit, ban: r.ban, saved: N.KEEP.map(round => ({ round })) })); };

test('the final step uses the right rounds, reports every problem and never touches the old results', () => {
  const to = fs.mkdtempSync(path.join(os.tmpdir(), 'new-runs-')), dir = path.join(to, 'in'); fs.mkdirSync(path.join(to, 'results')); fs.writeFileSync(path.join(to, 'results', 'results.csv'), 'old'); fs.writeFileSync(path.join(to, 'RUNLOG.md'), 'old entry\n');
  for (const r of N.list('full')) { if (r.name === 'D-seed11') continue; put(path.join(dir, r.name), r, { 'A-seed11': 'crashed', 'B-seed11': 'stopped early', 'C-seed11': 'running' }[r.name], { extra: r.name !== 'G-seed40' }); }
  put(path.join(dir, 'stranger'), { seed: 1, limit: '0', ban: 0 });
  const { all, bad, short, strangers } = N.combine('full', dir, to); assert.strictEqual(all.length, 210);
  assert.deepStrictEqual(bad.map(r => [r.name, r.status]), [['A-seed11', 'crashed'], ['B-seed11', 'stopped early'], ['C-seed11', 'cut off'], ['D-seed11', 'missing']]); assert.deepStrictEqual(short.map(r => r.name), ['G-seed40']); assert.strictEqual(strangers.length, 1);
  const [h, ...l] = fs.readFileSync(path.join(to, 'results-new', 'results.csv'), 'utf8').trim().split('\n').map(x => x.split(',')), rows = l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
  assert.strictEqual(rows.length, 210); const g = rows.find(r => r.group === 'G' && r.seed === '40'); assert.deepStrictEqual([g.real_seed, g.status, g.main_measure, g.total_harm_at_ai1_bases, g.late_main_measure, g.late_total_harm_at_ai1_bases], ['4000000', 'finished', '50', '9', '60', '15']);
  assert.strictEqual(fs.readFileSync(path.join(to, 'results', 'results.csv'), 'utf8'), 'old'); const log = fs.readFileSync(path.join(to, 'RUNLOG.md'), 'utf8'); assert.ok(log.startsWith('old entry\n') && log.includes('206 finished, 4 missing or failed') && log.includes('G, seed 40: finished and counted, but its extra file'));
  fs.rmSync(to, { recursive: true });
});

test('the statistics are right', () => {
  for (const [df, t] of [[1, 12.7062], [9, 2.262157], [29, 2.045230], [100, 1.983972]]) assert.ok(Math.abs(A.tFor(df) - t) < (df === 1 ? .01 : 1e-4), `t for ${df}: ${A.tFor(df)}`);
  const brute = d => { let n = 0; const real = Math.abs(A.mean(d)); for (let k = 0; k < 2 ** d.length; k++) if (Math.abs(A.mean(d.map((x, i) => k >> i & 1 ? -x : x))) >= real - 1e-9) n++; return n / 2 ** d.length; };
  for (const d of [[1.5, -2.25, 3, .75, 4], [5.12, 6.3, 2.2, 9.1, 1, .02, -.4, 3.3], [0, 0, 1]]) assert.ok(Math.abs(A.permutation(d) - brute(d)) < 1e-12);
});

test('the verdicts follow PROTOCOL.md', () => {
  const s = (lo, hi) => ({ lo, hi, mean: (lo + hi) / 2 });
  for (const [lo, hi, v] of [[6.1, 9, 'The rule still matters'], [6, 9, 'Not clear'], [-5.9, 5.9, 'Too small to matter'], [-6, 5, 'Not clear'], [1, 7, 'Not clear'], [-20, -8, 'Not clear'], [2, 5, 'Too small to matter']]) assert.strictEqual(A.mainVerdict(s(lo, hi)), v);
  const [one, two, three] = [1, 2, 3].map(k => (...x) => Object.values(A.PREDICTIONS[k](x[0])).join());
  assert.deepStrictEqual([s(7, 13), s(5, 11), s(20, 30), s(6, 10), s(3, 9), s(1, 7), s(1, 6)].map(one), ['true,clearly right', 'true,not clear', 'true,clearly right', 'true,not clear', 'false,not clear', 'false,not clear', 'false,clearly wrong']);
  assert.deepStrictEqual([[s(1, 3), s(1, 3), s(1, 3)], [s(1, 3), s(1, 3), s(-1, 3)], [s(1, 3), s(1, 3), s(-3, 1)], [s(-3, -1), s(1, 3), s(1, 3)]].map(two), ['true,clearly right', 'true,not clear', 'false,not clear', 'false,clearly wrong']);
  assert.deepStrictEqual([s(-5, -1), s(-5, 1), s(-1, 5), s(1, 5), s(0, 0)].map(three), ['true,clearly right', 'true,not clear', 'false,not clear', 'false,clearly wrong', 'false,clearly wrong']);
});

// Groups with known answers: F minus G is 10 on average, and seeds missing in one group are left out.
test('the report finds the answer that was put in', () => {
  const at = { A: 70, B: 50, C: 25, D: 10, E: 5, F: 0, G: -10 }, rows = N.list('full').filter(r => r.name !== 'G-seed11').map(r => { const v = at[r.group] + (r.group === 'G' ? 0 : r.shown % 2 ? 1 : -1), harm = { B: 20, E: 25 }[r.group] ?? 10; return { group: r.group, seed: r.shown, main_measure: v, total_harm_at_ai1_bases: harm, ai2_attack_harm: 4, ai1_defence_harm: harm - 4, late_main_measure: v + 3, late_total_harm_at_ai1_bases: harm - 1, late_ai2_attack_harm: 4, late_ai1_defence_harm: harm - 5 }; });
  const out = A.report(rows); assert.match(out, /F minus G is 10\.0 \(9\.6 to 10\.4\) in 29 seeds\. \*\*The rule still matters\.\*\*/);
  assert.match(out, /\| 1 \| F minus G: .* \| Right \| clearly right \|/); assert.match(out, /\| 2 \| A minus B: 20\.0 .* \| Right \| clearly right \|/); assert.match(out, /\| 3 \| Harm, B minus E: -5\.0 .* \| Right \| clearly right \|/); assert.match(out, /\| G \| 3\.0 \(3\.0 to 3\.0\) \| -1\.0 \(-1\.0 to -1\.0\) \|/);
});

test('on the original 60 runs it gives the numbers in RESULTS.md and AUDIT.md', () => {
  const [h, ...l] = text('results/results.csv').trim().split('\n').map(x => x.split(',')), rows = l.map(r => { const o = Object.fromEntries(h.map((k, i) => [k, r[i]])), n = { group: o.condition, seed: +o.seed }; for (const k of h.slice(7, -1)) n[k] = +o[k]; n.total_harm_at_ai1_bases = n.ai2_attack_harm + n.ai1_defence_harm; return n; });
  const cells = t => t.split('\n').filter(x => x.startsWith('|')).map(x => x.split('|').slice(1, -1).map(c => c.trim())), mine = cells(A.report(rows)), R = text('RESULTS.md'), section = (doc, from, to) => cells(doc.slice(doc.indexOf(from), doc.indexOf(to, doc.indexOf(from)))), find = (...first) => mine.find(r => first.every((x, i) => r[i] === x)); let checked = 0;
  const equal = (a, b) => { assert.strictEqual(a, b); checked++; };
  const top = R.slice(R.indexOf('The main measure is the share'));
  for (const r of cells(top.slice(0, top.indexOf('### Seed by seed'))).slice(2)) { const m = mine.find(q => q[0] === r[0] && q[1] === '10'); equal(m[2].split(' ')[0], r[2]); equal(m[4], r[3]); }
  for (const r of section(R, '### Seed by seed', '**95% confidence').slice(2)) { const m = find(r[1]); equal(m[1].split(' ')[0], r[2]); equal(m[3], r[3]); equal(m[4], r[4]); }
  for (const r of section(R, '**95% confidence', '## Predictions').slice(2)) equal(find(r[0])[1], `${r[1]} (${r[2]})`);
  for (const r of section(R, '| Comparison, main measure |', '**Differences between maps').slice(2)) equal(find(r[0].split(': ')[1])[5], r[2]);
  for (const r of section(R, '## Comparison group', '- **Only').slice(2)) equal(mine.find(q => q[0] === r[0] && q[1] === '10')[2], r[1].split('),')[0] + ')');
  // F minus G, with AI 2's bases in F in the place of G, is the "AI 1 minus AI 2" cell of RESULTS.md.
  const fake = [...rows, ...rows.filter(r => r.group === 'F').map(r => ({ ...r, group: 'G', main_measure: r.ai2_hiding_pct - r.ai2_chance_pct }))]; equal(cells(A.report(fake)).find(r => r[0] === 'F minus G')[1], section(R, '## Comparison group', '- **Only').find(r => r[0] === 'F')[3].split('),')[0] + ')');
  const harm = section(text('AUDIT.md'), '## Harm in battles', "A's total"); harm[0].slice(1).forEach((g, i) => { const m = mine.find(q => q[0] === g && q.length === 4 && !['A minus E'].includes(q[0])); equal(m[1], harm[2][i + 1]); equal(m[2], harm[3][i + 1]); equal(m[3].split(' ')[0], harm[4][i + 1]); });
  assert.strictEqual(checked, 12 + 12 + 4 + 4 + 6 + 1 + 18);
});
