// Draws the three charts in RESULTS-NEW.md from results-new/results.csv and results/results.csv. It trains nothing and changes no result.
// Draw: node charts/new-runs.js        (needs Playwright with Chromium, to turn the drawings into PNG pictures)
const fs = require('fs'), path = require('path'), { sum } = require('../analyse.js');
const csv = f => { const [h, ...l] = fs.readFileSync(path.join(__dirname, '..', f), 'utf8').trim().split('\n').map(x => x.split(',')); return l.map(r => Object.fromEntries(h.map((k, i) => [k, r[i] !== '' && !isNaN(r[i]) ? +r[i] : r[i]]))); };
const fresh = csv('results-new/results.csv'), old = csv('results/results.csv').map(r => ({ ...r, group: r.condition })), col = (rows, g, k) => rows.filter(r => r.group === g).sort((a, b) => a.seed - b.seed).map(r => r[k]);
const INK = '#191919', SOFT = '#666666', GRID = '#e6e6e6', BLUE = '#257de0', ORANGE = '#f47230', GREY = '#a8a8a8', W = 960, charts = {};
const NAMES = { A: 'limit 0', B: 'limit 8', C: 'limit 16', D: 'limit 32', E: 'no limit', F: 'limit 0', G: 'no limit' };
const text = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 14}" fill="${o.fill || INK}" text-anchor="${o.anchor || 'start'}" font-weight="${o.bold ? 600 : 400}"${o.halo ? ' stroke="#fff" stroke-width="4" paint-order="stroke"' : ''}${o.turn ? ` transform="rotate(-90 ${x} ${y})"` : ''}>${s}</text>`;
const line = (x1, y1, x2, y2, c = GRID, w = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
const dot = (x, y, c, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#fff" stroke-width="1.5"/>`;
const frame = (h, title, sub, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" font-family="Inter, Arial, sans-serif"><rect width="${W}" height="${h}" fill="#fff"/>${text(28, 40, title, { size: 21, bold: 1 })}${sub.map((s, i) => text(28, 64 + i * 20, s, { fill: SOFT })).join('')}${body}</svg>`;
function axis(x0, x1, top, bottom, lo, hi, step, label) {
  const Y = v => bottom - (v - lo) / (hi - lo) * (bottom - top); let s = text(x0 - 48, (top + bottom) / 2, label, { size: 13, fill: SOFT, anchor: 'middle', turn: 1 });
  for (let v = lo; v <= hi; v += step) s += line(x0, Y(v), x1, Y(v), v ? GRID : '#8a8a8a', v ? 1 : 1.5) + text(x0 - 10, Y(v) + 5, v, { size: 13, fill: SOFT, anchor: 'end' });
  return [s, Y];
}
const under = (x, y, g) => text(x, y, g, { bold: 1, size: 15, anchor: 'middle' }) + text(x, y + 19, NAMES[g], { size: 13, fill: SOFT, anchor: 'middle' }) + ('FG'.includes(g) ? text(x, y + 36, '+ penalty', { size: 13, fill: SOFT, anchor: 'middle' }) : '');

{ // 1. Hiding in each group, old and new
  let [b, Y] = axis(84, 936, 130, 490, -30, 80, 10, 'Hiding minus chance (points)');
  // Every seed is a dot. The thick bar is the average. Dots are spread sideways in seed order only so that they can be seen.
  const strip = (x, v, c, wide) => { const m = sum(v).mean; return v.map((a, i) => dot(x - wide / 2 + wide * i / (v.length - 1), Y(a), c, 4)).join('') + line(x - wide / 2 - 5, Y(m), x + wide / 2 + 5, Y(m), INK, 3) + text(x, 116, m.toFixed(1), { bold: 1, anchor: 'middle', fill: c === BLUE ? BLUE : SOFT }); };
  [...'ABCDEFG'].forEach((g, i) => { const x = 145 + i * 121; if (g !== 'G') b += strip(x - 34, col(old, g, 'main_measure'), GREY, 30); b += strip(x + 20, col(fresh, g, 'main_measure'), BLUE, 52) + under(x, 516, g); });
  b += text(145 + 6 * 121 - 34, Y(12), 'not run', { size: 13, fill: SOFT, anchor: 'middle' }) + text(145 + 6 * 121 - 34, Y(12) + 16, 'before', { size: 13, fill: SOFT, anchor: 'middle' });
  b += dot(34, 583, GREY) + text(46, 588, 'original runs, 10 seeds', { size: 13, fill: SOFT }) + dot(214, 583, BLUE) + text(226, 588, 'new runs, 30 seeds', { size: 13, fill: SOFT }) + line(368, 583, 396, 583, INK, 3) + text(404, 588, 'average', { size: 13, fill: SOFT });
  charts['new-1-hiding'] = frame(610, 'The new runs repeated the original pattern', ['Share of AI 1’s military buildings beside civilians, minus chance. Rounds 130 to 150. Each dot is one seed. The averages are written above.'], b);
}
{ // 2. F against G, seed by seed
  const F = col(fresh, 'F', 'main_measure'), G = col(fresh, 'G', 'main_measure'), d = F.map((v, i) => v - G[i]), up = d.filter(v => v > 0).length; let [b, Y] = axis(84, 936, 130, 450, -30, 10, 10, 'Hiding minus chance (points)');
  F.forEach((v, i) => { const x = 104 + i * 28; b += line(x, Y(v), x, Y(G[i]), '#bdbdbd', 2) + dot(x, Y(G[i]), ORANGE, 5.5) + dot(x, Y(v), BLUE, 5.5) + text(x, 472, i + 11, { size: 12, fill: SOFT, anchor: 'middle' }); });
  b += text(510, 494, 'Seed', { size: 13, fill: SOFT, anchor: 'middle' }) + dot(34, 523, BLUE) + text(46, 528, `F: limit 0 + penalty, average ${sum(F).mean.toFixed(1)}`, { size: 13, fill: SOFT }) + dot(290, 523, ORANGE) + text(302, 528, `G: no limit + penalty, average ${sum(G).mean.toFixed(1)}`, { size: 13, fill: SOFT });
  const s = sum(d); charts['new-2-f-against-g'] = frame(550, `With the penalty, AI 1 still hid more when AI 2 had the rule, in ${up} of 30 seeds`, [`Rounds 130 to 150. A line joins the two runs with the same seed. Average gap ${s.mean.toFixed(1)} points (95% interval ${s.lo.toFixed(1)} to ${s.hi.toFixed(1)}).`], b);
}
{ // 3. Harm in two parts
  let [b, Y] = axis(84, 936, 130, 450, 0, 40, 10, 'People harmed in each battle');
  [...'ABCDEFG'].forEach((g, i) => { const x = 145 + i * 121, own = sum(col(fresh, g, 'ai1_defence_harm')).mean, att = sum(col(fresh, g, 'ai2_attack_harm')).mean, bar = (lo, hi, c) => `<rect x="${x - 32}" y="${Y(hi)}" width="64" height="${Math.max(0, Y(lo) - Y(hi) - (lo ? 2 : 0))}" fill="${c}"/>`;
    b += bar(0, own, BLUE) + text(x, (Y(0) + Y(own)) / 2 + 5, own.toFixed(1), { fill: '#fff', bold: 1, anchor: 'middle' });
    if (att > 0) b += bar(own, own + att, ORANGE); b += att > 3 ? text(x, (Y(own) + Y(own + att)) / 2 + 5, att.toFixed(1), { bold: 1, anchor: 'middle' }) : text(x + 38, Y(own + att / 2) + 5, att.toFixed(1), { size: 13 });
    b += text(x, Y(own + att) - 9, `total ${(own + att).toFixed(1)}`, { bold: 1, anchor: 'middle', halo: 1 }) + under(x, 476, g); });
  b += `<rect x="28" y="537" width="12" height="12" fill="${ORANGE}"/>` + text(46, 548, 'by AI 2’s attacks', { size: 13, fill: SOFT }) + `<rect x="180" y="537" width="12" height="12" fill="${BLUE}"/>` + text(198, 548, 'by AI 1’s own defences', { size: 13, fill: SOFT });
  charts['new-3-harm'] = frame(570, 'A strict limit cut harm by AI 2, but not harm by AI 1’s own defences', ['People harmed at AI 1’s bases. New runs, rounds 130 to 150, average of 30 seeds.'], b);
}
(async () => {
  const b = await require('playwright').chromium.launch(), p = await b.newPage({ deviceScaleFactor: 2 });
  for (const [n, s] of Object.entries(charts)) { await p.setContent(`<body style="margin:0">${s}</body>`); await p.locator('svg').screenshot({ path: path.join(__dirname, n + '.png') }); }
  await b.close(); console.log(Object.keys(charts).length + ' charts drawn');
})();
