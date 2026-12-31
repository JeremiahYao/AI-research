// The list of runs in PROTOCOL-600.md, and the final step that puts their results together. It works like new-runs.js, which it doesn't change.
// Use: node longer-runs.js list full        prints the 60 runs for GitHub Actions
//      node longer-runs.js combine full DIR  reads the downloaded runs in DIR, writes results-600/ and adds to RUNLOG.md
// "test" in place of "full" is one 5-round run with a seed that no experiment uses.
const fs = require('fs'), path = require('path');
const N = require('./new-runs.js'), { measures } = require('./experiment.js');
const GROUPS = { F: N.GROUPS.F, G: N.GROUPS.G }, SEEDS = N.SEEDS, ROUNDS = 600, OLD = 300, FOLDER = 'results-600';
const WINDOWS = [150, 300, 450, 600];   // each score is an average over the 20 rounds that end here
const KEEP = WINDOWS.slice(1).flatMap(r => [r - 20, r - 15, r - 10, r - 5, r]);
const TEST_PRINT = 'da4ef08e885307a2';   // the fingerprint that seed 999, limit 0, 5 rounds has always had

function list(mode) {
  const row = (group, shown, seed, [limit, ban], rounds, mark, extra) => ({ group, shown, seed, limit, ban, rounds, mark, extra: extra.join(','), name: `${group}-seed${shown}` });
  if (mode === 'test') return [row('TEST', 999, 999, ['0', 0], 5, 5, [5])];
  if (mode !== 'full') throw new Error('The mode must be test or full');
  return SEEDS.flatMap(s => Object.entries(GROUPS).map(([g, v]) => row(g, s, s * N.STEP, v, ROUNDS, OLD, KEEP)));
}
// The scores of one finished run in every window it reached, with names ending in the window's last round. A short test run only has its own last rounds.
const values = S => Object.assign({}, ...(WINDOWS.filter(r => r <= S.round).length ? WINDOWS.filter(r => r <= S.round) : [S.round]).map(r => Object.fromEntries(Object.entries(measures(S, r)).map(([k, v]) => [`${k}_${r}`, v]))));

// The fingerprints of the old 300-round runs, by name.
const rowsOf = file => { const [h, ...l] = fs.readFileSync(file, 'utf8').trim().split('\n').map(x => x.split(',')); return l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]]))); };
const oldPrints = root => new Map(rowsOf(path.join(root, N.FOLDER, 'results.csv')).filter(r => r.status === 'finished').map(r => [`${r.group}-seed${r.seed}`, r.fingerprint]));
// yes: the run was in exactly the same state after round 300 as the old run was at its end. no: it wasn't. unknown: nothing to compare.
const same = (now, before) => !now || !before ? 'unknown' : now === before ? 'yes' : 'no';
function look(found, run, prints) {
  const { values: skip, ...r } = N.look(found, run), before = run.group === 'TEST' ? TEST_PRINT : prints.get(run.name);
  return { ...r, values: r.status === 'finished' ? values(r.S) : null, before, print: r.r.mark?.fingerprint, same: r.status === 'finished' ? same(r.r.mark?.round === run.mark ? r.r.mark.fingerprint : '', before) : '' };
}

const singapore = d => new Date(d).toLocaleString('sv-SE', { timeZone: 'Asia/Singapore' }).slice(0, 16);
function combine(mode, dir, root = process.cwd()) {
  const test = mode === 'test', planned = list(mode), found = N.files(dir), prints = test ? new Map() : oldPrints(root), all = planned.map(run => { const { S, X, ...r } = look(found, run, prints); return r; });
  const bad = all.filter(r => r.status !== 'finished'), short = all.filter(r => r.extraMissing), differ = all.filter(r => r.same === 'no' || r.same === 'unknown'), strangers = found.filter(x => !planned.some(run => x.r.seed === run.seed && x.r.limit === (run.limit === 'none' ? null : +run.limit) && x.r.ban === run.ban && x.r.rounds === run.rounds)).map(x => x.file);
  const names = [...new Set(all.flatMap(r => Object.keys(r.values || {})))], at = test ? 5 : OLD, col = `first_${at}_rounds_same`;
  const csv = [['kind', 'group', 'seed', 'real_seed', 'people_limit', 'penalty', 'status', 'rounds_done', col, ...names, `fingerprint_at_${at}`, `old_fingerprint_at_${at}`, 'fingerprint'],
    ...all.map(r => [test ? 'TEST' : 'real', r.group, r.shown, r.seed, r.limit, r.ban, r.status, r.done, r.same, ...names.map(n => r.values?.[n] ?? ''), r.print || '', r.before || '', r.r.fingerprint || ''])].map(l => l.join(',')).join('\n') + '\n';
  const out = path.join(root, FOLDER); fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'results.csv'), csv);
  const problems = [...bad.map(r => `- ${r.group}, seed ${r.shown}: ${r.status} after ${r.done} of ${r.rounds} rounds`), ...differ.map(r => `- ${r.group}, seed ${r.shown}: finished and counted, but its first ${at} rounds ${r.same === 'no' ? 'are not the same as the old run' : 'could not be compared with the old run'}`),
    ...short.map(r => `- ${r.group}, seed ${r.shown}: finished and counted, but its extra file is missing or incomplete`), ...strangers.map(f => `- ${f}: does not match any planned run`)].join('\n') || 'None.';
  fs.writeFileSync(path.join(out, 'problems.md'), `# Missing or failed runs, and runs that don't repeat the old ones\n\n${problems}\n`);
  const E = process.env, link = E.GITHUB_RUN_ID ? `${E.GITHUB_SERVER_URL}/${E.GITHUB_REPOSITORY}/actions/runs/${E.GITHUB_RUN_ID}` : 'not run on GitHub', clean = s => String(s ?? '').replace(/[|\r\n]+/g, ' ');
  const entry = `\n## ${singapore(Date.now())} (Singapore): ${test ? 'TEST of the longer-runs workflow, not part of the experiment' : 'The longer runs in PROTOCOL-600.md'}\n\n` +
    `**Commit**: \`${(E.GITHUB_SHA || '').slice(0, 7) || 'unknown'}\`. **GitHub Actions run**: ${link}, attempt ${E.GITHUB_RUN_ATTEMPT || 1}.\n\n` +
    `**Runs**: ${all.length} planned, ${all.length - bad.length} finished, ${bad.length} missing or failed. The first ${at} rounds are the same as before in ${all.filter(r => r.same === 'yes').length} of ${all.length - bad.length}. The results are in \`${FOLDER}/results.csv\`.${test ? '' : ' The real seeds are 100,000 times the numbers shown.'}\n\n` +
    `| Group | Seed | People limit | Penalty | Status | Rounds | First ${at} same | Started (Singapore) | Minutes | Cores | Node | Fingerprint | Error |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|\n` +
    all.map(r => `| ${[r.group, r.shown, r.limit, r.ban ? 'yes' : 'no', r.status, `${r.done} of ${r.rounds}`, r.same, r.r.start ? singapore(r.r.start) : '', r.r.minutes, r.r.cores, r.r.node, r.r.fingerprint, r.r.error].map(clean).join(' | ')} |`).join('\n') +
    `\n\n**Problems**\n\n${problems}\n`;
  fs.appendFileSync(path.join(root, 'RUNLOG.md'), entry);
  if (E.GITHUB_STEP_SUMMARY) fs.appendFileSync(E.GITHUB_STEP_SUMMARY, entry);
  return { all, bad, short, differ, strangers };
}
module.exports = { list, values, look, same, oldPrints, rowsOf, combine, GROUPS, SEEDS, ROUNDS, OLD, WINDOWS, KEEP, FOLDER };

if (require.main === module) {
  const [, , what, mode, dir] = process.argv;
  if (what === 'list') {
    // Checked before anything starts, so that the final step can't fail on it hours later.
    if (mode === 'full') { const prints = oldPrints(__dirname), lost = list(mode).filter(r => !prints.get(r.name)); if (lost.length) throw new Error('No old fingerprint for ' + lost.map(r => r.name).join(', ')); }
    console.log(JSON.stringify({ include: list(mode) }));
  }
  else if (what === 'combine') {
    const { all, bad, short, differ, strangers } = combine(mode, dir), wrong = bad.length + short.length + differ.length + strangers.length; console.log(`${all.length} planned, ${bad.length} missing or failed, ${differ.length} that don't repeat the old run, ${short.length} without their extra file, ${strangers.length} files that match no run`);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `wrong=${wrong}\n`);   // the workflow turns red on this after pushing
  }
  else throw new Error('Use list or combine');
}
