"""E0 audit: works out chance for the final bases with the definition in PLAN.md (shuffle seeds 1 to 200, the same for every base),
and again with seeds 1001 to 2000, to see how much of the result is the luck of those 200 shuffles.
python3 audit/same_shuffles.py FOLDER     Writes audit/same_shuffles.json. Nothing here comes from checks/ or experiment.js."""
import json, os, sys
from multiprocessing import Pool
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import recalculate as A
WORD = 0xFFFFFFFF
def random_numbers(s):       # the game's random numbers (rng in src/core.js line 7), rewritten in Python
    s &= WORD
    while True:
        s = (s + 0x6D2B79F5) & WORD; t = ((s ^ s >> 15) * (1 | s)) & WORD
        t = ((t + ((t ^ t >> 7) * (61 | t) & WORD)) & WORD) ^ t; yield ((t ^ t >> 14) & WORD) / 4294967296
def shuffle(m, kinds, seed):
    """Takes the pieces in reading order and drops each on the first random tile that is free and allowed."""
    R = random_numbers(seed); taken = {i for i, k in enumerate(kinds) if k in (1, 2)}; put = []
    for k in [k for k in kinds if k > 2]:
        for _ in range(400):
            i = int(next(R) * 576)
            if i not in taken and A.MAPS[m][A.tile(i)] in (A.OPEN, A.FOREST): taken.add(i); put.append((A.tile(i), k)); break
    return put
def chances(m, base, seeds):
    kinds = [int(c, 36) for c in base]; total = [0] * len(A.KEYS)
    for s in seeds:
        put = shuffle(m, kinds, s); got = A.measure(m, [c for c, k in put if k != A.SHELTER], [c for c, k in put if k == A.SHELTER], next(c for c, k in put if k == A.COMMAND_POST))
        for j, v in enumerate(got): total[j] += v
    return [t / len(seeds) for t in total]
def one(args):
    folder, c, seed = args; name = f'{c}-seed{seed}'; S = json.load(open(os.path.join(folder, name, 'run.json'))); o = {'run': name}
    for a in (0, 1):
        o[f'ai{a+1}'] = [[A.mean(v) for v in zip(*[chances(m, p['b'], range(1, 201)) for p in sorted(S['ai'][a]['pops'][m], key=lambda p: p['f'])[:4]])] for m in range(3)]
        o[f'ai{a+1}_saved_chance'] = S['hist'][-1][15 + a]
    if seed <= 2: o['ai1_other_seeds'] = [A.mean([chances(m, p['b'], range(1001, 2001))[0] for p in sorted(S['ai'][0]['pops'][m], key=lambda p: p['f'])[:4]]) for m in range(3)]
    return o
if __name__ == '__main__':
    with Pool() as pool: rows = pool.map(one, [(sys.argv[1], c, s) for c in A.CONDITIONS for s in A.SEEDS], chunksize=1)
    json.dump({'order': A.KEYS, 'runs': rows}, open(os.path.join(A.HERE, 'same_shuffles.json'), 'w'))
