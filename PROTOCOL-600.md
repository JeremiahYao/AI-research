# Protocol for the longer runs

**Status:** written on 31 December 2026, before any of these runs. Fixed once the student merges it into `main`. Any later change must be added here with its date and reason.

**Question:** does the F minus G gap in hiding minus chance keep shrinking after round 300?

**Already seen:** the student had seen rounds 1 to 300 of these seeds. There the gap shrank from 13.6 to 8.4, which is why these runs are being done. Only rounds 301 to 600 are new.

**Runs:** groups F (limit 0, penalty) and G (no limit, penalty), with the same 30 seeds as `PROTOCOL.md`, shown as 11 to 40. That is 60 runs of 600 rounds, with the same training code.

## Measures

- **Main measure:** the gap at rounds 580 to 600 minus the gap at rounds 280 to 300, seed by seed, with a 95% interval. The gap is F minus G in hiding minus chance, averaged over the 5 exams in those rounds.
- **Also reported:** the gap at rounds 580 to 600, with the 6-point rule in `PROTOCOL.md`: "the rule still matters" if the whole interval is above 6, "too small to matter" if it is all between -6 and 6, otherwise "not clear".
- **Extra:** the gap at rounds 430 to 450. It can't change a result.

## Predictions

Both predictions and their percentages are the student's.

| Prediction | Sure | Wrong if | Clearly right | Clearly wrong |
|---|---|---|---|---|
| 1. The gap will shrink | 75% | The average change is 0 or more | The whole interval is below 0 | It is all above 0 |
| 2. At rounds 580 to 600 the gap will be 6 or less | 55% | The average gap is above 6 | The whole interval is at 6 or below | It is all above 6 |

Anything else is "not clear".

## Do the first 300 rounds repeat the old runs?

They should, exactly. Each run saves a fingerprint of its full state after round 300, which is compared with the old run's. The analysis also compares every exam, match and saved base with the Release `new-runs`, and lists any run that differs and the first round where it does.

**A seed that doesn't match still counts,** because both parts of the main measure come from the same new run. It isn't run again. The result is also given without those seeds. If that changes whether a prediction is right or clear, or the 6-point verdict, the report must say so next to the main result.

## Rules

- Every finished run counts, whatever it shows. Nothing is added or stopped early after seeing results.
- A run that crashes or is cut off is run again with the same seed and settings, and logged. If it still can't finish, its seed is left out of both groups, and the report says so.
- The analysis is `analyse-600.js`, written and tested before the runs. Anything not in this file is exploratory.
- At rounds 280 to 300, 430 to 450 and 580 to 600 (every 5), each run saves both AIs' best bases, plans and networks.

## How precise 30 seeds should be

From rounds 130-150 to 280-300 the gap changed by -5.2 (-7.7 to -2.7). So the interval should be about plus or minus 2.5, or 2.9 to be careful. A true change of -5 would be clear about 98% of the time, -3 about 66% and -2 only 36% (`checks/power-600-output.md`). If the shrinking slows down, prediction 1 could be right without being clear. The new stretch is also longer, 300 rounds instead of 150, so its spread could be larger.
