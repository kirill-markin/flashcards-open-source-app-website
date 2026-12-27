---
title: "Three-Set Venn Diagrams: Minimum and Maximum Overlap"
description: "Find the minimum and maximum number of people in all three sets when the count outside the circles is unknown. Try three practice problems with worked answers."
date: "2026-12-23"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/c3329ee523717491da0caf2bbe16cbd817ffddf434ea156e6b967327c5727d54.webp"
keywords:
  - "minimum and maximum Venn diagram problems"
  - "three-set Venn diagram"
  - "triple intersection"
  - "all three sets"
---

Eight campers took both guitar and choir. Could all 8 have taken bass too? Put 8 in the center of the Venn diagram and every workshop total checks out. Even the pair counts work. Then you add up the seven regions inside the circles and find 33 different campers at a camp with 32. Put 7 in the center and everyone fits.

![A camper wearing red, teal and yellow wristbands holds a pick over the strings of an acoustic guitar](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/c3329ee523717491da0caf2bbe16cbd817ffddf434ea156e6b967327c5727d54.webp)

## How many campers took all three workshops?

Suppose a music camp has 32 campers. They can take acoustic guitar (A) in the morning, bass (B) after lunch and choir (C) in the evening. All three workshops are optional. We don’t know how many campers skipped all three.

The attendance sheets give you six counts.

| Workshop | Campers | Pair of workshops | Campers |
| --- | ---: | --- | ---: |
| Acoustic guitar | 16 | Guitar and bass | 12 |
| Bass | 20 | Guitar and choir | 8 |
| Choir | 18 | Bass and choir | 9 |

Each pair **includes** anyone who took all three. So if you spent the whole day going from guitar to bass to choir, you’re in all six counts.

Can you find the smallest possible number of campers who took all three and prove that 7 is the largest?

## Start with the 16 guitar players

Of those 16, 12 took bass. That leaves only 4 who didn’t. Now look at the 8 guitar players who sang in the choir. Even if all 4 who skipped bass sang, that still leaves 4 who took all three workshops.

Try putting 3 in the center. You’d need 5 guitar players who sang but skipped bass, and you only have room for 4.

So **at least 4** took all three. At most 8 could have, since everyone in the center has to be one of those 8 guitar players in the choir. We haven’t used the size of the camp yet.

## Count the campers who skipped everything

Draw three overlapping circles inside a rectangle for all 32 campers. The region where all three circles overlap is the **triple intersection**. Write `x` there for the number of campers who took all three workshops.

To count everyone who took at least one workshop, add the three workshop totals, subtract the three inclusive pair counts and add the center back once.

`16 + 20 + 18 − 12 − 8 − 9 + x = 25 + x`

Think of the camper who went to all three workshops. You counted them three times, then subtracted them three times. Adding `x` brings them back once. That’s the [inclusion-exclusion rule for three sets](https://ics.uci.edu/~ssirani/w17-6D/BoardNotes/21_InclExclPost.pdf#page=7).

With 8 in the center, `25 + 8 = 33` campers took at least one workshop. Subtract that from 32 and you get **−1 camper** outside the circles.

If the problem said “32 campers took at least one workshop,” you could set `25 + x = 32` and get exactly 7. Here, 32 includes anyone who skipped all three. The outside count, `32 − (25 + x) = 7 − x`, can be zero or more. That means **at most 7** took all three.

## Check both limits in all eight regions

We’ve ruled out everything below 4 and above 7. We still need to show that 4 and 7 actually work.

Subtract `x` from each pair count to get the number who took just those two workshops. For guitar alone, start with 16 and subtract the 12 who also took bass and the 8 who also sang. You’ve subtracted the campers in the center twice, so add them back once. That gives you `16 − 12 − 8 + x = x − 4`.

| Region | Count | x = 4 | x = 7 |
| --- | ---: | ---: | ---: |
| All three | x | 4 | 7 |
| A and B only | 12 − x | 8 | 5 |
| A and C only | 8 − x | 4 | 1 |
| B and C only | 9 − x | 5 | 2 |
| A only | x − 4 | 0 | 3 |
| B only | x − 1 | 3 | 6 |
| C only | x + 1 | 5 | 8 |
| None | 7 − x | 3 | 0 |

Both columns add up to 32. Check the 8 guitar players who sang in the choir. At the **minimum of 4**, half took bass and half skipped it. At the **maximum of 7**, just one skipped bass.

Each time you increase `x` by one, each row goes up or down by one. Since every count stays at or above zero at both ends, it does so in between too. **4, 5, 6 and 7** all work.

## How to find the range in another three-set Venn diagram

When you know the total number of people, the three set sizes and the three inclusive pair counts, write the same eight rows in terms of `x`. Each row has to be at least zero.

- The center and the three single-set regions give you lower bounds. For example, guitar alone requires `x − 4 ≥ 0`, so `x ≥ 4`. Of the four lower bounds (0, 4, 1 and −1), keep the largest, **4**.
- The three pair-only regions and the outside give you upper bounds. For example, `7 − x ≥ 0` means `x ≤ 7`. Of the four upper bounds (12, 8, 9 and 7), keep the smallest, **7**.

Every whole number between those bounds works, including both ends. If the bounds meet, you have one answer. If the lower bound exceeds the upper one, the counts can’t all be right.

## Try changing just the size of the camp

Keep all six attendance counts. For each camp below, find every possible value of `x`, or explain why the attendance sheets are impossible. Which row of the table do you need to rewrite?

1. There are 29 campers.
2. There are 28 campers.
3. There are 40 campers.

## Worked answers

Only the last row changes. With `N` campers, the number who skipped all three workshops is `N − 25 − x`.

1. **29 campers.** The outside count is `4 − x`, so at most 4 took all three. The guitar players still force at least 4. Exactly **4** took all three, and everyone took at least one workshop.
2. **28 campers.** Now `3 − x` has to be at least zero. Even the smallest possible center of 4 would require 29 campers. There’s **no solution**.
3. **40 campers.** The outside count is `15 − x`. This time the 8 guitar players who sang in the choir set the upper limit. **4 through 8** all work. At 8, seven campers skipped everything.

In all three problems, you could reuse the same six attendance counts. Try the [minimum and maximum overlap flashcards](/catalog/packages/three-set-venn-diagram-minimum-maximum-flashcards/) to practice finding both limits when the group sizes and pair counts change too.

Try both extremes on this problem from the [four-set Venn diagram flashcards](/catalog/packages/four-set-venn-diagram-flashcards/). Of 20 people in both A and B, 8 belong to C and 7 to D. How many of the 20 belong to neither C nor D if the two groups don’t overlap? What if all 7 in D are among the 8 in C?

## Remember to check outside the circles

It’s easy to stop once all seven regions inside the circles look right. Here’s a flashcard you can use to catch that mistake.

| Front | Back |
| --- | --- |
| All seven counts inside the circles are nonnegative. What could still rule out my answer? | Add the seven counts. If they exceed the total number of people, the outside count is negative. |

Try answering from memory tomorrow, then again a few days later. Can you explain why 8 works with 40 campers but fails with 32? Recalling the check after a gap helps you remember to use it when the next problem has different numbers.

Nibomo’s [38 three-set Venn diagram flashcards in English](/catalog/packages/three-set-venn-diagram-flashcards/) let you practice inclusive pairs and impossible counts with spaced repetition. For practice filling the circles when you already know the center, try these [three-set Venn diagram problems](/blog/three-set-venn-diagram-problems/).

*AI tools helped with research, writing, editing and the cover illustration. A program checked the possible center counts for all four camp sizes.*
