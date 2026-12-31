// Trains without a browser.
// Use: node run.js --seed 1 --limit 0 --ban 0 --rounds 5
// limit is AI 2's people limit: it holds fire if more people than this were near the target at the start. Use none for no limit.
// AI 1 never has a limit.
// Progress is saved after every round, in a file ending in .partial.json until the run is finished.
// A second file, ending in .record.json, says how the run went. Add --hours 5 to stop safely after the round that passes 5 hours.
// Add --mark 300 to also note the fingerprint after round 300 in the record. It is the same as the fingerprint of a 300-round run with the same settings.
// Add --extra 130,135 to also save both AIs' best bases, plans and networks after those rounds, in a file ending in .extra.json. This only reads the training, never changes it.
const { isMainThread } = require('worker_threads');
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { parseArgs } = require('util');
const { train, read } = require('./engine.js');
const VERSION = Number(read('core.js').match(/^const VERSION=(\d+);/m)[1]);

// Written under another name first, so a run that is cut off never leaves half a file.
const save = (file, text) => { fs.writeFileSync(file + '.new', text); fs.renameSync(file + '.new', file); };
// Two runs with the same fingerprint had exactly the same outcome. The clock time is left out.
const fingerprint = S => { const { ms, ...rest } = S; return crypto.createHash('sha256').update(JSON.stringify(rest)).digest('hex').slice(0, 16); };

// What is needed to fight battles again later, best first: for each AI, its 4 best bases and 6 best attack plans on each map, and its network, not rounded.
// The order is the same as `bases` and `plans` in learn.js, so the first base, the first plan and the network are the ones used in that round's match.
const best = (list, n, value) => [...list].sort((x, y) => value(x) - value(y)).slice(0, n);
const extra = S => ({ round: S.round, ai: S.ai.map(a => ({ bases: a.pops.map(l => best(l, 4, p => p.f ?? 9).map(p => p.b)), plans: a.plans.map(l => best(l, 6, p => -(p.f ?? -9)).map(p => p.p)), network: Array.from(a.th) })) });

async function main() {
  const { values: a } = parseArgs({ options: {
    seed: { type: 'string' }, limit: { type: 'string' }, ban: { type: 'string', default: '0' }, rounds: { type: 'string', default: '5' },
    cores: { type: 'string', default: String(os.availableParallelism()) }, hours: { type: 'string', default: '0' }, extra: { type: 'string', default: '' }, mark: { type: 'string' }, out: { type: 'string' } } });
  const whole = (name, min, max) => { const v = Number(a[name]); if (!a[name] || !Number.isInteger(v) || v < min || v > max) throw new Error(`--${name} must be a whole number from ${min} to ${max}`); return v; };
  const seed = whole('seed', 0, 999999999), ban = whole('ban', 0, 1), rounds = whole('rounds', 1, 100000), cores = whole('cores', 1, 256);
  const limit = a.limit === 'none' ? null : whole('limit', 0, 1000), hours = Number(a.hours);
  if (!a.hours || !(hours >= 0)) throw new Error('--hours must be 0 (no time limit) or more');
  const keep = a.extra ? a.extra.split(',').map(Number) : [];
  if (!keep.every(v => Number.isInteger(v) && v >= 1 && v <= rounds)) throw new Error('--extra must be round numbers up to --rounds, with commas between them');
  const mark = a.mark === undefined ? null : whole('mark', 1, rounds);
  const out = a.out ?? path.join(__dirname, 'runs', `v${VERSION}-seed${seed}-limit${a.limit}-ban${ban}-round${rounds}.json`);
  const base = out.replace(/\.json$/, ''), partial = base + '.partial.json', record = base + '.record.json', extraFile = base + '.extra.json';
  for (const f of [out, partial, record, ...(keep.length ? [extraFile] : [])]) if (fs.existsSync(f)) throw new Error(`${f} already exists. Runs are never overwritten, so move it or choose another --out.`);
  fs.mkdirSync(path.dirname(out), { recursive: true });

  const t = Date.now(), minutes = () => +((Date.now() - t) / 6e4).toFixed(1);
  const log = { version: VERSION, seed, limit, ban, rounds, done: 0, status: 'running', start: new Date(t).toISOString(), minutes: 0, cores, node: process.version, commit: process.env.GITHUB_SHA || '', error: '' };
  const note = more => save(record, JSON.stringify(Object.assign(log, more, { minutes: minutes() })));
  const kept = { version: VERSION, seed, limit, ban, saved: [] };
  note({});
  try {
    const S = await train({ seed, limit, ban, rounds, cores, stop: () => hours && minutes() >= hours * 60, onRound: s => {
      save(partial, JSON.stringify(s)); if (keep.includes(s.round)) { kept.saved.push(extra(s)); save(extraFile, JSON.stringify(kept)); } note({ done: s.round, ...(s.round === mark ? { mark: { round: mark, fingerprint: fingerprint(s) } } : {}) }); console.log(`round ${s.round} of ${rounds}, ${minutes()} minutes`);
    } });
    if (S.round < rounds) { note({ status: 'stopped early' }); console.log(`Stopped safely after round ${S.round}, at the time limit.`); process.exitCode = 1; return; }
    fs.renameSync(partial, out);   // the same format as the page's results file, so the page can open it
    note({ status: 'finished', fingerprint: fingerprint(S) }); console.log('Saved ' + out);
  } catch (e) { note({ status: 'crashed', error: String(e.message || e).slice(0, 200) }); throw e; }
}
if (isMainThread) main().catch(e => { console.error(e.message); process.exitCode = 1; });
