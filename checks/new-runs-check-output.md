# Check of the new runs, with separate code

Made by `checks/new-runs-check.py`. Everything here is exploratory.

## Checks

- Right seed, limit, penalty and 300 rounds: 210 of 210
- Same main score, late score and harm as `results-new/results.csv`: 210 of 210
- Warnings from the mirror test: 0
- Most people harmed by AI 2's attack in any match of A or F: 0

## Harm, B minus E

- Rounds 130 to 150: -4.0 (-7.9 to -0.1), above zero in 11 of 30
- By AI 2's attacks: -13.4 (-14.7 to -12.1), above zero in 0 of 30
- By AI 1's own defences: 9.4 (6.1 to 12.7), above zero in 29 of 30
- Rounds 280 to 300: -3.0 (-6.5 to 0.5), above zero in 13 of 30
- Permutation test with 100,000 random sign choices: p = 0.046
- With one seed left out, the interval includes 0 in 18 of 30 cases

## Other harm comparisons, rounds 130 to 150

- G minus E: -13.1 (-15.8 to -10.5), above zero in 1 of 30
- F minus G: -4.5 (-7.4 to -1.7), above zero in 9 of 30
- D minus E: 1.0 (-2.3 to 4.2), above zero in 16 of 30

## F minus G over time

- Change from rounds 130 to 150 to rounds 280 to 300: -5.2 (-7.7 to -2.7), above zero in 8 of 30

## Still changing at the end?

Average change in hiding minus chance from round 250 to round 300: A 0.0, B 2.6, C 2.8, D 0.8, E 1.7, F -0.9, G -0.0

## Did AI 1's best bases stop changing?

Runs where all 12 best bases were identical at every saved round from 130 to 300: A 30, B 0, C 0, D 0, E 0, F 0, G 0. In A, hiding and chance never changed again after round 20 to 120, depending on the seed.

A base's score is a running average of its losses, and a new base starts 0.08 worse. A base that AI 2 keeps failing to damage gets ever closer to 0, so a new base can't pass it. Maps, out of 90 (30 runs with 3 maps), where all 4 best bases had a score below 0.000001 at round 300: A 90, B 64, C 20, D 0, E 0, F 0, G 0

## Was AI 2 in F a good stand-in for G?

Hiding minus chance: AI 2 in F -18.1, AI 1 in G -18.1
