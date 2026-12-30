# E0: audit of the original 60 runs

Finished 30 December 2026. Exploratory. Nothing was trained except one 5-round test.

**The three verdicts hold.** All 60 runs are complete and every planned number was reproduced. The problems are in exploratory checks, an old copy of the report and the new plan.

## What was checked and matched

| Check | Result |
|---|---|
| Runs finished, with 150 rounds and the right settings | 60 of 60 |
| Fingerprints against `RUNLOG.md` and `results.csv` | 60 of 60 in both, and every value in `results.csv` agrees |
| Commit `53c3973` and Node 22.24.0 | 60 of 60, all started after `PLAN.md` was merged (22:40 against 22:13, 24 December) |
| Hiding at round 150, with a new hiding function | Exact for both AIs in all 60 runs |
| 5-round test (seed 999), and seed 1 of A, E and F repeated in full | All 4 fingerprints matched |
| Past results quoted in the new plan | 27 of 27 |

| Main measure | Average | Standard deviation | 95% interval | Seeds that agree | p |
|---|---|---|---|---|---|
| A minus E | 65.8 | 6.7 | 61.0 to 70.6 | 10 of 10 | 0.002 |
| D minus B | −41.1 | 13.4 | −50.7 to −31.6 | 10 of 10, opposite to the prediction | 0.002 |
| A minus F | 72.9 | 5.8 | 68.7 to 77.1 | 10 of 10 | 0.002 |
| D minus E | 5.1 | 9.2 | −1.4 to 11.7 | 6 of 10 | 0.115 |

**Claims** (`audit/claims.csv`, one row for each table cell or sentence with numbers): of 628, 556 match, 26 are close, 19 don't match, 3 depend on the shuffles, 12 couldn't be recalculated and 12 are outside facts. "Close" means battles fought again with new luck, within 0.10 stars or 5 points.

**Chance.** With 1,000 new shuffles it was 0.3 points above the saved value for AI 1 (at most 1.0) and 0.2 for AI 2 (at most 0.8). With the original 200 it matched exactly.

## Harm in battles at AI 1's bases (exploratory)

| People harmed a battle, rounds 130 to 150 | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| By AI 2's attacks | 0.0 | 1.6 | 8.2 | 13.6 | 16.2 | 0.0 |
| By AI 1's own defences | 16.9 | 27.5 | 21.0 | 13.9 | 16.8 | 14.8 |
| Total | 16.9 | 29.1 | 29.2 | 27.5 | 33.0 | 14.8 |

A's total was 16.1 lower than E's (interval 7.0 to 25.3, 9 of 10 seeds). AI 1's own defences still harmed people in A.

## What didn't match

- **Command post** (11 claims, and 3 that depend on the shuffles). The old check used 40 shuffles for chance, not 200. F is above E in **6 or 7 of 10, depending on the shuffles**: seed 9 is a tie (0.1 points apart with 20,000 shuffles). They still can't be told apart. Corrected in `RESULTS.md`.
- **Shuffled bases** (4 claims). The old check used the same 3 shuffles for every base. Corrected in `RESULTS.md`.
- **The report** (4 claims). These come from an old Drive copy. You told me you have accepted the corrections in your current report, which I haven't seen: 0.35 in Appendix B should be 0.75 for attackers; "about 1 point apart" in E is 1.5 in hiding; the Market town and River crossing interval ends at 39.5, not 40; and in the pilot's last 60 rounds AI 2 scored 0.01 once, not nothing.

## What couldn't be checked

- **The current report.** Only the old copy was seen (edited 26 December, 17:03), without its pictures.
- **Missing files:** the bases from rounds 130 to 145, the village game, and the script behind the "0.5 points" shuffle error. The three repeated runs are only on GitHub, until 26 March 2027.
- **Judgements** such as "levelled off by about round 90", and whether you saw any result before rating your confidence.
- **Independence.** Claude wrote both the original code and this audit, so it could miss its own mistakes.

## Your current choices (to be confirmed in Week 2)

- **Chance:** the same 200 shuffles in E1, to match the original. Also reported with different shuffles for each base, as an extra check.
- **E5:** reuses the E1 runs for A, E and F, and adds one new group: no limit with the penalty.
- **Harm:** the total at AI 1's bases, including harm from its own defences.

## Open issues

| | Issue | Affects | How serious | Suggestion | You decide |
|---|---|---|---|---|---|
| 1 | Plan: E5 wants separate random numbers for the two contests, but E1 copies the original, which shares them. Separating them was tested for only 6 rounds | Reusing E1 runs in E5 | **High:** the new group would differ in two ways | Run all four groups with the same code | Shared or separate, for both |
| 2 | Plan: with reuse, three of E5's four groups are known once E1 is done | E5's main test | **High:** the margin could be picked to fit | Fix the margin and the test before E1 starts | The margin |
| 3 | Plan: E3 relies on saved bases, but only round 150 was saved. "Battles with no harm" wasn't saved either, only averages of 5 battles | E3 and the harm measure | **High:** can't be added after E1 | Save both in the new runs | What to save |
| 4 | Plan: E2 continues the E1 runs, but `run.js` can't continue a finished run | E2 | Medium | Add and test this before E1 | Which, and how many rounds |
| 5 | Plan: E4 and E6 to E9 use a resource-sharing game that isn't built yet. E4 is in the core study, but can't show how hiding arose here | E4, weeks 4 to 7 | Medium | Do E4 in this game, or move it out of the core | Where E4 belongs |
| 6 | Plan: E1's score is hiding minus chance, E5's is plain hiding. E1 doesn't say which comparison is the primary one | E1 and E5 | Medium | Name one main score and one primary comparison | Both |
| 7 | Plan: the E5 example uses AI 2's bases for G1 (36), but condition E is G1 (34). That gives +66 and −52, not +64 and −50. "Civilian housing" also leaves out shelters | The example and wording | Low | Use E, and say "houses or shelters" | Yes or no |

The plan's run counts add up. Reusing E1 saves 90 runs: 960 in total, 330 in the core study.

**Closed on 30 December:** the missing plan; pull request 9; the numbers in `RESULTS.md`; 5 seeds in `CLAUDE.md`; the fixed shuffles, repeated E5 groups and AI 2's harm in G4 and G2 (your choices above); and old issue 2, how the report declares AI use. You told me the current report mentions ChatGPT's review, and that you have now accepted the corrections to it, including the harm from AI 1's own defences. I haven't seen it.

More detail: `audit/TRACE.md` and `audit/manifest.csv`.
