# Power analysis

Made by `node checks/power.js` from the original 60 runs, before any new run.

## How wide the 95% intervals will be with 30 seeds

| Comparison | Average in the original runs | Standard deviation of the seed-by-seed differences | Expected interval, plus or minus | It could be anywhere from |
|---|---|---|---|---|
| F minus G (G stood in for by AI 2's bases in F) | 14.3 | 6.3 | 2.3 | 1.6 to 4.3 |
| A minus B | 19.6 | 11.7 | 4.4 | 3.0 to 8.0 |
| B minus C | 27.4 | 10.2 | 3.8 | 2.6 to 7.0 |
| C minus D | 13.7 | 9.7 | 3.6 | 2.5 to 6.6 |
| Total harm, B minus E | -3.9 | 10.1 | 3.8 | 2.6 to 6.9 |
| F minus G, careful version |  | 8.8 | 3.3 |  |

## F minus G: what the main comparison will probably say

For each true gap, the share of 20,000 made-up experiments with 30 seeds that ends in each verdict. The second number is the careful version.

| True gap | The rule still matters | Too small to matter | Not clear | Prediction 1 right on the average |
|---|---|---|---|---|
| 0 | 0% / 0% | over 99% / 90% | under 1% / 10% | 0% / under 1% |
| 3 | 0% / 0% | 71% / 44% | 29% / 56% | under 1% / 3% |
| 6 | 2% / 3% | 2% / 2% | 95% / 95% | 50% / 50% |
| 8 | 40% / 22% | under 1% / under 1% | 60% / 78% | 96% / 89% |
| 9 | 72% / 44% | 0% / under 1% | 28% / 56% | over 99% / 97% |
| 10 | 92% / 67% | 0% / 0% | 8% / 33% | over 99% / 99% |
| 12 | over 99% / 95% | 0% / 0% | under 1% / 5% | 100% / over 99% |
| 14.3 | 100% / over 99% | 0% / 0% | 0% / under 1% | 100% / 100% |

## How likely each prediction is, going only by the original runs

Each made-up experiment picks 30 seeds from the original 10, with repeats. "Allowing for doubt" first picks 10 of the original 10 with repeats, because 10 seeds don't show the true average exactly.

| Prediction | If the original runs are typical | Allowing for doubt | The interval makes it clear (either way, allowing for doubt) | You said |
|---|---|---|---|---|
| 1. F minus G above 6 (G stood in for by AI 2) | 100% | 100% | over 99% | 50% |
| 2. The order is A, B, C, D | 100% | over 99% | 99% | 60% |
| 3. Total harm lower in B than in E | 99% | 87% | 57% | 90% |

## What was assumed

- **G has never been run.** AI 2's bases in F stood in for it, because they had the same penalty and faced an attacker with no limit. They belong to the other AI, and came from the same runs as F, so the real G could be higher or lower and could vary more. The careful version covers more variation, but not a different average.
- The new seeds vary about as much as the original 10 did.
- Seeds are independent. The new seeds are 1,100,000 to 4,000,000 in steps of 100,000, so no two share the random changes used to train the networks. A test checks this.
- The first two tables use bell-shaped differences. The last table uses the original differences themselves.

