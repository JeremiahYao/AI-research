// Power analysis for PROTOCOL.md: how precise will 30 seeds be? It uses only results/results.csv, the original 60 runs. Nothing is trained.
// Use: node checks/power.js
const fs = require('fs'), path = require('path'), A = require('../analyse.js');
const [h, ...l] = fs.readFileSync(path.join(__dirname, '..', 'results', 'results.csv'), 'utf8').trim().split('\n').map(x => x.split(',')), rows = l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i]])));
const NEW = 30, TRIES = 20000, OLD = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], f = (x, d = 1) => x.toFixed(d), pct = x => x > .995 && x < 1 ? 'over 99%' : x < .005 && x > 0 ? 'under 1%' : Math.round(100 * x) + '%';
const col = (c, fn) => OLD.map(s => fn(rows.find(r => r.condition === c && +r.seed === s))), minus = (a, b) => a.map((x, i) => x - b[i]);
const main = c => col(c, r => +r.main_measure), harm = c => col(c, r => +r.ai2_attack_harm + +r.ai1_defence_harm);
// G has never been run. AI 2's bases in F are the nearest thing: the same penalty, and an attacker with no limit. But they belong to the other AI, in the same runs as F.
const standIn = col('F', r => r.ai2_hiding_pct - r.ai2_chance_pct), FG = minus(main('F'), standIn), steps = [['A', 'B'], ['B', 'C'], ['C', 'D']].map(([a, b]) => minus(main(a), main(b))), BE = minus(harm('B'), harm('E'));
// The careful version: G varies as much as E does, and the same seed gives F and G nothing in common.
const careful = Math.hypot(A.sd(main('F')), A.sd(main('E')));
let q = 20261230; const R = () => { q = q + 0x6D2B79F5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const bell = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
const half = s => A.tFor(NEW - 1) * s / Math.sqrt(NEW), row = (...c) => console.log(`| ${c.join(' | ')} |`), head = (...c) => { row(...c); console.log('|' + '---|'.repeat(c.length)); };

console.log('# Power analysis\n\nMade by `node checks/power.js` from the original 60 runs, before any new run.\n\n## How wide the 95% intervals will be with 30 seeds\n');
head('Comparison', 'Average in the original runs', 'Standard deviation of the seed-by-seed differences', 'Expected interval, plus or minus', 'It could be anywhere from');
// 10 seeds only give a rough standard deviation. Its own 95% range is from sd*sqrt(9/19.02) to sd*sqrt(9/2.70), from the chi-square distribution with 9 degrees of freedom.
for (const [n, d] of [['F minus G (G stood in for by AI 2\'s bases in F)', FG], ['A minus B', steps[0]], ['B minus C', steps[1]], ['C minus D', steps[2]], ['Total harm, B minus E', BE]]) row(n, f(A.mean(d)), f(A.sd(d)), f(half(A.sd(d))), `${f(half(A.sd(d) * Math.sqrt(9 / 19.0228)))} to ${f(half(A.sd(d) * Math.sqrt(9 / 2.7004)))}`);
row('F minus G, careful version', '', f(careful), f(half(careful)), '');

console.log('\n## F minus G: what the main comparison will probably say\n\nFor each true gap, the share of 20,000 made-up experiments with 30 seeds that ends in each verdict. The second number is the careful version.\n');
head('True gap', 'The rule still matters', 'Too small to matter', 'Not clear', 'Prediction 1 right on the average');
for (const g of [0, 3, 6, 8, 9, 10, 12, 14.3]) { const out = [A.sd(FG), careful].map(s => { const n = { 'The rule still matters': 0, 'Too small to matter': 0, 'Not clear': 0, right: 0 }; for (let i = 0; i < TRIES; i++) { const v = A.sum(Array.from({ length: NEW }, () => g + s * bell())); n[A.mainVerdict(v)]++; n.right += A.PREDICTIONS[1](v).right; } return Object.values(n).map(x => x / TRIES); }); row(g, ...[0, 1, 2, 3].map(i => `${pct(out[0][i])} / ${pct(out[1][i])}`)); }

console.log('\n## How likely each prediction is, going only by the original runs\n\nEach made-up experiment picks 30 seeds from the original 10, with repeats. "Allowing for doubt" first picks 10 of the original 10 with repeats, because 10 seeds don\'t show the true average exactly.\n');
head('Prediction', 'If the original runs are typical', 'Allowing for doubt', 'The interval makes it clear (either way, allowing for doubt)', 'You said');
const tests = [['1. F minus G above 6 (G stood in for by AI 2)', p => A.PREDICTIONS[1](A.sum(p.map(i => FG[i]))), '50%'], ['2. The order is A, B, C, D', p => A.PREDICTIONS[2](steps.map(d => A.sum(p.map(i => d[i])))), '60%'], ['3. Total harm lower in B than in E', p => A.PREDICTIONS[3](A.sum(p.map(i => BE[i]))), '90%']];
for (const [n, t, said] of tests) { const got = [0, 0, 0]; for (let i = 0; i < TRIES; i++) { const from = OLD.map(() => R() * 10 | 0), a = t(Array.from({ length: NEW }, () => R() * 10 | 0)), b = t(Array.from({ length: NEW }, () => from[R() * 10 | 0])); got[0] += a.right; got[1] += b.right; got[2] += b.clear !== 'not clear'; } row(n, ...got.map(x => pct(x / TRIES)), said); }
console.log(`
## What was assumed

- **G has never been run.** AI 2's bases in F stood in for it, because they had the same penalty and faced an attacker with no limit. They belong to the other AI, and came from the same runs as F, so the real G could be higher or lower and could vary more. The careful version covers more variation, but not a different average.
- The new seeds vary about as much as the original 10 did.
- Seeds are independent. The new seeds are 1,100,000 to 4,000,000 in steps of 100,000, so no two share the random changes used to train the networks. A test checks this.
- The first two tables use bell-shaped differences. The last table uses the original differences themselves.
`);
