"""E0 audit: is AI 1's command post beside civilians more often in F than in E, for each seed? Chance is worked out with four separate lots of 5,000 new shuffles.
python3 audit/near_tie.py FOLDER"""
import json, os, random, sys
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recalculate as A
def one(args):
    folder, c, seed, lot = args; S = json.load(open(os.path.join(folder, f'{c}-seed{seed}', 'run.json'))); rng = random.Random(f'near tie {c} {seed} {lot}'); v = []
    for m in range(3):
        for p in sorted(S['ai'][0]['pops'][m], key=lambda p: p['f'])[:4]: g = A.study(m, p['b'], rng, 5000); v.append(100 * (g['command_post'] - g['command_post_chance']))
    return A.mean(v)
if __name__ == '__main__':
    todo = [(sys.argv[1], c, s, k) for s in A.SEEDS for c in 'FE' for k in range(4 if s == 9 else 1)]
    with Pool() as pool: got = dict(zip([t[1:] for t in todo], pool.map(one, todo, chunksize=1)))
    for s in A.SEEDS: print('seed', s, 'F minus E:', [round(got['F', s, k] - got['E', s, k], 2) for k in range(4 if s == 9 else 1)])
