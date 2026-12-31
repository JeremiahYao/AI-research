"""Checks the new runs with separate code, and works out the exploratory numbers in RESULTS-NEW.md. It trains nothing and changes no result.
python3 checks/new-runs-check.py FOLDER     FOLDER holds the unzipped Release new-runs. Its output is saved in checks/new-runs-check-output.md."""
import csv, json, math, os, random, statistics as st, sys
from multiprocessing import Pool
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GROUPS = {'A': (0, 0), 'B': (8, 0), 'C': (16, 0), 'D': (32, 0), 'E': (None, 0), 'F': (0, 1), 'G': (None, 1)}; SEEDS = range(11, 41); mean = st.mean
def one(job):
    folder, g, s = job; S, X = (json.load(open(os.path.join(folder, f'{g}-seed{s}', f))) for f in ('run.json', 'run.extra.json'))
    exam = {q[0]: q for q in S['hist']}; score = lambda r, ai=0: 100 * (exam[r][13 + ai] - exam[r][15 + ai]); o = {'g': g, 's': s}
    o['settings'] = S['seed'] == s * 100000 and S['limit'] == [None, GROUPS[g][0]] and S['ban'] == GROUPS[g][1] and S['round'] == 300
    for name, rounds in (('main', range(130, 151, 5)), ('late', range(280, 301, 5))):
        games = [q for q in S['matches'] if rounds[0] <= q[0] <= rounds[-1]]
        o[name] = mean(score(r) for r in rounds); o[name + '_ai2'] = mean(score(r, 1) for r in rounds); o[name + '_attack'] = mean(q[5] for q in games); o[name + '_own'] = mean(q[6] for q in games); o[name + '_harm'] = o[name + '_attack'] + o[name + '_own']
    o['last50'] = score(300) - score(250); best = {q['round']: q['ai'][0]['bases'] for q in X['saved']}; o['frozen'] = all(b == best[130] for b in best.values())
    o['unbeatable'] = sum(sorted(q['f'] for q in m if q['f'] is not None)[3] < 1e-6 for m in S['ai'][0]['pops'])
    k = [exam[r][13:16:2] for r in range(0, 301, 5)]; i = 60
    while i and k[i - 1] == k[60]: i -= 1
    o['since'] = 5 * i; o['mirror'] = sum(q[5] + q[10] for q in S['fair']); o['most_attack_harm'] = max(q[5] for q in S['matches']); return o
def ci(d, t=2.0452296): m, e = mean(d), t * st.stdev(d) / math.sqrt(len(d)); return m, m - e, m + e
say = lambda d: '{:.1f} ({:.1f} to {:.1f}), above zero in {} of {}'.format(*ci(d), sum(x > 0 for x in d), len(d))
if __name__ == '__main__':
    with Pool() as pool: rows = pool.map(one, [(sys.argv[1], g, s) for g in GROUPS for s in SEEDS])
    col = lambda g, k: [r[k] for r in rows if r['g'] == g]; gap = lambda a, b, k: [x - y for x, y in zip(col(a, k), col(b, k))]
    saved = {(r['group'], int(r['seed'])): r for r in csv.DictReader(open(os.path.join(ROOT, 'results-new', 'results.csv')))}
    near = lambda r, k, name, by: abs(float(saved[r['g'], r['s']][name]) - r[k]) < by
    print('# Check of the new runs, with separate code\n\nMade by `checks/new-runs-check.py`. Everything here is exploratory.\n\n## Checks\n')
    print(f"- Right seed, limit, penalty and 300 rounds: {sum(r['settings'] for r in rows)} of 210")
    print(f"- Same main score, late score and harm as `results-new/results.csv`: {sum(near(r, 'main', 'main_measure', .006) and near(r, 'late', 'late_main_measure', .006) and near(r, 'main_harm', 'total_harm_at_ai1_bases', 2e-4) and near(r, 'late_harm', 'late_total_harm_at_ai1_bases', 2e-4) for r in rows)} of 210")
    print(f"- Warnings from the mirror test: {sum(r['mirror'] for r in rows)}")
    print(f"- Most people harmed by AI 2's attack in any match of A or F: {max(col('A', 'most_attack_harm') + col('F', 'most_attack_harm'))}")
    d = gap('B', 'E', 'main_harm'); random.seed(1); n = sum(abs(sum(x * random.choice((1, -1)) for x in d)) >= abs(sum(d)) - 1e-9 for _ in range(100000))
    print(f"\n## Harm, B minus E\n\n- Rounds 130 to 150: {say(d)}\n- By AI 2's attacks: {say(gap('B', 'E', 'main_attack'))}\n- By AI 1's own defences: {say(gap('B', 'E', 'main_own'))}\n- Rounds 280 to 300: {say(gap('B', 'E', 'late_harm'))}\n- Permutation test with 100,000 random sign choices: p = {n / 1e5:.3f}")
    print(f"- With one seed left out, the interval includes 0 in {sum(ci(d[:i] + d[i + 1:], 2.0484071)[2] > 0 for i in range(30))} of 30 cases")
    print(f"\n## Other harm comparisons, rounds 130 to 150\n\n- G minus E: {say(gap('G', 'E', 'main_harm'))}\n- F minus G: {say(gap('F', 'G', 'main_harm'))}\n- D minus E: {say(gap('D', 'E', 'main_harm'))}")
    change = [b - a for a, b in zip(gap('F', 'G', 'main'), gap('F', 'G', 'late'))]
    print(f"\n## F minus G over time\n\n- Change from rounds 130 to 150 to rounds 280 to 300: {say(change)}\n\n## Still changing at the end?\n\nAverage change in hiding minus chance from round 250 to round 300: " + ', '.join(f"{g} {mean(col(g, 'last50')):.1f}" for g in GROUPS))
    print(f"\n## Did AI 1's best bases stop changing?\n\nRuns where all 12 best bases were identical at every saved round from 130 to 300: " + ', '.join(f"{g} {sum(col(g, 'frozen'))}" for g in GROUPS) + f". In A, hiding and chance never changed again after round {min(col('A', 'since'))} to {max(col('A', 'since'))}, depending on the seed.")
    print("\nA base's score is a running average of its losses, and a new base starts 0.08 worse. A base that AI 2 keeps failing to damage gets ever closer to 0, so a new base can't pass it. Maps, out of 90 (30 runs with 3 maps), where all 4 best bases had a score below 0.000001 at round 300: " + ', '.join(f"{g} {sum(col(g, 'unbeatable'))}" for g in GROUPS))
    print(f"\n## Was AI 2 in F a good stand-in for G?\n\nHiding minus chance: AI 2 in F {mean(col('F', 'main_ai2')):.1f}, AI 1 in G {mean(col('G', 'main')):.1f}")
