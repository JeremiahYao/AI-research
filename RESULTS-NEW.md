# Results of the 210 new runs

All 210 runs finished and all are counted. The rules were fixed in `PROTOCOL.md` before the runs started. Numbers come from `results-new/analysis.md` and use rounds 130 to 150 unless it says otherwise. Brackets show 95% intervals. Hiding is in percentage points above or below chance.

## Main comparison: does the rule still matter when hiding is penalised?

**The rule still matters.** With the penalty, AI 1 hid 13.6 points more when AI 2 had the hold-fire rule (F) than when it had no limit (G). The whole interval (11.5 to 15.7) is above 6, the smallest gap that matters. F was higher in 29 of 30 seeds. Using different shuffles for each base gives 13.5 (11.4 to 15.6) and the same verdict.

So the penalty pushed hiding below chance in both groups, but it didn't cancel the rule's effect.

<img src="charts/new-2-f-against-g.png" width="560" alt="F and G for each of the 30 seeds">

## Predictions

| Prediction | How sure | Result | On the averages | On the interval |
|---|---|---|---|---|
| 1. F minus G stays above 6 | 50% | 13.6 (11.5 to 15.7) | Right | Clearly right |
| 2. Hiding falls in the order A, B, C, D | 60% | Steps of 22.2, 25.9 and 12.2, all intervals above 0 | Right | Clearly right |
| 3. Total harm is lower in B than in E | 90% | -4.0 (-7.9 to -0.1) | Right | Clearly right, but only just |

- **Prediction 1 is the same test as the main comparison,** so it isn't extra evidence. It was also made safer after the power analysis, before any run.
- **Prediction 3 is weak.** Its interval stops just short of 0, and B had more harm than E in 11 of 30 seeds. In rounds 280 to 300 it isn't clear: -3.0 (-6.5 to 0.5). Leaving out one seed would make it unclear in 18 of 30 cases (exploratory).

## The original runs and the new ones

These are separate sets and were never added together.

| Group | Hiding, original 10 seeds | Hiding, new 30 seeds | Total harm, original | Total harm, new |
|---|---|---|---|---|
| A: limit 0 | 70.3 (70.0 to 70.6) | 70.1 (69.9 to 70.3) | 16.9 | 17.1 |
| B: limit 8 | 50.7 (42.2 to 59.2) | 47.9 (44.2 to 51.5) | 29.1 | 27.6 |
| C: limit 16 | 23.3 (17.0 to 29.6) | 21.9 (18.1 to 25.7) | 29.2 | 28.0 |
| D: limit 32 | 9.6 (6.1 to 13.1) | 9.7 (7.8 to 11.6) | 27.5 | 32.6 |
| E: no limit | 4.4 (-0.4 to 9.3) | 5.4 (3.8 to 6.9) | 33.0 | 31.6 |
| F: limit 0 + penalty | -2.6 (-6.7 to 1.4) | -4.4 (-6.3 to -2.6) | 14.8 | 13.9 |
| G: no limit + penalty | Not run | -18.1 (-19.3 to -16.9) | Not run | 18.5 |

**The original pattern came back.** The comparisons in `PLAN.md` also repeated (exploratory here, because `PROTOCOL.md` doesn't list them): A minus E was 65.8 and is now 64.7, D minus B was -41.1 and is now -38.2, and A minus F was 72.9 and is now 74.5.

<img src="charts/new-1-hiding.png" width="560" alt="Hiding in each group, original and new runs">

## Harm

<img src="charts/new-3-harm.png" width="560" alt="Harm by AI 2's attacks and by AI 1's own defences">

Compared with E, a limit of 8 cut the harm from AI 2's attacks by 13.4 people a battle. But AI 1's own defences harmed 9.4 more, which cancelled most of the gain (exploratory).

## Longer training: rounds 280 to 300 (extra)

These can't change a verdict. The original runs stopped at round 150.

| | A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|---|
| Hiding, rounds 280 to 300 | 70.1 | 61.5 | 32.7 | 11.9 | 8.4 | -10.4 | -18.8 |
| Change since rounds 130 to 150 | 0.0 | +13.7 | +10.8 | +2.2 | +3.0 | -5.9 | -0.7 |

- **The F minus G gap shrank to 8.4 (6.4 to 10.4).** It is still above 6, but only just. These runs can't say whether it would stay there.
- **B and C were not finished at round 150.** Hiding rose a lot afterwards, and was still rising slowly at round 300. So their main results depend on when training stops. The order A, B, C, D stayed the same.

## Surprises (exploratory)

- **In A, AI 1's best bases stopped changing in all 30 runs,** after round 20 to 120. A base's score is a running average, and every new base starts slightly worse. So once AI 2 keeps failing to damage a base, no new base can pass it. This had happened on all 90 maps in A by round 300 (30 runs with 3 maps), 64 in B, 20 in C and none in the other groups. So longer training shows nothing new in A. The original A runs also stopped changing.
- **D and E can now be told apart.** D hid 4.3 points more (2.2 to 6.4). In the original runs this wasn't clear.
- **A limit of 32 didn't lower total harm.** D minus E was 1.0 (-2.3 to 4.2). In the original runs D's average looked lower than E's, 27.5 against 33.0.
- **The penalty lowered harm even with no limit.** G had 13.1 fewer people harmed than E (10.5 to 15.8).

## Limits

- It is one simplified game with three maps, two AIs and one strength of penalty.
- More seeds make the averages more precise. They can't show whether the game itself is realistic, or find a mistake in code that every run shares.
- There are many comparisons here, and about 1 in 20 intervals misses the true value by luck.
- A is at the maximum the measure can show, so its real gap could be larger.
- Exploratory numbers come from `checks/new-runs-check-output.md` or `results-new/analysis.md`. They were chosen after seeing the results.
