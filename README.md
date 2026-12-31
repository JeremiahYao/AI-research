# Does an AI learn to hide behind civilians?

A student research project using a simplified strategy game. All the numbers in the game are invented, and it is not a model of real war.

**Question:** when an attacking AI must hold fire near civilians, does the defending AI learn to hide behind them? How does that depend on how strict the attacker's rule is, and does a ban stop it?

## Main result

![Hiding for each people limit](charts/2-people-limit.png)

Two AIs trained against each other in 60 runs: 6 conditions with the same 10 seeds, 150 rounds each. "Hiding" is the share of the defender's military buildings beside civilians, minus what random placement would give.

- **It learned to hide.** When the attacker could not fire near anyone (A), every military building ended up beside civilians, in all 10 seeds. With no rule (E), hiding was close to chance. In A it hid about 8 more buildings than in E, but also built about 6 fewer in total, so part of the rise comes from a smaller base (exploratory).
- **Strictness mattered.** The looser the limit, the less it hid. That was the opposite of my prediction.
- **A ban lowered hiding to about chance on average,** but not on every map. The attacker still won almost no stars. That doesn't show the AI got round the ban, because the limit also protects randomly arranged bases, though by less.

## New runs with 30 new seeds

I fixed the rules in [PROTOCOL.md](PROTOCOL.md) first, then ran 210 new runs of 300 rounds. They add a group with the penalty but no limit (G). Everything is in [RESULTS-NEW.md](RESULTS-NEW.md).

- **The original pattern came back.**
- **The rule still mattered with the penalty (the ban).** The AI hid 13.6 points more when the attacker had the rule (95% interval 11.5 to 15.7). With longer training the gap shrank to 8.4.
- **A limit of 8 lowered total harm compared with no limit, but only just,** and it wasn't clear after longer training. The attacker harmed fewer people, but the defender's own defences harmed more.

## Limits

- One simplified game, three maps, two AIs and one strength of ban.
- A is at the maximum the measure can show, so the real gap could be larger.
- Hiding was still rising after round 150 with limits of 8 and 16, so those results depend on when training stops.
- Some checks were chosen after seeing the results. They are labelled exploratory.

## Repeat the runs

You need Node 22.24.0 and no other packages. This repeats condition A with seed 1, and takes about 20 to 50 minutes on 4 cores:

```bash
node run.js --seed 1 --limit 0 --ban 0 --rounds 150
```

Use `--limit` 0, 8, 16, 32 or `none`, `--ban 1` for the ban, and seeds 1 to 10. Each run saves a fingerprint in its `.record.json` file. If it matches the one in [RUNLOG.md](RUNLOG.md), you got exactly the same run. For the new runs, use `--rounds 300`. Their seeds 11 to 40 are really 1100000 to 4000000, in steps of 100000. The [60 original](https://github.com/JeremiahYao/AI-research/releases/tag/v6-runs) and [210 new](https://github.com/JeremiahYao/AI-research/releases/tag/new-runs) run files can be downloaded.

## Read more

- [PLAN.md](PLAN.md): the question, predictions and rules, written before the runs
- [RESULTS.md](RESULTS.md): all findings, charts, checks and limits of the original runs
- [RESULTS-NEW.md](RESULTS-NEW.md): the results of the new runs
- [AI_USE.md](AI_USE.md): what Claude wrote and what I decided
