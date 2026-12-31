// The analysis in PROTOCOL-600.md, written before any of the longer runs. It trains nothing and changes no result.
// Use: node analyse-600.js DIR OLD        reads the full files of the longer runs in DIR, and compares them with the old 300-round runs in OLD (the Release new-runs)
//      node analyse-600.js OLD rehearsal  a rehearsal on the old runs, with rounds 130-150 and 280-300 in place of 280-300 and 580-600
const fs = require('fs'), path = require('path');
const A = require('./analyse.js'), N = require('./new-runs.js'), L = require('./longer-runs.js');

// ---- The rules in PROTOCOL-600.md. The 6-point rule for the gap itself is mainVerdict in analyse.js. ----
const PREDICTIONS = {
  1: s => ({ right: s.mean < 0, clear: s.hi < 0 ? 'clearly right' : s.lo > 0 ? 'clearly wrong' : 'not clear' }),   // the change in the gap: it shrinks
  2: s => ({ right: s.mean <= A.GAP, clear: s.hi <= A.GAP ? 'clearly right' : s.lo > A.GAP ? 'clearly wrong' : 'not clear' }) };   // the gap at the end: 6 or less

// ---- Numbers ----
// A row is one finished run: { group, seed as shown in tables, same, at: { 150: score, 300: score, ... } }. A seed counts if it finished in both groups.
const pairs = (rows, ends) => { const of = g => new Map(rows.filter(r => r.group === g).map(r => [r.seed, r])), F = of('F'), G = of('G');
  return [...F.keys()].filter(s => G.has(s)).sort((a, b) => a - b).map(s => ({ seed: s, same: F.get(s).same === 'yes' && G.get(s).same === 'yes', F: F.get(s).at, G: G.get(s).at, gap: Object.fromEntries(ends.map(e => [e, F.get(s).at[e] - G.get(s).at[e]])) })); };
const change = (p, from, to) => p.map(x => x.gap[to] - x.gap[from]);

// ---- The report ----
const f = (x, d = 1) => x.toFixed(d).replace(/^-(0\.?0*)$/, '$1'), ci = s => `${f(s.mean)} (${f(s.lo)} to ${f(s.hi)})`, P = p => p < .001 ? 'below 0.001' : p.toFixed(3), when = e => `${e - 20} to ${e}`;
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${'---|'.repeat(head.length)}`, ...rows.map(r => `| ${r.join(' | ')} |`)].join('\n');
function verdicts(p, from, to) {
  const c = A.sum(change(p, from, to)), g = A.sum(p.map(x => x.gap[to])), one = PREDICTIONS[1](c), two = PREDICTIONS[2](g), say = r => [r.right ? 'Right' : 'Wrong', r.clear];
  return { c, g, text: [`The F minus G gap at rounds ${when(to)} minus the gap at rounds ${when(from)}: **${ci(c)}** in ${c.n} seeds. The gap went down in ${change(p, from, to).filter(x => x < -1e-9).length} of ${c.n}. p = ${P(A.permutation(change(p, from, to)))}.`,
    `The gap at rounds ${when(to)} is ${ci(g)}. By the 6-point rule: **${A.mainVerdict(g)}.**`,
    table(['Prediction', 'Result', 'On the average', 'On the 95% interval'], [['1. The gap will shrink', `Change: ${ci(c)}`, ...say(one)], [`2. The gap will be ${A.GAP} or less`, `Gap: ${ci(g)}`, ...say(two)]])].join('\n\n') };
}
function report(rows, ends, from, to, checked) {
  const p = pairs(rows, ends), out = ['## Main result and predictions', verdicts(p, from, to).text];
  if (checked) { const odd = p.filter(x => !x.same); out.push('## Without the seeds that don\'t repeat the old runs', !odd.length ? 'Every seed repeats the old runs, so there is nothing to leave out.' : p.length - odd.length < 2 ? 'Fewer than 2 seeds are left.' : `Left out here only: ${odd.map(x => x.seed).join(', ')}. The main result above counts them.\n\n${verdicts(p.filter(x => x.same), from, to).text}`); }
  const col = (g, e) => A.sum(rows.filter(r => r.group === g).map(r => r.at[e]));
  out.push('## Every window', table(['Rounds', 'F: hiding minus chance', 'G: hiding minus chance', 'F minus G', 'Standard deviation of F minus G', 'Seeds where F is higher'], ends.map(e => { const s = A.sum(p.map(x => x.gap[e])); return [when(e), ci(col('F', e)), ci(col('G', e)), ci(s), f(s.sd), `${s.up} of ${s.n}`]; })));
  out.push('## Seed by seed, F minus G', table(['Seed', ...ends.map(when), 'Change', ...(checked ? ['Repeats the old runs'] : [])], p.map(x => [x.seed, ...ends.map(e => f(x.gap[e], 2)), f(x.gap[to] - x.gap[from], 2), ...(checked ? [x.same ? 'yes' : 'no'] : [])])));
  return out.join('\n\n') + '\n';
}

// ---- Do the first 300 rounds repeat the old run? ----
// The fingerprint covers everything the training uses. This also looks for the first round that differs, in every exam, match, fairness check and earlier copy, and in the bases, plans and networks saved at rounds 280 to 300.
function firstDifference(old, now, oldX, nowX) {
  const parts = [...['hist', 'crowded', 'matches', 'fair'].map(k => [k, S => S[k].map(q => [q[0], q])]), ['snaps', S => S.snaps.map(q => [q.r, q])]], found = [];
  const test = (name, a, b) => { const B = new Map(b.map(([r, q]) => [r, JSON.stringify(q)])); for (const [r, q] of a) if (r <= L.OLD && B.get(r) !== JSON.stringify(q)) { found.push([r, name]); break; } };
  for (const [name, get] of parts) test(name, get(old), get(now));
  if (oldX && nowX) test('extra', oldX.saved.filter(o => L.KEEP.includes(o.round)).map(o => [o.round, o]), nowX.saved.map(o => [o.round, o]));
  return found.sort((a, b) => a[0] - b[0])[0] || null;
}
module.exports = { PREDICTIONS, pairs, change, report, verdicts, firstDifference };

if (require.main === module) {
  const [, , dir, other] = process.argv, rehearsal = other === 'rehearsal'; if (!dir || !other) throw new Error('Give the folder with the runs, then the folder with the old runs or the word rehearsal');
  const oldList = N.list('full').filter(r => L.GROUPS[r.group]), found = N.files(dir), prints = L.oldPrints(__dirname);
  const all = rehearsal ? oldList.map(r => { const x = N.look(found, r); return { ...x, values: x.S && L.values(x.S) }; }) : L.list('full').map(r => L.look(found, r, prints));
  const good = all.filter(r => r.status === 'finished'), bad = all.filter(r => r.status !== 'finished'), ends = L.WINDOWS.filter(e => !rehearsal || e <= L.OLD), rows = good.map(r => ({ group: r.group, seed: r.shown, same: r.same, at: Object.fromEntries(ends.map(e => [e, r.values['main_measure_' + e]])) }));
  console.log(`# ${rehearsal ? 'Rehearsal of the analysis on the old 300-round runs' : 'The longer runs'}\n\n${rehearsal ? 'This only tests the script. The old rounds 130 to 150 and 280 to 300 stand in for 280 to 300 and 580 to 600, so it says nothing about the predictions in PROTOCOL-600.md.\n\n' : ''}${good.length} of ${all.length} planned runs finished and are counted.${bad.length ? ' Not counted: ' + bad.map(r => `${r.name} (${r.status})`).join(', ') + '. A seed that is missing in one group is left out.' : ''}\n`);
  if (!rehearsal) {
    const before = N.files(other), lines = good.map(r => { const o = N.look(before, oldList.find(q => q.name === r.name)); return [r.name, r.same, !o.S ? 'no old file' : (d => d ? `round ${d[0]} (${d[1]})` : 'none')(firstDifference(o.S, r.S, o.X, r.X))]; }), odd = lines.filter(l => l[1] !== 'yes' || l[2] !== 'none');
    console.log(`## Do the first 300 rounds repeat the old runs?\n\n${lines.length - odd.length} of ${lines.length} runs do, in every way checked.\n${odd.length ? '\n' + table(['Run', 'Same fingerprint after round 300', 'First difference'], odd) + '\n' : ''}`);
  }
  if (good.length) console.log(report(rows, ends, ...(rehearsal ? [150, 300] : [300, 600]), !rehearsal));
}
