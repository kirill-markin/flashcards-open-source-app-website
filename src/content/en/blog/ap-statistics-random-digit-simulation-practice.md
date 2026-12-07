---
title: "AP Statistics Random Digit Simulation Practice"
description: "Use a random digit table to estimate probabilities, learn when to skip repeats, and check three AP Statistics practice problems with worked answers."
date: "2026-12-07"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/29dd223719002f8b53db8336d3def49dda4fb6e1a8f959ac2f81a1b4f8bd0c37.webp"
keywords:
  - "AP Statistics random digit simulation practice"
  - "random digit table"
  - "estimating probabilities using simulation"
  - "simulation with and without replacement"
---

A random digit table gives you `1 1 3`. Does the second `1` count? Imagine you've just drawn ticket 1 from a bag. Set it aside and the next ticket has to have a different number. Put it back and mix the bag, and you could draw ticket 1 again.

A random digit table is one way to simulate a process like this. For AP Statistics Topic 2.3, the idea is to record how often an event occurs and how many trials you completed, then use that fraction to estimate its probability. The examples below use made-up situations and fixed digit sequences so you can check each step by hand. [AP Statistics Course and Exam Description, effective fall 2026](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=69)

![A hand lifts a striped shell from a tide pool while another shell rests on a dry rock.](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/29dd223719002f8b53db8336d3def49dda4fb6e1a8f959ac2f81a1b4f8bd0c37.webp)

## Set up one trial with two tickets

A bag holds five tickets labeled 1 through 5. Tickets 1 and 2 have stars. You draw two tickets at random **without replacement**. What's the chance both have stars?

1. Read one digit at a time. Assume 0 through 9 are equally likely and each digit is independent of the others. Match digits 1 through 5 to the tickets with those labels. Skip 0 and 6 through 9.
2. Keep the first valid label. For the second draw, skip that label any time it comes up again and keep reading until you get a different valid label. Each remaining ticket has one digit assigned to it, giving all four the same chance of being the next one accepted.
3. Stop when you have two labels. Record a success if both tickets have stars and a miss otherwise. Return both tickets to the bag for the next trial, so all five labels are available again. Continue from the next unread digit.

## Run the same digits under both rules

Start each line with a full bag and stop at two accepted labels. The last column shows what happens if you keep repeats within a trial. Both rules still skip digits outside 1 through 5.

| Digits | Skip repeats within a trial | Accept repeats within a trial |
| --- | --- | --- |
| `1 1 3 2 4 5` | `1, 3` → miss | `1, 1` → success |
| `0 2 2 1 4 5` | `2, 1` → success | `2, 2` → success |
| `4 9 4 2 1 3` | `4, 2` → miss | `4, 4` → miss |
| `6 1 5 2 2 3` | `1, 5` → miss | `1, 5` → miss |

In the first row, skipping the second `1` changes the result. In the third row, skip `9` because it has no ticket. Then skip the second `4` because that ticket is still out of the bag. The four lines tally **1 success in 4 trials** when you skip repeats and **2 successes in 4 trials** when you accept them. Those fractions describe these hand-picked lines.

With an actual random digit table, choose a starting point and reading direction in advance. Start the next trial at the next unread digit, even in the middle of a row. If you run out of digits before finishing a trial, leave that trial out. Divide the number of successes by the number of **completed trials**.

## Check which probability you’re estimating

**Without replacement**, the first ticket has a 2/5 chance of having a star. If it has a star, one of the four remaining tickets has a star. Multiply to get **(2/5) × (1/4) = 1/10**, or 10%.

**With replacement**, you put the first ticket back before drawing again. Accepting repeats models that step, even though the problem calls for drawing without replacement. Both draws have two starred tickets among five, so the exact probability is **(2/5) × (2/5) = 4/25**, or 16%.

With many independent trials, the fraction of successes tends toward the probability set by the model. It approaches 10% when you skip repeats and 16% when you accept them. Running more trials makes the estimate less variable around its own target. A simulation that accepts repeats still answers the with-replacement question. For more practice calculating probabilities when a draw changes what's left in the bag, see [probability without replacement](/blog/probability-without-replacement/).

## Practice with a continuous digit stream

1. **Model a 37% chance.** A sensor lights up on each of three independent attempts with probability 0.37. Use one two-digit group from `00` to `99` per attempt and keep leading zeros, so `04` is one group. Set up a trial that records whether the sensor lights up at least twice in three attempts. Then work through `36 36 82 37 00 99 04`. Report the number of successful trials and the fraction of completed trials that succeed.
2. **Reset the ticket bag.** Draw two of the original five tickets without replacement. Work through `2 2 4 2 1 5` as one stream. List each completed pair, the digits you skip, and the estimated probability of drawing two stars.
3. **Check a repeat after a skipped digit.** A student uses the ticket labels 1 through 5. To make the second draw, they skip invalid digits and accept a valid label if it differs from the immediately preceding digit in the original stream, even if they skipped that preceding digit. Use `1 0 1 4` to find the student's pair and the pair you get without replacement. How does the success count change?

### Answer key

1. Assign `00–36` to lights up and `37–99` to stays dark. The first range gives 37 of the 100 equally likely groups. The two `36` groups count as separate attempts, so `36 36 82` gives two lights and a success. The next trial, `37 00 99`, gives one light and a miss. The final `04` starts a trial with too few groups to finish it. You have **1 success in 2 completed trials**, so the estimate is **50%**. To work out the exact chance of at least two lights in three independent attempts, use [binomial distribution practice](/blog/binomial-distribution-practice/).
2. Keep the first `2`, skip the next `2`, and keep `4`. The pair `2, 4` is a miss. The next `2` starts a new trial with a full bag. Keep it and then `1` to get `2, 1`, a success. The last `5` starts an incomplete trial. You have **1 success in 2 completed trials**, so the estimate is **50%**.
3. The student's rule skips `0` and accepts the second `1` because its immediate predecessor was `0`. That gives `1, 1` and **1 success**. Without replacement, you skip `0` and the second `1`, since ticket 1 is still out of the bag. That gives `1, 4` and **0 successes**.

If you paused to work out which tickets were still available, revisit that step in a later study session. The [probability without replacement flashcards](/catalog/packages/probability-without-replacement-flashcards/) give you practice counting remaining options and deciding which draws are possible. For a wider review, see the [AP Statistics flashcards guide](/blog/ap-statistics-flashcards/).

*Nibomo used AI to help draft the practice problems and generate the cover illustration.*
