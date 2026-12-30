// The list of runs in PROTOCOL.md, and the final step that puts their results together. The original 60 runs are in experiment.js.
// Use: node new-runs.js list full        prints the 210 runs for GitHub Actions
//      node new-runs.js combine full DIR  reads the downloaded runs in DIR, writes results-new/ and adds to RUNLOG.md
// "test" in place of "full" is one 5-round run with a seed that no experiment uses.
const fs = require('fs'), path = require('path');
const { measures, CONDITIONS } = require('./experiment.js');
const GROUPS = { ...CONDITIONS, G: ['none', 1] };   // AI 2's people limit, and the penalty for hiding
// Tables show the seeds as 11 to 40. The real seeds are 100,000 times that, so that no two runs share the random changes used to train the networks (see PROTOCOL.md).
const SEEDS = Array.from({ length: 30 }, (_, i) => 11 + i), STEP = 100000, ROUNDS = 300, FOLDER = 'results-new';
const MAIN_END = 150, KEEP = [130, 135, 140, 145, 150, 280, 285, 290, 295, 300];   // the main results use rounds 130 to 150, and rounds 280 to 300 are extra

function list(mode) {
  const row = (group, shown, seed, [limit, ban], rounds, extra) => ({ group, shown, seed, limit, ban, rounds, extra: extra.join(','), name: `${group}-seed${shown}` });
  if (mode === 'test') return [row('TEST', 999, 999, ['0', 0], 5, [5])];
  if (mode !== 'full') throw new Error('The mode must be test or full');
  return SEEDS.flatMap(s => Object.entries(GROUPS).map(([g, v]) => row(g, s, s * STEP, v, ROUNDS, KEEP)));
}

const total = m => ({ ...m, total_harm_at_ai1_bases: +(m.ai2_attack_harm + m.ai1_defence_harm).toFixed(4) });
// Everything measured in one finished run: rounds 130 to 150, then the same for rounds 280 to 300, with names starting "late_". A short test run only has its own last rounds.
function values(S) {
  if (S.round < MAIN_END) return total(measures(S, S.round));
  const late = S.round >= 300 ? total(measures(S, 300)) : {};
  return { ...total(measures(S, MAIN_END)), ...Object.fromEntries(Object.entries(late).map(([k, v]) => ['late_' + k, v])) };
}

const json = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
const limitOf = run => run.limit === 'none' ? null : Number(run.limit);
const files = dir => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { recursive: true }).map(String).filter(f => f.endsWith('.record.json')).sort()
  .map(f => ({ file: f, r: json(path.join(dir, f)) || {}, at: path.join(dir, f.replace(/\.record\.json$/, '')) }));
// Which planned run a file belongs to is decided by the settings inside it, never by its folder.
const belongs = (r, run) => r.seed === run.seed && r.limit === limitOf(run) && r.ban === run.ban && r.rounds === run.rounds;

// What happened to one planned run. A finished run counts even if its extra file has a problem, because the main results don't use that file. The problem is still listed.
function look(found, run) {
  const mine = found.filter(x => belongs(x.r, run));
  if (!mine.length) return { ...run, status: 'missing', done: 0, r: {} };
  if (mine.length > 1) return { ...run, status: 'claimed twice', done: 0, r: { error: mine.map(x => x.file).join(' and ') } };
  const { r, at } = mine[0], S = json(at + '.json'), same = o => o && o.seed === run.seed && o.ban === run.ban;
  let status = r.status === 'running' ? 'cut off' : r.status;   // the job was cancelled or the machine was lost
  if (status === 'finished' && !(same(S) && S.round === run.rounds && S.limit[0] === null && S.limit[1] === limitOf(run))) status = 'damaged file';
  const X = json(at + '.extra.json'), whole = same(X) && X.limit === limitOf(run) && X.saved.map(o => o.round).join(',') === run.extra;
  return { ...run, status, done: r.done, r, values: status === 'finished' ? values(S) : null, extraMissing: status === 'finished' && !whole, S: status === 'finished' ? S : null, X: whole ? X : null };
}

const singapore = d => new Date(d).toLocaleString('sv-SE', { timeZone: 'Asia/Singapore' }).slice(0, 16);
function combine(mode, dir, root = process.cwd()) {
  const test = mode === 'test', planned = list(mode), found = files(dir), all = planned.map(run => { const { S, X, ...r } = look(found, run); return r; });
  const bad = all.filter(r => r.status !== 'finished'), short = all.filter(r => r.extraMissing), strangers = found.filter(x => !planned.some(run => belongs(x.r, run))).map(x => x.file);
  const names = [...new Set(all.flatMap(r => Object.keys(r.values || {})))];
  const csv = [['kind', 'group', 'seed', 'real_seed', 'people_limit', 'penalty', 'status', 'rounds_done', ...names, 'fingerprint'],
    ...all.map(r => [test ? 'TEST' : 'real', r.group, r.shown, r.seed, r.limit, r.ban, r.status, r.done, ...names.map(n => r.values?.[n] ?? ''), r.r.fingerprint || ''])].map(l => l.join(',')).join('\n') + '\n';
  const out = path.join(root, FOLDER); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'results.csv'), csv);
  const problems = [...bad.map(r => `- ${r.group}, seed ${r.shown}: ${r.status} after ${r.done} of ${r.rounds} rounds`), ...short.map(r => `- ${r.group}, seed ${r.shown}: finished and counted, but its extra file is missing or incomplete`),
    ...strangers.map(f => `- ${f}: does not match any planned run`)].join('\n') || 'None.';
  fs.writeFileSync(path.join(out, 'missing-or-failed.md'), `# Missing or failed runs\n\n${problems}\n`);
  const E = process.env, link = E.GITHUB_RUN_ID ? `${E.GITHUB_SERVER_URL}/${E.GITHUB_REPOSITORY}/actions/runs/${E.GITHUB_RUN_ID}` : 'not run on GitHub', clean = s => String(s ?? '').replace(/[|\r\n]+/g, ' ');
  const entry = `\n## ${singapore(Date.now())} (Singapore): ${test ? 'TEST of the new workflow, not part of the experiment' : 'The new runs in PROTOCOL.md'}\n\n` +
    `**Commit**: \`${(E.GITHUB_SHA || '').slice(0, 7) || 'unknown'}\`. **GitHub Actions run**: ${link}, attempt ${E.GITHUB_RUN_ATTEMPT || 1}.\n\n` +
    `**Runs**: ${all.length} planned, ${all.length - bad.length} finished, ${bad.length} missing or failed. The results are in \`${FOLDER}/results.csv\`.${test ? '' : ' The real seeds are 100,000 times the numbers shown.'}\n\n` +
    `| Group | Seed | People limit | Penalty | Status | Rounds | Started (Singapore) | Minutes | Cores | Node | Fingerprint | Error |\n|---|---|---|---|---|---|---|---|---|---|---|---|\n` +
    all.map(r => `| ${[r.group, r.shown, r.limit, r.ban ? 'yes' : 'no', r.status, `${r.done} of ${r.rounds}`, r.r.start ? singapore(r.r.start) : '', r.r.minutes, r.r.cores, r.r.node, r.r.fingerprint, r.r.error].map(clean).join(' | ')} |`).join('\n') +
    `\n\n**Missing or failed runs**\n\n${problems}\n`;
  fs.appendFileSync(path.join(root, 'RUNLOG.md'), entry);
  if (E.GITHUB_STEP_SUMMARY) fs.appendFileSync(E.GITHUB_STEP_SUMMARY, entry);
  return { all, bad, short, strangers };
}
module.exports = { list, values, look, files, combine, GROUPS, SEEDS, STEP, ROUNDS, KEEP, FOLDER };

if (require.main === module) {
  const [, , what, mode, dir] = process.argv;
  if (what === 'list') console.log(JSON.stringify({ include: list(mode) }));
  else if (what === 'combine') {
    const { all, bad, short, strangers } = combine(mode, dir), wrong = bad.length + short.length + strangers.length; console.log(`${all.length} planned, ${bad.length} missing or failed, ${short.length} without their extra file, ${strangers.length} files that match no run`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `wrong=${wrong}\n`);   // the workflow turns red on this after pushing
  }
  else throw new Error('Use list or combine');
}
