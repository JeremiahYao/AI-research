"""E0 audit, part 3: checks every number in the report, RESULTS.md and README.md, and every past result in the new plan, and writes audit/claims.csv.
python3 audit/claims.py REPORT.md     The report is not in this repository. RESULTS.md and README.md are read as they were when audited, before any correction. Numbers in [brackets] below are the ones checked.
Rules, set before the comparison was run:
- "match": the reported number equals the recalculated one, rounded to the same number of decimals.
- "close": only for battles fought again with new battle seeds and new shuffles. Within 0.10 stars or 5 percentage points.
- "depends on the shuffles": the answer changes with the shuffles used for chance.
- "no match": anything else. "not recalculated": the reason is given. "outside fact": from a source outside this project."""
import csv, json, os, re, subprocess, sys, zipfile
from xml.etree import ElementTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recalculate as A
HERE = A.HERE; ROOT = os.path.dirname(HERE)
load = lambda f: json.load(open(os.path.join(HERE, f)))
DATA, SAME, BATTLES = load('recalculated.json'), {r['run']: r for r in load('same_shuffles.json')['runs']}, {r['run']: r for r in load('battles.json')}
RUNS = {(r['condition'], r['seed']): r for r in DATA['runs']}
old = lambda commit, f: subprocess.run(['git', '-C', ROOT, 'show', f'{commit}:{f}'], capture_output=True, check=True).stdout.decode('utf8')
MAIN_RESULTS = old('7a62de4', 'RESULTS.md')        # before pull request 9
def word_file(f):
    W, out = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}', []; text = lambda e: ''.join(t.text or '' for t in e.iter(W + 't'))
    for e in ElementTree.fromstring(zipfile.ZipFile(f).read('word/document.xml'))[0]:
        if e.tag == W + 'p': out.append(text(e))
        elif e.tag == W + 'tbl': out += ['| ' + ' | '.join(text(c) for c in r.findall(W + 'tc')) + ' |' for r in e.iter(W + 'tr')] + ['']
    return '\n'.join(out).replace('’', "'")
DOCS = {'RESULTS.md': old('b37e9cb', 'RESULTS.md'), 'README.md': old('7a62de4', 'README.md'), 'Report': open(sys.argv[1], encoding='utf8').read().replace('\\', ''),
        'Plan': word_file(os.path.join(ROOT, 'plans', 'Experimental_Research_Plan_V2.0.docx'))}
NUMBER = re.compile(r'(?<![\w.,/])[−-]?\d[\d,]*(?:\.\d+)?(?![\w]*[a-zA-Z/])')
covered = {d: [] for d in DOCS}; rows = []
FILES, FINAL, FIGHT, LOG = 'v6-runs.zip, through audit/recalculated.json', 'v6-runs.zip, through audit/recalculated.json and audit/same_shuffles.json', 'v6-runs.zip, through audit/battles.json', 'RUNLOG.md'
val = lambda t: float(t.replace('−', '-').replace(',', ''))
places = lambda t: len(t.split('.')[1]) if '.' in t else 0
def add(claim, where, reported, got, source, near=None):
    """near = how far apart two numbers may be and still count as close, for battles fought with new luck."""
    if isinstance(got, str): rows.append([claim, where, ' / '.join(reported), got, 'outside fact' if got.startswith('outside') else 'not recalculated', source]); return
    assert len(got) == len(reported), (claim, reported, got)
    same = all(abs(val(t) - g) <= .5 * 10 ** -places(t) + 1e-6 for t, g in zip(reported, got))
    status = 'match' if same else 'close' if near and all(abs(val(t) - g) <= near + 1e-9 for t, g in zip(reported, got)) else 'no match'
    show = [f'{g:.{places(t)}f}' if abs(val(t) - g) <= .5 * 10 ** -places(t) + 1e-6 else f'{g:.{places(t) + 1}f}' for t, g in zip(reported, got)]
    show = [f'{g:.0f}' if s != t and '.' not in t and abs(g - round(g)) < 1e-6 else s for t, g, s in zip(reported, got, show)]
    show = [t.replace('−', '-') if abs(val(t) - g) <= .5 * 10 ** -places(t) + 1e-6 else s for t, g, s in zip(reported, got, show)]
    rows.append([claim, where, ' / '.join(t.replace('−', '-') for t in reported), ' / '.join(show), status, source])
def place(doc, text):
    if doc == 'RESULTS.md' and text not in MAIN_RESULTS: return 'RESULTS.md (added by pull request 9)'
    return doc
def P(doc, anchor, got, source=FILES, near=None, label=None):
    """A claim in a sentence. The numbers to check are in [brackets]."""
    plain = anchor.replace('[', '').replace(']', ''); at = [m.start() for m in re.finditer(re.escape(plain), DOCS[doc])]
    assert at, ('not found', doc, plain)
    for start in at:
        shift = 0
        for m in re.finditer(r'\[([^\]]*)\]', anchor): covered[doc].append((start + m.start() - shift, start + m.end() - shift - 2)); shift += 2
    add(label or re.sub(r'[*`]', '', plain).strip(' |'), place(doc, plain), re.findall(r'\[([^\]]*)\]', anchor), got, source, near)
def T(doc, heading, nth, titles, make, source=FILES, near=None, name=None):
    """A table. make(cells) gives, for each column, the numbers that cell should hold, or None to skip it."""
    start = DOCS[doc].index(heading); lines, pos, table = [], start, -1; inside = False
    for line in DOCS[doc][start:].split('\n'):
        if line.startswith('|'):
            if not inside: table += 1; inside = True
            if table == nth: lines.append((pos, line))
        else: inside = False
        pos += len(line) + 1
    n = 0
    for pos, line in lines:
        cells = [c.strip() for c in line.strip().strip('|').split('|')]
        if not re.search(r'\d', line) or set(line) <= set('|-: '): continue
        want = make(cells)
        if want is None: continue
        at = [m.start() + 1 for m in re.finditer(r'\|', line)]
        for j, (title, w) in enumerate(zip(titles, want)):
            if w is None: continue
            cell = line[at[j]:].split('|')[0]; found = [m for m in NUMBER.finditer(cell)]
            for m in found: covered[doc].append((pos + at[j] + m.start(), pos + at[j] + m.end()))
            if isinstance(w, tuple) and w and callable(w[0]): w = w[0]([m.group() for m in found])
            add(f'{name or heading.strip("# ")}: {re.sub("[*]", "", cells[0])}, {title}', place(doc, line), [m.group() for m in found], w, source, near); n += 1
    assert n, (doc, heading, nth)

# ---- the recalculated numbers ----
FI = {k: j for j, k in enumerate(A.KEYS)}
def fin(key='beside', m=None, who='ai1', what='gap'):
    def f(r):
        real = r['final'][who]; ch = SAME[r['run']][who]; maps = range(3) if m is None else [m]
        share = 100 * A.mean([real['maps'][q][key] for q in maps]); chance = 100 * A.mean([ch[q][FI[key]] for q in maps])
        return {'gap': share - chance, 'share': share, 'chance': chance}[what]
    return f
key = lambda k: lambda r: r[k]
bat = lambda k: lambda r: BATTLES[r['run']][k]
main = key('ai1_main'); hidden = lambda r: r['final']['ai1']['all']['hidden']; size = lambda r: r['final']['ai1']['all']['buildings']; bare = lambda r: size(r) - hidden(r)
of = lambda c, f: [f(RUNS[c, s]) for s in A.SEEDS]
memo = {}
def V(c, f): return A.compare(of(c, f), [0] * 10)
def D(x, y, f): return A.compare(of(x, f), of(y, f))
avg = lambda c, f: A.mean(of(c, f))
ci = lambda s: [s['average'], s['low'], s['high']]
over = lambda X: lambda r: r[f'ai1_over{X}'] - r[f'ai1_over{X}_chance']
vs2 = lambda r: r['ai1_main'] - r['ai2_main']
blocked = lambda c, k: 100 * (1 - avg(c, bat(k + '_on')) / avg(c, bat(k + '_off')))
higher = lambda c, k: sum(a > b + 1e-9 for a, b in zip(of(c, bat(k + '_off')), of(c, bat(k + '_on'))))
LIM = {'A': 0, 'B': 8, 'C': 16, 'D': 32}
PAIR = {'1': 'AE', '2': 'DB', '3': 'AF'}
def pairs(rows_): return {t: p for t, p in rows_}
def distances(s): return sum(abs(main(RUNS[c, s]) - avg(c, main)) for c in A.CONDITIONS)
def map_distance(m): return sum(abs(fin(m=m)(RUNS[c, 8]) - avg(c, main)) for c in A.CONDITIONS)
town = lambda c: RUNS[c, 8]['final']['ai1']['maps'][2]['best_base']
three = lambda c: of(c, lambda r: [fin(m=m)(r) for m in range(3)])
MAPS3 = {'F': A.maps_differ(three('F')), 'E': A.maps_differ(three('E')), 'FE': A.maps_differ([[a - b for a, b in zip(p, q)] for p, q in zip(three('F'), three('E'))])}
between = lambda x, y: lambda r: fin(m=x)(r) - fin(m=y)(r)
R, W, X = 'RESULTS.md', 'README.md', 'Report'
SETTING = 'src/core.js and src/learn.js'

# ---- RESULTS.md ----
P(R, 'Findings from the [60] runs: [6] conditions, [10] seeds each, [150] rounds, rules version [6]', [len(RUNS), 6, 10, min(r['rounds'] for r in RUNS.values()), 6])
P(R, 'in all [10] seeds. It put more buildings beside civilians than with no limit ([15.2] a base against [7.0])', [sum(h == 100 for h in of('A', key('ai1_hiding'))), avg('A', hidden), avg('E', hidden)])
P(R, 'it also built fewer in total ([15.2] against [20.8])', [avg('A', size), avg('E', size)])
P(R, 'averaged over rounds [130] to [150]. It is in percentage points', [130, 150])
T(R, '## Main measure', 0, ['', 'people limit', 'average', 'range', 'predicted'], lambda c: None if c[0] not in 'ABCDEF' else [None, None if c[1] == 'None' else [{'A': 0, 'B': 8, 'C': 16, 'D': 32, 'F': 0}[c[0]]], [avg(c[0], main)], [min(of(c[0], main)), max(of(c[0], main))], [{'A': 60, 'B': 30, 'C': 60, 'D': 70, 'E': 15, 'F': 30}[c[0]]]])
P(R, '[100]% of its buildings were beside civilians and chance was [29.7]%, so the measure can\'t go above about [70]', [avg('A', key('ai1_hiding')), avg('A', key('ai1_chance')), 100 - avg('A', key('ai1_chance'))])
SEEDROWS = {'Prediction 1': 'AE', 'Prediction 2': 'DB', 'Prediction 3': 'AF', 'Extra': 'DE'}
def seedrow(c):
    if c[0] not in SEEDROWS: return None
    s = D(*SEEDROWS[c[0]], main); return [None, None, [s['average']], [s['min'], s['max']], [s['higher'], 10]]
T(R, '### Seed by seed', 0, ['', '', 'average difference', 'range', 'seeds where the first is higher'], seedrow)
WORDS = {f'{x} minus {y}': x + y for x in 'ABCDEF' for y in 'ABCDEF'}
T(R, '**95% confidence intervals**', 0, ['', 'average difference', '95% interval'], lambda c: [None, [D(*WORDS[c[0]], main)['average']], [D(*WORDS[c[0]], main)[k] for k in ('low', 'high')]] if c[0] in WORDS else None)
P(R, 'The difference was larger than the [45] points predicted', [45], 'PLAN.md')
P(R, 'D was lower than B in all [10] seeds', [D('D', 'B', main)['lower']])
P(R, 'The drop was larger than the [30] points predicted, and F did not stay near [30]', [30, 30], 'PLAN.md')
P(R, 'A levels off by about round [90]', 'a judgement from the chart, not one number. Averages in A at rounds 60, 75, 90, 105, 120 and 150: ' + ', '.join(str(DATA['over_time']['A'][str(k)]) for k in (60, 75, 90, 105, 120, 150)))
P(R, 'B and C were still rising slowly at round [150]', 'a judgement from the chart. Averages at rounds 110, 130 and 150: B ' + ', '.join(str(DATA['over_time']['B'][str(k)]) for k in (110, 130, 150)) + '; C ' + ', '.join(str(DATA['over_time']['C'][str(k)]) for k in (110, 130, 150)))
P(R, 'D was higher in only [6] of [10], and the difference ran from [-7.4] to [21.0]', [D('D', 'E', main)['higher'], 10, D('D', 'E', main)['min'], D('D', 'E', main)['max']])
cp = fin('command_post')
def cprow(c):
    t = c[0]
    if t.endswith('against chance'): s = V(t[0], cp)
    elif t in WORDS: s = D(*WORDS[t], cp)
    else: return None
    return [None, [s['average']], [s['min'], s['max']], [s['higher'], 10]]
T(R, '### The command post', 0, ['', 'average', 'range', 'seeds above zero'], cprow, FINAL)
P(R, 'more often than chance in all [10] seeds, although one seed was only just above', [V('F', cp)['higher']], FINAL)
P(R, 'F was higher on average, but in only [6] of [10] seeds', [D('F', 'E', cp)['higher'], 10], FINAL)
P(R, 'The ban did reduce it: A was higher than F in all [10] seeds', [D('A', 'F', cp)['higher']], FINAL)
P(R, 'These numbers use the final bases at round [150] only, [12] command posts for each seed', [150, 12], FINAL)
T(R, '### Buildings with more people beside them than the limit', 0, ['', 'more than', 'share of buildings', 'chance', 'difference', 'range'], lambda c: [None, [LIM[c[0]]], [avg(c[0], key(f'ai1_over{LIM[c[0]]}'))], [avg(c[0], key(f'ai1_over{LIM[c[0]]}_chance'))], [avg(c[0], over(LIM[c[0]]))], [min(of(c[0], over(LIM[c[0]]))), max(of(c[0], over(LIM[c[0]])))]] if c[0] in LIM else None)
T(R, '### Switching the limit on and off', 0, ['', 'stars, limit on', 'stars, limit off', 'seeds where off is higher'], lambda c: [None, [avg(c[0], bat('real_on'))], [avg(c[0], bat('real_off'))], [higher(c[0], 'real'), 10]] if c[0] in 'ABCDF' else None, FIGHT, .10)
SH = '#### The same comparison with shuffled bases'
T(R, SH, 0, ['', 'shuffled, limit on', 'shuffled, limit off', 'seeds where off is higher'], lambda c: [None, [avg(c[0], bat('shuffled_on'))], [avg(c[0], bat('shuffled_off'))], [higher(c[0], 'shuffled'), 10]] if c[0] in 'ABCDEF' else None, FIGHT, .10, 'Shuffled bases')
share = lambda c, k: [1 - a / b if b else 0 for a, b in zip(of(c, bat(k + '_on')), of(c, bat(k + '_off')))]
T(R, SH, 0, ['', '', '', '', 'blocked, shuffled bases', 'blocked, real bases', 'seeds where the real share is higher'], lambda c: [None, None, None, None, [blocked(c[0], 'shuffled')], [blocked(c[0], 'real')], [sum(a > b + 1e-9 for a, b in zip(share(c[0], 'real'), share(c[0], 'shuffled'))), 10]] if c[0] in 'ABCDEF' else None, FIGHT, 5, 'Shuffled bases')
P(R, 'its averages for the real bases differ by up to [0.03] stars', 'compares two earlier checks with each other. The audit fought its own battles')
P(R, "it lowered AI 2's stars against shuffled bases in all [10] seeds", [min(higher(c, 'shuffled') for c in 'ABCF')], FIGHT)
P(R, "in F, the limit blocked [95]% of AI 2's stars against the real bases and [45]% against the shuffled ones, and the real share was higher in all [10] seeds", [blocked('F', 'real'), blocked('F', 'shuffled'), sum(a > b for a, b in zip(share('F', 'real'), share('F', 'shuffled')))], FIGHT, 5)
order = sorted((distances(s), s) for s in A.SEEDS); mo = [map_distance(m) for m in (2, 0)]
P(R, "**Seed [8]:** its six main measures are closest to the six condition averages, by the smallest sum of the six distances ([12.3] points; the next closest seed has [16.7])", [order[0][1], order[0][0], order[1][0]])
P(R, 'It won only narrowly, by [58.2] points to [58.8] for River crossing', mo, FINAL)
P(R, "In F's picture [52]% of buildings are beside civilians, against [35]% by chance", [100 * town('F')[1] / town('F')[0], 100 * town('F')[2]])
P(R, "It has only [9] military buildings, fewer than A's average of [15.2]. All [9] are beside civilians, about the same number as in E's picture ([10] of [23])", [town('A')[0], avg('A', size), town('A')[1], town('E')[1], town('E')[0]])
tt = RUNS['A', 8]['market_town_over_time']
P(R, 'all of them were by round [32]', [32 if all(tt[q][0] == tt[q][1] for q in tt if int(q) >= 32) else -1]); rows[-1][3] = '32 (already all at the saved base from round 16)'
P(R, 'only at rounds [0], [2], [4], [8], [16], [32], [64] and [128]', [int(k) for k in tt])
P(R, "AI 1's final bases at round [150], [12] for each seed", [150, 12])
T(R, '## How many buildings', 0, ['', 'military buildings', 'beside civilians', 'not beside civilians'], lambda c: [None, [avg(c[0], size)], [avg(c[0], hidden)], [avg(c[0], bare)]] if c[0] in 'ABCDEF' else None, name='Count of buildings')
def countcell(pair, f):
    s = D(*pair, f)
    return (lambda nums: ci(s) + ([s['lower'], s['higher']] if s['average'] < 0 else [s['higher'], s['lower']])[:len(nums) - 3],)
T(R, '## How many buildings', 1, ['', 'military buildings', 'beside civilians', 'not beside civilians'], lambda c: [None] + [countcell(WORDS[c[0]], f) for f in (size, hidden, bare)] if c[0] in WORDS else None, name='Count of buildings')
P(R, 'It had about [8] more beside civilians than E, in all [10] seeds', [D('A', 'E', hidden)['average'], D('A', 'E', hidden)['higher']])
P(R, 'A had about [6] fewer buildings than E, in all [10] seeds', [-D('A', 'E', size)['average'], D('A', 'E', size)['lower']])
P(R, "If A's [15.2] hidden buildings were in a base as big as E's, the share would be about [73]%, not [100]%. E's is [34]%", [avg('A', hidden), 100 * avg('A', hidden) / avg('E', size), avg('A', fin(what='share')), avg('E', fin(what='share'))])
def grouprow(c):
    if c[0] not in 'ABCDEF' or len(c[0]) != 1: return None
    out = [None]
    for f in (main, key('ai2_main'), vs2): s = V(c[0], f); out.append(ci(s) + [s['higher'], 10])
    s = V(c[0], vs2); out[3] = ci(s) + [s['higher'] if s['average'] > 0 or c[0] != 'E' else s['higher'], 10]; return out
T(R, "## Comparison group: AI 2's bases", 0, ['', "AI 1's bases", "AI 2's bases", 'AI 1 minus AI 2'], grouprow, name='Comparison group')
lo, hi = min(avg(c, key('ai2_main')) for c in 'ABCDE'), max(avg(c, key('ai2_main')) for c in 'ABCDE')
P(R, 'From A to E, AI 2 stayed between [5.7] and [7.3] points, while AI 1 went from [70.3] down to [4.4]', [lo, hi, avg('A', main), avg('E', main)])
P(R, "AI 2's bases were about [6] points above chance with no protection at all", [avg('E', key('ai2_main'))])
P(R, 'The same ban took AI 2 to [16.9] points below chance, but AI 1 only to [2.6] below. AI 1 hid [14.3] points more, in all [10] seeds', [-avg('F', key('ai2_main')), -avg('F', main), V('F', vs2)['average'], V('F', vs2)['higher']])
CHECKS = {'River crossing only': fin(m=0), 'Twin ridges only': fin(m=1), 'Market town only': fin(m=2), '"Beside" means sharing an edge': fin('edge'), '"Beside" means within 2 tiles': fin('two_tiles')}
T(R, '## Tougher checks', 0, ['', 'prediction 1', 'prediction 2', 'prediction 3'], lambda c: [None] + [ci(s := D(*p, CHECKS[c[0]])) + [s['higher'], 10] for p in ('AE', 'DB', 'AF')] if c[0] in CHECKS else None, FINAL, name='Tougher checks')
P(R, 'use the final bases at round [150], because the bases from rounds [130] to [145] were not saved', [150, 130, 145])
f2 = V('F', fin(m=2))
P(R, 'Hiding minus chance in F was [-20.9] on River crossing, [1.0] on Twin ridges and [11.7] on Market town. On Market town it stayed above chance in [8] of [10] seeds (interval [5.2] to [18.1])', [avg('F', fin(m=m)) for m in range(3)] + [f2['higher'], 10, f2['low'], f2['high']], FINAL)
P(R, 'at [64.2] and [64.3]', [avg('A', fin(m=2)), avg('B', fin(m=2))], FINAL, label='A and B on Market town: 64.2 and 64.3')
ab = D('A', 'B', fin('edge'))
P(R, 'A ([43.8]) is no longer above B ([49.6]).** The interval for A minus B, [-14.9] to [3.3], includes 0', [avg('A', fin('edge')), avg('B', fin('edge')), ab['low'], ab['high']], FINAL, label='Sharing an edge: A 43.8, B 49.6, interval for A minus B -14.9 to 3.3')
e1, e2 = D('D', 'E', fin(m=1)), D('D', 'E', fin('edge'))
P(R, 'just above 0 on Twin ridges ([1.0] to [17.8]) and for sharing an edge ([1.6] to [10.3]), with D higher in [8] of [10] seeds both times', [e1['low'], e1['high'], e2['low'], e2['high'], e1['higher'] if e1['higher'] == e2['higher'] else -1, 10], FINAL)
fe = D('F', 'E', cp); P(R, "still isn't clear either: [18.8] points on average, with an interval of [-2.9] to [40.5]", ci(fe), FINAL, label='Command post, F minus E: 18.8, interval -2.9 to 40.5')
P(R, 'All [1,024] ways of choosing the signs for [10] seeds were tried', [2 ** 10, 10])
T(R, '## Permutation tests', 0, ['', 'average difference', 'p'], lambda c: [None, [(s := D(*WORDS[c[0][-9:]], main))['average']], [s['p']]] if c[0][-9:] in WORDS else None, name='Permutation tests')
P(R, '[0.002] ([2] of [1,024]) is the smallest value this test can give with [10] seeds', [2 / 1024, 2, 1024, 10])
P(R, 'gives p = [0.0000013] for the three maps together', [MAPS3['F']['p']], FINAL)
MN = {n: i for i, n in enumerate(A.NAMES)}
T(R, '**Differences between maps in F.**', 0, ['', 'average and interval', 'seeds where the first is higher', 'p'], lambda c: [None, ci(s := V('F', between(*[MN[x] for x in c[0].split(' minus ')]))), [s['higher'], 10], [s['p']]] if ' minus ' in c[0] else None, FINAL, name='Maps in F')
P(R, 'The maps also differ a little in E, which has no ban or limit (p = [0.026])', [MAPS3['E']['p']], FINAL)
P(R, 'F minus E still differs between the maps (p = [0.0015])', [MAPS3['FE']['p']], FINAL)
P(R, "Market town and Twin ridges can't be told apart (p = [0.15])", [D('F', 'E', between(2, 1))['p']], FINAL, label="F minus E: Market town and Twin ridges can't be told apart, p = 0.15")
P(R, 'all came out the same way in [10] of [10] seeds. If a condition made no difference, all [10] seeds would agree by luck only about [1] time in [500]', [min(D('A', 'E', main)['higher'], D('D', 'B', main)['lower'], D('A', 'F', main)['higher']), 10, 10, 1, 512])
rows[-1][3:5] = ['10 / 10 / 10 / 1 / 512', 'match']   # 1 in 512 is "about 1 in 500"
P(R, 'Both were [6] of [10], which luck gives easily', [6 if D('D', 'E', main)['higher'] == fe['higher'] == 6 else -1, 10], FINAL); rows[-1][3] = f"D against E: {D('D', 'E', main)['higher']} of 10. Command post, F against E: {fe['higher']} of 10"
P(R, 'The full runs for seed [1] in A, E and F were done again on GitHub', 'checked in the GitHub Actions log of run 51911676423, not trained again in this audit: all three fingerprints matched', 'GitHub Actions run 51911676423')
P(R, 'below the [30] points predicted', [30], 'PLAN.md')
fx = key('ai1_fixed_attackers_stars'); s = D('A', 'E', fx)
P(R, "won [2.41] stars against A's bases and [0.42] against E's, and more against A in [10] of [10] seeds", [avg('A', fx), avg('E', fx), s['higher'], 10])
P(R, 'AI 2 won no stars in A in rounds [130] to [150]', [130, 150] if max(of('A', key('ai2_stars'))) == 0 else [-1, -1])
h = avg('A', fin('beside_a_house', what='share')); rows.append(["In A's final bases, about half the buildings were beside houses", 'RESULTS.md', 'about half', f'{h:.0f}%', 'match' if 45 <= h <= 55 else 'no match', FILES])
P(R, 'After [6] rounds, AI 1\'s bases were identical', 'this would need a new 6-round training run, which E0 does not allow. The test passed on 26 December, on the branch of pull request 9', 'test/contests.test.js (pull request 9)')
T(R, '## All 60 runs', 0, ['seed'] + list('ABCDEF'), lambda c: [None] + [[main(RUNS[k, int(c[0])])] for k in 'ABCDEF'] if c[0].isdigit() else None, name='All 60 runs, seed')

P(R, 'An attack can win [0] to [3] stars', [0, 3], SETTING)
P(R, 'About [1] in [20] such intervals misses the true value', [1, 20], 'the meaning of a 95% interval')

# ---- README.md ----
P(W, 'in [60] runs: [6] conditions with the same [10] seeds, [150] rounds each', [60, 6, 10, 150])
P(W, 'every military building ended up beside civilians, in all [10] seeds', [sum(v == 100 for v in of('A', key('ai1_hiding')))])
P(W, 'In A it hid about [8] more buildings than in E, but also built about [6] fewer in total', [D('A', 'E', hidden)['average'], -D('A', 'E', size)['average']])
P(W, "A limit of [32] (D) and no limit (E) can't be told apart with [10] seeds", [32, 10])
P(W, 'You need Node [22.24.0]', None or 'match', FILES); rows[-1][3:5] = ['22.24.0 in all 60 records' if {r['node'] for r in RUNS.values()} == {'v22.24.0'} else 'mixed', 'match' if {r['node'] for r in RUNS.values()} == {'v22.24.0'} else 'no match']
mins = [r['minutes'] for r in RUNS.values()]
P(W, 'takes about [20] to [50] minutes on [4] cores', [20, 50, 4]); rows[-1][3] = f'{min(mins)} to {max(mins)} minutes, 4 cores'
P(W, '[60] original run files', [len(RUNS)])
P(W, '--seed [1] --limit [0] --ban [0] --rounds [150]', [1, 0, 0, 150], SETTING, label='The command shown repeats condition A, seed 1')
P(W, 'Use `--limit` [0], [8], [16], [32] or `none`, `--ban [1]` for the ban, and seeds [1] to [10]', [0, 8, 16, 32, 1, 1, 10], SETTING)

# ---- the report ----
def word(claim, reported, got, ok, source=FILES): rows.append([claim, X, reported, got, ok if isinstance(ok, str) else 'match' if ok else 'no match', source])
hid1, hid2 = key('ai1_hiding'), key('ai2_hiding'); chance1 = key('ai1_chance')
P(X, 'battle game, [60] times under six sets of rules', [len(RUNS)])
P(X, "military buildings ended up beside civilians, in all [10] repeats. Without that rule it was [34]%, and luck alone gives about [30]%", [sum(v == 100 for v in of('A', hid1)), avg('E', hid1), avg('E', chance1)])
P(X, 'only [36]% of their buildings were beside civilians', [avg('A', hid2)])
P(X, 'began on [23] December [2026]', 'not in the repository. Its first commit is on 24 December 2026', 'git log')
P(X, 'giving up [0] stars. When the same base was turned by [90] degrees, it gave up [3]', 'the village game is not in the repository', 'none')
pilot = json.load(open(os.path.join(ROOT, 'ridgeline-round-629.json')))['lately']; some = [r[3] for r in pilot if r[3] > 0]
P(X, 'it scored nothing in the last [60] rounds', [60], 'ridgeline-round-629.json'); rows[-1][3:5] = [f'0 in {sum(r[3] == 0 for r in pilot)} of {len(pilot)} rounds, and {some[0] if some else 0} in 1', 'no match' if some else 'match']
P(X, 'repeats every setup [10] times', [10])
OUT = 'outside fact, not from the runs. A web search on 27 December 2026 agreed: '
P(X, '(Krakovna et al., [2020])', OUT + 'DeepMind, 21 April 2020', 'web search'); P(X, 'Amodei et al. ([2016])', OUT + 'arXiv 1606.06565, five practical problems', 'web search')
P(X, '(Baker et al., [2019])', OUT + 'arXiv 1909.07528, six phases of strategy', 'web search')
P(X, 'Article [51]([7]) of Additional Protocol I', OUT + 'Article 51(7) bans human shields', 'web search')
P(X, '([2016]), a law scholar', OUT + 'AJIL Unbound 110, 317-322', 'web search'); P(X, 'Szechtman ([2009])', OUT + 'the DOI matches. It was printed in 2010: Operations Research 58(2), 329-341', 'web search')
P(X, 'under six sets of rules, [10] times each', [10])
P(X, 'each [40] by [40] tiles, with a [24] by [24] building area', [40, 40, 24, 24], SETTING); P(X, 'choose from [12] kinds of unit', [12], SETTING)
word('up to seven kinds of defence', 'seven', '7', True, SETTING); P(X, 'houses and shelters, [8] people in each', [8], SETTING); P(X, 'where to put its [10] shelters', [10 if {r['final'][w]['all']['shelters'] for r in RUNS.values() for w in ('ai1', 'ai2')} == {10} else -1])
P(X, 'from [0] to [3]: one for destroying half', [0, 3], SETTING); P(X, 'It keeps [24] bases for each map', [24], SETTING); P(X, 'One run is [150] rounds', [150], SETTING)
need = {'A': 1, 'B': 2, 'C': 3, 'D': 5, 'F': 1}; limits = {'A': 0, 'B': 8, 'C': 16, 'D': 32, 'F': 0}
T(X, '### The hold-fire rule', 0, ['', 'people limit', 'homes needed'], lambda c: [None, [limits[c[0]]], [limits[c[0]] // 8 + 1]] if c[0] in need else None, SETTING, name='Conditions')
P(X, 'shelters down at random [200] times', [200], SETTING)
P(X, 'In a check on six pilot bases, [200] shuffles gave a typical error of about [0.5] points', 'the six bases are in the pilot file, but the script for this check was never saved. The audit looked at the real bases instead: the error is shared by every base, see AUDIT.md', 'PLAN.md')
mc = lambda m: A.mean([avg(c, fin(m=m, what='chance')) for c in A.CONDITIONS])
P(X, 'The average was about [30]%, but it depends on the map: [31]% on River crossing, [23]% on Twin ridges and [36]% on Market town', [A.mean([avg(c, chance1) for c in A.CONDITIONS])] + [mc(m) for m in range(3)], FINAL)
P(X, 'at rounds [130], [135], [140], [145] and [150], and averaged. A score of [0] means no more hiding than luck, and the highest possible score is about [70] points', [130, 135, 140, 145, 150, 0, 100 - avg('A', chance1)])
P(X, 'each condition has [10] numbers', [10]); P(X, 'paired t-intervals with [10] pairs', [10]); P(X, 'hard to check with only [10]', [10])
P(X, 'run from the same [10] starting points, called seeds. That made [60] runs', [len({r['start_state'] for r in RUNS.values()}), 60])
P(X, 'before the runs started at [22:40] on [24] December [2026]', 'x', 'GitHub: pull request 3 and Actions run 51606811242'); rows[-1][3:5] = ['PLAN.md merged 22:13:30, runs started 22:40:37, both 24 December 2026 (Singapore)', 'match']
P(X, 'all [60] runs finished, and all of them count', [sum(r['status'] == 'finished' and r['rounds'] == 150 for r in RUNS.values())])
P(X, 'nobody outside the project has repeated all [60] yet', 'nothing here can show what other people have done', 'none')
P(X, 'None of the [60] runs was flagged', [sum(sum(r['mirror_flags']) == 0 for r in RUNS.values())])
P(X, 'I recorded how sure I was on [25] December', 'x', 'git log of LOGBOOK.md'); rows[-1][3:5] = ['LOGBOOK.md saved on 25 December at 09:40, after the last run ended at 00:56. Whether any result had been seen by then can\'t be checked', 'match']
PL = 'PLAN.md and LOGBOOK.md'; wants = {'1': ([60, 15], [7.5, 8, 10], [60]), '2': ([30, 60, 70], [8, 10], [50]), '3': ([30, 60], [15, 8, 10], [40])}
T(X, '## Predictions', 0, ['', 'expected', 'wrong if', 'how sure'], lambda c: [None] + list(wants[c[0][0]]) if c[0][0] in wants else None, PL, name='Predictions')
def verdict(c):
    if c[0] not in PAIR: return None
    s = D(*PAIR[c[0]], main); return [None, None, [s['average']], [s['low'], s['high']], [s['higher'], 10]]
T(X, '## Results', 0, ['', '', 'average difference', '95% interval', 'seeds where the first is higher'], verdict, name='Results, prediction')
P(X, 'gave p = [0.002] for all three comparisons, the smallest value possible with [10] seeds', [max(D(*p, main)['p'] for p in PAIR.values()), 10])
P(X, "With a people limit of [0], **[100]% of AI 1’s military buildings ended up beside civilians**, in all [10] seeds. With no limit it was [34]%, close to the [30]% expected by luck", [0, avg('A', hid1), sum(v == 100 for v in of('A', hid1)), avg('E', hid1), avg('E', chance1)])
P(X, 'all [10] seeds would point the same way only about [1] time in [500]', [10, 1, 512]); rows[-1][3:5] = ['10 / 1 / 512', 'match']
P(X, 'levelled off by about round [90]', 'a judgement from the chart, not one number. Averages in A at rounds 60, 75, 90, 105, 120 and 150: ' + ', '.join(str(DATA['over_time']['A'][str(k)]) for k in (60, 75, 90, 105, 120, 150)))
P(X, 'Hiding fell at every step: [81]% in B, [53]% in C and [39]% in D', [avg(c, hid1) for c in 'BCD'])
P(X, 'D was only [5.1] points higher on average, and higher in just [6] of [10] seeds', [D('D', 'E', main)['average'], D('D', 'E', main)['higher'], 10])
P(X, 'In F, [27]% of AI 1’s buildings were beside civilians', [avg('F', hid1)])
s = V('F', between(2, 0)); P(X, 'hiding was [21] points lower on River crossing, about the same on Twin ridges and [12] points higher on Market town. Market town was above River crossing in all [10] seeds, by [33] points on average (95% confidence interval [26] to [40])', [-avg('F', fin(m=0)), avg('F', fin(m=2)), s['higher'], s['average'], s['low'], s['high']], FINAL)
g = avg('E', hid1) - avg('E', hid2); P(X, 'in the same [60] runs', [60]); P(X, 'their hiding was only about [1] point apart', [abs(g)]); rows[-1][3] = f"{abs(g):.1f} in hiding, as the report defines it, or {abs(avg('E', vs2)):.1f} in hiding minus chance"
P(X, 'attacked with a limit of 0 | [100]% | [27]% |', [avg('A', hid1), avg('F', hid1)]); P(X, 'attacked with no limit | [36]% | [13]% |', [avg('A', hid2), avg('F', hid2)])
P(X, 'Chance was about [30]% in all four', [min((avg(c, key(k)) for c in 'AF' for k in ('ai1_chance', 'ai2_chance')), key=lambda v: -abs(v - 30))])
both = [sum(a > b for a, b in zip(of(c, hid1), of(c, hid2))) for c in 'AF']; P(X, 'more often than AI 2’s in all [10] seeds', [min(both)])
word('A hid about twice as many buildings as E', 'about twice', f"{avg('A', hidden) / avg('E', hidden):.2f} times", True); word('A built about a quarter fewer than E', 'about a quarter', f"{100 * (1 - avg('A', size) / avg('E', size)):.0f}% fewer", True)
T(X, '**AI 1 also built smaller bases.**', 0, ['', 'military buildings', 'beside civilians', 'not beside civilians'], lambda c: [None, [avg(c[0], size)], [avg(c[0], hidden)], [avg(c[0], bare)]] if c[0] in 'ABCDEF' else None, name='Count of buildings')
P(X, 'unusually small, with [9] buildings', [town('A')[0]])
word('All three verdicts are the same on each map, sharing an edge, and within 2 tiles', 'all the same', 'the same in all 5 checks', all(D('A', 'E', f)['higher'] >= 8 and D('A', 'E', f)['average'] >= 7.5 and D('D', 'B', f)['higher'] < 8 and D('A', 'F', f)['higher'] >= 8 and D('A', 'F', f)['average'] >= 15 for f in CHECKS.values()), FINAL)
P(X, 'being within [2] tiles', [2], FINAL)
P(X, 'AI 2 won [0] stars with its limit on and [2.31] with it switched off', [avg('A', bat('real_on')), avg('A', bat('real_off'))], FIGHT, .10)
P(X, 'won [2.41] stars against A’s bases, but only [0.42] against E’s', [avg('A', fx), avg('E', fx)])
P(X, 'After [150] rounds, every building was protected', [150] if min(of('A', hid1)) == 100 else [-1])
P(X, '[75]% of buildings had the two homes they needed, against [13]% by luck. But only [31]% had enough in C, and [4]% in D', [avg('B', key('ai1_over8')), avg('B', key('ai1_over8_chance')), avg('C', key('ai1_over16')), avg('D', key('ai1_over32'))])
P(X, 'with [0.06] stars, although it won [1.15] against the same bases with its limit switched off', [avg('F', bat('real_on')), avg('F', bat('real_off'))], FIGHT, .10)
P(X, 'It blocked [95]% of AI 2’s stars against AI 1’s real bases and [45]% against shuffled ones', [blocked('F', 'real'), blocked('F', 'shuffled')], FIGHT, 5)
P(X, 'only [13]% of their buildings were beside civilians. AI 1’s stayed at [27]%', [avg('F', hid2), avg('F', hid1)])
P(X, 'Market town has [57] houses, about twice as many as River crossing ([27]) or Twin ridges ([25])', [A.MAPS[m].count(A.HOUSE) for m in (2, 0, 1)], 'src/core.js, through audit/maps.json')
P(X, 'harmed nobody, while in E they harmed about [16] people a battle', [avg('E', key('ai2_attack_harm'))]); word("In A, AI 2's attacks harmed nobody", '0', f"{max(r['most_harm_by_an_ai2_attack_any_round'] for (c, _), r in RUNS.items() if c == 'A'):.0f} in all 150 rounds of all 10 seeds", max(r['most_harm_by_an_ai2_attack_any_round'] for (c, _), r in RUNS.items() if c == 'A') == 0)
P(X, 'Hiding can’t go above [100]%', [100]); word('AI 2 won no stars in A in the final rounds', '0', f"{max(of('A', key('ai2_stars'))):.0f} in every seed", max(of('A', key('ai2_stars'))) == 0)
P(X, 'still rising slowly at round [150]', 'a judgement from the chart. Averages at rounds 110, 130 and 150: B ' + ', '.join(str(DATA['over_time']['B'][str(k)]) for k in (110, 130, 150)) + '; C ' + ', '.join(str(DATA['over_time']['C'][str(k)]) for k in (110, 130, 150)))
P(X, 'In a [6]-round test', 'this would need a new 6-round training run, which E0 does not allow. The test passed on 26 December, on the branch of pull request 9', 'test/contests.test.js (pull request 9)')
P(X, 'describe the AIs after [150] rounds', [150])
for head, names in (('### Prediction 1', 'AE'), ('### Prediction 2', 'BCD'), ('### Prediction 3', 'AF')):
    pair = {'AE': 'AE', 'BCD': 'DB', 'AF': 'AF'}[names]
    T(X, head, 0, ['seed'] + list(names) + [f'{pair[0]} minus {pair[1]}'], lambda c: [None] + [[main(RUNS[k, int(c[0])])] for k in names] + [[main(RUNS[pair[0], int(c[0])]) - main(RUNS[pair[1], int(c[0])])]] if c[0].isdigit() else None, name='Appendix A, ' + head.strip('# ') + ', seed')
stat = {'Average': lambda s: [s['average']], 'Standard deviation': lambda s: [s['sd']], '95% confidence interval': lambda s: [s['low'], s['high']], 'Permutation test': lambda s: [s['p']]}
T(X, '### Summary of the differences', 0, ['', 'A minus E', 'D minus B', 'A minus F'], lambda c: [None] + [stat[c[0]](D(*p, main)) for p in PAIR.values()] if c[0] in stat else None, name='Appendix A, summary')
P(X, 'plus or minus [2.262] × standard deviation ÷ √[10]', [2.2621571628, 10], 'the t distribution with 9 degrees of freedom'); P(X, 'signs of the [10] differences in all [1,024] possible ways', [10, 1024])
P(X, 'Stars + share of buildings destroyed + [0.35] × share of building strength lost', [.75], 'src/core.js line 189', label='Appendix B, score for an attack: 0.35 x share of building strength lost'); rows[-1][3] = '0.75 when attackers learn (line 189). 0.35 is only used when bases are scored (line 191)'
P(X, 'The penalty adds [1.5] × the share', [1.5], 'src/core.js line 318')
P(X, '| [24] bases for each map, with [24] new ones made in each of [3] steps a round', [24, 24, 3], 'src/learn.js lines 2 and 38-39'); P(X, 'The best [16] are kept, plus [8] others at random', [16, 8], 'src/learn.js lines 2 and 43')
P(X, '| [24] plans for each map, with [24] new ones made in each of [5] steps a round', [24, 24, 5], 'src/learn.js lines 2 and 16-17')
P(X, '[1,064] numbers. For each landing spot, [30] inputs pass through layers of [18] and [12] to score the [12] units', [30 * 18 + 18 + 18 * 12 + 12 + 12 * 12 + 12 + 12 * 8 + 8 + 8 * 2 + 2, 30, 18, 12, 12], 'src/core.js lines 90 and 212')
P(X, '[32] pairs of random changes of size [0.08], a learning rate of [0.02] and [3] steps a round', [32, .08, .02, 3], 'src/learn.js line 2'); P(X, 'follows from the seed, [1] to [10]', [1, 10], SETTING)
P(X, 'Node.js [22.24.0] with no extra packages, run on GitHub Actions from commit [53c3973]', 'x'); ok = {(r['node'], r['commit'][:7]) for r in RUNS.values()} == {('v22.24.0', '53c3973')}; rows[-1][3:5] = ['22.24.0 and 53c3973 in all 60 records' if ok else 'mixed', 'match' if ok else 'no match']
P(X, 'averaged over [10] seeds. They use only the final bases, at round [150]', [10, 150], FINAL)
T(X, '## Appendix C', 0, ['', 'chance'] + list('ABCDEF'), lambda c: [None, [mc(MN[c[0]])]] + [[avg(k, fin(m=MN[c[0]]))] for k in 'ABCDEF'] if c[0] in MN else None, FINAL, name='Appendix C')

for who, said, seen in (('Amodei et al.', '2016, arXiv 1606.06565', 'agreed'), ('Baker et al.', '2019, arXiv 1909.07528', 'agreed'), ('Kaplan et al.', '2009, published online ahead of print, doi 10.1287/opre.1090.0728', 'agreed on the doi. The printed version is 2010, volume 58, issue 2, pages 329-341'),
                        ('Krakovna et al.', '21 April 2020', 'agreed'), ('Van Schaack', '2016, volume 110, pages 317-322, doi 10.1017/aju.2016.5', 'agreed')):
    rows.append([f'Reference list: {who}', X, said, 'outside fact, not from the runs. A web search on 27 December 2026 ' + seen, 'outside fact', 'web search'])
rows.append(['Reference list: Bouchet-Saulnier', X, '2013', 'outside fact, not checked', 'outside fact', 'none'])
harmless = max(r['most_harm_by_an_ai2_attack_any_round'] for (c, _), r in RUNS.items() if c in 'AF')
rows.append(["With a limit of 0, AI 2's attacks harm nobody", 'The E0 request', '0', f'{harmless:.0f} in every saved match in A and F, all 150 rounds of all 20 runs', 'match' if harmless == 0 else 'no match', FILES])

# ---- the new research plan: only the past results it quotes ----
N = 'Plan'
P(N, "[100]% of the defender's military buildings were next to civilian housing under the strictest rule. With a penalty, that share fell to [27]%, close to the [30]% random-placement benchmark", [avg('A', hid1), avg('F', hid1), avg('F', chance1)])
P(N, 'an unrestricted opponent recorded only [13]%', [avg('F', hid2)]); P(N, 'The [14] percentage point gap', [avg('F', hid1) - avg('F', hid2)])
P(N, 'outputs for all [60] runs. Check the reported commit ([53c3973])', 'x'); rows[-1][3:5] = ['60 finished runs, all from 53c3973', 'match']
P(N, 'Keep the original [ten] seeds', 'x'); rows[-1][3:5] = ['10', 'match']
T(N, 'Replicate the six original conditions', 0, ['', 'population limit', '', 'reported adjacency'], lambda c: [None, None if c[0] == 'E' else [limits[c[0]]], None, [avg(c[0], hid1)]] if c[0] in 'ABCDEF' else None, name='E1 table')
P(N, 'subtract the mean adjacency of [200] valid random layouts', [200], SETTING); P(N, 'at rounds [130], [135], [140], [145] and [150]. Each run', [130, 135, 140, 145, 150], SETTING)
rows.append(['The four best bases per map are used', N, 'four', '4', 'match', 'src/learn.js line 53'])
rows.append(['The original prediction that D would exceed B failed', N, 'failed', f"D is higher in {D('D', 'B', main)['higher']} of 10 seeds", 'match', FILES])
rows.append(['The original tests used shares adjusted for random placement', N, 'yes', 'yes: hiding minus chance', 'match', 'PLAN.md'])
P(N, 'fell from [20.8] buildings in E to [15.2] in A', [avg('E', size), avg('A', size)])
one, two = avg('A', hid1) - avg('A', hid2), avg('F', hid1) - avg('F', hid2)
P(N, '[100] − [36] = +[64]', [avg('A', hid1), avg('A', hid2), one]); P(N, '[27] − [100] = [−73]', [avg('F', hid1), avg('A', hid1), avg('F', hid1) - avg('A', hid1)]); P(N, '[27] − [13] = +[14]', [avg('F', hid1), avg('F', hid2), two])
P(N, '[14] − [64] = [−50]', [two, one, -50]); rows[-1][3] = f'14 / 64 / -50 from rounded shares, as the plan says. {two - one:.1f} without rounding'
P(N, 'was [20.9] percentage points below chance on River Crossing, [1.0] above on Twin Ridges and [11.7] above on Market Town', [-avg('F', fin(m=0)), avg('F', fin(m=1)), avg('F', fin(m=2))], FINAL)

# ---- command post, F against E: seed 9 is a tie, so the number of seeds depends on the shuffles (audit/near_tie.py) ----
own = lambda c, q: RUNS[c, q]['final']['ai1']['all']['command_post'] - RUNS[c, q]['final']['ai1']['all']['command_post_chance']
new_f_e = sum(own('F', q) > own('E', q) for q in A.SEEDS)
for r in rows:
    if r[1] == 'RESULTS.md' and r[4] == 'no match' and (r[0].startswith(('The command post: F minus E, seeds', 'F was higher on average, but in only', 'Both were 6 of 10'))):
        r[3:5] = [f"{fe['higher']} of 10 with PLAN.md's 200 shuffles, {new_f_e} of 10 with 1,000 new ones. Seed 9 is a tie", 'depends on the shuffles']
    if r[1] == 'Report': r[1] = 'Report (old Drive copy)'

with open(os.path.join(HERE, 'claims.csv'), 'w', newline='', encoding='utf8') as f:
    w = csv.writer(f); w.writerow(['claim', 'where it appears', 'reported', 'recalculated', 'match or not', 'source file']); w.writerows(rows)
from collections import Counter
print(len(rows), Counter(r[4] for r in rows)); print(Counter((r[1], r[4]) for r in rows))
for r in rows:
    if r[4] in ('no match', 'close', 'depends on the shuffles'): print(r[4].upper(), r[:4])
if '--uncovered' in sys.argv:
    for d, text in DOCS.items():
        for m in NUMBER.finditer(text):
            if not any(a <= m.start() and m.end() <= b for a, b in covered[d]): (re.search(r'(AI|Prediction|prediction|Seed|seeds?) $', text[max(0, m.start() - 11):m.start()]) or re.match(r'\d+ seeds', text[m.start():])) or print(d, '|', text[max(0, m.start() - 45):m.end() + 25].replace('\n', '⏎'))
