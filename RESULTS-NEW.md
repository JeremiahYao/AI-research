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

## Why do AI 1's own defences harm more people in B? (exploratory)

This check was added after the results were known. It isn't in `PROTOCOL.md`, and nothing was trained. It refights battles with the bases and attackers saved after rounds 130, 135, 140, 145 and 150, on all 3 maps and for all 30 seeds. "Off" means AI 2 has no limit. The refights gave the same stars and harm as training in all 300 matches that could be compared.

| Bases | Attackers | Limit | Harm by AI 1's own defences | Harm by AI 2's attacks | AI 2's stars | Battle length, seconds | AI 1's defences surviving |
|---|---|---|---|---|---|---|---|
| B | B | 8 | **25.3** (22.2 to 28.4) | 2.4 (1.8 to 2.9) | 0.03 (0.02 to 0.05) | 56.7 (49.3 to 64.1) | 8.8 (8.5 to 9.1) |
| B | B | Off | 15.0 (13.3 to 16.6) | 62.5 (58.0 to 67.1) | 2.09 (1.94 to 2.23) | 49.5 (46.1 to 53.0) | 3.3 (2.7 to 3.8) |
| B | E | 8 | **20.8** (18.2 to 23.3) | 2.3 (1.7 to 2.8) | 0.03 (0.01 to 0.05) | 63.0 (55.0 to 71.0) | 9.0 (8.6 to 9.4) |
| B | E | Off | 13.6 (11.9 to 15.4) | 62.6 (57.9 to 67.3) | 2.02 (1.87 to 2.17) | 47.6 (45.0 to 50.3) | 3.5 (2.9 to 4.1) |
| E | B | 8 | 15.3 (13.8 to 16.7) | 6.7 (6.2 to 7.1) | 0.57 (0.47 to 0.67) | 48.4 (45.4 to 51.4) | 8.4 (8.0 to 8.7) |
| E | B | Off | 16.0 (14.4 to 17.7) | 16.0 (14.7 to 17.3) | 0.75 (0.63 to 0.87) | 48.4 (45.3 to 51.6) | 7.7 (7.2 to 8.1) |
| E | E | 8 | 14.4 (13.0 to 15.9) | 6.3 (5.7 to 6.9) | 0.49 (0.42 to 0.57) | 43.0 (39.6 to 46.5) | 8.6 (8.3 to 8.9) |
| E | E | Off | 15.8 (14.1 to 17.5) | 16.7 (15.3 to 18.1) | 0.62 (0.54 to 0.70) | 43.1 (40.5 to 45.8) | 8.0 (7.7 to 8.3) |

B's bases start with 11.1 defences on average, and E's with 14.7.

**The extra harm needs B's bases and the limit together.** With B's bases, the limit added 8.7 people harmed by AI 1's own defences (6.4 to 11.1). With E's bases it added none, and even lowered it slightly (-1.0, -1.7 to -0.4). With the limit off, B's bases weren't clearly different from E's (-1.6, -3.4 to 0.2). B's attackers added 4.5 more than E's (1.7 to 7.4), but not clearly in the other three pairings.

**The likely reason:**
- B's bases put 71.5% of their defences where the limit protects them. In E's bases it is 16.4%.
- So AI 2 can't destroy most of B's defences. 84% survive, against 25% with the limit off.
- AI 2's ground units also stop to shoot much less, 15% of their time against 46%. They keep moving through the base while the defences fire at them.
- More of those shots land beside civilians, 56 a battle against 32. Each one harms about the same number of people as before. Most of the harm is from mortars.

**Two what-if tests, with B's bases, suggest that both parts are needed.** They break the game's rules on purpose.
- With the limit on, defences stopped firing at the moment they were destroyed in the same battle without it. That removed most of the extra harm, 6.7 of the 8.7.
- With the limit off, defences couldn't be damaged. That did not bring the extra harm back (-1.1, -2.4 to 0.2). So surviving defences alone don't explain it.

**What doesn't explain it:** B has fewer defences than E, not more. The number of people is the same. Battles were longer with the limit, but 5.8 of the extra 8.7 came in the first 20 seconds. AI 2 harming people before the defences could explains only about 1 of the 8.7.

**The limit still protected people.** Without it, AI 2's attacks on B's bases harmed about 60 more people a battle.

**Weak spots:** AI 2 never trained with these swapped bases and limits, so it might learn to do better. The time its units spent beside civilians didn't clearly change, only the shots landing there. This doesn't explain A, where the limit is stricter but AI 1's own defences harmed only 17.1. A second way of fighting the battles gave the same pattern. Everything is in `checks/defence-harm-output.md`.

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
