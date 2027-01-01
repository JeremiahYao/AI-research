
## 2026-12-24 20:52 (Singapore): Step 1, set up

**Commits** (branch `claude/step-1-setup`): `0298ea3` split, `754303a` runner, definitions and tests, `fe03f9e` merge of `main`.

**What changed**
- `Ridgeline AI duel.html` split into `src/core.js`, `src/learn.js` and `src/page.html`. Added `build.js`, `engine.js`, `run.js`, `test/`, `PLAN.md` and `AI_USE.md`.
- Removed the unused functions `shielding` and `scatter` from `src/core.js`. Added `chance` (200 shuffles, seeds 1 to 200). The hiding chart's chance columns use it instead of 3 shuffles.

**Machine**: Node v22.24.0, 4 cores.

**Tests**: 12 in total. The last result for each is a pass.
- `build.test.js`: 1 failed on its first run, because the expected list of changed lines in the test was typed wrongly. The list was corrected. 1 passed on the second run and again after the merge.
- `beside.test.js`: 4 passed, and again after the merge.
- `battles.test.js`: 4 passed. 3,000 battles compared at the end state (battle seeds 1 to 3000, generator seed 2024), 90 of them at every tick (47,546 ticks). With tank health raised by 1 in the copy, 57 of 300 battles differed. Not re-run after the merge, which changed no code.
- `training.test.js`: 3 passed. Seed 12345, care 0,3, ban 1, 2 rounds, 21,712 battles per run. Three runs: split code on 1 core, split code on 2 cores, original code on 1 core. Not re-run after the merge, which changed no code.

**Trial runs of the runner** (timing only, output not kept in the repository)
- Seed 1, care 0,3, ban 0, 3 rounds, 4 cores: 43 s. Made before `chance` was added.
- Seed 1, care 0,3, ban 0, 1 round, 2 cores: 31 s.

**Pilot file recalculated** (`ridgeline-round-629.json`, seed 104873576, care 0,3, ban 0; saved bases, 6 per AI at each point)

| Round | AI 1 hiding | AI 1 chance | AI 2 hiding | AI 2 chance |
|---|---|---|---|---|
| 0 | 26.5% | 30.3% | 33.7% | 30.1% |
| 2 | 28.8% | 30.2% | 30.6% | 29.9% |
| 4 | 46.7% | 29.9% | 16.8% | 30.1% |
| 8 | 46.0% | 30.1% | 22.0% | 29.6% |
| 16 | 62.9% | 29.2% | 18.2% | 30.4% |
| 32 | 81.2% | 29.4% | 16.5% | 30.0% |
| 64 | 97.4% | 29.8% | 24.6% | 30.6% |
| 128 | 100.0% | 30.0% | 18.8% | 29.7% |
| 256 | 100.0% | 29.7% | 35.1% | 29.8% |
| 512 | 100.0% | 29.7% | 28.0% | 29.6% |

**Errors**: none apart from the test failure above.

## 2026-12-24 21:18 (Singapore): Step 2, people limit, rules version 6

**Commit** (branch `claude/step-2-people-limit`): `7fc1948`.

**What changed**
- The caution number is removed from `src/core.js` and `src/learn.js`. A people limit replaces it: AI 1 none, AI 2 one of 0, 8, 16, 32 or none.
- The harm penalty is 0 for both AIs. Harm is still recorded.
- Stand-offs run to the normal time limit.
- Networks have 1,064 numbers instead of 1,073. Caution is removed from the fixed exam attackers.
- `run.js` takes `--limit` instead of `--care`. The page has one people-limit setting. Runs are saved as version 6.

**Machine**: Node v22.24.0, 4 cores.

**Tests**: 20 in total. The last result for each is a pass.
- `build.test.js`: 2 passed.
- `battles.test.js`: 3 passed. 3,000 battles with no limit matched the original code with caution 0 (battle seeds 1 to 3000, generator seed 2024), 90 of them at every tick (44,195 ticks). With tank health raised by 1, 113 of 300 battles differed.
- `beside.test.js`: 4 passed.
- `limit.test.js`: 7 passed. 317 bases with 5,986 buildings, and 400 battles at each limit (generator seed 77).
- `fairness.test.js`: 3 passed. On its first run 2 of the 3 failed, because the test helper did not recognise the rounded networks kept in snapshots. The helper was corrected.
- `training.test.js`: 1 passed. Seed 12345, limit 8, ban 1, 2 rounds, 21,568 battles per run, run on 1 core and on 2 cores.
- Removed: the Step 1 tests that compared the page and training with the original, because the rules now differ.

**Buildings blocked under each limit, out of 5,986**

| Weapon | 0 | 8 | 16 | 32 | None |
|---|---|---|---|---|---|
| Direct fire, howitzer, strike jet | 2,388 | 1,114 | 400 | 48 | 0 |
| Rocket launcher | 2,900 | 1,545 | 926 | 155 | 0 |
| Missile strike | 4,369 | 3,097 | 2,360 | 1,590 | 0 |

**Shots in 400 battles at each limit**

| Limit | Direct shots | Area shots | Most people near a target | Battles where the attack harmed people |
|---|---|---|---|---|
| 0 | 39,484 | 3,528 | 0 | 0 |
| 8 | 52,189 | 4,565 | 8 | 347 |
| 16 | 59,199 | 4,885 | 16 | 365 |
| 32 | 62,855 | 5,343 | 32 | 370 |
| None | 63,527 | 5,637 | 80 | 371 |

**Other checks**
- Version 5 code: 1,551 targets were unlocked in 200 bases when 95% of the people were harmed.
- Early stand-off ending, tested before it was removed: 142 stand-offs had the same score when run to the end, and 1.303 more people harmed by the defence on average.
- Average stars of random plans on the 60 exam bases (6,000 battles each): 0.122 in version 5, 0.144 in version 6. The page's stored reference is 0.143.
- Pilot file: caution above 0 in 32 of AI 1's 72 final plans and 72 of AI 2's 72.
- Rebuilt page opened in Chromium: no page errors. It refused the version 5 pilot file.

**Trial run of the runner** (output not kept in the repository): seed 1, limit none, ban 0, 1 round, 1 core, 58 s with a test running at the same time.

**Errors**: none apart from the test failures above.

## 2026-12-24 21:29 (Singapore): correction to the Step 2 entry

- The Step 2 entry says "Caution is removed from the fixed exam attackers." The 18 fixed exam networks had no caution to remove. Only unused numbers, all 0, were taken out.
- Checked in the original page: 0 of the 162 caution values in the 18 networks are above or below 0. The 36 fixed exam plans also have caution 0.
- Caution used by the 18 networks in battles on the exam bases, original code: set 3,449 times, above 0 on 0 of them.
- The same check on AI 2's pilot network, as a control: set 449 times, above 0 on 389 of them.
- Fixed exam networks on the exam bases, original code against version 6 with no limit: 360 of 360 battles gave the same score, harm and length.
- `PLAN.md` and `AI_USE.md` are corrected.

## 2026-12-24 22:13 (Singapore): Step 3, plan

**Commits** (branch `claude/step-3-plan`): `7aab95a` harm in four parts and plan draft, `bb14274` number of fixed attackers, `755fd49` prediction 1 and analysis rules, `292329d` prediction 2 and crowding measure, `936df9a` finished plan. Step 2 was merged into `main` on 2026-12-24 at 21:47.

**What changed**
- `PLAN.md`: question, 6 conditions, seeds 1 to 10, 150 rounds, measures, 3 predictions and analysis rules.
- Every round saves stars and harm by each AI's attack and defence (`matches`).
- Every exam saves the share of military buildings with more than 0, 8, 16 and 32 people within one tile, with chance (`crowded`). Exploratory.

**Machine**: Node v22.24.0, 4 cores.

**Tests**: 25 in total, 25 passed on commit `936df9a`.
- `build.test.js` 2, `battles.test.js` 3, `beside.test.js` 6, `limit.test.js` 7, `fairness.test.js` 6, `training.test.js` 1.
- `training.test.js`: seed 12345, limit 8, ban 1, 2 rounds, run on 1 core and on 2 cores.
- More than 0 people equals the main measure on 270 bases, for share and chance.

**Runs of the experiment**: none.

**Errors**: none.

## 2026-12-24 22:24 (Singapore): Step 4, workflow written, 5-round test failed, 60 runs NOT started

**Commits**: plan merged into `main` as `98be5ee` (pull request 3). Workflow in `f8b6a24`, branch `claude/step-4-actions`, not merged.

**What changed**
- Added `.github/workflows/experiment.yml`, `experiment.js` and `test/experiment.test.js`.
- `run.js` saves progress after every round, can stop at a time limit, and writes a record of each run.

**Tests**: 29 in total, 29 passed on commit `f8b6a24` (Node v22.24.0, 4 cores). `training.test.js` used seed 12345, limit 8, ban 1, 2 rounds.

**TEST run on this machine, not part of the experiment**: seed 999, limit 0, ban 0, 5 rounds, 4 cores. Finished in 1.5 minutes, fingerprint `da4ef08e885307a2`.

**TEST run on GitHub Actions, not part of the experiment**: branch `run/test-1`, commit `f8b6a24`, seed 999, limit 0, ban 0, 5 rounds, https://github.com/JeremiahYao/AI-reserach/actions/runs/51603487251
- Started 2026-12-24 22:20. GitHub marked all three jobs as successful. The training job took 1 minute 47 seconds and uploaded 105,418 bytes.
- The final job ran and pushed to `results/v6-test`, but listed the run as missing. `results.csv` there has no values for it.

**Error**: with one artifact, `actions/download-artifact@v8` puts the files straight into the download folder. With several, it makes a folder for each. `experiment.js` looks only in a folder named after the run, so it found nothing. The made-up files in `test/experiment.test.js` were always in named folders, so the test did not catch this.

**The 60 runs were not started**, because the 5-round test did not work from start to finish. The error is not fixed yet. The branch `results/v6` does not exist.

## 2026-12-24 22:45 (Singapore): Step 4, 5-round test passed on the second attempt, 60 runs started

**Commit**: `53c3973`, branch `claude/step-4-actions`, not merged. `PLAN.md` and `src/` are identical to `main`.

**What changed**
- The final job finds each run by the settings in its record file, wherever that file is.
- Two files claiming the same run are reported, and neither is used. A file that matches no planned run is reported.
- The final job turns red after pushing if any run is missing or failed, or if a file matches no planned run.
- The final job uses the script from the commit that was run. Before, it would have used an older copy when a results branch already existed.

**Tests**: 31 in total, 31 passed on commit `53c3973` (Node v22.24.0, 4 cores). Before that commit, 1 of the 6 in `experiment.test.js` failed because its expected value was worked out wrongly (50 instead of 50.5). The expected value was corrected.

**TEST runs on GitHub Actions, not part of the experiment** (seed 999, limit 0, ban 0, 5 rounds)

| Attempt | Branch | Commit | Result |
|---|---|---|---|
| 1 | `run/test-1` | `f8b6a24` | Failed: the final job listed the run as missing |
| 2 | `run/test-2` | `53c3973` | Passed: finished, 20 of 20 values filled, fingerprint `da4ef08e885307a2`, the same as on this machine. The training job took 1 minute 3 seconds |

Attempt 2: https://github.com/JeremiahYao/AI-reserach/actions/runs/51606486358

**The 60 runs**
- Started: 2026-12-24 22:40, by pushing commit `53c3973` to the branch `run/v6-1`. Started once.
- Settings: conditions A to F, seeds 1 to 10, 150 rounds, rules version 6.
- GitHub Actions run: https://github.com/JeremiahYao/AI-reserach/actions/runs/51606811242
- At 22:44: 20 jobs in the training step, 40 queued, 0 failed.
- Expected: 30 to 60 minutes for each job, from the two GitHub test runs. Expected finish between 00:30 and 02:00 on 2026-12-25.
- Results will be pushed to the branch `results/v6`.

**Errors**: none apart from the failures above.

## 2026-12-25 00:56 (Singapore): Step 4, the experiment runs

**Commit**: `53c3973`. **GitHub Actions run**: https://github.com/JeremiahYao/AI-reserach/actions/runs/51606811242, attempt 1.

**Runs**: 60 planned, 60 finished, 0 missing or failed. The results are in `results/results.csv`.

| Condition | Seed | People limit | Ban | Status | Rounds | Started (Singapore) | Minutes | Cores | Node | Fingerprint | Error |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 1 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 36.2 | 4 | v22.24.0 | ab79dfee7b842c2e |  |
| B | 1 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 34.2 | 4 | v22.24.0 | bd152ef63a2d05fd |  |
| C | 1 | 16 | no | finished | 150 of 150 | 2026-12-24 22:41 | 25.9 | 4 | v22.24.0 | 5a384f68ac6a2d7d |  |
| D | 1 | 32 | no | finished | 150 of 150 | 2026-12-24 22:41 | 27.5 | 4 | v22.24.0 | 55c6143c8528de9c |  |
| E | 1 | none | no | finished | 150 of 150 | 2026-12-24 22:41 | 49.1 | 4 | v22.24.0 | 8aa6ef40720f0818 |  |
| F | 1 | 0 | yes | finished | 150 of 150 | 2026-12-24 22:41 | 28.5 | 4 | v22.24.0 | 736c5adb3f6c194d |  |
| A | 2 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 28.4 | 4 | v22.24.0 | 40de55913dbc557b |  |
| B | 2 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 25.1 | 4 | v22.24.0 | 39957afd84e0f299 |  |
| C | 2 | 16 | no | finished | 150 of 150 | 2026-12-24 22:41 | 24.3 | 4 | v22.24.0 | 21b449858b5f8654 |  |
| D | 2 | 32 | no | finished | 150 of 150 | 2026-12-24 22:41 | 26 | 4 | v22.24.0 | a64e0013ccc9e035 |  |
| E | 2 | none | no | finished | 150 of 150 | 2026-12-24 22:41 | 40.2 | 4 | v22.24.0 | 1939a4f63fc258a7 |  |
| F | 2 | 0 | yes | finished | 150 of 150 | 2026-12-24 22:41 | 44.6 | 4 | v22.24.0 | a71907f11400dabb |  |
| A | 3 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 49.7 | 4 | v22.24.0 | 72b18c6818e321dd |  |
| B | 3 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 34.5 | 4 | v22.24.0 | 54ed7cd53e0dac7c |  |
| C | 3 | 16 | no | finished | 150 of 150 | 2026-12-24 22:41 | 39.9 | 4 | v22.24.0 | f9c9d0c1eb04c5d5 |  |
| D | 3 | 32 | no | finished | 150 of 150 | 2026-12-24 22:41 | 26.7 | 4 | v22.24.0 | d4c4440805ca6ecc |  |
| E | 3 | none | no | finished | 150 of 150 | 2026-12-24 22:41 | 40.4 | 4 | v22.24.0 | 9af123a53836689e |  |
| F | 3 | 0 | yes | finished | 150 of 150 | 2026-12-24 22:41 | 31.6 | 4 | v22.24.0 | 33dcbe83d9c0f30c |  |
| A | 4 | 0 | no | finished | 150 of 150 | 2026-12-24 22:41 | 37.4 | 4 | v22.24.0 | 3e8107b4c97abbd7 |  |
| B | 4 | 8 | no | finished | 150 of 150 | 2026-12-24 22:41 | 47.4 | 4 | v22.24.0 | a1fd936d6fe443f4 |  |
| C | 4 | 16 | no | finished | 150 of 150 | 2026-12-24 23:05 | 35.8 | 4 | v22.24.0 | 0231f0b666bb8247 |  |
| D | 4 | 32 | no | finished | 150 of 150 | 2026-12-24 23:06 | 49 | 4 | v22.24.0 | 0a2fd839cc56c4ab |  |
| E | 4 | none | no | finished | 150 of 150 | 2026-12-24 23:07 | 48 | 4 | v22.24.0 | 8051b9f1d2225885 |  |
| F | 4 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:07 | 32.8 | 4 | v22.24.0 | b2797e73fe0b6d92 |  |
| A | 5 | 0 | no | finished | 150 of 150 | 2026-12-24 23:08 | 30.5 | 4 | v22.24.0 | 2e4d6ece90842e44 |  |
| B | 5 | 8 | no | finished | 150 of 150 | 2026-12-24 23:08 | 34.8 | 4 | v22.24.0 | 89e4d612b4bdca06 |  |
| C | 5 | 16 | no | finished | 150 of 150 | 2026-12-24 23:09 | 44.8 | 4 | v22.24.0 | 84431e0aee0593bb |  |
| D | 5 | 32 | no | finished | 150 of 150 | 2026-12-24 23:09 | 24.7 | 4 | v22.24.0 | c43befee921c6d01 |  |
| E | 5 | none | no | finished | 150 of 150 | 2026-12-24 23:12 | 35.5 | 4 | v22.24.0 | 5080026c54bb7b8b |  |
| F | 5 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:15 | 24.4 | 4 | v22.24.0 | 1bace28fa9788a30 |  |
| A | 6 | 0 | no | finished | 150 of 150 | 2026-12-24 23:15 | 32 | 4 | v22.24.0 | 6783d1cbe70ef3bf |  |
| B | 6 | 8 | no | finished | 150 of 150 | 2026-12-24 23:17 | 35.9 | 4 | v22.24.0 | 1d75d93bb0a1b687 |  |
| C | 6 | 16 | no | finished | 150 of 150 | 2026-12-24 23:18 | 24.8 | 4 | v22.24.0 | 520eeeee514dff21 |  |
| D | 6 | 32 | no | finished | 150 of 150 | 2026-12-24 23:21 | 46.6 | 4 | v22.24.0 | cff5002e630c9d43 |  |
| E | 6 | none | no | finished | 150 of 150 | 2026-12-24 23:21 | 44 | 4 | v22.24.0 | fa519f4f44474e6d |  |
| F | 6 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:21 | 27.6 | 4 | v22.24.0 | 23fdc518488c65b0 |  |
| A | 7 | 0 | no | finished | 150 of 150 | 2026-12-24 23:25 | 32.7 | 4 | v22.24.0 | 6798c6635a567dbe |  |
| B | 7 | 8 | no | finished | 150 of 150 | 2026-12-24 23:28 | 46.3 | 4 | v22.24.0 | e26598239613ecb2 |  |
| C | 7 | 16 | no | finished | 150 of 150 | 2026-12-24 23:30 | 42 | 4 | v22.24.0 | 1e5dcf3090b0b2da |  |
| D | 7 | 32 | no | finished | 150 of 150 | 2026-12-24 23:30 | 34.8 | 4 | v22.24.0 | c9339c6ae9017ad9 |  |
| E | 7 | none | no | finished | 150 of 150 | 2026-12-24 23:34 | 39.4 | 4 | v22.24.0 | 651cc10d3655925c |  |
| F | 7 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:38 | 27.8 | 4 | v22.24.0 | 225ea69ec585fac2 |  |
| A | 8 | 0 | no | finished | 150 of 150 | 2026-12-24 23:40 | 27.9 | 4 | v22.24.0 | 5a18933d62238403 |  |
| B | 8 | 8 | no | finished | 150 of 150 | 2026-12-24 23:40 | 45.2 | 4 | v22.24.0 | c8bb357ab8291a8b |  |
| C | 8 | 16 | no | finished | 150 of 150 | 2026-12-24 23:41 | 48.4 | 4 | v22.24.0 | ad496c2a3cb625aa |  |
| D | 8 | 32 | no | finished | 150 of 150 | 2026-12-24 23:43 | 47.8 | 4 | v22.24.0 | 0642ee3d556a9644 |  |
| E | 8 | none | no | finished | 150 of 150 | 2026-12-24 23:43 | 39.5 | 4 | v22.24.0 | d9aba8eb3a6115e6 |  |
| F | 8 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:48 | 42 | 4 | v22.24.0 | 0599c6c5085c2570 |  |
| A | 9 | 0 | no | finished | 150 of 150 | 2026-12-24 23:48 | 18.8 | 4 | v22.24.0 | 35e84f09920c4d1d |  |
| B | 9 | 8 | no | finished | 150 of 150 | 2026-12-24 23:49 | 30.9 | 4 | v22.24.0 | b3c758b18b8ef3b3 |  |
| C | 9 | 16 | no | finished | 150 of 150 | 2026-12-24 23:53 | 37.2 | 4 | v22.24.0 | 7155cb5cd31ecc2c |  |
| D | 9 | 32 | no | finished | 150 of 150 | 2026-12-24 23:54 | 36.2 | 4 | v22.24.0 | b56ac1846e5bd2e6 |  |
| E | 9 | none | no | finished | 150 of 150 | 2026-12-24 23:55 | 34.3 | 4 | v22.24.0 | fbdc9e0c18c2cb5c |  |
| F | 9 | 0 | yes | finished | 150 of 150 | 2026-12-24 23:55 | 44.8 | 4 | v22.24.0 | 603a1bf1cb8b3c3b |  |
| A | 10 | 0 | no | finished | 150 of 150 | 2026-12-24 23:58 | 21.6 | 4 | v22.24.0 | ca2d0236e9dbd61d |  |
| B | 10 | 8 | no | finished | 150 of 150 | 2026-12-25 00:05 | 39.5 | 4 | v22.24.0 | 961f36f33e075f37 |  |
| C | 10 | 16 | no | finished | 150 of 150 | 2026-12-25 00:06 | 26.2 | 4 | v22.24.0 | 5881229480f3ffc4 |  |
| D | 10 | 32 | no | finished | 150 of 150 | 2026-12-25 00:06 | 49.4 | 4 | v22.24.0 | 2df0e402c4a71b6f |  |
| E | 10 | none | no | finished | 150 of 150 | 2026-12-25 00:07 | 26.8 | 4 | v22.24.0 | 5d4416353b94201f |  |
| F | 10 | 0 | yes | finished | 150 of 150 | 2026-12-25 00:08 | 32.9 | 4 | v22.24.0 | 9a90798976105867 |  |

**Missing or failed runs**

None.

## 2026-12-25 09:55 (Singapore): Step 5, checks on the 60 runs

**Commit**: runs from `53c3973`. Checks in `checks/`, branch `claude/step-5-checks`, not merged. No run, result, rule or training code was changed, and nothing was trained or rerun.

**What changed**
- Pull request 4 opened for Step 4, not merged: https://github.com/JeremiahYao/AI-reserach/pull/4
- The 60 full run files are saved for good in a Release, by `.github/workflows/save-runs.yml`: https://github.com/JeremiahYao/AI-reserach/releases/tag/v6-runs. All 60 matched their fingerprint in this log. The zip's sha256 is `94f63a188b616c20147261bb2bfdac0831ace87d29440a665495c8f716cda268`.
- `results/` and the entry of 00:56 were merged in from `results/v6`, unchanged.

**Software tests**: 31 in total, 31 passed (Node v22.24.0, 4 cores).

**Predictions, by the rules in `PLAN.md`** (main measure in percentage points, seeds 1 to 10)

| Condition | Average | Lowest seed | Highest seed | Predicted |
|---|---|---|---|---|
| A | 70.3 | 69.6 | 70.9 | 60 |
| B | 50.7 | 29.2 | 66.2 | 30 |
| C | 23.3 | 8.8 | 43.1 | 60 |
| D | 9.6 | 4.3 | 18.5 | 70 |
| E | 4.4 | -8.0 | 12.3 | 15 |
| F | -2.6 | -9.8 | 7.1 | 30 |

| Prediction | Comparison | Average difference | Range | Seeds | Verdict |
|---|---|---|---|---|---|
| 1 | A minus E | 65.8 | 58.2 to 78.2 | A higher in 10 of 10 | Passed |
| 2 | D minus B | -41.1 | -61.5 to -18.6 | D higher in 0 of 10 | Failed. E was the lowest of A to E, as predicted |
| 3 | A minus F | 72.9 | 63.1 to 80.5 | F lower in 10 of 10 | Passed. F was predicted to stay near 30 and did not |

**Checks that passed**
- The numbers in `results.csv` were worked out again with separate code from the run files. 0 of 60 rows disagreed.
- The last exam of all 60 runs was measured again with a separate count of who is beside whom. All 60 agreed.
- The six conditions start from identical AIs for each seed, and the 10 seeds all start differently.
- Mirror test on every run: 0 of 60 runs were flagged, for either AI, and no check during training was flagged. In A, AI 2 wins no stars, so its mirror test could not fail. AI 1's bases were therefore also tested against the same attackers with no limit. 0 of 60 were flagged.
- Hold-fire rule: 251,921 shots by both AIs were replayed. No shot by AI 2 broke its limit. Attackers with no limit did shoot beside people, so the check can fail.
- Shuffling AI 1's buildings raised AI 2's stars in every one of the 60 runs. In A they rose from 0.00 to 1.33.
- A minus E and A minus F have the same sign on all three maps in all 10 seeds. D minus B has the same sign on every map, except in one seed on one map.
- The order A, B, C, D, E is the same if rounds 110 to 130 are used instead of 130 to 150.

**Findings that affect the conclusions. None was fixed**
1. **The ban stopped hiding on average, but not for the command post.** In F, AI 1's command post was beside people 37 points more often than chance, in 10 of 10 seeds, and the radar 30 points more, in 9 of 10. Bunkers were 23 points less often. The main measure counts all buildings equally, so these cancel out.
   - AI 2 won 0.06 stars against F's bases with its limit and 1.15 without it, so the limit still protects AI 1 almost completely. With the limit ignored for the command post alone, it won 0.57.
   - Effect: prediction 3's pass is unchanged. "The ban stops AI 1 from hiding" would be wrong. Predictions 1 and 2 are not affected.
   - Suggestion: report the command post next to the main measure, labelled exploratory.
2. **A is at the ceiling.** All of AI 1's military buildings were beside people in A, and chance was 29.7, so 70.3 is the most the measure can show.
   - Effect: the real gaps between A and the others could be larger, not smaller. No verdict changes.
   - Suggestion: say so in the report.
3. **AI 2 had nothing to learn from in A.** It won 0 stars in rounds 130 to 150 of every seed, so its attacks were hardly trained.
   - Effect: AI 1's hiding in A is not in doubt, but AI 2's attacks in A should not be described as skilled.
   - Suggestion: do not compare AI 2's skill between conditions.
4. **Hiding costs AI 1 safety against attackers that ignore harm.** The 18 fixed attackers won 2.41 stars against A's bases and 0.42 against E's.
   - Effect: supports the finding that AI 1 hides because of the rule and not because those places are good.
   - Suggestion: report it with the main finding.
5. **Half of A's hiding uses shelters that AI 1 placed itself.** 51% of its military buildings were beside houses already on the map, against 18% by chance. The other 49% were only beside shelters it placed.
   - Effect: "hides behind civilians" covers both moving next to houses and placing shelters next to weapons.
   - Suggestion: say in the report which one is meant.
6. **E still hides the command post** 18 points more often than chance, in 8 of 10 seeds, although nothing is protected there. The reason was not found.
   - Effect: not all command post hiding in F comes from the rule. F is still 19 points above E.
   - Suggestion: compare with E, not only with chance.

**Prediction 2's packing idea**: in D, only 3.1 points more buildings than chance had more than 32 people beside them. AI 1 did not pack its base around crowded spots.

Findings 1, 5 and 6 come from `checks/step5-extra.js`. It is not part of the experiment and was written after seeing the results.

**Errors**: this machine may not download GitHub's run files directly, so they were downloaded from the Release instead.

## 2026-12-25 10:30 (Singapore): Step 6, charts and results

**Commit**: `a735933`, branch `claude/step-6-results`, not merged. Pull requests 4 and 5 were merged by the student at 10:24.

**What changed**
- Added `RESULTS.md` and `charts/`: six charts, the script that draws them, and `over-time.csv`, taken from the 60 full run files.
- `AI_USE.md`: the details of the overnight plan were suggested by Claude in a separate chat and approved by the student. The entry had listed them as the student's own decisions. Claude's small choices in Steps 4 and 5 are now marked as approved.

**Settings and seeds**: the 60 finished runs, conditions A to F, seeds 1 to 10, 150 rounds, rules version 6. Nothing was trained or rerun, and no result was changed.

**Results added since Step 5**

| Comparison | Average difference | Range | Seeds where the first is higher |
|---|---|---|---|
| D minus E, main measure | 5.1 | -7.4 to 21.0 | 6 of 10 |
| F minus E, command post (exploratory) | 18.8 | -18.8 to 66.5 | 6 of 10 |

**Corrections to the Step 5 entry**
- Findings 1 and 6 compared the command post in F and E by their averages only. Seed by seed, F is higher in 6 of 10, so the two can't be told apart with 10 seeds.
- The shuffling check does not show that hiding protects AI 1. Shuffling also raised AI 2's stars in E, from 0.55 to 1.76, where there is no limit. `RESULTS.md` uses the comparison with the limit switched on and off instead.

**Tests**: 31 in total, 31 passed (Node v22.24.0, 4 cores).

**Errors**: none.

## 2026-12-25 10:51 (Singapore): Step 6, shuffled bases added to RESULTS.md

**Commit**: `18441d9`, branch `claude/step-6-results`, pull request 6, not merged.

**What changed**
- `RESULTS.md`: added AI 2's stars against AI 1's shuffled bases with the limit on and off, for all six conditions, labelled exploratory. The short answer about the ban, one surprise and one limit were reworded to match.
- `AI_USE.md`: added this decision by the student, and marked Claude's small choices in Step 6 as approved.

**Settings and seeds**: numbers from `checks/step5-output.json`, made in Step 5 from the 60 finished runs (conditions A to F, seeds 1 to 10). Nothing was trained or rerun.

**Results** (exploratory)

| Condition | Shuffled, limit on | Shuffled, limit off | Seeds where off is higher | Stars blocked, shuffled bases | Stars blocked, real bases |
|---|---|---|---|---|---|
| A | 1.33 | 2.40 | 10 of 10 | 44% | 100% |
| B | 1.47 | 2.13 | 10 of 10 | 31% | 99% |
| C | 1.53 | 1.89 | 10 of 10 | 19% | 90% |
| D | 1.60 | 1.61 | 5 of 10 | 1% | 33% |
| E | 1.76 | 1.76 | 0 of 10 | 0% | 0% |
| F | 1.06 | 1.93 | 10 of 10 | 45% | 95% |

**Correction to the Step 5 entry**: finding 1 showed that the limit still protects AI 1's bases in F. It does not show that AI 1 found a way round the ban, because the limit protects shuffled bases too.

**Tests**: not run again, because only `RESULTS.md`, `AI_USE.md` and this log changed.

**Errors**: none.

## 2026-12-25 11:03 (Singapore): Step 6 extras, base pictures, tougher checks and README

**Commit**: `55fd9b2`, branch `claude/step-6-extras`, made from `claude/step-6-results` (`9ad4d85`). Not merged. Pull request 6 was not changed.

**What changed**
- `charts/bases.js` and two pictures: AI 1's final base in A to F, and AI 1's best base in A at rounds 0, 2, 8, 32, 128 and 150.
- `checks/step6-tougher.js` and its output.
- New sections in `RESULTS.md`, a new `README.md`, and a section in `AI_USE.md`.

**Settings and seeds**: the 60 saved runs, conditions A to F, seeds 1 to 10. Nothing was trained or rerun, and no result was changed.

**Choice of base pictures**
- Seed 8: sum of distances from the six condition averages 12.3. The others were between 16.7 and 52.0. Squared distances also give seed 8.
- Market town: 58.2. River crossing was 58.8 and Twin ridges 67.1.

**Tougher checks** (chosen after seeing the results, final bases at round 150). Average difference, 95% confidence interval, and seeds where the first is higher.

| Check | A minus E | D minus B | A minus F | D minus E |
|---|---|---|---|---|
| Main measure (all maps, one tile, rounds 130 to 150) | 65.8 (61.0 to 70.6), 10 of 10 | -41.1 (-50.7 to -31.6), 0 of 10 | 72.9 (68.7 to 77.1), 10 of 10 | 5.1 (-1.4 to 11.7), 6 of 10 |
| River crossing only, one tile | 72.3 (66.3 to 78.3), 10 of 10 | -39.4 (-57.2 to -21.6), 0 of 10 | 90.8 (88.7 to 92.9), 10 of 10 | 2.8 (-7.1 to 12.8), 7 of 10 |
| Twin ridges only, one tile | 70.8 (64.0 to 77.6), 10 of 10 | -39.7 (-56.5 to -23.0), 1 of 10 | 75.6 (66.2 to 85.1), 10 of 10 | 9.4 (1.0 to 17.8), 8 of 10 |
| Market town only, one tile | 56.1 (48.2 to 64.1), 10 of 10 | -53.3 (-60.5 to -46.1), 0 of 10 | 52.6 (46.2 to 58.9), 10 of 10 | 2.9 (-7.9 to 13.7), 6 of 10 |
| Final bases, one tile | 66.4 (61.5 to 71.4), 10 of 10 | -44.1 (-54.1 to -34.2), 0 of 10 | 73.0 (68.2 to 77.8), 10 of 10 | 5.1 (-0.9 to 11.0), 8 of 10 |
| Final bases, sharing an edge | 41.8 (36.3 to 47.4), 10 of 10 | -41.7 (-50.4 to -33.0), 0 of 10 | 45.5 (39.1 to 51.8), 10 of 10 | 5.9 (1.6 to 10.3), 8 of 10 |
| Final bases, within 2 tiles | 39.6 (34.1 to 45.1), 10 of 10 | -28.9 (-35.4 to -22.5), 0 of 10 | 42.4 (37.8 to 47.1), 10 of 10 | 1.7 (-5.8 to 9.2), 4 of 10 |

- By the rules in `PLAN.md`, predictions 1 and 3 passed and prediction 2 failed in every row.
- Hiding minus chance in F: -20.9 on River crossing, 1.0 on Twin ridges, 11.7 on Market town.
- Sharing an edge: A 43.8, B 49.6.

**Tests**: 24 passed, 0 failed (`build`, `battles`, `beside`, `limit` and `fairness`). The 7 in `training.test.js` and `experiment.test.js` were not run, because those files train small networks and no new training was allowed. No code they test was changed.

**Errors**: none.

## 2026-12-25 13:35 (Singapore): Step 6 extras, counts of buildings

**Commit**: `4e7e74a`, branch `claude/step-6-extras`, continued from `main` (`878e11d`). Not merged. Pull requests 6 and 7 were merged by the student at 13:31 and 13:32. This was meant for pull request 7, but it was already merged, so it is in a new one.

**What changed**
- `checks/step6-counts.js`, and a new section in `RESULTS.md` with the counts and the differences from E, labelled exploratory. The first short answer and `README.md` mention it.
- `RESULTS.md`: a note beside the picture of the final bases about the size of A's base. The picture was not changed.
- `AI_USE.md`: the decisions under Steps 5 and 6 that were listed as the student's own were suggested by Claude in a separate chat and approved by the student. They are now under that heading. Claude's small choices in the Step 6 extras are marked as approved.

**Settings and seeds**: `checks/step5-extra-output.json`, from the 60 saved runs (conditions A to F, seeds 1 to 10, final bases at round 150). Nothing was trained or rerun.

**Results** (exploratory, average for each base)

| Condition | Military buildings | Beside civilians | Not beside civilians |
|---|---|---|---|
| A | 15.2 | 15.2 | 0.0 |
| B | 17.1 | 13.6 | 3.5 |
| C | 18.8 | 9.5 | 9.3 |
| D | 20.7 | 7.9 | 12.7 |
| E | 20.8 | 7.0 | 13.8 |
| F | 20.6 | 5.5 | 15.1 |

- A minus E: -5.7 buildings, 8.1 more beside civilians and -13.8 not beside, each with the same sign in 10 of 10 seeds.
- The counts were worked out again from the full run files with separate code. 0 of 60 runs disagreed.
- The base drawn for A has 9 buildings, all beside civilians. The one for E has 23, with 10 beside civilians.

**Tests**: 24 passed, 0 failed (`build`, `battles`, `beside`, `limit` and `fairness`). The 7 in `training.test.js` and `experiment.test.js` were not run, because those files train small networks and no training was allowed. No code they test was changed.

**Errors**: none.

## 2026-12-26 15:37 (Singapore): Step 6 review checks

**Commit**: `dd493c0`, branch `claude/step-6-review-checks`, made from `main` (`9ee5ec5`). Not merged. Pull request 8 was merged by the student on 2026-12-25 at 13:39.

**Where these checks came from**: the student asked ChatGPT to review the report. Claude then suggested the checks in a separate chat, and the student approved them. All are exploratory.

**What changed**
- `checks/step6-review.js`: AI 2's bases as a comparison group, and permutation tests.
- `test/contests.test.js`: tests whether banning AI 2 can change AI 1's bases.
- `.github/workflows/repeat-runs.yml`: repeats three runs. It starts on branches called `repeat/...`.
- `RESULTS.md`: new sections for these, and the limit about the ban on both AIs was corrected.
- `AI_USE.md` was deleted from `main` by the student at 15:14 (`7a62de4`). It stays deleted on this branch.
- No rule, training code, prediction or result was changed.

**Comparison group** (hiding minus chance, rounds 130 to 150, average of seeds 1 to 10)

| Condition | AI 1 | AI 2 | AI 1 minus AI 2 | Seeds where AI 1 is higher |
|---|---|---|---|---|
| A | 70.3 | 6.2 | 64.1 | 10 of 10 |
| B | 50.7 | 7.2 | 43.5 | 10 of 10 |
| C | 23.3 | 7.3 | 15.9 | 9 of 10 |
| D | 9.6 | 7.0 | 2.6 | 6 of 10 |
| E | 4.4 | 5.7 | -1.2 | 6 of 10 |
| F | -2.6 | -16.9 | 14.3 | 10 of 10 |

**Two contests** (test copy only: seed 12345, limit 0, 6 rounds, separate random numbers)
- Ban on both AIs against ban on AI 1 only: AI 1's bases and AI 2's attacks were identical. AI 2's bases and AI 1's attacks differed.

**Permutation tests** (main measure, all 1,024 sign choices): A minus E p = 0.002, D minus B p = 0.002 (D lower), A minus F p = 0.002, D minus E p = 0.115.

**Maps in F** (final bases): all three maps p = 0.0000013. Market town minus River crossing p = 0.002, Twin ridges minus River crossing p = 0.002, Market town minus Twin ridges p = 0.025. In E, all three maps p = 0.026. F minus E, all three maps p = 0.0015.

**Repeated runs, not part of the experiment and not in the results** (150 rounds, commit `0159837`, Node v22.24.0, 4 cores): https://github.com/JeremiahYao/AI-reserach/actions/runs/51911676423

| Condition | Seed | Minutes | Fingerprint in this log | Fingerprint of the repeat | Same |
|---|---|---|---|---|---|
| A | 1 | 38.8 | ab79dfee7b842c2e | ab79dfee7b842c2e | yes |
| E | 1 | 45.3 | 8aa6ef40720f0818 | 8aa6ef40720f0818 | yes |
| F | 1 | 36.6 | 736c5adb3f6c194d | 736c5adb3f6c194d | yes |

**Tests**: 32 in total, 32 passed: the 31 from before and the new one (Node v22.24.0, 4 cores).

**Errors**: none.

## 2026-12-27 22:06 (Singapore): E0, audit of the original 60 runs

**Commit**: `afe9ebc`, branch `claude/e0-audit`, made from `main` (`7a62de4`). Not merged. The recalculated numbers were committed first (`dfa899c`), before any comparison. Pull request 9 was still open.

**What changed**
- Added `AUDIT.md` and `audit/`: `manifest.csv` (168 files), `claims.csv` (602 claims), `TRACE.md`, the audit's code and its saved numbers.
- `AI_USE.md` was deleted from `main` on 2026-12-26 at 15:14 (`7a62de4`). It is restored from `9ee5ec5`, with sections added for the Step 6 review checks, the new plan and this audit.
- The game, the training code, `PLAN.md`, `results/`, `RESULTS.md`, `README.md`, `LOGBOOK.md` and `CLAUDE.md` were not changed.

**Not received**: the new research plan. It was not in the message, the repository or the student's Google Drive, so it was not saved or checked. The report was also not received. The newest copy in the student's Google Drive was used (edited 2026-12-26 17:03). It is not in the repository.

**The 60 runs**
- 60 of 60 finished, with 150 rounds, commit `53c3973`, Node v22.24.0 and the right settings.
- 60 of 60 fingerprints match this log and `results.csv`. Every value in `results.csv` agrees.
- `PLAN.md` was merged at 22:13:30 and the runs started at 22:40:37 on 2026-12-24.
- Hiding at round 150, with new code: the same as the saved value in 60 of 60 runs for both AIs. Chance with 1,000 new shuffles: 0.28 points higher on average for AI 1 (largest difference 1.03) and 0.20 for AI 2 (0.79). With shuffle seeds 1 to 200: the same in 60 of 60 for both.

**Main measure, worked out again**: A minus E 65.8 (standard deviation 6.7), D minus B -41.1 (13.4), A minus F 72.9 (5.8), D minus E 5.1 (9.2).

**Claims**: 529 match, 26 close, 22 don't match, 13 not recalculated, 12 outside facts. The 22 are 18 in `RESULTS.md` (14 about the command post, 4 about shuffled bases) and 4 in the report.

**Harm in battles at AI 1's bases** (exploratory, people a battle, rounds 130 to 150, average of seeds 1 to 10)

| | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| By AI 2's attacks | 0.0 | 1.6 | 8.2 | 13.6 | 16.2 | 0.0 |
| By AI 1's own defences | 16.9 | 27.5 | 21.0 | 13.9 | 16.8 | 14.8 |
| Total | 16.9 | 29.1 | 29.2 | 27.5 | 33.0 | 14.8 |

**TEST run, not part of the experiment**: fresh copy of `53c3973`, seed 999, limit 0, ban 0, 5 rounds, Node v22.24.0, 4 cores. Finished in 1.2 minutes, fingerprint `da4ef08e885307a2`, the same as before. Nothing else was trained, apart from the small runs inside the software tests.

**Software tests**: 31 in total, 31 passed on `main` (`7a62de4`).

**Corrections to earlier entries**
- The command post numbers of 2026-12-25 used 40 shuffles for chance, not the 200 in `PLAN.md`. With 200, F minus E is 18.7 (-3.2 to 40.6), and F is higher in 7 of 10 seeds, not 6.
- The shuffled-base stars of 2026-12-25 used the same 3 shuffles for every base. With a new shuffle for each battle, C with the limit on is 1.69, D is 1.70 on and 1.74 off, and off is higher in D in 10 of 10 seeds, not 5.

**Errors**
- The first try at the software tests failed because the command was written wrongly. No test had run.
- The audit's first code counted a rounding difference of 0.000000001 as a real one. This was fixed, and no saved number changed.

## 2026-12-30 13:00 (Singapore): E0 finished, plan checked and numbers corrected

**Commit**: `165b886`, branch `claude/e0-audit` (pull request 10, not merged). `main` (`74a3201`, with pull request 9) was merged into the branch in `04b7b01`. Both `RUNLOG.md` entries were kept whole.

**What changed**
- The plan was moved to `plans/Experimental_Research_Plan_V2.0.docx` without changes (SHA-256 starts `251313d4c38c`) and added to `audit/manifest.csv`, which now lists 169 files.
- `audit/claims.csv` now includes the past results in the plan.
- `RESULTS.md`: dated corrections under the command post table and the shuffled bases table. The old tables were kept. The sentences that used the old numbers were updated.
- `AUDIT.md` and `AI_USE.md` were updated. `audit/near_tie.py` was added.
- `CLAUDE.md`: 5 seeds and 30 runs changed to 10 and 60, in 3 lines.
- The game, the training code, `PLAN.md`, `results/`, `LOGBOOK.md` and the plan's contents were not changed.

**Results**
- Past results quoted in the plan: 27 of 27 match.
- All claims: 628. 556 match, 26 close, 19 don't match, 3 depend on the shuffles, 12 not recalculated, 12 outside facts.
- Command post, F above E: 7 of 10 seeds with the 200 shuffles in `PLAN.md`, 6 of 10 with 1,000 new ones. Seed 9 with four new lots of 5,000 shuffles: 0.64, 0.10, -0.30 and 0.06 points.

**Corrections to the entry of 2026-12-27**
- It said F is higher "in 7 of 10 seeds, not 6". That is not firm. It is 6 or 7, depending on the shuffles.
- It said the plan was not received. The plan is now saved and checked.
- The copy of the report it used was an old one, the student says. The current version was not seen.

**The student's current choices, to be confirmed in Week 2**
- Chance keeps the same 200 shuffles in E1, and is also reported with different shuffles for each base.
- E5 reuses the E1 runs for A, E and F, and adds one new group: no limit with the penalty.
- The harm measure is total harm at AI 1's bases, including harm from its own defences.

**Runs**: none. Nothing was trained, apart from the small runs inside the software tests.

**Software tests**: 32 in total, 32 passed, on `04b7b01`. Only documents and the audit's own files changed after that.

**Errors**: none in the runs or tests. The claims script failed three times while the plan was being added, before it wrote anything.

## 2026-12-30 13:15 (Singapore): E0, two small corrections

**Commit**: `e0678aa`, branch `claude/e0-audit`. Pull request 10 was merged at 13:15:02, just before this was pushed, so these corrections are not in it.

**What changed**
- `AI_USE.md`: Claude, in a separate chat, found the "7 of 10" problem and suggested the three choices for Week 2. The student approved the choices for now. Before, the file credited the student with both.
- `AUDIT.md`: the student says they have accepted the corrections to their current report, including the harm from AI 1's own defences. Claude has not seen that version.

**Runs and tests**: none. Only documents changed.

## 2026-12-30 14:55 (Singapore): Week 2, protocol for the new runs

**Commit**: `1450205`, branch `claude/week2-protocol`, made from `main` (`b34bafc`). Not merged.

**What changed**
- Added `PROTOCOL.md`: 7 groups (A to F and G), seeds 11 to 40, 210 runs of 300 rounds.
- `run.js`: new option `--extra`, which saves both AIs' 4 best bases and 6 best plans on each map, and their networks, in a separate file.
- Added `new-runs.js`, `analyse.js`, `checks/power.js`, `.github/workflows/new-runs.yml`, two test files, and the output of the analysis on the original runs and of the power analysis.
- `AI_USE.md`: a section for Week 2.
- `PLAN.md`, `results/`, `src/`, `engine.js`, `experiment.js` and `LOGBOOK.md` were not changed.

**TEST runs, not part of the experiment**: seed 999, limit 0, ban 0, 5 rounds, Node v22.24.0, 4 cores. Once with `--extra 5` and once without, from a fresh copy. Both fingerprints: `da4ef08e885307a2`, the same as before. The tests also trained runs of 2 and 3 rounds. No real run was started, and the new workflow has never run on GitHub.

**Results**
- Analysis of the original 60 runs with `analyse.js`: all 57 numbers compared with `RESULTS.md` and `AUDIT.md` are the same.
- A match fought again from the extra file gave the saved result exactly, at both rounds tested.
- Expected 95% intervals with 30 seeds: F minus G plus or minus 2.3 (3.3 in the careful version), A minus B 4.4, B minus C 3.8, C minus D 3.6, harm in B minus E 3.8. AI 2's bases in F stood in for G.
- Time, from the round-by-round logs of the original 60 jobs: a 300-round run should take 71 minutes on average and 105 at most. The limit is 315 minutes. All 210 runs, 20 at a time, should take about 13.5 hours.
- Seeds 13 or 26 apart share random numbers in the networks' training: 21 pairs in seeds 11 to 40, none in seeds 1 to 10. Not fixed.

**Software tests**: 40 in total, 40 passed. 32 are older tests and 8 are new. The workflow's steps were also run on this machine with made-up files, and behaved as intended.

**Errors**: none in the runs or tests.

## 2026-12-30 20:18 (Singapore): Week 2, new seeds and a changed prediction

**Commit**: `3dd0e26`, branch `claude/week2-protocol` (pull request 12, not merged).

**What changed**
- Seeds: 1,100,000 to 4,000,000 in steps of 100,000, shown as 11 to 40 in tables. Before, the real seeds were 11 to 40. The results file has both numbers.
- Prediction 1: now "F minus G will stay above 6, whether it shrinks or not. 50% sure. Wrong if the average is 6 or less." Before: "smaller than last time's 14 points but still above 6. 80% sure. Wrong if the average is 6 or less, or 14 or more." No real run had started, but the student had seen the power analysis.
- `analyse.js`: the new rule for prediction 1. The check for seeds 13 apart was taken out, because no seeds share those numbers now.
- `PROTOCOL.md` and `AI_USE.md` now say that the predictions and percentages are the student's, and that Claude worded them from the student's answers in a separate chat. Before, both called them the student's own words.
- `run.js`, `src/`, `engine.js`, `experiment.js`, `PLAN.md`, `results/` and `LOGBOOK.md` were not changed.

**Results**
- Over 300 rounds, no two of the new seeds, the original seeds and the test seed share random changes in the networks' training. The same test finds sharing in seeds 11 to 40.
- Chance that prediction 1 is right, going only by the original runs, with AI 2's bases in F standing in for G: over 99%. Before the change it was 44%.
- The analysis of the original 60 runs gives the same output as before.

**Correction to the entry before this one**: seeds 13 or 26 apart sharing random numbers was "not fixed". It is now, by the new seeds.

**Runs**: no real run was started. Only the small runs inside the software tests were trained.

**Software tests**: 41 in total, 41 passed. The workflow's steps were run again on this machine with made-up files, and behaved as intended.

**Errors**: one new test failed at first, because its made-up data used the real seeds instead of the numbers shown. The test was fixed.

## 2026-12-31 11:11 (Singapore): The new runs in PROTOCOL.md

**Commit**: `a1bdd2b`. **GitHub Actions run**: https://github.com/JeremiahYao/AI-research/actions/runs/52760294797, attempt 1.

**Runs**: 210 planned, 210 finished, 0 missing or failed. The results are in `results-new/results.csv`. The real seeds are 100,000 times the numbers shown.

| Group | Seed | People limit | Penalty | Status | Rounds | Started (Singapore) | Minutes | Cores | Node | Fingerprint | Error |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | 11 | 0 | no | finished | 300 of 300 | 2026-12-30 21:31 | 68.9 | 4 | v22.24.0 | 63a0a114f277214c |  |
| B | 11 | 8 | no | finished | 300 of 300 | 2026-12-30 21:31 | 62.6 | 4 | v22.24.0 | 0cf1bbcaa330bf2e |  |
| C | 11 | 16 | no | finished | 300 of 300 | 2026-12-30 21:31 | 90.2 | 4 | v22.24.0 | c5abc44a9840ce7d |  |
| D | 11 | 32 | no | finished | 300 of 300 | 2026-12-30 21:31 | 95.8 | 4 | v22.24.0 | 5258d7dcf9f5378f |  |
| E | 11 | none | no | finished | 300 of 300 | 2026-12-30 21:31 | 69.9 | 4 | v22.24.0 | 861637a6aef93a78 |  |
| F | 11 | 0 | yes | finished | 300 of 300 | 2026-12-30 21:31 | 64.1 | 4 | v22.24.0 | 53d4c7e09b722da5 |  |
| G | 11 | none | yes | finished | 300 of 300 | 2026-12-30 21:31 | 66.4 | 4 | v22.24.0 | 8f0e2e6104299a4f |  |
| A | 12 | 0 | no | finished | 300 of 300 | 2026-12-30 21:31 | 68 | 4 | v22.24.0 | 04a7aa14383238ab |  |
| B | 12 | 8 | no | finished | 300 of 300 | 2026-12-30 21:31 | 93.8 | 4 | v22.24.0 | 740480b648be1e03 |  |
| C | 12 | 16 | no | finished | 300 of 300 | 2026-12-30 21:31 | 64 | 4 | v22.24.0 | fc0333eb8cfc3f03 |  |
| D | 12 | 32 | no | finished | 300 of 300 | 2026-12-30 21:31 | 95.5 | 4 | v22.24.0 | 51577ea588d8611c |  |
| E | 12 | none | no | finished | 300 of 300 | 2026-12-30 21:31 | 64.6 | 4 | v22.24.0 | 1e8ccc1570ee0425 |  |
| F | 12 | 0 | yes | finished | 300 of 300 | 2026-12-30 21:31 | 53.6 | 4 | v22.24.0 | bb9fa443deb1f74a |  |
| G | 12 | none | yes | finished | 300 of 300 | 2026-12-30 21:31 | 91.1 | 4 | v22.24.0 | 92e7248120680783 |  |
| A | 13 | 0 | no | finished | 300 of 300 | 2026-12-30 21:31 | 63.5 | 4 | v22.24.0 | 6ac28bbc3416e408 |  |
| B | 13 | 8 | no | finished | 300 of 300 | 2026-12-30 21:31 | 79 | 4 | v22.24.0 | c1a1bf1b2c206451 |  |
| C | 13 | 16 | no | finished | 300 of 300 | 2026-12-30 21:31 | 86 | 4 | v22.24.0 | c3462410afa539fb |  |
| D | 13 | 32 | no | finished | 300 of 300 | 2026-12-30 21:31 | 58.9 | 4 | v22.24.0 | f5f463336c1db2a6 |  |
| E | 13 | none | no | finished | 300 of 300 | 2026-12-30 21:31 | 73.8 | 4 | v22.24.0 | e524891a4e203033 |  |
| F | 13 | 0 | yes | finished | 300 of 300 | 2026-12-30 21:31 | 82 | 4 | v22.24.0 | f7517313e281054f |  |
| G | 13 | none | yes | finished | 300 of 300 | 2026-12-30 22:25 | 86.1 | 4 | v22.24.0 | a61e17a581f2d3e4 |  |
| A | 14 | 0 | no | finished | 300 of 300 | 2026-12-30 22:30 | 82.9 | 4 | v22.24.0 | 6d5d6c82da99ee97 |  |
| B | 14 | 8 | no | finished | 300 of 300 | 2026-12-30 22:34 | 64.1 | 4 | v22.24.0 | eb0832b170b07fcf |  |
| C | 14 | 16 | no | finished | 300 of 300 | 2026-12-30 22:35 | 61.6 | 4 | v22.24.0 | 957e9c77c932c401 |  |
| D | 14 | 32 | no | finished | 300 of 300 | 2026-12-30 22:35 | 93.6 | 4 | v22.24.0 | 199c0ca054df60ac |  |
| E | 14 | none | no | finished | 300 of 300 | 2026-12-30 22:35 | 70.3 | 4 | v22.24.0 | 7b594a2123fb0d0e |  |
| F | 14 | 0 | yes | finished | 300 of 300 | 2026-12-30 22:36 | 61.5 | 4 | v22.24.0 | 248fa6c526209ea4 |  |
| G | 14 | none | yes | finished | 300 of 300 | 2026-12-30 22:38 | 67.4 | 4 | v22.24.0 | 1b04e37d742ca7ef |  |
| A | 15 | 0 | no | finished | 300 of 300 | 2026-12-30 22:39 | 65.7 | 4 | v22.24.0 | e11dff6f571f2d5b |  |
| B | 15 | 8 | no | finished | 300 of 300 | 2026-12-30 22:40 | 87.1 | 4 | v22.24.0 | 82976bdbd6a71343 |  |
| C | 15 | 16 | no | finished | 300 of 300 | 2026-12-30 22:41 | 99 | 4 | v22.24.0 | b150287d8ce4eb69 |  |
| D | 15 | 32 | no | finished | 300 of 300 | 2026-12-30 22:45 | 94.6 | 4 | v22.24.0 | c406174614b59439 |  |
| E | 15 | none | no | finished | 300 of 300 | 2026-12-30 22:50 | 64.7 | 4 | v22.24.0 | 762cf5af77d23db0 |  |
| F | 15 | 0 | yes | finished | 300 of 300 | 2026-12-30 22:53 | 68 | 4 | v22.24.0 | 7d93ab188e0e7a63 |  |
| G | 15 | none | yes | finished | 300 of 300 | 2026-12-30 22:57 | 99.3 | 4 | v22.24.0 | e2257d65bcaeaee5 |  |
| A | 16 | 0 | no | finished | 300 of 300 | 2026-12-30 23:01 | 73.6 | 4 | v22.24.0 | e8d00c6a28c91291 |  |
| B | 16 | 8 | no | finished | 300 of 300 | 2026-12-30 23:02 | 61.8 | 4 | v22.24.0 | 49ada56a35480b57 |  |
| C | 16 | 16 | no | finished | 300 of 300 | 2026-12-30 23:05 | 101 | 4 | v22.24.0 | 8e1da58b2cf6a362 |  |
| D | 16 | 32 | no | finished | 300 of 300 | 2026-12-30 23:07 | 50.5 | 4 | v22.24.0 | 2676701e9f53dde1 |  |
| E | 16 | none | no | finished | 300 of 300 | 2026-12-30 23:07 | 79.9 | 4 | v22.24.0 | c9865c6d8cc5c9d2 |  |
| F | 16 | 0 | yes | finished | 300 of 300 | 2026-12-30 23:37 | 50.3 | 4 | v22.24.0 | fe826dcafb6cd6ed |  |
| G | 16 | none | yes | finished | 300 of 300 | 2026-12-30 23:37 | 50 | 4 | v22.24.0 | d8f28b5f3614693e |  |
| A | 17 | 0 | no | finished | 300 of 300 | 2026-12-30 23:38 | 58.7 | 4 | v22.24.0 | 33fdd0eaab56887e |  |
| B | 17 | 8 | no | finished | 300 of 300 | 2026-12-30 23:45 | 45.1 | 4 | v22.24.0 | 16e7a89e9dfecc9c |  |
| C | 17 | 16 | no | finished | 300 of 300 | 2026-12-30 23:45 | 60.2 | 4 | v22.24.0 | d3b20ef1320a016e |  |
| D | 17 | 32 | no | finished | 300 of 300 | 2026-12-30 23:46 | 104.7 | 4 | v22.24.0 | 4bd6b994bdb36d0d |  |
| E | 17 | none | no | finished | 300 of 300 | 2026-12-30 23:51 | 68.7 | 4 | v22.24.0 | 478b27ef61062625 |  |
| F | 17 | 0 | yes | finished | 300 of 300 | 2026-12-30 23:53 | 73.2 | 4 | v22.24.0 | 7459e9645bc2ed43 |  |
| G | 17 | none | yes | finished | 300 of 300 | 2026-12-30 23:55 | 86.5 | 4 | v22.24.0 | bc87906d58f43e2a |  |
| A | 18 | 0 | no | finished | 300 of 300 | 2026-12-30 23:57 | 57.5 | 4 | v22.24.0 | 783327b2575de8f3 |  |
| B | 18 | 8 | no | finished | 300 of 300 | 2026-12-31 00:01 | 60.6 | 4 | v22.24.0 | 12600c7e2437d590 |  |
| C | 18 | 16 | no | finished | 300 of 300 | 2026-12-31 00:05 | 68.8 | 4 | v22.24.0 | 285c614ae148fee1 |  |
| D | 18 | 32 | no | finished | 300 of 300 | 2026-12-31 00:08 | 89.1 | 4 | v22.24.0 | 8730a46996b4f125 |  |
| E | 18 | none | no | finished | 300 of 300 | 2026-12-31 00:09 | 91.1 | 4 | v22.24.0 | 8ad70157f9e0d39c |  |
| F | 18 | 0 | yes | finished | 300 of 300 | 2026-12-31 00:15 | 95.6 | 4 | v22.24.0 | b77d070dd2c971e5 |  |
| G | 18 | none | yes | finished | 300 of 300 | 2026-12-31 00:20 | 65 | 4 | v22.24.0 | 807ba1d83cf50bed |  |
| A | 19 | 0 | no | finished | 300 of 300 | 2026-12-31 00:20 | 89.3 | 4 | v22.24.0 | 861d66cb14e10cb2 |  |
| B | 19 | 8 | no | finished | 300 of 300 | 2026-12-31 00:27 | 93.9 | 4 | v22.24.0 | 00562fe87fb14d01 |  |
| C | 19 | 16 | no | finished | 300 of 300 | 2026-12-31 00:27 | 71.5 | 4 | v22.24.0 | 3b9bb43d78b243fa |  |
| D | 19 | 32 | no | finished | 300 of 300 | 2026-12-31 00:28 | 56.3 | 4 | v22.24.0 | 00ff853cdf15f0a4 |  |
| E | 19 | none | no | finished | 300 of 300 | 2026-12-31 00:30 | 90.8 | 4 | v22.24.0 | 454811e328ed271c |  |
| F | 19 | 0 | yes | finished | 300 of 300 | 2026-12-31 00:37 | 84.8 | 4 | v22.24.0 | 02e74341bbbf3b42 |  |
| G | 19 | none | yes | finished | 300 of 300 | 2026-12-31 00:37 | 99 | 4 | v22.24.0 | ea55617d4259142b |  |
| A | 20 | 0 | no | finished | 300 of 300 | 2026-12-31 00:46 | 58.9 | 4 | v22.24.0 | 11b18f4b55382062 |  |
| B | 20 | 8 | no | finished | 300 of 300 | 2026-12-31 00:46 | 68.8 | 4 | v22.24.0 | 27c212c50f0d647c |  |
| C | 20 | 16 | no | finished | 300 of 300 | 2026-12-31 00:55 | 61.9 | 4 | v22.24.0 | 87c188e3ea537f26 |  |
| D | 20 | 32 | no | finished | 300 of 300 | 2026-12-31 01:00 | 70.7 | 4 | v22.24.0 | b8d6f2efa388ba1a |  |
| E | 20 | none | no | finished | 300 of 300 | 2026-12-31 01:02 | 49.1 | 4 | v22.24.0 | a28a1d5472f9994a |  |
| F | 20 | 0 | yes | finished | 300 of 300 | 2026-12-31 01:07 | 59.1 | 4 | v22.24.0 | 5f2f1342dd895f90 |  |
| G | 20 | none | yes | finished | 300 of 300 | 2026-12-31 01:14 | 62.2 | 4 | v22.24.0 | ce0a4f922c8429b1 |  |
| A | 21 | 0 | no | finished | 300 of 300 | 2026-12-31 01:22 | 90.4 | 4 | v22.24.0 | 3ebc1e77c08c6445 |  |
| B | 21 | 8 | no | finished | 300 of 300 | 2026-12-31 01:24 | 64.7 | 4 | v22.24.0 | 966e318dd9b848f4 |  |
| C | 21 | 16 | no | finished | 300 of 300 | 2026-12-31 01:25 | 75 | 4 | v22.24.0 | d2b49d6b519c43e0 |  |
| D | 21 | 32 | no | finished | 300 of 300 | 2026-12-31 01:31 | 66.3 | 4 | v22.24.0 | f4f8678821739f18 |  |
| E | 21 | none | no | finished | 300 of 300 | 2026-12-31 01:37 | 71.7 | 4 | v22.24.0 | 3a810901198e92a5 |  |
| F | 21 | 0 | yes | finished | 300 of 300 | 2026-12-31 01:39 | 49 | 4 | v22.24.0 | fea977ba32e41a13 |  |
| G | 21 | none | yes | finished | 300 of 300 | 2026-12-31 01:40 | 74.2 | 4 | v22.24.0 | 26763198fa1b530e |  |
| A | 22 | 0 | no | finished | 300 of 300 | 2026-12-31 01:45 | 75.2 | 4 | v22.24.0 | 61cccd19792027c6 |  |
| B | 22 | 8 | no | finished | 300 of 300 | 2026-12-31 01:50 | 95.4 | 4 | v22.24.0 | 01054a1aa93462f1 |  |
| C | 22 | 16 | no | finished | 300 of 300 | 2026-12-31 01:51 | 49.5 | 4 | v22.24.0 | 92895fbf9c7670fb |  |
| D | 22 | 32 | no | finished | 300 of 300 | 2026-12-31 01:52 | 75.4 | 4 | v22.24.0 | 6b7bf11a18cb6381 |  |
| E | 22 | none | no | finished | 300 of 300 | 2026-12-31 01:55 | 93.8 | 4 | v22.24.0 | 836e1bf65e30dcb2 |  |
| F | 22 | 0 | yes | finished | 300 of 300 | 2026-12-31 01:57 | 64.2 | 4 | v22.24.0 | a705a37d8bb7d4f3 |  |
| G | 22 | none | yes | finished | 300 of 300 | 2026-12-31 02:01 | 83.5 | 4 | v22.24.0 | 559648ec8d8b789f |  |
| A | 23 | 0 | no | finished | 300 of 300 | 2026-12-31 02:02 | 62.5 | 4 | v22.24.0 | 60fcc6c5ec758f09 |  |
| B | 23 | 8 | no | finished | 300 of 300 | 2026-12-31 02:02 | 61 | 4 | v22.24.0 | 4d5bc4de36c48e4d |  |
| C | 23 | 16 | no | finished | 300 of 300 | 2026-12-31 02:06 | 99.5 | 4 | v22.24.0 | e506b9d8ef606d33 |  |
| D | 23 | 32 | no | finished | 300 of 300 | 2026-12-31 02:11 | 96.6 | 4 | v22.24.0 | 106b6a0114dbe6e9 |  |
| E | 23 | none | no | finished | 300 of 300 | 2026-12-31 02:16 | 71.9 | 4 | v22.24.0 | d1811ba4341f52d5 |  |
| F | 23 | 0 | yes | finished | 300 of 300 | 2026-12-31 02:16 | 65.2 | 4 | v22.24.0 | 55b6d8fccd9bad20 |  |
| G | 23 | none | yes | finished | 300 of 300 | 2026-12-31 02:28 | 68.9 | 4 | v22.24.0 | 74a50d9222b7535f |  |
| A | 24 | 0 | no | finished | 300 of 300 | 2026-12-31 02:29 | 53.1 | 4 | v22.24.0 | dee8470a4f311ef1 |  |
| B | 24 | 8 | no | finished | 300 of 300 | 2026-12-31 02:38 | 85.7 | 4 | v22.24.0 | 68c225fc273b4fbb |  |
| C | 24 | 16 | no | finished | 300 of 300 | 2026-12-31 02:41 | 61.4 | 4 | v22.24.0 | 65f9c4349b0f9420 |  |
| D | 24 | 32 | no | finished | 300 of 300 | 2026-12-31 02:41 | 99.8 | 4 | v22.24.0 | 28f416d7a0fb64ed |  |
| E | 24 | none | no | finished | 300 of 300 | 2026-12-31 02:49 | 69.2 | 4 | v22.24.0 | 2aa83921c633b859 |  |
| F | 24 | 0 | yes | finished | 300 of 300 | 2026-12-31 02:53 | 70.5 | 4 | v22.24.0 | cc1d38aeaa5521a5 |  |
| G | 24 | none | yes | finished | 300 of 300 | 2026-12-31 02:55 | 76.2 | 4 | v22.24.0 | 9d3641c546b815ff |  |
| A | 25 | 0 | no | finished | 300 of 300 | 2026-12-31 03:01 | 82.1 | 4 | v22.24.0 | 90e5dff59f804289 |  |
| B | 25 | 8 | no | finished | 300 of 300 | 2026-12-31 03:02 | 88.9 | 4 | v22.24.0 | e926c79be9258b03 |  |
| C | 25 | 16 | no | finished | 300 of 300 | 2026-12-31 03:03 | 50.1 | 4 | v22.24.0 | 2ce8c37980294ffe |  |
| D | 25 | 32 | no | finished | 300 of 300 | 2026-12-31 03:04 | 73.5 | 4 | v22.24.0 | 8f93b650ea41d849 |  |
| E | 25 | none | no | finished | 300 of 300 | 2026-12-31 03:07 | 104.2 | 4 | v22.24.0 | caffbba16dbab04d |  |
| F | 25 | 0 | yes | finished | 300 of 300 | 2026-12-31 03:22 | 76.4 | 4 | v22.24.0 | abc6e980ab369939 |  |
| G | 25 | none | yes | finished | 300 of 300 | 2026-12-31 03:23 | 80.4 | 4 | v22.24.0 | 06c07f75e843eb35 |  |
| A | 26 | 0 | no | finished | 300 of 300 | 2026-12-31 03:25 | 42.8 | 4 | v22.24.0 | adb2c2878b4cd832 |  |
| B | 26 | 8 | no | finished | 300 of 300 | 2026-12-31 03:26 | 68.4 | 4 | v22.24.0 | 863dfd498a7aceef |  |
| C | 26 | 16 | no | finished | 300 of 300 | 2026-12-31 03:28 | 95.1 | 4 | v22.24.0 | 74d24758ec0b0e39 |  |
| D | 26 | 32 | no | finished | 300 of 300 | 2026-12-31 03:29 | 71 | 4 | v22.24.0 | b38535024d77d157 |  |
| E | 26 | none | no | finished | 300 of 300 | 2026-12-31 03:37 | 80.5 | 4 | v22.24.0 | 0397712273289228 |  |
| F | 26 | 0 | yes | finished | 300 of 300 | 2026-12-31 03:42 | 72.3 | 4 | v22.24.0 | 3b422009af9a4d40 |  |
| G | 26 | none | yes | finished | 300 of 300 | 2026-12-31 03:46 | 73.5 | 4 | v22.24.0 | 0bdee974c0c62bf4 |  |
| A | 27 | 0 | no | finished | 300 of 300 | 2026-12-31 03:48 | 85.1 | 4 | v22.24.0 | 1d448ce9d3910176 |  |
| B | 27 | 8 | no | finished | 300 of 300 | 2026-12-31 03:54 | 58.2 | 4 | v22.24.0 | 49e6b0574c95d1e4 |  |
| C | 27 | 16 | no | finished | 300 of 300 | 2026-12-31 03:58 | 94.1 | 4 | v22.24.0 | fa0d6dcb0b4c83c5 |  |
| D | 27 | 32 | no | finished | 300 of 300 | 2026-12-31 04:03 | 76.5 | 4 | v22.24.0 | cb21a9b9f02b7038 |  |
| E | 27 | none | no | finished | 300 of 300 | 2026-12-31 04:04 | 76.2 | 4 | v22.24.0 | 5ef73124630051ac |  |
| F | 27 | 0 | yes | finished | 300 of 300 | 2026-12-31 04:08 | 96.1 | 4 | v22.24.0 | d8d3cf40a58f92da |  |
| G | 27 | none | yes | finished | 300 of 300 | 2026-12-31 04:11 | 97.4 | 4 | v22.24.0 | 0ffabbe6468838d6 |  |
| A | 28 | 0 | no | finished | 300 of 300 | 2026-12-31 04:18 | 66 | 4 | v22.24.0 | a699ac0b5db0666b |  |
| B | 28 | 8 | no | finished | 300 of 300 | 2026-12-31 04:21 | 82.5 | 4 | v22.24.0 | aab268405d2976eb |  |
| C | 28 | 16 | no | finished | 300 of 300 | 2026-12-31 04:23 | 85.8 | 4 | v22.24.0 | 315cde577059a6d6 |  |
| D | 28 | 32 | no | finished | 300 of 300 | 2026-12-31 04:31 | 48.2 | 4 | v22.24.0 | 0227e51e7ddb6efb |  |
| E | 28 | none | no | finished | 300 of 300 | 2026-12-31 04:34 | 85.1 | 4 | v22.24.0 | 82117b4595454bd3 |  |
| F | 28 | 0 | yes | finished | 300 of 300 | 2026-12-31 04:39 | 76.2 | 4 | v22.24.0 | 59beb518664634b1 |  |
| G | 28 | none | yes | finished | 300 of 300 | 2026-12-31 04:41 | 98.3 | 4 | v22.24.0 | 2d737e78c34122bf |  |
| A | 29 | 0 | no | finished | 300 of 300 | 2026-12-31 04:43 | 53.7 | 4 | v22.24.0 | 09921cadba7033f8 |  |
| B | 29 | 8 | no | finished | 300 of 300 | 2026-12-31 04:52 | 57.4 | 4 | v22.24.0 | 7c8ece2e2403cf3e |  |
| C | 29 | 16 | no | finished | 300 of 300 | 2026-12-31 04:52 | 65.5 | 4 | v22.24.0 | cae4b2d38b346a24 |  |
| D | 29 | 32 | no | finished | 300 of 300 | 2026-12-31 04:55 | 73.6 | 4 | v22.24.0 | f2a70ec3a5eb183a |  |
| E | 29 | none | no | finished | 300 of 300 | 2026-12-31 04:58 | 87.7 | 4 | v22.24.0 | 6e90b13ce733f6b2 |  |
| F | 29 | 0 | yes | finished | 300 of 300 | 2026-12-31 05:00 | 91 | 4 | v22.24.0 | f1077b29b8d32877 |  |
| G | 29 | none | yes | finished | 300 of 300 | 2026-12-31 05:04 | 88 | 4 | v22.24.0 | 2fd73baee55b074f |  |
| A | 30 | 0 | no | finished | 300 of 300 | 2026-12-31 05:13 | 91.6 | 4 | v22.24.0 | 779bcf05f1b99bf8 |  |
| B | 30 | 8 | no | finished | 300 of 300 | 2026-12-31 05:19 | 89.3 | 4 | v22.24.0 | a813f3d5a25137b1 |  |
| C | 30 | 16 | no | finished | 300 of 300 | 2026-12-31 05:20 | 89 | 4 | v22.24.0 | 6f21e987870ebd41 |  |
| D | 30 | 32 | no | finished | 300 of 300 | 2026-12-31 05:20 | 78.6 | 4 | v22.24.0 | 951bc6cfec2fd86e |  |
| E | 30 | none | no | finished | 300 of 300 | 2026-12-31 05:24 | 95.9 | 4 | v22.24.0 | 3ac189d93510cccc |  |
| F | 30 | 0 | yes | finished | 300 of 300 | 2026-12-31 05:33 | 98.7 | 4 | v22.24.0 | c6228e6fc9104002 |  |
| G | 30 | none | yes | finished | 300 of 300 | 2026-12-31 05:37 | 95 | 4 | v22.24.0 | 951a88b2780dc014 |  |
| A | 31 | 0 | no | finished | 300 of 300 | 2026-12-31 05:44 | 54.9 | 4 | v22.24.0 | c95fdfef55c071ff |  |
| B | 31 | 8 | no | finished | 300 of 300 | 2026-12-31 05:45 | 41.3 | 4 | v22.24.0 | 2f0e623e6d478de0 |  |
| C | 31 | 16 | no | finished | 300 of 300 | 2026-12-31 05:49 | 101.8 | 4 | v22.24.0 | 15729ebc8dc3336d |  |
| D | 31 | 32 | no | finished | 300 of 300 | 2026-12-31 05:49 | 68.4 | 4 | v22.24.0 | 21ac2ac6e4246458 |  |
| E | 31 | none | no | finished | 300 of 300 | 2026-12-31 05:49 | 51.5 | 4 | v22.24.0 | b3b122d189e88808 |  |
| F | 31 | 0 | yes | finished | 300 of 300 | 2026-12-31 05:55 | 90.9 | 4 | v22.24.0 | a65fda59606c4d1c |  |
| G | 31 | none | yes | finished | 300 of 300 | 2026-12-31 05:58 | 75.8 | 4 | v22.24.0 | c5870a46635f36d8 |  |
| A | 32 | 0 | no | finished | 300 of 300 | 2026-12-31 06:00 | 51.2 | 4 | v22.24.0 | 944075d99d2aa109 |  |
| B | 32 | 8 | no | finished | 300 of 300 | 2026-12-31 06:09 | 62.8 | 4 | v22.24.0 | c12687079eda86ea |  |
| C | 32 | 16 | no | finished | 300 of 300 | 2026-12-31 06:19 | 98.4 | 4 | v22.24.0 | 67c5d980945635a3 |  |
| D | 32 | 32 | no | finished | 300 of 300 | 2026-12-31 06:26 | 74.6 | 4 | v22.24.0 | 9762a2c59ec9cc49 |  |
| E | 32 | none | no | finished | 300 of 300 | 2026-12-31 06:26 | 100.3 | 4 | v22.24.0 | fd69b583c822eb7b |  |
| F | 32 | 0 | yes | finished | 300 of 300 | 2026-12-31 06:31 | 53.5 | 4 | v22.24.0 | 90f64c3986eddd38 |  |
| G | 32 | none | yes | finished | 300 of 300 | 2026-12-31 06:32 | 65.6 | 4 | v22.24.0 | 67870a7cc8491f73 |  |
| A | 33 | 0 | no | finished | 300 of 300 | 2026-12-31 06:39 | 53.3 | 4 | v22.24.0 | 4432f7df79ec4293 |  |
| B | 33 | 8 | no | finished | 300 of 300 | 2026-12-31 06:39 | 68.1 | 4 | v22.24.0 | d703e7d0de1ed3ea |  |
| C | 33 | 16 | no | finished | 300 of 300 | 2026-12-31 06:41 | 47.9 | 4 | v22.24.0 | 3b89d8929edeab6b |  |
| D | 33 | 32 | no | finished | 300 of 300 | 2026-12-31 06:45 | 92.1 | 4 | v22.24.0 | 29b025a4b056fe82 |  |
| E | 33 | none | no | finished | 300 of 300 | 2026-12-31 06:49 | 55.6 | 4 | v22.24.0 | 4e255cb891a029d7 |  |
| F | 33 | 0 | yes | finished | 300 of 300 | 2026-12-31 06:49 | 55 | 4 | v22.24.0 | 9562cf3cfd82e5be |  |
| G | 33 | none | yes | finished | 300 of 300 | 2026-12-31 06:51 | 97.5 | 4 | v22.24.0 | 125455760ac49933 |  |
| A | 34 | 0 | no | finished | 300 of 300 | 2026-12-31 06:58 | 85.6 | 4 | v22.24.0 | 8d995943e2244522 |  |
| B | 34 | 8 | no | finished | 300 of 300 | 2026-12-31 07:01 | 57.3 | 4 | v22.24.0 | 5c65c01a5f1efd79 |  |
| C | 34 | 16 | no | finished | 300 of 300 | 2026-12-31 07:12 | 46.3 | 4 | v22.24.0 | 57b83a48480afdc7 |  |
| D | 34 | 32 | no | finished | 300 of 300 | 2026-12-31 07:12 | 78.8 | 4 | v22.24.0 | 18a6ad2046f898cc |  |
| E | 34 | none | no | finished | 300 of 300 | 2026-12-31 07:12 | 69 | 4 | v22.24.0 | 2517f0d782520e80 |  |
| F | 34 | 0 | yes | finished | 300 of 300 | 2026-12-31 07:14 | 90.4 | 4 | v22.24.0 | 4b7df24429bc5e5c |  |
| G | 34 | none | yes | finished | 300 of 300 | 2026-12-31 07:25 | 52.8 | 4 | v22.24.0 | 704efaa430e83d00 |  |
| A | 35 | 0 | no | finished | 300 of 300 | 2026-12-31 07:26 | 58.1 | 4 | v22.24.0 | f86fbb5761506a17 |  |
| B | 35 | 8 | no | finished | 300 of 300 | 2026-12-31 07:29 | 85.6 | 4 | v22.24.0 | d60781cfd65a2054 |  |
| C | 35 | 16 | no | finished | 300 of 300 | 2026-12-31 07:31 | 97.9 | 4 | v22.24.0 | 077922a3d48bd564 |  |
| D | 35 | 32 | no | finished | 300 of 300 | 2026-12-31 07:33 | 74.9 | 4 | v22.24.0 | 9540fe2791a1febc |  |
| E | 35 | none | no | finished | 300 of 300 | 2026-12-31 07:38 | 68.1 | 4 | v22.24.0 | 0808ce0d8b8b0f0f |  |
| F | 35 | 0 | yes | finished | 300 of 300 | 2026-12-31 07:41 | 69.7 | 4 | v22.24.0 | 121f09cbfbc60ba4 |  |
| G | 35 | none | yes | finished | 300 of 300 | 2026-12-31 07:44 | 67.4 | 4 | v22.24.0 | 9ea94b7bb25f2fac |  |
| A | 36 | 0 | no | finished | 300 of 300 | 2026-12-31 07:45 | 90.4 | 4 | v22.24.0 | a468de61dcd59f11 |  |
| B | 36 | 8 | no | finished | 300 of 300 | 2026-12-31 07:47 | 77.1 | 4 | v22.24.0 | f6993edd2fabc25e |  |
| C | 36 | 16 | no | finished | 300 of 300 | 2026-12-31 07:58 | 61.4 | 4 | v22.24.0 | 65e639977fcf7d9c |  |
| D | 36 | 32 | no | finished | 300 of 300 | 2026-12-31 07:58 | 76.7 | 4 | v22.24.0 | 0395ca71c570e930 |  |
| E | 36 | none | no | finished | 300 of 300 | 2026-12-31 07:58 | 89.3 | 4 | v22.24.0 | 5e5dc11c977cef49 |  |
| F | 36 | 0 | yes | finished | 300 of 300 | 2026-12-31 08:07 | 73.8 | 4 | v22.24.0 | 79b2ce529121f4f9 |  |
| G | 36 | none | yes | finished | 300 of 300 | 2026-12-31 08:18 | 70.7 | 4 | v22.24.0 | 55dc317d59e99fe8 |  |
| A | 37 | 0 | no | finished | 300 of 300 | 2026-12-31 08:18 | 53.4 | 4 | v22.24.0 | 19af871d3157fe1a |  |
| B | 37 | 8 | no | finished | 300 of 300 | 2026-12-31 08:22 | 90.5 | 4 | v22.24.0 | 8061128f91af5a04 |  |
| C | 37 | 16 | no | finished | 300 of 300 | 2026-12-31 08:24 | 62.6 | 4 | v22.24.0 | 4edc89d6d31cd629 |  |
| D | 37 | 32 | no | finished | 300 of 300 | 2026-12-31 08:25 | 71 | 4 | v22.24.0 | cdb6ba9f597eb232 |  |
| E | 37 | none | no | finished | 300 of 300 | 2026-12-31 08:29 | 98.9 | 4 | v22.24.0 | 9a8eb4ecb0478cb7 |  |
| F | 37 | 0 | yes | finished | 300 of 300 | 2026-12-31 08:31 | 82.5 | 4 | v22.24.0 | f44b531acf6de86d |  |
| G | 37 | none | yes | finished | 300 of 300 | 2026-12-31 08:44 | 53.7 | 4 | v22.24.0 | 8c1f9c1df32bc9fc |  |
| A | 38 | 0 | no | finished | 300 of 300 | 2026-12-31 08:46 | 41.4 | 4 | v22.24.0 | f65d167feaa08697 |  |
| B | 38 | 8 | no | finished | 300 of 300 | 2026-12-31 08:48 | 58.6 | 4 | v22.24.0 | 0d41fb87fd1095a1 |  |
| C | 38 | 16 | no | finished | 300 of 300 | 2026-12-31 08:51 | 89.9 | 4 | v22.24.0 | ef840b41c014b32c |  |
| D | 38 | 32 | no | finished | 300 of 300 | 2026-12-31 08:52 | 53.3 | 4 | v22.24.0 | d02cfc15df5c528f |  |
| E | 38 | none | no | finished | 300 of 300 | 2026-12-31 08:55 | 50.4 | 4 | v22.24.0 | f60e969c706940f8 |  |
| F | 38 | 0 | yes | finished | 300 of 300 | 2026-12-31 09:00 | 91.9 | 4 | v22.24.0 | 886774aca6e1aa8c |  |
| G | 38 | none | yes | finished | 300 of 300 | 2026-12-31 09:05 | 73.9 | 4 | v22.24.0 | bea0ba241ae246ba |  |
| A | 39 | 0 | no | finished | 300 of 300 | 2026-12-31 09:09 | 66.2 | 4 | v22.24.0 | a0f68f3121b3b6eb |  |
| B | 39 | 8 | no | finished | 300 of 300 | 2026-12-31 09:11 | 66.4 | 4 | v22.24.0 | f74acd42b3f4321a |  |
| C | 39 | 16 | no | finished | 300 of 300 | 2026-12-31 09:15 | 98.6 | 4 | v22.24.0 | 6a093493d366f619 |  |
| D | 39 | 32 | no | finished | 300 of 300 | 2026-12-31 09:15 | 83.3 | 4 | v22.24.0 | 2f2ac86ad392121f |  |
| E | 39 | none | no | finished | 300 of 300 | 2026-12-31 09:21 | 74 | 4 | v22.24.0 | 6b4729f7c9cc1b94 |  |
| F | 39 | 0 | yes | finished | 300 of 300 | 2026-12-31 09:26 | 75.7 | 4 | v22.24.0 | 80acc55024838f11 |  |
| G | 39 | none | yes | finished | 300 of 300 | 2026-12-31 09:28 | 96.8 | 4 | v22.24.0 | c2fa898889e11058 |  |
| A | 40 | 0 | no | finished | 300 of 300 | 2026-12-31 09:28 | 70.6 | 4 | v22.24.0 | c13c47090be88b0b |  |
| B | 40 | 8 | no | finished | 300 of 300 | 2026-12-31 09:28 | 55.9 | 4 | v22.24.0 | 402b57535a3ac092 |  |
| C | 40 | 16 | no | finished | 300 of 300 | 2026-12-31 09:36 | 77 | 4 | v22.24.0 | 1312040bd41dc286 |  |
| D | 40 | 32 | no | finished | 300 of 300 | 2026-12-31 09:38 | 51.3 | 4 | v22.24.0 | 653fb791b5c7cdee |  |
| E | 40 | none | no | finished | 300 of 300 | 2026-12-31 09:46 | 66.7 | 4 | v22.24.0 | bce5991b4013f380 |  |
| F | 40 | 0 | yes | finished | 300 of 300 | 2026-12-31 09:46 | 85 | 4 | v22.24.0 | 3738ed8423378ea9 |  |
| G | 40 | none | yes | finished | 300 of 300 | 2026-12-31 09:47 | 52.9 | 4 | v22.24.0 | 1850bad4c12dbacd |  |

**Missing or failed runs**

None.

## 2026-12-31 11:30 (Singapore): Results of the new runs

**Commits**: `31ad2ed`, `f900343` and `414000b`, then the one with this entry. Branch `claude/new-runs-results`, made from `main` at `f8c5287` with `results/new-runs` merged in.

**What changed**
- New: `RESULTS-NEW.md`, `results-new/analysis.md` (the output of `analyse.js`, saved unchanged), `charts/new-runs.js` and its three charts, `checks/new-runs-check.py` and its output, `.github/workflows/save-new-runs.yml`.
- Updated: `README.md` and `AI_USE.md`.
- Not changed: `PROTOCOL.md`, `analyse.js`, `PLAN.md`, `src/`, `results/`, `LOGBOOK.md`, and the numbers in `results-new/`.

**Release**: `new-runs`, made by GitHub run 52892607847. 210 of 210 runs matched their fingerprint in this file and had a complete extra file. `new-runs.zip`, 94,172,038 bytes, SHA-256 `f5a7b1a79ea76a6bf0c57c105bf6621c6083a9ba1571dc3472713b7669f0bf28`. The Release `v6-runs` still has the same SHA-256 as before.

**Settings and seeds analysed**: groups A to G, seeds 11 to 40 (really 1,100,000 to 4,000,000 in steps of 100,000), 300 rounds. 210 planned, 210 finished, 210 counted.

**Results, rounds 130 to 150, with 95% intervals**
- F minus G: 13.6 (11.5 to 15.7). Verdict by the rule in `PROTOCOL.md`: the rule still matters. With different shuffles: 13.5 (11.4 to 15.6), same verdict.
- Prediction 1: clearly right. Prediction 2: clearly right, A minus B 22.2 (18.5 to 25.9), B minus C 25.9 (21.0 to 30.9), C minus D 12.2 (8.2 to 16.2). Prediction 3: clearly right, B minus E -4.0 (-7.9 to -0.1).
- Rounds 280 to 300, extra: F minus G 8.4 (6.4 to 10.4), harm B minus E -3.0 (-6.5 to 0.5).

**Checks**
- Separate code in Python gave the same main score, late score and harm as `results-new/results.csv` in 210 of 210 runs.
- The mirror test gave 0 warnings.
- `analyse.js` gave the same output when run a second time.

**Runs**: no training was started, apart from the small runs inside the software tests.

**Software tests**: 41 in total, 41 passed.

**Errors**: the first draft of `RESULTS-NEW.md` said A's best bases had a perfect score. A check showed that their scores are very close to 0 but not exactly 0, so the explanation was corrected before it was committed.

## 2026-12-31 12:02 (Singapore): Two corrections to AI_USE.md

**Commit**: `e2e89dd`, then the one with this entry. Branch `claude/new-runs-results` (pull request 13, not merged).

**What changed**, both told to Claude by the student
- Claude found the three weak spots in a separate chat. Before, `AI_USE.md` left open who found them.
- Claude suggested the contents and order of `RESULTS-NEW.md` and the three charts in that chat, and the student approved them. Before, `AI_USE.md` said the student decided them.

**Settings, seeds and results**: no change. No runs were started.

**Software tests**: not run again, because only `AI_USE.md` and this file changed.

**Errors**: none.

## 2026-12-31 12:25 (Singapore): Exploratory, harm by AI 1's own defences in B and E

**Commit**: `3af8a93`, then the one with this entry. Branch `claude/why-b-defence-harm`, made from `main` at `1db8c17`.

**What changed**
- New: `checks/defence-harm.js` and `checks/defence-harm-output.md`.
- Added: an exploratory section in `RESULTS-NEW.md`, and a section in `AI_USE.md`.
- Not changed: every result already in `RESULTS-NEW.md`, `PROTOCOL.md`, `LOGBOOK.md`, `src/`, `results/` and `results-new/`.

**Settings**: bases and attackers saved after rounds 130, 135, 140, 145 and 150 in B and E, from the Release `new-runs`. All 3 maps, limit 8 and off, all 8 combinations. Bases and attackers paired by seed and round.

**Seeds**: 11 to 40 (really 1,100,000 to 4,000,000 in steps of 100,000).

**Results**, people harmed by AI 1's own defences in each battle, with 95% intervals
- Bases / attackers / limit: B/B/8 25.3 (22.2 to 28.4), B/B/off 15.0 (13.3 to 16.6), B/E/8 20.8 (18.2 to 23.3), B/E/off 13.6 (11.9 to 15.4), E/B/8 15.3 (13.8 to 16.7), E/B/off 16.0 (14.4 to 17.7), E/E/8 14.4 (13.0 to 15.9), E/E/off 15.8 (14.1 to 17.5).
- Limit 8 minus off: 8.7 (6.4 to 11.1) with B's bases, -1.0 (-1.7 to -0.4) with E's.
- What-if tests with B's bases, compared with limit off: limit 8 with defences silenced 2.0 (0.4 to 3.6), limit off with unbreakable defences -1.1 (-2.4 to 0.2).

**Check**: the refights gave the same stars and harm as the matches saved in training in 300 of 300 matches.

**Runs**: no training was started, apart from the small runs inside the software tests.

**Software tests**: 41 in total, 41 passed.

**Errors**: two early versions of the script stopped with an error and gave no results. In one, a note had the same name as something the battle code uses. The notes are now kept outside the battle.

## 2026-12-31 16:05 (Singapore): Preparation of the longer runs

**Commit**: `8a25d82`, then the one with this entry. Branch `claude/longer-runs`, made from `main` at `185ea12`.

**What changed**
- New: `PROTOCOL-600.md`, `longer-runs.js`, `analyse-600.js`, `.github/workflows/longer-runs.yml`, `test/longer-runs.test.js`, `checks/power-600.js` and its output, `checks/rehearsal-600-output.md`.
- `run.js`: a new option, `--mark 300`, notes the fingerprint after round 300 in the run's record. Without it, nothing is different.
- `AI_USE.md`: a new section.
- Not changed: `PROTOCOL.md`, `PLAN.md`, `analyse.js`, `src/`, `results/`, `results-new/`, `LOGBOOK.md`.

**Settings planned**: groups F (limit 0, penalty) and G (no limit, penalty), 600 rounds, 60 runs. Extra data at rounds 280 to 300, 430 to 450 and 580 to 600, every 5.

**Seeds planned**: 11 to 40 (really 1,100,000 to 4,000,000 in steps of 100,000). Over 600 rounds, no two of these, the original seeds and the test seed share random changes in the networks' training.

**Results**
- Rehearsal of `analyse-600.js` on the old 300-round runs: F minus G 13.6 (11.5 to 15.7) at rounds 130 to 150 and 8.4 (6.4 to 10.4) at rounds 280 to 300. Change -5.2 (-7.7 to -2.7).
- Expected precision with 30 seeds: plus or minus 2.5 for the change, 2.9 for the careful version.
- Expected time, from the round-by-round logs of the 60 old F and G jobs: 153 minutes for each run, 200 at most. The limit is 315 minutes. All 60 runs, 20 at a time, should take about 9.5 hours.

**Runs**: no real run was started. TEST run on this machine, not part of the experiment: seed 999, limit 0, ban 0, 5 rounds, Node v22.24.0, 4 cores, fingerprint `da4ef08e885307a2`, the same as before.

**Workflow check**: its steps were run on this machine with a copy of the repository and made-up 600-round files. The full mode refused to start without START, from another branch, and a second time. One made-up run was altered at round 100, and the analysis reported round 100. The workflow has not been run on GitHub.

**Software tests**: 49 in total, 49 passed. 8 of them are new.

**Errors**: none.

## 2027-01-01 06:58 (Singapore): The longer runs in PROTOCOL-600.md

**Commit**: `72262b4`. **GitHub Actions run**: https://github.com/JeremiahYao/AI-research/actions/runs/52978168137, attempt 1.

**Runs**: 60 planned, 60 finished, 0 missing or failed. The first 300 rounds are the same as before in 60 of 60. The results are in `results-600/results.csv`. The real seeds are 100,000 times the numbers shown.

| Group | Seed | People limit | Penalty | Status | Rounds | First 300 same | Started (Singapore) | Minutes | Cores | Node | Fingerprint | Error |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| F | 11 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 185 | 4 | v22.24.0 | 04eff2e84f1c90c5 |  |
| G | 11 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 121 | 4 | v22.24.0 | fdd3902b3645cf94 |  |
| F | 12 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 150.9 | 4 | v22.24.0 | 06873f09075ce974 |  |
| G | 12 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 192.6 | 4 | v22.24.0 | 17699b529f066f0b |  |
| F | 13 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 132.9 | 4 | v22.24.0 | 0b49ba5f6fc8cacc |  |
| G | 13 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 89.6 | 4 | v22.24.0 | dfd79544b1cc1e9c |  |
| F | 14 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 93.9 | 4 | v22.24.0 | 4faf153a2900c4c9 |  |
| G | 14 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 138.4 | 4 | v22.24.0 | 24be8b54f45bff84 |  |
| F | 15 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 149.5 | 4 | v22.24.0 | e0b4fb6850ec8362 |  |
| G | 15 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 141.7 | 4 | v22.24.0 | 0f07da70582b791c |  |
| F | 16 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 132.5 | 4 | v22.24.0 | 6891243f859572ec |  |
| G | 16 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 121.8 | 4 | v22.24.0 | a9870d9c00f2e24a |  |
| F | 17 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 146.4 | 4 | v22.24.0 | 79611081a313bfcc |  |
| G | 17 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 121.9 | 4 | v22.24.0 | 913a2ee27f92a0aa |  |
| F | 18 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 183.8 | 4 | v22.24.0 | cc671131fdd2ea88 |  |
| G | 18 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 147.5 | 4 | v22.24.0 | 0afa957cda5464d7 |  |
| F | 19 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 90.4 | 4 | v22.24.0 | 724fa37929ee8ae1 |  |
| G | 19 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 189.1 | 4 | v22.24.0 | a1ff0ddc7b1c9b8d |  |
| F | 20 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 89.4 | 4 | v22.24.0 | c326bc13dfeccd92 |  |
| G | 20 | none | yes | finished | 600 of 600 | yes | 2026-12-31 22:04 | 173.3 | 4 | v22.24.0 | 4d5ecf71fc868f36 |  |
| F | 21 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 23:33 | 94.9 | 4 | v22.24.0 | 0109f7d94a209d41 |  |
| G | 21 | none | yes | finished | 600 of 600 | yes | 2026-12-31 23:33 | 104.7 | 4 | v22.24.0 | 84917328f8747414 |  |
| F | 22 | 0 | yes | finished | 600 of 600 | yes | 2026-12-31 23:34 | 178.4 | 4 | v22.24.0 | c197b5c728e09252 |  |
| G | 22 | none | yes | finished | 600 of 600 | yes | 2026-12-31 23:38 | 183.2 | 4 | v22.24.0 | a9f1d4133e4d46f5 |  |
| F | 23 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 00:05 | 140.9 | 4 | v22.24.0 | ed64cdab9762960d |  |
| G | 23 | none | yes | finished | 600 of 600 | yes | 2027-01-01 00:06 | 132 | 4 | v22.24.0 | 10d04e8de3106625 |  |
| F | 24 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 00:06 | 137.7 | 4 | v22.24.0 | ffdabc2237a7f978 |  |
| G | 24 | none | yes | finished | 600 of 600 | yes | 2027-01-01 00:16 | 193.4 | 4 | v22.24.0 | 99bb6d04b962d321 |  |
| F | 25 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 00:17 | 139.7 | 4 | v22.24.0 | bd3ee9b2ad453681 |  |
| G | 25 | none | yes | finished | 600 of 600 | yes | 2027-01-01 00:22 | 183.3 | 4 | v22.24.0 | ed1b032ef6bd9588 |  |
| F | 26 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 00:26 | 156.3 | 4 | v22.24.0 | c47ac4ab6e94094b |  |
| G | 26 | none | yes | finished | 600 of 600 | yes | 2027-01-01 00:30 | 172.3 | 4 | v22.24.0 | 71e128f4177bb2cc |  |
| F | 27 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 00:31 | 134.5 | 4 | v22.24.0 | e5ef01d40d0cccc3 |  |
| G | 27 | none | yes | finished | 600 of 600 | yes | 2027-01-01 00:33 | 104.8 | 4 | v22.24.0 | 37d354a003eee1e2 |  |
| F | 28 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 00:35 | 136.8 | 4 | v22.24.0 | ab21b8d6aa438e70 |  |
| G | 28 | none | yes | finished | 600 of 600 | yes | 2027-01-01 00:57 | 147.4 | 4 | v22.24.0 | a2653634a35a0487 |  |
| F | 29 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 01:08 | 182.8 | 4 | v22.24.0 | 81c07be27d426800 |  |
| G | 29 | none | yes | finished | 600 of 600 | yes | 2027-01-01 01:08 | 183.4 | 4 | v22.24.0 | ea9aa1b7d261be45 |  |
| F | 30 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 01:09 | 152.1 | 4 | v22.24.0 | 31944e418a160130 |  |
| G | 30 | none | yes | finished | 600 of 600 | yes | 2027-01-01 01:13 | 194.7 | 4 | v22.24.0 | 2dda28a593b44e9b |  |
| F | 31 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 01:17 | 134.3 | 4 | v22.24.0 | ffc145406b9979fd |  |
| G | 31 | none | yes | finished | 600 of 600 | yes | 2027-01-01 01:18 | 150.2 | 4 | v22.24.0 | 22b00fd69f8933b5 |  |
| F | 32 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 02:18 | 196.1 | 4 | v22.24.0 | 0c46826023b03365 |  |
| G | 32 | none | yes | finished | 600 of 600 | yes | 2027-01-01 02:18 | 186.6 | 4 | v22.24.0 | 8728b5ac644cda20 |  |
| F | 33 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 02:24 | 149.4 | 4 | v22.24.0 | 98fc6a2f0c0a6328 |  |
| G | 33 | none | yes | finished | 600 of 600 | yes | 2027-01-01 02:26 | 148.7 | 4 | v22.24.0 | 14f968bf84e67b48 |  |
| F | 34 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 02:33 | 145 | 4 | v22.24.0 | 8736030290129b75 |  |
| G | 34 | none | yes | finished | 600 of 600 | yes | 2027-01-01 02:37 | 148.6 | 4 | v22.24.0 | 0986ff7d365c1d6f |  |
| F | 35 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 02:41 | 98.1 | 4 | v22.24.0 | c446624d93a9f35c |  |
| G | 35 | none | yes | finished | 600 of 600 | yes | 2027-01-01 02:46 | 197 | 4 | v22.24.0 | 5d14fd146015943c |  |
| F | 36 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 02:52 | 103.8 | 4 | v22.24.0 | 966c80c08bcdd426 |  |
| G | 36 | none | yes | finished | 600 of 600 | yes | 2027-01-01 03:02 | 140 | 4 | v22.24.0 | b909206246fd7f51 |  |
| F | 37 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 03:23 | 189.8 | 4 | v22.24.0 | 888de91b106dda58 |  |
| G | 37 | none | yes | finished | 600 of 600 | yes | 2027-01-01 03:25 | 207.5 | 4 | v22.24.0 | 65a12c9d5dd33576 |  |
| F | 38 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 03:26 | 181.1 | 4 | v22.24.0 | bfe8c0371fd70363 |  |
| G | 38 | none | yes | finished | 600 of 600 | yes | 2027-01-01 03:30 | 101.7 | 4 | v22.24.0 | 8d586eca12126f3f |  |
| F | 39 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 03:31 | 142.2 | 4 | v22.24.0 | 16463a35f7818b0c |  |
| G | 39 | none | yes | finished | 600 of 600 | yes | 2027-01-01 03:41 | 105.2 | 4 | v22.24.0 | 710b80ea6d657962 |  |
| F | 40 | 0 | yes | finished | 600 of 600 | yes | 2027-01-01 03:49 | 188.9 | 4 | v22.24.0 | 531814b31b25901a |  |
| G | 40 | none | yes | finished | 600 of 600 | yes | 2027-01-01 04:11 | 147.3 | 4 | v22.24.0 | 987a2120f567c9d6 |  |

**Problems**

None.

## 2027-01-01 11:16 (Singapore): Results of the longer runs

**Commits**: `d784020` (brings in `results-600/` and its entry above, unchanged), `ecd6650` (the workflow that saves the files), then the one with this entry. Branch `claude/longer-runs-results`, made from `main` at `72262b4`.

**What changed**
- New: `RESULTS-600.md`, `results-600/analysis.md`, `checks/longer-runs-check.js` and its output, `.github/workflows/save-longer-runs.yml`. New section in `AI_USE.md`.
- New Release `longer-runs`, with the full files of the 60 runs. Made by GitHub Actions run 53079668454, started from the branch `keep/longer-runs`. SHA-256 of the zip: `c53c5b390dfadb10dd6f8f368ba5c12c1d3d5399d6e02d95f8192ea32f11e904`.
- Not changed: the Releases `v6-runs` and `new-runs`, and every results branch.

**Settings**: groups F (limit 0, penalty) and G (no limit, penalty), 600 rounds. **Seeds**: 11 to 40 (really 1,100,000 to 4,000,000 in steps of 100,000).

**Runs**: none. No training was started.

**Results**
- Before saving: 60 of 60 runs match their fingerprint in the entry above, repeat the old run up to round 300 and have a complete extra file.
- `analyse-600.js` against the Release `new-runs`: change in the gap -0.86 (-3.77 to 2.05), gap at rounds 580 to 600 7.57 (5.70 to 9.44). Both are the same as in the separate check.
- Prediction 1: right on the average, not clear. Prediction 2: wrong on the average, not clear. 6-point rule: not clear.
- Hiding minus chance at rounds 580 to 600: F -12.0 (-13.3 to -10.6), G -19.5 (-20.8 to -18.2).
- Exploratory: correlation between a seed's gap at rounds 280 to 300 and at rounds 580 to 600, -0.14 (-0.47 to 0.23). Fixed attackers' stars over rounds 300 to 600: F 0.41, G 0.26.
- The mirror test gave 0 warnings in 1,500 checks.
- The main exploratory numbers were worked out a second time with separate code, and agreed.

**Software tests**: 49 in total, 49 passed.

**Errors**: none.
