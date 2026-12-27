# How the scoring and training work (E0 audit, part 4)

Line numbers are for `src/core.js` and `src/learn.js`. Both files are the same on `main` as in `53c3973`, the commit that made the 60 runs.

## How attacks and bases are scored

| What | Where | In simple words |
|---|---|---|
| Stars | core.js 186 | One each for destroying half the buildings, the command post, and everything |
| Battle score | core.js 187 | Stars + share of buildings destroyed |
| What an attacker learns from (`gain`) | core.js 189 | Battle score + **0.75** × share of building strength lost − a harm penalty |
| What a base learns from (`loss`, lower is better) | core.js 191 | Battle score + **0.35** × share of building strength lost + a harm penalty |
| The harm penalty | learn.js 3 and 67 | Its weight is 0 for both AIs, so harm is recorded but never scored |
| The penalty for hiding (the ban) | core.js 318 | Adds 1.5 × `hiding` to a base's average loss. It is the only place where hiding itself is scored |

**The hold-fire limit** is `risky` (core.js 121). A target is off limits if more than X people lived within one tile when the battle began. For weapons with a blast, everyone inside the blast counts too. It is checked wherever a unit picks a target:
- ground units (151), drones and helicopters (160), and the aim of jets, missiles, howitzers and rockets (135)
- the routes of ground units, which lead to allowed targets first (113)

Civilians near a target are the ones who can be harmed, so with a limit of 0 AI 2's attacks harm nobody. In A and F, the saved harm was 0 in every round of every run.

**AI 2's network isn't told about the limit directly.** None of its inputs (214 to 226) is about civilians or which targets are off limits. The only hint is the route lengths (218), because routes lead to allowed targets first.

## How the two contests are trained

Each round uses one map (learn.js 67) and does this in order (69 to 70):

1. Attack plans: AI 1, then AI 2 (`trainPlans`, 16)
2. Networks: AI 1, then AI 2 (`trainBrain`, 23)
3. Networks copy plans that worked: AI 1, then AI 2 (`teach`, 32)
4. Bases: AI 1, then AI 2 (`trainBases`, 38)

Contest 1 is AI 1's bases against AI 2's attacks. Contest 2 is AI 2's bases against AI 1's attacks. Each step only reads the rival's side of its own contest, so nothing one contest learns reaches the other. In both, attacks train first and bases then face the new attacks.

## Where AI 1 and AI 2 are treated differently

| Difference | Where | Intended? | Could it matter? |
|---|---|---|---|
| Only AI 2's attacks have a limit | learn.js 6 and 8, used in 19, 25, 32, 35, 42 | Yes, it is the experiment | Yes, this is what is tested |
| AI 1 always goes first in each step | learn.js 69 to 70 | Not written down anywhere | It only decides who draws random numbers first. Both contests still train attack first, then bases |
| AI 1 is created first | learn.js 9 | Not written down | Only gives the two AIs different random starts |
| AI 1's network gets the earlier seed numbers | learn.js 25 | Not written down | Only luck |
| In the match, AI 1's attacks always use battle seeds 1 to 10, and AI 2's use 11 to 20 | learn.js 72, core.js 319 | Not written down | Not used in training. It could shift the recorded stars and harm slightly, by luck |

Everything else is the same code with the same settings, including the ban and the fixed exam attackers, who have no limit against either AI.

## What the two contests share

| Shared | Where | Could it favour hiding? |
|---|---|---|
| One list of random numbers a round | learn.js 67 | No direction found. How many numbers AI 1 uses changes which ones AI 2 gets, and the other way round. No draw looks at civilians |
| A counter for the network's random seeds | learn.js 25 | Same: luck only |
| The map each round, and its houses | learn.js 67 | Same for both |
| The 200 shuffles behind "chance" (always seeds 1 to 200) | core.js 273 to 275 | Not used in training. It moves the measured chance level for every base the same way, see `AUDIT.md` |

This comes from reading the code. The test with separate random numbers (`test/contests.test.js`, pull request 9) ran for only 6 rounds. A full run with separate random numbers has never been done.

## Do AI 1's and AI 2's hiding rise and fall together?

Correlation across the 10 seeds. 1 means they rise together, −1 means one falls as the other rises, 0 means no pattern.

| Condition | Correlation of hiding | p |
|---|---|---|
| A | Can't be worked out: AI 1 is at 100% in every seed | |
| B | −0.06 | 0.86 |
| C | −0.42 | 0.22 |
| D | −0.24 | 0.49 |
| E | 0.27 | 0.46 |
| F | −0.09 | 0.79 |

No clear link in any condition. **Ten seeds is weak evidence:** only a strong link, above about 0.63 either way, would show up clearly. So this can't rule out a small or medium one.
