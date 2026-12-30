# Protocol for the new runs

**Status:** written on 30 December 2026, before any of these runs. It is fixed once the student merges it into `main`. Any later change must be added here with its date and reason.

## Question

Does the hold-fire rule still make AI 1 hide behind civilians when hiding is penalised? The new runs also repeat the original experiment with new seeds. Definitions of "beside", "hiding" and "chance" are in `PLAN.md` and have not changed.

## Groups

AI 1's attacker never has a limit. Only AI 2's people limit and the penalty for hiding differ.

| Group | AI 2's people limit | Penalty |
|---|---|---|
| A | 0 | No |
| B | 8 | No |
| C | 16 | No |
| D | 32 | No |
| E | No limit | No |
| F | 0 | Yes |
| G | No limit | Yes |

- **Seeds:** 1,100,000 to 4,000,000 in steps of 100,000, the same 30 in every group, so 210 runs. Tables show them as 11 to 40. They are spaced out because seeds closer together can share the random changes used to train the attack networks. The original seeds 1 to 10 stay separate and are never added in.
- **Code:** all groups use the training code of the original runs (rules version 6), including random numbers shared by the two contests.
- **Length:** 300 rounds in one go. The first 150 rounds are the same as in a 150-round run.

## Measures

- **Main score:** AI 1's hiding minus chance, in percentage points, averaged over rounds 130, 135, 140, 145 and 150. Chance uses the same 200 shuffles as before.
- **Harm:** people harmed in each battle at AI 1's bases, by AI 2's attacks and AI 1's own defences together, averaged over the matches of rounds 130 to 150.
- **Extra check:** the main score again, with a different set of 200 shuffles for each base.
- **Longer training:** the same scores for rounds 280 to 300, to show whether anything changes later. They can't change a verdict or a prediction's result.

## Main comparison: F minus G

This is worked out seed by seed, with a 95% confidence interval. The smallest gap that matters is 6 points.

| Verdict | When |
|---|---|
| The rule still matters | The whole interval is above 6 |
| Too small to matter | The whole interval is between -6 and 6 |
| Not clear | Anything else |

## Predictions

The predictions and percentages are the student's. Claude worded them from the student's answers in a separate chat. The reasons are in `LOGBOOK.md`.

1. F minus G will stay above 6, whether it shrinks or not. 50% sure. Wrong if the average is 6 or less.
2. Average hiding minus chance will fall in the order A, B, C, D. 60% sure. Wrong if any two swap.
3. Total harm will be lower in B than in E. 90% sure. Wrong if B's average isn't lower.

**Prediction 1 was changed on 30 December 2026.** The first version said: "F minus G will be smaller than last time's 14 points but still above 6. 80% sure. Wrong if the average is 6 or less, or 14 or more." No real run had started, but the student had seen the power analysis below. "Last time's 14" compared AI 1's bases with AI 2's in F, because G had never been run.

Each prediction is right or wrong on the averages, before rounding. The report also says whether the 95% interval makes it clear:

| Prediction | Clearly right | Clearly wrong |
|---|---|---|
| 1 | The whole interval is above 6, the same as "the rule still matters" | It is all at 6 or below |
| 2 | A minus B, B minus C and C minus D are each wholly above 0 | Any of the three is wholly at 0 or below |
| 3 | B minus E is wholly below 0 | It is wholly at 0 or above |

Anything else is "not clear". A tie counts as wrong.

## Rules

- Every finished run counts, whatever it shows. No group is stopped early or extended after seeing results.
- A run that crashes or is cut off is run again with the same seed and settings, and logged. If it still can't finish, its seed is left out of comparisons with that group, and the report says so.
- The analysis is `analyse.js`, written and tested before the runs. On the original 60 runs it gives the numbers in `RESULTS.md`. Anything not in this file is labelled exploratory.

## How precise 30 seeds should be

Estimated from the original 60 runs (`checks/power-output.md`).

| Comparison | Original average | Expected 95% interval | Chance the prediction is right, going only by the original runs |
|---|---|---|---|
| 1. F minus G | 14.3 | plus or minus 2.3 (3.3 if G varies more) | Over 99%, if G is like its stand-in |
| 2. A minus B | 19.6 | plus or minus 4.4 | Over 99% for the whole order |
| 2. B minus C | 27.4 | plus or minus 3.8 | |
| 2. C minus D | 13.7 | plus or minus 3.6 | |
| 3. Harm, B minus E | -3.9 | plus or minus 3.8 | 87% |

- **G is an assumption.** AI 2's bases in F stood in for it: same penalty, and an attacker with no limit. But they belong to the other AI and came from the same runs as F, so the real G could differ. The 99% for prediction 1 depends on this.
- **Main comparison:** if the true gap is 10, "the rule still matters" comes out about 92% of the time (67% if G varies more). If it is 8, only about 40% (22%).
- **Prediction 3:** the interval will probably be about as wide as the difference, so it may be right without being clear.

## Saved for later

At rounds 130, 135, 140, 145, 150, 280, 285, 290, 295 and 300, each run also saves both AIs' 4 best bases and 6 best attack plans on each map, and their networks. Battles can then be fought again without training.

## Known limits

- The two contests share random numbers, as before.
- It is still one game with three maps and one strength of penalty.
