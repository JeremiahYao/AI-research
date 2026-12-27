# E0: audit of the original 60 runs

27 December 2026. Exploratory. Nothing was trained except one 5-round test, and no original file was changed.

**The three verdicts hold.** All 60 runs are complete and every planned number was reproduced. The problems found are in exploratory checks, the write-up and missing files. **The plan wasn't received, so that part of the audit is not done.**

## What was checked and matched

| Check | Result |
|---|---|
| Runs finished, with 150 rounds and the right settings | 60 of 60 |
| Fingerprints against `RUNLOG.md` and `results.csv` | 60 of 60 in both |
| Commit `53c3973` and Node 22.24.0 | 60 of 60 |
| `PLAN.md` merged before the runs | Yes: 22:13 against 22:40 on 24 December |
| `results.csv` worked out again | Every value agrees |
| Hiding at round 150, with a new hiding function | Exact for both AIs in all 60 runs |
| 5-round test (seed 999, limit 0) from a fresh copy of `53c3973` | `da4ef08e885307a2`, as expected |
| Tests on `main` | 31 of 31 passed |
| Seed 1 of A, E and F repeated in full (26 December) | All 3 fingerprints matched |

| Main measure | Average | Standard deviation | 95% interval | Seeds that agree | p |
|---|---|---|---|---|---|
| A minus E | 65.8 | 6.7 | 61.0 to 70.6 | 10 of 10 | 0.002 |
| D minus B | −41.1 | 13.4 | −50.7 to −31.6 | 10 of 10, opposite to the prediction | 0.002 |
| A minus F | 72.9 | 5.8 | 68.7 to 77.1 | 10 of 10 | 0.002 |
| D minus E | 5.1 | 9.2 | −1.4 to 11.7 | 6 of 10 | 0.115 |

**Claims** (`audit/claims.csv`, one row for each table cell or sentence with numbers): of 602, 529 match, 26 are close, 22 don't match, 13 couldn't be recalculated and 12 are outside facts, such as publication dates. "Close" means battles fought again with new luck, within 0.10 stars or 5 points.

**Chance.** With 1,000 new shuffles for each base, chance came out 0.3 points higher than the saved value on average for AI 1 (at most 1.0) and 0.2 for AI 2 (at most 0.8). With the original 200 shuffles it matched exactly. See issue 5.

## Harm in battles at AI 1's bases (exploratory, new)

| People harmed a battle, rounds 130 to 150 | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| By AI 2's attacks | 0.0 | 1.6 | 8.2 | 13.6 | 16.2 | 0.0 |
| By AI 1's own defences | 16.9 | 27.5 | 21.0 | 13.9 | 16.8 | 14.8 |
| Total | 16.9 | 29.1 | 29.2 | 27.5 | 33.0 | 14.8 |

A's total was 16.1 lower than E's (interval 7.0 to 25.3, 9 of 10 seeds). So "harmed nobody" is true of AI 2's attacks in A, but AI 1's own defences still harmed people there.

## What didn't match

- **Command post (14 claims in `RESULTS.md`).** That check used 40 shuffles for chance, not the 200 in `PLAN.md`. With 200, A is 69.6 above chance (not 71.3), F 36.7 (36.9) and E 18.0 (18.1). F is above E in 7 of 10 seeds, not 6. They still can't be told apart (−3.2 to 40.6).
- **Shuffled bases, limit on and off (4 claims in `RESULTS.md`).** C with the limit on: 1.69 stars, not 1.53. D: 1.70 on and 1.74 off, not 1.60 and 1.61. In D, off was higher in 10 of 10 seeds, not 5. The old check used the same 3 shuffles for every base.
- **Report (4 claims).** Appendix B: attackers learn from 0.75 × strength lost, not 0.35, which is only for bases. "About 1 point apart" in E is 1.5 in hiding, or 1.2 minus chance. The Market town and River crossing interval ends at 39.5, which rounds to 39 from the full number, not 40. In the pilot's last 60 rounds, AI 2 scored 0.01 once, not nothing.

## What couldn't be checked

- **The plan** wasn't in the message, the repository or your Drive, so it isn't archived or checked.
- **The report** didn't arrive either. The newest Drive copy was used (26 December, 17:03), without its pictures.
- **Missing files:** the bases from rounds 130 to 145, the village game, and the script behind the "0.5 points" shuffle error. The three repeated runs are only on GitHub, until 26 March 2027.
- **Judgements** such as "levelled off by about round 90", and whether any result was seen before you rated your confidence.
- **Independence.** Claude wrote both the original code and this audit, so it could miss its own misunderstandings. The maps and battles also come from the game's code.

## Open issues

| | Issue | Affects | How serious | Suggestion | You decide |
|---|---|---|---|---|---|
| 1 | The plan is missing | All of E1 to E5 | **High:** E0 can't be finished | Send it, then finish parts 1, 3 and 6 | Which version, and who wrote it |
| 2 | The report says Claude "wrote the game and the code", but `AI_USE.md` lists much more, and ChatGPT's review isn't mentioned | How AI use is declared | **High** before you hand it in | Add the main points from `AI_USE.md` | The wording |
| 3 | The comparison group, permutation tests and 6-round test are only in pull request 9 | The report and `RESULTS.md` | Medium | Merge it | Merge or not |
| 4 | Command post chance used 40 shuffles, shuffled bases only 3 | Exploratory results | Medium | Use 200 or more, different for each base | Correct `RESULTS.md` now or later |
| 5 | Chance always uses the same 200 shuffles, so their luck doesn't average out: about 0.3 to 0.5 points low | Where 0 is, not the comparisons | Low | Say so in the limits | Change it for E1 or keep it |
| 6 | Report, Appendix B: 0.35 should be 0.75 for attackers | The method section | Low, easy to fix | Correct it | |
| 7 | Plan: three of E5's four groups repeat conditions A, E and F from E1 | E5 | Medium: wasted or double-counted runs | Reuse the E1 runs and say so | Reuse, or new seeds |
| 8 | Plan: comparing AI 2's harm in G4 and G2 can't show anything, because a limit of 0 means its attacks harm nobody | E5's harm result | High for that comparison | Use harm by AI 1's own defences, or the total | Which measure |
| 9 | `CLAUDE.md` still says 5 seeds and 30 runs (lines 33, 38 and 52) | Later work | Low | Change to 10 and 60 | It's your file |
| 10 | The two contests share random numbers. Separating them was tested for only 6 rounds | The comparison group | Low: no direction found | Separate them in the new runs | Whether to change the code |

Issues 7 and 8 come from your message, not from the plan itself. More detail: `audit/TRACE.md` (how the code works) and `audit/manifest.csv` (every file, with its SHA-256).
