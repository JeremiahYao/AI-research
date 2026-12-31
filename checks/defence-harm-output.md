# Why do AI 1's own defences harm more people in B than in E?

Made by `checks/defence-harm.js`. Everything here is exploratory. No training.

Bases and attackers saved after rounds 130, 135, 140, 145, 150, all 3 maps, 30 seeds. Bases and attackers from the same seed and round are paired. Brackets show 95% intervals over the 30 seeds.

**Check:** the refights gave the same stars and harm as the matches saved in training in 300 of 300 matches.

## All 8 combinations

Fought like the matches in training: AI 2 attacks AI 1's best base five times with its best plan and five times with its network, and the better one counts. Harm is people a battle.

| Bases | Attackers | Limit | Harm by AI 1's own defences | Harm by AI 2's attacks | AI 2's stars | Battle length, seconds | Defences surviving | Defences surviving, % |
|---|---|---|---|---|---|---|---|---|
| B | B | 8 | 25.3 (22.2 to 28.4) | 2.4 (1.8 to 2.9) | 0.03 (0.02 to 0.05) | 56.7 (49.3 to 64.1) | 8.8 (8.5 to 9.1) | 83.7 (81.2 to 86.3) |
| B | B | off | 15.0 (13.3 to 16.6) | 62.5 (58.0 to 67.1) | 2.09 (1.94 to 2.23) | 49.5 (46.1 to 53.0) | 3.3 (2.7 to 3.8) | 23.7 (20.0 to 27.3) |
| B | E | 8 | 20.8 (18.2 to 23.3) | 2.3 (1.7 to 2.8) | 0.03 (0.01 to 0.05) | 63.0 (55.0 to 71.0) | 9.0 (8.6 to 9.4) | 85.1 (82.5 to 87.8) |
| B | E | off | 13.6 (11.9 to 15.4) | 62.6 (57.9 to 67.3) | 2.02 (1.87 to 2.17) | 47.6 (45.0 to 50.3) | 3.5 (2.9 to 4.1) | 26.2 (21.7 to 30.6) |
| E | B | 8 | 15.3 (13.8 to 16.7) | 6.7 (6.2 to 7.1) | 0.57 (0.47 to 0.67) | 48.4 (45.4 to 51.4) | 8.4 (8.0 to 8.7) | 57.0 (54.7 to 59.2) |
| E | B | off | 16.0 (14.4 to 17.7) | 16.0 (14.7 to 17.3) | 0.75 (0.63 to 0.87) | 48.4 (45.3 to 51.6) | 7.7 (7.2 to 8.1) | 52.0 (49.1 to 54.9) |
| E | E | 8 | 14.4 (13.0 to 15.9) | 6.3 (5.7 to 6.9) | 0.49 (0.42 to 0.57) | 43.0 (39.6 to 46.5) | 8.6 (8.3 to 8.9) | 58.7 (56.6 to 60.8) |
| E | E | off | 15.8 (14.1 to 17.5) | 16.7 (15.3 to 18.1) | 0.62 (0.54 to 0.70) | 43.1 (40.5 to 45.8) | 8.0 (7.7 to 8.3) | 54.4 (52.4 to 56.5) |

## Comparisons for harm

| Comparison | Harm by own defences | Harm by AI 2's attacks |
|---|---|---|
| B as trained minus E as trained | 9.5 (6.1 to 12.9) | -14.3 (-15.9 to -12.7) |
| Limit 8 minus off, with B's bases | 8.7 (6.4 to 11.1) | -60.3 (-65.0 to -55.5) |
| Limit 8 minus off, with E's bases | -1.0 (-1.7 to -0.4) | -9.9 (-11.0 to -8.8) |
| B's bases minus E's bases, limit 8 | 8.2 (5.6 to 10.8) | -4.2 (-4.9 to -3.5) |
| B's bases minus E's bases, limit off | -1.6 (-3.4 to 0.2) | 46.2 (41.3 to 51.1) |
| Extra effect of B's bases and the limit together | 9.8 (7.4 to 12.1) | -50.4 (-55.4 to -45.4) |
| B's attackers minus E's, with B's bases and limit 8 | 4.5 (1.7 to 7.4) | 0.1 (-0.2 to 0.4) |
| B's attackers minus E's, average of the other three pairs | 0.8 (-0.7 to 2.4) | -0.1 (-1.0 to 0.8) |

## What happens in the battles

| Average | B / B / 8 | B / B / off | B / E / 8 | B / E / off | E / B / 8 | E / B / off | E / E / 8 | E / E / off |
|---|---|---|---|---|---|---|---|---|
| Defences at the start | 11.1 | 11.1 | 11.1 | 11.1 | 14.7 | 14.7 | 14.7 | 14.7 |
| Defences with more than 8 people within one tile, % | 71.5 | 71.5 | 71.5 | 71.5 | 16.4 | 16.4 | 16.4 | 16.4 |
| Seconds of defences standing, added up | 532.2 | 349.3 | 578.3 | 314.0 | 518.4 | 515.5 | 454.3 | 452.5 |
| Seconds of AI 2's ground units on the map, added up | 390.6 | 431.6 | 310.8 | 365.6 | 379.9 | 382.7 | 316.9 | 322.3 |
| Seconds they spend stopped with a target to shoot at | 62.8 | 205.4 | 45.6 | 163.3 | 179.2 | 194.2 | 148.7 | 164.9 |
| Seconds they spend within one tile of civilians | 195.8 | 166.9 | 158.2 | 154.5 | 74.4 | 77.1 | 61.8 | 64.4 |
| Shots by AI 1's defences at ground units | 126.3 | 109.1 | 104.5 | 86.0 | 178.6 | 174.6 | 143.4 | 147.2 |
| Those landing within one tile of civilians | 60.0 | 34.3 | 52.0 | 29.3 | 34.5 | 33.6 | 30.7 | 31.7 |
| Own-defence harm by mortars | 20.8 | 12.1 | 16.8 | 11.1 | 12.7 | 13.5 | 12.2 | 13.5 |
| Own-defence harm by other defences | 4.5 | 2.8 | 3.9 | 2.5 | 2.6 | 2.5 | 2.2 | 2.3 |
| Own-defence harm in the first 20 seconds | 12.4 | 5.6 | 12.2 | 7.4 | 4.2 | 4.4 | 6.6 | 6.9 |
| Own-defence harm if AI 2's attacks had harmed nobody first | 25.3 | 16.1 | 20.8 | 14.9 | 15.4 | 16.3 | 14.6 | 16.1 |
| People at the start | 370.7 | 370.7 | 370.7 | 370.7 | 370.7 | 370.7 | 370.7 | 370.7 |
| Own-defence harm for each shot landing near civilians | 0.42 | 0.44 | 0.40 | 0.46 | 0.44 | 0.48 | 0.47 | 0.50 |

Columns are bases / attackers / limit.

**Limit 8 minus off, with B's bases**

- Seconds of defences standing, added up: 223.6 (160.1 to 287.1)
- Seconds of AI 2's ground units on the map, added up: -47.9 (-92.0 to -3.8)
- Seconds they spend stopped with a target to shoot at: -130.1 (-140.9 to -119.3)
- Seconds they spend within one tile of civilians: 16.3 (-26.0 to 58.6)
- Shots by AI 1's defences at ground units: 17.9 (4.4 to 31.3)
- Those landing within one tile of civilians: 24.2 (11.1 to 37.4)
- Own-defence harm by mortars: 7.2 (5.2 to 9.2)
- Own-defence harm by other defences: 1.5 (0.9 to 2.2)
- Own-defence harm in the first 20 seconds: 5.8 (4.5 to 7.1)
- Own-defence harm if AI 2's attacks had harmed nobody first: 7.6 (5.3 to 9.9)

## What-if test of surviving defences, B's bases only

"Silenced": the limit is 8, but each defence stops firing at the moment it was destroyed in the same battle with the limit off. "Unbreakable": the limit is off, but AI 2 can't damage defences. These battles break the game's rules on purpose, to test the explanation.

| Attackers | Limit 8 | Limit 8, defences silenced | Limit off | Limit off, defences unbreakable |
|---|---|---|---|---|
| B | 25.3 (22.2 to 28.4) | 18.1 (15.8 to 20.4) | 15.0 (13.3 to 16.6) | 13.2 (11.7 to 14.6) |
| E | 20.8 (18.2 to 23.3) | 14.5 (12.7 to 16.2) | 13.6 (11.9 to 15.4) | 13.2 (11.6 to 14.9) |

The same four, averaged over both attackers:

| Average | Limit 8 | Limit 8, defences silenced | Limit off | Limit off, defences unbreakable |
|---|---|---|---|---|
| Own-defence harm | 23.0 (20.6 to 25.5) | 16.3 (14.6 to 18.0) | 14.3 (13.0 to 15.6) | 13.2 (11.8 to 14.6) |
| Seconds of AI 2's ground units on the map, added up | 350.7 (303.3 to 398.0) | 746.6 (659.7 to 833.4) | 398.6 (378.0 to 419.2) | 483.7 (414.0 to 553.4) |
| Seconds they spend stopped with a target to shoot at | 54.2 (45.3 to 63.1) | 62.7 (51.8 to 73.7) | 184.4 (176.1 to 192.6) | 379.9 (311.4 to 448.3) |
| Seconds they spend within one tile of civilians | 177.0 (130.4 to 223.6) | 557.5 (470.5 to 644.5) | 160.7 (146.4 to 175.0) | 127.2 (84.3 to 170.0) |
| Shots by AI 1's defences at ground units | 115.4 (100.3 to 130.5) | 89.6 (80.6 to 98.6) | 97.6 (89.6 to 105.5) | 137.5 (124.4 to 150.7) |
| Those landing within one tile of civilians | 56.0 (42.1 to 70.0) | 34.0 (30.1 to 37.8) | 31.8 (28.5 to 35.0) | 30.2 (25.9 to 34.5) |
| Own-defence harm if AI 2's attacks had harmed nobody first | 23.1 (20.6 to 25.5) | 16.4 (14.6 to 18.1) | 15.5 (14.1 to 16.9) | 15.8 (14.1 to 17.5) |

Own-defence harm compared with limit off: limit 8 8.7 (6.4 to 11.1), limit 8 silenced 2.0 (0.4 to 3.6), limit off unbreakable -1.1 (-2.4 to 0.2). Limit 8 minus limit 8 silenced: 6.7 (5.0 to 8.4).

## A second way to fight

All 4 saved bases against the 2 best plans and the network, with new battle seeds and nothing chosen by its score.

| Bases | Attackers | Limit | Harm by AI 1's own defences | Harm by AI 2's attacks | AI 2's stars | Battle length, seconds | Defences surviving | Defences surviving, % |
|---|---|---|---|---|---|---|---|---|
| B | B | 8 | 25.9 (23.0 to 28.7) | 2.4 (1.8 to 2.9) | 0.02 (0.01 to 0.02) | 58.2 (51.6 to 64.8) | 9.0 (8.6 to 9.3) | 85.2 (82.9 to 87.5) |
| B | B | off | 13.8 (12.5 to 15.0) | 56.0 (51.7 to 60.4) | 1.64 (1.51 to 1.78) | 48.9 (45.6 to 52.2) | 4.2 (3.7 to 4.8) | 33.3 (29.7 to 36.9) |
| B | E | 8 | 21.4 (19.5 to 23.3) | 2.0 (1.6 to 2.4) | 0.02 (0.01 to 0.03) | 59.6 (52.4 to 66.8) | 9.4 (8.9 to 9.8) | 87.9 (85.8 to 89.9) |
| B | E | off | 13.1 (11.7 to 14.5) | 55.7 (51.4 to 59.9) | 1.56 (1.41 to 1.71) | 46.2 (43.9 to 48.5) | 4.6 (4.0 to 5.2) | 36.4 (32.1 to 40.7) |
| E | B | 8 | 13.2 (12.1 to 14.3) | 5.8 (5.3 to 6.3) | 0.31 (0.26 to 0.35) | 44.5 (41.9 to 47.0) | 9.5 (9.2 to 9.9) | 65.2 (63.7 to 66.7) |
| E | B | off | 14.3 (13.2 to 15.4) | 13.4 (12.5 to 14.3) | 0.41 (0.35 to 0.46) | 46.6 (44.0 to 49.2) | 9.1 (8.8 to 9.5) | 62.2 (60.4 to 64.0) |
| E | E | 8 | 13.4 (12.2 to 14.6) | 6.0 (5.5 to 6.4) | 0.30 (0.25 to 0.35) | 40.8 (37.9 to 43.6) | 9.2 (9.0 to 9.4) | 62.8 (61.3 to 64.3) |
| E | E | off | 14.4 (13.2 to 15.6) | 16.0 (14.7 to 17.2) | 0.39 (0.34 to 0.44) | 41.4 (38.8 to 44.1) | 8.7 (8.5 to 8.9) | 59.6 (58.2 to 61.1) |

| Comparison | Harm by own defences | Harm by AI 2's attacks |
|---|---|---|
| B as trained minus E as trained | 11.4 (8.5 to 14.4) | -13.6 (-15.0 to -12.1) |
| Limit 8 minus off, with B's bases | 10.2 (8.2 to 12.2) | -53.7 (-58.1 to -49.3) |
| Limit 8 minus off, with E's bases | -1.1 (-1.5 to -0.7) | -8.8 (-9.6 to -7.9) |
| B's bases minus E's bases, limit 8 | 10.3 (8.3 to 12.4) | -3.7 (-4.3 to -3.1) |
| B's bases minus E's bases, limit off | -0.9 (-2.1 to 0.2) | 41.2 (36.8 to 45.5) |
| Extra effect of B's bases and the limit together | 11.3 (9.3 to 13.2) | -44.9 (-49.4 to -40.4) |
| B's attackers minus E's, with B's bases and limit 8 | 4.5 (2.4 to 6.5) | 0.4 (0.1 to 0.7) |
| B's attackers minus E's, average of the other three pairs | 0.1 (-1.2 to 1.4) | -0.8 (-1.6 to 0.1) |
