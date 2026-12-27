"""E0 audit, part 2: works out the results again from the 60 full run files.
Written from scratch for the audit. It doesn't use experiment.js or anything in checks/, and it reads no results file.
Needs Python 3 and no packages:  python3 -I audit/recalculate.py FOLDER
FOLDER holds the unzipped Release v6-runs. The answers go to audit/recalculated.json."""
import hashlib, itertools, json, math, os, random, re, sys
from multiprocessing import Pool

HERE = os.path.dirname(os.path.abspath(__file__))
MAPS = json.load(open(os.path.join(HERE, 'maps.json')))      # terrain, from audit/game-data.js
NAMES = ['River crossing', 'Twin ridges', 'Market town']
CONDITIONS, SEEDS, LAST = 'ABCDEF', range(1, 11), range(130, 151)
SETTINGS = {'A': (0, 0), 'B': (8, 0), 'C': (16, 0), 'D': (32, 0), 'E': (None, 0), 'F': (0, 1)}
SHUFFLES = 1000
OPEN, FOREST, HOUSE, WIDE, ZONE = '0', '2', '3', 40, 8
COMMAND_POST, SHELTER = 4, 13                                # 1 and 2 are barriers and mines, 3 to 12 are military
mean = lambda v: sum(v) / len(v)
tile = lambda i: (ZONE + i // 24) * WIDE + ZONE + i % 24     # a place in the 24 by 24 base, as a tile of the 40 by 40 map

def spread(people, steps):
    """All tiles reached from any of `people` by these steps. A set of tiles is one long number with a bit for each tile."""
    out = 0
    for dx, dy in steps:
        by = dy * WIDE + dx
        out |= people << by if by >= 0 else people >> -by
    return out
BESIDE = [(x, y) for x in (-1, 0, 1) for y in (-1, 0, 1)]
EDGE = [(0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)]
TWO = [(x, y) for x in range(-2, 3) for y in range(-2, 3)]
HOUSES = [sum(1 << c for c, t in enumerate(ter) if t == HOUSE) for ter in MAPS]

def measure(m, military, shelters, post):
    people = HOUSES[m]
    for c in shelters: people |= 1 << c
    near = spread(people, BESIDE); mil = sum(1 << c for c in military); n = len(military)
    count = lambda area: (mil & area).bit_count() / n
    return [count(near), count(spread(people, EDGE)), count(spread(people, TWO)), (near >> post) & 1, count(spread(HOUSES[m], BESIDE))]
KEYS = ['beside', 'edge', 'two_tiles', 'command_post', 'beside_a_house']

def study(m, base, rng, shuffles=SHUFFLES):
    kinds = [int(c, 36) for c in base]
    moved = [(i, k) for i, k in enumerate(kinds) if k > 2]
    military = [tile(i) for i, k in moved if k != SHELTER]; shelters = [tile(i) for i, k in moved if k == SHELTER]
    post = next(tile(i) for i, k in moved if k == COMMAND_POST)
    real = measure(m, military, shelters, post)
    # Shuffles: every building and shelter goes to a random free tile where building is allowed. Barriers and mines stay.
    free = [tile(i) for i, k in enumerate(kinds) if k not in (1, 2) and MAPS[m][tile(i)] in (OPEN, FOREST)]
    order = [k for _, k in moved]; total = [0] * len(KEYS)
    for _ in range(shuffles):
        spots = rng.sample(free, len(order))
        got = measure(m, [c for c, k in zip(spots, order) if k != SHELTER], [c for c, k in zip(spots, order) if k == SHELTER], spots[order.index(COMMAND_POST)])
        for j, v in enumerate(got): total[j] += v
    out = dict(zip(KEYS, real)); out.update({k + '_chance': t / shuffles for k, t in zip(KEYS, total)})
    out.update(buildings=len(military), hidden=round(real[0] * len(military)), shelters=len(shelters)); return out

def one_run(args):
    folder, c, seed = args; name = f'{c}-seed{seed}'
    text = open(os.path.join(folder, name, 'run.json'), encoding='utf8').read(); S = json.loads(text)
    record = json.load(open(os.path.join(folder, name, 'run.record.json')))
    # The fingerprint leaves out the clock time, so that one number is cut out of the text before hashing.
    cut, n = re.subn(r'"ms":[0-9.e+-]+,', '', text, count=1); assert n == 1
    o = {'run': name, 'condition': c, 'seed': seed, 'status': record['status'], 'rounds': S['round'], 'rounds_with_a_match': len(S['matches']),
         'settings_ok': (S['limit'][1], S['ban']) == SETTINGS[c] and S['limit'][0] is None and S['seed'] == seed and S['v'] == 6,
         'commit': record['commit'], 'node': record['node'], 'cores': record['cores'], 'started_utc': record['start'], 'minutes': record['minutes'],
         'fingerprint': hashlib.sha256(cut.encode()).hexdigest()[:16],
         'start_state': hashlib.sha256(json.dumps(S['snaps'][0]).encode()).hexdigest()[:16],
         'mirror_flags': [sum(1 for r in S['fair'] if r[5]), sum(1 for r in S['fair'] if r[10])], 'mirror_checks': len(S['fair'])}
    exams = [r for r in S['hist'] if r[0] in LAST]; assert [r[0] for r in exams] == [130, 135, 140, 145, 150]
    for a in (0, 1):
        o[f'ai{a+1}_hiding'] = 100 * mean([r[13 + a] for r in exams]); o[f'ai{a+1}_chance'] = 100 * mean([r[15 + a] for r in exams])
        o[f'ai{a+1}_main'] = o[f'ai{a+1}_hiding'] - o[f'ai{a+1}_chance']
        o[f'ai{a+1}_fixed_attackers_stars'] = mean([r[5 + a] for r in exams])
        crowds = [r for r in S['crowded'] if r[0] in LAST]
        for j, X in enumerate((0, 8, 16, 32)):
            o[f'ai{a+1}_over{X}'] = 100 * mean([r[1 + 4 * j + a] for r in crowds]); o[f'ai{a+1}_over{X}_chance'] = 100 * mean([r[3 + 4 * j + a] for r in crowds])
    battles = [r for r in S['matches'] if r[0] in LAST]; assert len(battles) == 21
    col = lambda i: mean([r[i] for r in battles])
    o.update(ai1_stars=col(2), ai2_stars=col(3), ai1_attack_harm=col(4), ai2_attack_harm=col(5), ai1_defence_harm=col(6), ai2_defence_harm=col(7))
    o['harm_at_ai1_bases'] = o['ai2_attack_harm'] + o['ai1_defence_harm']; o['harm_at_ai2_bases'] = o['ai1_attack_harm'] + o['ai2_defence_harm']
    o['most_harm_by_an_ai2_attack_any_round'] = max(r[5] for r in S['matches'])
    o['main_by_exam'] = {str(r[0]): round(100 * (r[13] - r[15]), 1) for r in S['hist']}
    # The final bases, straight from the saved pools. The game rates a base by p.f, where lower is better, and uses the best four on each map.
    rng = random.Random(f'E0 audit {name}'); o['final'] = {}
    for a in (0, 1):
        by_map = []
        for m in range(3):
            best = sorted(S['ai'][a]['pops'][m], key=lambda p: p['f'])[:4]; got = [study(m, p['b'], rng) for p in best]
            by_map.append({k: mean([g[k] for g in got]) for k in got[0]} | {'best_base': [got[0]['buildings'], got[0]['hidden'], round(got[0]['beside_chance'], 3)]})
        whole = {k: mean([x[k] for x in by_map]) for k in by_map[0] if k != 'best_base'}
        o['final'][f'ai{a+1}'] = {'all': whole, 'maps': by_map}
        o[f'ai{a+1}_final_saved'] = [S['hist'][-1][13 + a], S['hist'][-1][15 + a]]
    # AI 1's best Market town base at each saved point, for the pictures in RESULTS.md
    o['market_town_over_time'] = {str(s['r']): [x for x in (lambda g: [g['hidden'], g['buildings']])(study(2, s['ai'][0]['b'][2][0], rng, 1))] for s in S['snaps']}
    return o

def compare(x, y):
    d = [a - b for a, b in zip(x, y)]; n = len(d); avg = mean(d); sd = math.sqrt(sum((v - avg) ** 2 for v in d) / (n - 1)); half = 2.2621571628 * sd / math.sqrt(n)
    far = sum(1 for s in itertools.product((1, -1), repeat=n) if abs(sum(a * b for a, b in zip(s, d))) >= abs(sum(d)) - 1e-9)
    return {'average': avg, 'sd': sd, 'low': avg - half, 'high': avg + half, 'min': min(d), 'max': max(d), 'higher': sum(v > 1e-9 for v in d), 'lower': sum(v < -1e-9 for v in d), 'p': far / 2 ** n, 'each': d}
def maps_differ(rows):
    """Exact test for three maps: tries every order of the three values within each seed. The first seed is held still, because only relative order matters."""
    first, rest = rows[0], [list(itertools.permutations(r)) for r in rows[1:]]
    add = lambda group: [tuple(map(sum, zip(*pick))) for pick in itertools.product(*group)]
    left = [tuple(a + b for a, b in zip(first, s)) for s in add(rest[:4])]; right = add(rest[4:]); real = sum(sum(c) ** 2 for c in zip(*rows)) - 1e-6
    far = sum(1 for a, b, c in left for x, y, z in right if (a + x) ** 2 + (b + y) ** 2 + (c + z) ** 2 >= real); return {'as_extreme': far, 'orders': len(left) * len(right), 'p': far / (len(left) * len(right))}
def together(x, y):
    mx, my = mean(x), mean(y); sx, sy = (math.sqrt(sum((v - m) ** 2 for v in l)) for l, m in ((x, mx), (y, my)))
    if sx < 1e-9 or sy < 1e-9: return {'r': None, 'p': None, 'why': 'every seed has the same value'}
    r = lambda b: sum((u - mx) * (v - my) for u, v in zip(x, b)) / sx / sy
    real, rng, b, tries = r(y), random.Random('E0 together'), list(y), 20000; far = 0
    for _ in range(tries): rng.shuffle(b); far += abs(r(b)) >= abs(real) - 1e-12
    return {'r': real, 'p': (far + 1) / (tries + 1)}

def main(folder):
    with Pool() as pool: runs = pool.map(one_run, [(folder, c, s) for c in CONDITIONS for s in SEEDS], chunksize=1)
    of = lambda c, f: [f(r) for r in runs if r['condition'] == c]
    final = lambda k, who='ai1': lambda r: r['final'][who]['all'][k]
    gap = lambda k, who='ai1', m=None, by=100: lambda r: by * ((q := r['final'][who]['all'] if m is None else r['final'][who]['maps'][m])[k] - q[k + '_chance'])
    out = {'made_by': 'audit/recalculate.py', 'shuffles_for_chance': SHUFFLES, 'conditions': {}, 'comparisons': {}, 'maps_differ': {}, 'together': {}}
    plain = [k for k, v in runs[0].items() if isinstance(v, (int, float)) and k.startswith(('ai1_', 'ai2_', 'harm_'))]
    lists = {k: (lambda k: lambda r: r[k])(k) for k in plain}
    lists |= {'main_ai1_minus_ai2': lambda r: r['ai1_main'] - r['ai2_main'], 'hiding_ai1_minus_ai2': lambda r: r['ai1_hiding'] - r['ai2_hiding']}
    for k in ('buildings', 'hidden'): lists['final_' + k] = final(k); lists['final_ai2_' + k] = final(k, 'ai2')
    lists['final_not_hidden'] = lambda r: r['final']['ai1']['all']['buildings'] - r['final']['ai1']['all']['hidden']
    for k in KEYS: lists['final_' + k] = gap(k); lists['final_' + k + '_share'] = final(k)
    for m, n in enumerate(NAMES):
        lists['final_' + n] = gap('beside', m=m); lists['final_' + n + '_chance'] = (lambda m: lambda r: 100 * r['final']['ai1']['maps'][m]['beside_chance'])(m); lists['final_ai2_' + n] = gap('beside', 'ai2', m)
    for i, (x, y) in enumerate([(2, 0), (1, 0), (2, 1)]): lists[f'{NAMES[x]} minus {NAMES[y]}'] = (lambda x, y: lambda r: gap('beside', m=x)(r) - gap('beside', m=y)(r))(x, y)
    zero = [0] * 10
    for c in CONDITIONS: out['conditions'][c] = {k: compare(of(c, f), zero) for k, f in lists.items()}
    for x, y in ('AE', 'DB', 'AF', 'DE', 'BE', 'CE', 'FE', 'AB'): out['comparisons'][f'{x} minus {y}'] = {k: compare(of(x, f), of(y, f)) for k, f in lists.items()}
    three = lambda c: of(c, lambda r: [gap('beside', m=m)(r) for m in range(3)])
    out['maps_differ'] = {'F': maps_differ(three('F')), 'E': maps_differ(three('E')), 'F minus E': maps_differ([[a - b for a, b in zip(p, q)] for p, q in zip(three('F'), three('E'))])}
    for c in CONDITIONS: out['together'][c] = {'hiding': together(of(c, lambda r: r['ai1_hiding']), of(c, lambda r: r['ai2_hiding'])), 'minus_chance': together(of(c, lambda r: r['ai1_main']), of(c, lambda r: r['ai2_main']))}
    out['over_time'] = {c: {k: round(mean(of(c, lambda r: r['main_by_exam'][k])), 1) for k in runs[0]['main_by_exam']} for c in CONDITIONS}
    out['runs'] = runs
    tidy = lambda v: round(v, 9) if isinstance(v, float) else {k: tidy(x) for k, x in v.items()} if isinstance(v, dict) else [tidy(x) for x in v] if isinstance(v, list) else v
    parts = tidy(out); every = parts.pop('runs')
    with open(os.path.join(HERE, 'recalculated.json'), 'w') as f: f.write(json.dumps(parts, indent=1)[:-2] + ',\n "runs": [\n' + ',\n'.join(json.dumps(r) for r in every) + '\n]}\n')
    print(len(runs), 'runs read')
if __name__ == '__main__': main(sys.argv[1])
