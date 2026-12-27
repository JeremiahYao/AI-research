// E0 audit. The only two things the audit takes from the game's code: the three maps, and re-fought battles.
// Nothing is trained here. It doesn't use experiment.js or anything in checks/.
//   node audit/game-data.js maps                 writes audit/maps.json: the terrain of each map, one digit a tile
//   node audit/game-data.js battles FOLDER       writes audit/battles.json: AI 2's stars against AI 1's final bases
// FOLDER holds the unzipped Release v6-runs, with A-seed1/run.json and so on.
const { Worker, isMainThread, parentPort, workerData } = require('worker_threads');
const fs = require('fs'), path = require('path');
const game = names => new Function(fs.readFileSync(path.join(__dirname, '..', 'src', 'core.js'), 'utf8') + `\nreturn {${names}}`)();

// Best 4 bases on each map, against AI 2's best 2 plans and its network, 5 battles each, with new battle seeds.
// Each battle is fought four ways: AI 1's real base or a shuffled one, with AI 2's limit on or off.
function fight(dir, name) {
  const { MAPS, fightOut } = game('MAPS,fightOut'), run = JSON.parse(fs.readFileSync(path.join(dir, name, 'run.json'), 'utf8'));
  const [one, two] = run.ai, limit = run.limit[1], best = (list, n, up) => list.map((x, i) => [x, i]).sort((a, b) => up * (a[0].f - b[0].f) || a[1] - b[1]).slice(0, n).map(x => x[0]);
  const sum = { real_on: 0, real_off: 0, shuffled_on: 0, shuffled_off: 0 }, harm = { real_on: 0, real_off: 0 }; let n = 0;
  for (let m = 0; m < 3; m++) for (const { b } of best(one.pops[m], 4, 1)) for (const foe of [...best(two.plans[m], 2, -1).map(x => x.p), two.th]) for (let k = 0; k < 5; k++) {
    const seed = 500000 + n++, mixed = mix(MAPS[m].ter, b, seed);
    for (const [key, base, lim] of [['real_on', b, limit], ['real_off', b, null], ['shuffled_on', mixed, limit], ['shuffled_off', mixed, null]]) {
      const r = fightOut(m, base, foe, seed, lim); sum[key] += r.stars; if (key in harm) harm[key] += r.harm[0];
    }
  }
  const o = { run: name, battles: n }; for (const k in sum) o[k] = sum[k] / n; for (const k in harm) o['harm_' + k] = harm[k] / n; return o;
}
// The audit's own shuffle: buildings and shelters go to random free tiles that aren't road, homes, water or bridge.
function mix(ter, base, seed) {
  let s = seed >>> 0; const rand = () => { s = Math.imul(s, 1664525) + 1013904223 >>> 0; return s / 2 ** 32; };
  const b = [...base], free = [], move = [];
  b.forEach((c, i) => { if (parseInt(c, 36) >= 3) { move.push(c); b[i] = '0'; } });
  b.forEach((c, i) => { const t = ter[(8 + Math.floor(i / 24)) * 40 + 8 + i % 24]; if (c === '0' && (t === 0 || t === 2)) free.push(i); });
  for (const c of move) { const j = Math.floor(rand() * free.length); b[free[j]] = c; free.splice(j, 1); }
  return b.join('');
}

if (!isMainThread) parentPort.on('message', name => parentPort.postMessage(fight(workerData, name)));
else if (process.argv[2] === 'maps') {
  const { MAPS } = game('MAPS'); fs.writeFileSync(path.join(__dirname, 'maps.json'), JSON.stringify(MAPS.map(m => Array.from(m.ter).join('')), null, 1) + '\n');
} else if (process.argv[2] === 'battles') {
  const todo = [...'ABCDEF'].flatMap(c => Array.from({ length: 10 }, (_, i) => `${c}-seed${i + 1}`)), names = [...todo], out = {};
  for (let i = 0; i < 4; i++) {
    const w = new Worker(__filename, { workerData: process.argv[3] }), next = () => todo.length ? w.postMessage(todo.shift()) : w.terminate();
    w.on('message', o => { out[o.run] = o; if (Object.keys(out).length === names.length) fs.writeFileSync(path.join(__dirname, 'battles.json'), '[\n' + names.map(n => JSON.stringify(out[n])).join(',\n') + '\n]\n'); next(); }); next();
  }
} else console.log('Use: node audit/game-data.js maps, or node audit/game-data.js battles FOLDER');
