# How precise the longer runs should be

Made by `node checks/power-600.js` from the old runs, before any longer run.

- **Change in the gap,** rounds 130-150 to 280-300: -5.2 (-7.7 to -2.7), standard deviation 6.7. So 30 seeds give plus or minus 2.5.
- **Careful version:** plus or minus 2.9, if a seed's gap at the start says nothing about its gap at the end (standard deviation 7.7).
- **The gap itself,** rounds 280-300: 8.4 (6.4 to 10.4), so plus or minus 2.0.

How often the interval would clearly show that the gap shrank, in 20,000 made-up experiments for each true change:

| True change | Expected | Careful version |
|---|---|---|
| 0 | 3% | 3% |
| -1 | 12% | 11% |
| -2 | 36% | 28% |
| -3 | 66% | 54% |
| -4 | 89% | 78% |
| -5 | 98% | 93% |
