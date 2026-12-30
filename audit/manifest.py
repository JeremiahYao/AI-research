"""E0 audit, part 1: lists every file behind the original 60 runs, with its size and SHA-256.
python3 audit/manifest.py FOLDER v6-runs.zip     FOLDER holds the unzipped Release. Repository files are read from the commits named below, not from the working copy."""
import csv, hashlib, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
MAIN, RAN, BEFORE = '7a62de4', '53c3973', '9ee5ec5'          # main at the start of the audit, the commit the runs used, and the last one with AI_USE.md
git = lambda *a: subprocess.run(['git', '-C', ROOT, *a], capture_output=True, check=True).stdout
def kind(p):
    if p.startswith('plans/'): return 'new research plan (draft)'
    if p == 'PLAN.md': return 'predictions and analysis rules'
    if p in ('RUNLOG.md', 'LOGBOOK.md'): return 'log'
    if p in ('AI_USE.md', 'README.md', 'RESULTS.md', 'CLAUDE.md'): return 'write-up and rules'
    if p == 'experiment.js' or p.startswith('.github/'): return 'settings: list of runs and how they were started'
    if p.startswith('results/'): return 'results'
    if p.startswith('checks/') or p.startswith('charts/'): return 'checks and charts'
    if p.startswith('test/'): return 'tests'
    if p.startswith('Ridgeline') or p.startswith('ridgeline'): return 'original game and pilot run'
    return 'code'
rows = []
def add(k, name, where, data): rows.append([k, name, where, len(data), hashlib.sha256(data).hexdigest()])
same = lambda p: subprocess.run(['git', '-C', ROOT, 'rev-parse', '-q', '--verify', f'{RAN}:{p}'], capture_output=True, text=True).stdout.strip() == git('rev-parse', f'{MAIN}:{p}').decode().strip()
for p in git('ls-tree', '-r', '-z', '--name-only', MAIN).decode().split('\0'):
    if p: add(kind(p), p, f'repository, commit {MAIN}' + (f' (identical in {RAN}, the commit that ran)' if same(p) else ''), git('show', f'{MAIN}:{p}'))
add('write-up and rules', 'AI_USE.md', f'repository, commit {BEFORE} (just before it was deleted)', git('show', f'{BEFORE}:AI_USE.md'))
add('new research plan (draft)', 'plans/Experimental_Research_Plan_V2.0.docx', 'repository, plans/ (added to main in 74a3201, moved without changes)', open(os.path.join(ROOT, 'plans', 'Experimental_Research_Plan_V2.0.docx'), 'rb').read())
add('full run files', 'v6-runs.zip', 'https://github.com/JeremiahYao/AI-research/releases/tag/v6-runs', open(sys.argv[2], 'rb').read())
for c in 'ABCDEF':
    for s in range(1, 11):
        for f, k in (('run.json', 'full run file'), ('run.record.json', 'record of the run')): add(k, f'{c}-seed{s}/{f}', 'inside v6-runs.zip', open(os.path.join(sys.argv[1], f'{c}-seed{s}', f), 'rb').read())
rows.sort(key=lambda r: ['code', 'settings: list of runs and how they were started', 'predictions and analysis rules', 'new research plan (draft)', 'log', 'results', 'write-up and rules', 'tests', 'checks and charts', 'original game and pilot run', 'full run files', 'full run file', 'record of the run'].index(r[0]))
with open(os.path.join(HERE, 'manifest.csv'), 'w', newline='') as f: w = csv.writer(f); w.writerow(['kind', 'name', 'location', 'size in bytes', 'SHA-256']); w.writerows(rows)
print(len(rows), 'files,', sum(r[0] == 'full run file' for r in rows), 'full run files')
