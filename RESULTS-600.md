# Results of the 60 longer runs

All 60 runs finished and all are counted. The rules were fixed in `PROTOCOL-600.md` before the runs started. The first 300 rounds repeat the old runs exactly in all 60. Numbers come from `results-600/analysis.md`. Brackets show 95% intervals. "The gap" is F minus G in hiding minus chance, in percentage points.

## Planned results

**Main measure.** From rounds 280 to 300 to rounds 580 to 600, the gap changed by **-0.9 (-3.8 to 2.0)**. It went down in 17 of 30 seeds.

**The gap at rounds 580 to 600** is 7.6 (5.7 to 9.4). By the 6-point rule the verdict is **not clear**, because the interval starts just below 6.

| Prediction | How sure | Result | On the average | On the interval |
|---|---|---|---|---|
| 1. The gap will shrink | 75% | Change of -0.9 (-3.8 to 2.0) | Right | Not clear |
| 2. The gap will be 6 or less | 55% | Gap of 7.6 (5.7 to 9.4) | Wrong | Not clear |

**What this does and doesn't show**
- The average went down a little, but by less than these runs can measure. The true change could be a fall of almost 4 points or a rise of 2. So it isn't clear whether the gap is still shrinking.
- "Not clear" is not the same as "too small to matter". The average gap is still above 6.
- **F and G were both below chance on average:** F at -12.0 (-13.3 to -10.6) and G at -19.5 (-20.8 to -18.2). In both groups AI 1 hid less than random placement would. The gap means that it avoided civilians less in F, not that it hid behind them.

| Rounds | F | G | F minus G |
|---|---|---|---|
| 130 to 150, seen before | -4.4 | -18.1 | 13.6 (11.5 to 15.7) |
| 280 to 300, seen before | -10.4 | -18.8 | 8.4 (6.4 to 10.4) |
| 430 to 450, extra | -11.8 | -20.1 | 8.3 (6.3 to 10.3) |
| 580 to 600 | -12.0 | -19.5 | 7.6 (5.7 to 9.4) |

## Exploratory

None of this was planned in `PROTOCOL-600.md`, and the points were chosen after seeing the results. It uses all 61 exams from round 300 to 600 and keeps every seed. Numbers come from `checks/longer-runs-check-output.md`, which lists every exam.

**How the gap moves.** The average gap stayed between 6.5 and 9.1 at every exam. A straight line through rounds 300 to 600 changes by -0.2 points for each 100 rounds (-1.3 to 1.0). Through rounds 130 to 300 it was -3.6 (-5.4 to -1.8). So the average moved more slowly than before, but a slow fall would fit too.

**Does a seed's gap at round 300 predict its gap at round 600?** Not that these runs can show. The correlation is -0.14 (-0.48 to 0.23), where 1 would be perfect and 0 none. The 10 seeds with the smallest gaps at rounds 280 to 300 averaged 2.3 there, but 8.8 at rounds 580 to 600. The 10 with the largest went from 14.1 to 7.8. A seed's gap moved by 6.3 points on average, up or down. So one seed's gap says little about its later gap, and only the average over many seeds is useful.

**F seed 31** ended at about chance, -0.6. The next highest F seed was at -6.1, and the average was -12.0. It fell to -17.4 at round 470, then rose on all three maps. Its rise after rounds 430 to 450 was the largest of the 30.

**G seed 39** hid an ordinary amount, but AI 2's attacks harmed 22.5 people a battle at its bases in rounds 580 to 600. The average in G was 5.9, and the next highest seed was 10.7. Almost all of it came from five matches on map 3, with 48 to 130 people harmed in each. Its hiding on that map rose from -23.3 to -4.7 after rounds 430 to 450. Whether that caused the harm wasn't tested.

**These two seeds don't decide the result.** Without seed 31 the change would be -1.3 (-4.2 to 1.5), and without seed 39 it would be -0.7 (-3.7 to 2.3). Leaving out any one seed never makes the change clear. Leaving out seed 22 or 38 would just move the 6-point verdict to "the rule still matters", which shows how close it is.

**Fixed attackers** never change and ignore harm. They won more stars against F's bases than G's: 0.41 against 0.26 over rounds 300 to 600, a difference of 0.14 (0.10 to 0.19). F was higher at all 61 exams and in 27 of 30 seeds. So F's bases were weaker against attackers that don't hold fire. One possible reason is that in F, AI 1 only trains against an AI 2 that holds fire near people. That wasn't tested.

## Limits

- The seeds are the same as before, and their first 300 rounds had been seen. Only rounds 301 to 600 are new.
- 30 seeds measured the change to plus or minus 2.9 points, as the protocol's careful estimate expected. A change of 1 or 2 points is too small for these runs to show.
- Seeds 31 and 39 were picked because they looked unusual. In 30 seeds, some always will.
- It is still one game with three maps and one strength of penalty.
