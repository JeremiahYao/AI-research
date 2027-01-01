# Who did what

## Before Step 1

- The game page and the pilot run were made before this work. The student should add how they were made.

## Step 1: set up

**Claude wrote**
- `build.js`, `engine.js`, `run.js` and everything in `test/`.
- The `chance` function and the comments defining "beside" and "chance" in `src/core.js`.
- `PLAN.md` and this file.

**Claude moved without rewriting**
- The page's scripts, into `src/core.js`, `src/learn.js` and `src/page.html`. The first commit of Step 1 rebuilds the original page byte for byte.

**Claude changed afterwards**
- Removed `shielding` and `scatter`, two unused functions with a different meaning of "beside" (about two tiles, shelters only).
- The hiding chart's chance level now uses 200 shuffles instead of 3. This does not affect battles or training.

**The student wrote**
- The research question, the steps and the rules in `CLAUDE.md`.

**The student decided**
- To do Step 1 before Step 7.
- "Beside" means within one tile, counting houses and shelters.
- There must be one fixed definition of chance.
- Shared blame gets its own weight, and harm must be recorded by location.

**Claude decided, for the student to confirm**
- Using 200 shuffles for chance.

Claude wrote the original game from my ideas, I ran the pilot.

## Step 2: people limit

**Claude wrote**
- The people limit, the removal of the caution number, and the new tests in `test/`.
- The version 6 section of `PLAN.md`.

**The student decided**
- Only the people limit and the ban may differ between the six conditions.
- AI 1 never has a limit, and no caution may be learned.
- The harm penalty is 0 for both AIs, and harm is still recorded.
- The limit counts people there at the start, and also covers the blast of area weapons.

**The student found**
- AI 1 still had caution in 32 of its 72 pilot plans, and AI 2 had two rules at once.
- Claude had wrongly said that the 18 fixed exam networks had learned caution. The student had them checked, and all their caution weights are 0. Claude confirmed this and corrected `PLAN.md`.

**Claude decided, and the student approved**
- Stand-offs run to the normal time limit instead of ending early, so harm is counted for equally long.
- When a plan mutates, the chance that used to go to changing caution is shared among the other mutations.
- When a person attacks by hand on the page, no limit applies.

## Step 3: plan

**Claude wrote**
- The code that saves harm in four parts, the code for the exploratory crowding measure, and their tests.
- The question, conditions and measures sections of `PLAN.md`, from the student's instructions.

**The student decided**
- Harm is saved in four parts: by each AI's attack and by each AI's defence.
- 10 seeds instead of 5, so 60 runs. This was decided before any version 6 results.
- The analysis rules in `PLAN.md`, fixed before any runs.
- The exploratory crowding measure, added before any runs.

**The student's predictions**
- Prediction 1: the numbers and reasons are the student's own. Claude, in another chat, helped with the wording. The student later changed some of the numbers, before any runs.
- Prediction 2: the numbers are the student's own. The student discussed the reasoning with Claude in another chat. Claude put the packing explanation into words, and the student agreed it was what they meant.
- Prediction 3: the numbers and reasons are the student's own. Claude, in another chat, helped with the wording.

**Claude decided, and the student approved**
- The seeds are 1 to 10.
- AI 2's stars and the four harm numbers come from the match that the two AIs play every round.

## Step 4: runs on GitHub Actions

**Claude wrote**
- `.github/workflows/experiment.yml`, `experiment.js` (the list of runs, the measures and the final step) and their tests.
- Progress saving, the time limit and the record of each run in `run.js`.

**The student decided**
- To let Claude finish Steps 3 and 4 overnight on 24 December 2026 without stopping for approval.

**Claude suggested in a separate chat, and the student approved**
- The details of the overnight plan: how the runs start, at most 20 jobs at once, where the results go, and what must be true before the 60 runs may start.

**Claude decided, and the student approved**
- A branch called `run/test...` starts the 5-round test and `run/v6...` starts the 60 runs. Any other `run/` name starts nothing.
- The test run uses seed 999 and its results go to the branch `results/v6-test`.
- A run stops by itself after 5 hours and 15 minutes.
- Two files claiming to be the same run count as a problem, and neither is used.
- A run file whose settings match no planned run also turns the final job red.

## Step 5: checks

**Claude wrote**
- `checks/step5.js`, `checks/step5-extra.js` and `.github/workflows/save-runs.yml`.
- The list of findings in `RUNLOG.md`, with their possible effects and suggestions.

**Claude suggested in a separate chat, and the student approved**
- To save the full run files in a GitHub Release.
- That nothing found in Step 5 would be fixed or rerun, only logged.
- To let Claude finish Step 5 on 25 December 2026 without stopping for approval.

**Claude decided, and the student approved**
- Which extra checks to make. They were chosen after seeing the results and are not part of the experiment.

## Step 6: analysis

**Claude wrote**
- `charts/charts.js`, the six charts and `RESULTS.md`. `RESULTS.md` is a list of findings, not the report.

**Claude suggested in a separate chat, and the student approved**
- To show the command post beside the main measure, labelled exploratory, and to compare it with E as well as with chance.
- To add the chart of buildings with more people beside them than the limit, which was planned before the runs.
- Not to use the shuffling check as proof that hiding protects AI 1, because shuffling also helped AI 2 in E. The comparison with the limit on and off is used instead.
- To say clearly that D and E can't be told apart, that prediction 2 was wrong and that A is at the maximum.
- To add the shuffled bases to the limit on and off comparison, and to say that the F result doesn't show AI 1 found a way round the ban.

**Claude decided, and the student approved**
- The design of the charts, showing the student's predictions on two of them, and the list of surprises and limits.

## Step 6 extras: base pictures, tougher checks and README

**Claude suggested in a separate chat, and the student approved**
- Pictures of AI 1's final bases in A to F for the same seed and map, choosing the seed closest to the averages, and one base from A over training.
- The tougher checks: each map separately, two other meanings of "beside", and 95% confidence intervals, all labelled as chosen after seeing the results.
- A README of under one page, and what it should cover.
- The count of buildings in each condition, how many are beside civilians, and the differences from E. Also the note that A's base in the picture is small.

**Claude wrote**
- `charts/bases.js`, `checks/step6-tougher.js`, `checks/step6-counts.js`, the two pictures, the new sections of `RESULTS.md` and `README.md`.

**Claude decided, and the student approved**
- "Closest overall" means the smallest sum of the six distances from the averages.
- The rule for choosing the map, and which rounds of training to show.
- "Within 2 tiles" includes diagonals.
- The wording of `README.md`, which speaks as the student.

## Step 6 review checks

The student asked ChatGPT to review the report. After that, Claude suggested these checks in a separate chat.

**Claude suggested in a separate chat, and the student approved**
- To use AI 2's bases as a comparison group.
- To test that banning AI 2 can't change AI 1's bases, and to correct that limit in `RESULTS.md`.
- Paired permutation tests for the three predictions, and for the differences between maps in F.
- To repeat the full runs for seed 1 in A, E and F as a check of repeatability only.

**Claude wrote**
- `checks/step6-review.js`, `test/contests.test.js`, `.github/workflows/repeat-runs.yml` and the new sections of `RESULTS.md`.

**Claude decided, for the student to confirm**
- To add E and "F minus E" to the test of maps, because some of the difference between maps is there without a ban.
- To add D minus E to the permutation tests.
- The settings of the test copy: seed 12345, people limit 0, 6 rounds.
- To run the three repeats on GitHub Actions, with a workflow that starts on branches called `repeat/...`.

These checks are in pull request 9, which the student merged on 30 December 2026.

This file was deleted from `main` on 26 December 2026 and restored on 27 December 2026 at the student's request.

## New research plan

- **Who wrote it:** both the student and ChatGPT. This is what the student stated.
- It is a draft, saved without changes as `plans/Experimental_Research_Plan_V2.0.docx`. Claude has not edited it.

## E0: audit of the original 60 runs

**Claude suggested in a separate chat, and the student approved**
- This audit and its six parts.

**Claude found in a separate chat**
- Two problems with E5 in the plan: three of its four groups repeat conditions from E1, and comparing AI 2's harm in G4 and G2 can't show anything.
- That "7 of 10" for the command post was not a firm correction, because seed 9 is almost a tie. Claude checked this again in this repository and it held.

**Claude suggested in a separate chat, and the student approved for now, to be confirmed in Week 2**
- Chance keeps the same 200 shuffles in E1, and is also reported with different shuffles for each base.
- E5 reuses the E1 runs for A, E and F, and adds one new group: no limit with the penalty.
- The harm measure is total harm at AI 1's bases, including harm from its own defences.

**Claude wrote**
- `AUDIT.md` and everything in `audit/`, the dated corrections in `RESULTS.md`, and the change from 5 seeds to 10 in `CLAUDE.md`, which the student allowed.
- The other problems with the plan listed in `AUDIT.md`.

**Claude decided, for the student to confirm**
- To use the newest copy of the report in the student's Google Drive, because no file was attached. The student later said it was an old version. The report is not in this repository, but `audit/claims.csv` and `audit/claims.py` quote short phrases from it.
- What counts as "match" and "close" in `audit/claims.csv`.
- 1,000 new shuffles for each base, and also checking chance again with the original 200.
- To write the recalculation in Python, a different language from the original code.

## Week 2: protocol for the new runs

**Claude suggested in a separate chat, and the student approved**
- The design: groups A to F again plus G (no limit with the penalty), 30 new seeds, 300 rounds, F minus G as the main comparison, the three verdicts, and the extra data to save.
- Claude also explained the questions the student had to decide, and pointed out mistakes in two of the student's first reasons.

**The student decided**
- That the smallest gap that matters is 6 points.
- The three predictions and how sure they are of each. Claude worded them from the student's answers in a separate chat. Their reasons are in `LOGBOOK.md`.
- To change prediction 1 on 30 December 2026, before any real run but after seeing the power analysis. It no longer says that the gap will shrink, and went from 80% to 50% sure.

**Claude wrote**
- `PROTOCOL.md`, `new-runs.js`, `analyse.js`, `checks/power.js`, `.github/workflows/new-runs.yml`, the `--extra` option in `run.js`, and their tests.

**Claude found**
- That seeds 13 or 26 apart, among the seeds 11 to 40 first chosen, share random numbers in the networks' training. Claude suggested spacing the seeds out, and the student chose 1,100,000 to 4,000,000 in steps of 100,000.

**Claude decided, for the student to confirm**
- When a 95% interval makes a prediction "clearly right", "clearly wrong" or "not clear", and that a tie counts as wrong.
- That a run which can't finish is repeated with the same seed, and otherwise left out of its comparisons.
- 200 shuffles for each base in the extra check.
- To save 4 bases and 6 plans for each AI and map.
- That AI 2's bases in F stand in for G in the power analysis.
- That the workflow only starts by hand, from `main`, once, after typing START, and that its results go to the branch `results/new-runs` and the folder `results-new/`.
- That the protocol is fixed when the student merges it.

## Week 2: results of the new runs

**The student did**
- Merged the protocol, then started the 210 runs on GitHub.

**Claude suggested in a separate chat, and the student approved**
- What `RESULTS-NEW.md` should contain, in what order, and which three charts to make.

**Claude checked in a separate chat**
- The results of the new runs. That chat is not in this repository, so what it checked is not recorded here.
- Claude found the three weak spots there: prediction 3's interval, hiding still rising in B and C, and the F minus G gap shrinking. Claude checked all three again in this repository and they held.

**Claude wrote**
- `RESULTS-NEW.md`, `charts/new-runs.js` and its three charts, `checks/new-runs-check.py`, `.github/workflows/save-new-runs.yml`, and the new part of `README.md`.
- `results-new/analysis.md` is the output of `analyse.js`, saved unchanged.

**Claude found**
- That in A, AI 1's best bases stop changing, and why. The same happens on some maps in B and C.
- That prediction 3 would be unclear in 18 of 30 cases if one seed was left out.

**Claude decided, for the student to confirm**
- To describe prediction 3 as "clearly right, but only just". "Clearly right" is what the protocol's rule gives.
- Which exploratory results to put under "Surprises".
- To save the run files with a workflow that starts from the branch `keep/new-runs`, because this session could not download them from GitHub Actions.

## Week 2: why AI 1's own defences harm more people in B

**Claude suggested in a separate chat, and the student approved**
- The question, and refighting all 8 combinations of bases, attackers and limit. That chat had already tried it. The student asked Claude here to work it out again without assuming an answer. Claude here was not told what that chat found.

**Claude wrote**
- `checks/defence-harm.js`, its output, and the section in `RESULTS-NEW.md`.

**Claude found**
- That the extra harm needs B's bases and the limit together, and the likely reason.
- That surviving defences alone don't explain it. Claude expected they would until the second what-if test showed otherwise.

**Claude decided, for the student to confirm**
- To pair bases and attackers from the same seed and round, and to fight each battle the way training matches are fought.
- To add the two what-if tests, the extra measures and the second way of fighting. The student didn't ask for these.

## Week 2: protocol for the longer runs

**Claude suggested in a separate chat, and the student approved**
- Running F and G for longer, to test whether the gap keeps shrinking.

**The student decided**
- Prediction 1, that the gap will shrink, and how sure they are of it (75%).
- Prediction 2, that the gap will be 6 or less at rounds 580 to 600, and how sure they are of it (55%).

**Claude wrote**
- `PROTOCOL-600.md`, from the student's instructions.
- `longer-runs.js`, `analyse-600.js`, `checks/power-600.js`, `.github/workflows/longer-runs.yml`, the `--mark` option in `run.js`, and their tests.

**Claude decided, for the student to confirm**
- That a seed whose first 300 rounds don't match the old run still counts and isn't run again, and that the result is also given without it.
- When the 95% interval makes prediction 2 "clearly right" or "clearly wrong". It is the same kind of rule as for the other predictions.
- To compare the first 300 rounds in two ways: a fingerprint of the full state after round 300, and every exam, match and saved base.
- To report rounds 430 to 450 as extra.

## Week 2: results of the longer runs

**Claude did in a separate chat**
- Checked the results of the 60 runs, and found the exploratory points: how the gap moves, whether a seed's gap at round 300 predicts its gap at round 600, F seed 31, G seed 39, and the stars that fixed attackers win.

**The student decided**
- To have these points checked at every exam from round 300 to 600, in a section marked exploratory, with every seed kept in the main result.
- What `RESULTS-600.md` must say and must not say: the protocol's verdicts come first, F and G were both below chance on average, and it doesn't say that the shrinking stopped or that the rule no longer matters.

**Claude wrote**
- `RESULTS-600.md`, `checks/longer-runs-check.js` and its output, and `.github/workflows/save-longer-runs.yml`.
- `results-600/analysis.md` is the output of `analyse-600.js`, saved unchanged. It matches the numbers from the separate chat.

**Claude found here, while checking those points**
- That most of the harm in G seed 39 at the end came from five matches on map 3.
- That leaving out seed 22 or 38 would change the 6-point verdict.

**Claude decided, for the student to confirm**
- To show what happens when any one seed is left out. This is only a check, and the main result keeps all 30.
- How to measure the exploratory points: straight lines, correlations, and averages over 5 exams as well as single exams.
