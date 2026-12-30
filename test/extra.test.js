// The extra file saves battles for later without changing the training. This trains 3 rounds twice.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path'), { spawnSync } = require('child_process');
const { train, read } = require('../engine.js'), mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const same = S => { const { ms, ...rest } = S; return JSON.stringify(rest); };

test('saving extra data changes nothing, and the saved battles can be fought again exactly', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'extra-')), out = path.join(dir, 'run.json'), go = extra => spawnSync(process.execPath, [path.join(__dirname, '..', 'run.js'), '--seed', '4242', '--limit', 'none', '--ban', '1', '--rounds', '3', '--extra', extra, '--out', out], { encoding: 'utf8' });
  assert.notStrictEqual(go('4').status, 0, 'a round that never comes is refused'); assert.ok(!fs.existsSync(out));
  assert.strictEqual(go('2,3').status, 0);
  const S = JSON.parse(fs.readFileSync(out)), X = JSON.parse(fs.readFileSync(path.join(dir, 'run.extra.json')));
  const seen = []; const plain = await train({ seed: 4242, limit: null, ban: 1, rounds: 3, cores: os.availableParallelism(), onRound: s => seen.push(JSON.parse(JSON.stringify(s))) });
  assert.strictEqual(same(S), same(JSON.parse(JSON.stringify(plain))), 'the run is the same with and without --extra');
  assert.strictEqual(S.seedN, 1 + 3 * 192, 'the networks use 192 random changes a round, as test/new-runs.test.js assumes');
  assert.deepStrictEqual(X.saved.map(o => o.round), [2, 3]); assert.deepStrictEqual([X.seed, X.limit, X.ban], [4242, null, 1]);

  const C = new Function(read('core.js') + '\nreturn{work,hiding,chance,NU}')();
  for (const { round, ai } of X.saved) {
    for (const a of ai) { assert.ok(a.bases.length === 3 && a.bases.every(l => l.length === 4)); assert.ok(a.plans.length === 3 && a.plans.every(l => l.length === 6)); assert.deepStrictEqual(a.network, seen[round - 1].ai[ai.indexOf(a)].th); }
    // The match of that round, fought again from the saved file only: five battles with the best plan and five with the network, for each side.
    const m = (round - 1) % 3, limit = [null, S.limit[1]], list = [0, 1].flatMap(i => { const b = ai[1 - i].bases[m][0]; return [ai[i].plans[m][0], ai[i].network].flatMap(x => Array.from({ length: 5 }, () => [m, b, x, limit[i]])); });
    const r = C.work({ type: 'many', list, luck: 0 }), side = [0, 1].map(i => { const [p, n] = [0, 1].map(k => r.slice(i * 10 + k * 5, i * 10 + k * 5 + 5)), q = mean(n.map(x => x[2])) > mean(p.map(x => x[2])) ? n : p; return [0, 1, 4 + C.NU].map(k => mean(q.map(x => x[k]))); });
    assert.deepStrictEqual([round, m, side[0][0], side[1][0], side[0][1], side[1][1], side[1][2], side[0][2]].map(x => +x.toFixed(2)), S.matches.find(q => q[0] === round));
    // The exam at round 2 used the same bases.
    const exam = S.hist.find(q => q[0] === round); if (exam) for (const a of [0, 1]) { const every = fn => +mean(ai[a].bases.flatMap((l, k) => l.map(b => fn(k, b)))).toFixed(3); assert.strictEqual(every(C.hiding), exam[13 + a]); assert.strictEqual(every(C.chance), exam[15 + a]); }
  }
  fs.rmSync(dir, { recursive: true });
});

test('a longer run is the same up to any round as a shorter one', async () => {
  let at2; await train({ seed: 77, limit: 0, ban: 0, rounds: 3, cores: os.availableParallelism(), onRound: s => { if (s.round === 2) at2 = same(JSON.parse(JSON.stringify(s))); } });
  assert.strictEqual(at2, same(JSON.parse(JSON.stringify(await train({ seed: 77, limit: 0, ban: 0, rounds: 2, cores: os.availableParallelism() })))));
});
