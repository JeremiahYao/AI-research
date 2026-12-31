// How precise will the longer runs in PROTOCOL-600.md be? It uses only results-new/results.csv, the old runs. Nothing is trained.
// Use: node checks/power-600.js > checks/power-600-output.md
const path = require('path'), A = require('../analyse.js'), L = require('../longer-runs.js');
const rows = L.rowsOf(path.join(__dirname, '..', 'results-new', 'results.csv')), n = 30, TRIES = 20000, f = (x, d = 1) => x.toFixed(d);
const of = (g, k) => rows.filter(r => r.group === g).sort((a, b) => a.seed - b.seed).map(r => +r[k]), gap = k => of('F', k).map((x, i) => x - of('G', k)[i]);
const early = gap('main_measure'), late = gap('late_main_measure'), change = late.map((x, i) => x - early[i]), s = A.sum(change), l = A.sum(late), loose = Math.hypot(A.sd(early), A.sd(late)), half = sd => A.tFor(n - 1) * sd / Math.sqrt(n);
let q = 20261231; const R = () => { q = q + 0x6D2B79F5 | 0; let t = Math.imul(q ^ q >>> 15, 1 | q); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, bell = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(2 * Math.PI * R());
// The share of made-up experiments with 30 seeds whose whole interval is below 0, if the true change is `mean`.
const clear = (mean, sd) => { let k = 0; for (let i = 0; i < TRIES; i++) if (A.sum(Array.from({ length: n }, () => mean + sd * bell())).hi < 0) k++; return Math.round(100 * k / TRIES) + '%'; };
console.log(`# How precise the longer runs should be\n\nMade by \`node checks/power-600.js\` from the old runs, before any longer run.\n
- **Change in the gap,** rounds 130-150 to 280-300: ${f(s.mean)} (${f(s.lo)} to ${f(s.hi)}), standard deviation ${f(s.sd)}. So 30 seeds give plus or minus ${f(half(s.sd))}.
- **Careful version:** plus or minus ${f(half(loose))}, if a seed's gap at the start says nothing about its gap at the end (standard deviation ${f(loose)}).
- **The gap itself,** rounds 280-300: ${f(l.mean)} (${f(l.lo)} to ${f(l.hi)}), so plus or minus ${f(half(l.sd))}.\n
How often the interval would clearly show that the gap shrank, in 20,000 made-up experiments for each true change:\n
| True change | Expected | Careful version |\n|---|---|---|
${[0, -1, -2, -3, -4, -5].map(m => `| ${m} | ${clear(m, s.sd)} | ${clear(m, loose)} |`).join('\n')}`);
