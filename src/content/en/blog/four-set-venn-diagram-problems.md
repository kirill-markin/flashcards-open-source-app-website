---
title: "Four-Set Venn Diagram Problems with Worked Answers"
description: "Solve a four-set Venn diagram word problem in 16 cells. Count how many items belong to exactly two sets and catch a double subtraction in the overlaps."
date: "2026-12-27"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/e7dd9a530f98ea15bdb7e02d79006d5f5bc7b6ec537d928cb42869ce3bafddf9.webp"
keywords:
  - "four-set Venn diagram problems"
  - "inclusion-exclusion for four sets"
  - "16 regions"
  - "exactly two sets"
---

You can spend quite a while moving the fourth circle around, trying to get all the overlaps to fit. Even if you draw it in exactly the right place, you’ll still be at least two regions short.

The usual three circles give you eight regions, including the space outside all three. Each region needs to split in two when you add a fourth set. An item in that region can belong to the fourth set or stay out of it. That’s `8 × 2 = 16` possible combinations.

The fourth circle can cross each of the first three at most twice. Six crossing points cut it into six arcs, and each arc can split just one region. So four circles give you [at most 14 regions](https://ayong.web.illinois.edu/Fall2026Math413/lecture13.html).

For a counting problem, draw a **4 × 4 table**. You can label all **16 regions** before you do any arithmetic.

![A hiker holds two trail cards, both stamped with a pine and a trout. The front card also shows a mountain and a fern.](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/e7dd9a530f98ea15bdb7e02d79006d5f5bc7b6ec537d928cb42869ce3bafddf9.webp)

## Where would you put a card with stamps A, C and D?

Suppose hikers return **94 trail cards** after a walk. Each of four checkpoints, A, B, C and D, has its own stamp. Set A contains every card with stamp A, and the same goes for B, C and D.

Copy this grid. To pick a row, look only at A and B. **Row A means the card has A and no B.** It can still have C, D or both. Now look at C and D to pick the column. The letters inside the cell list **every stamp on the card**.

| A and B ↓ / C and D → | Neither | C | D | CD |
| --- | --- | --- | --- | --- |
| Neither | None | C | D | CD |
| A | A | AC | AD | ACD |
| B | B | BC | BD | BCD |
| AB | AB | ABC | ABD | ABCD |

For a card with just A, C and D, go to row A and slide across to column CD. Add a B stamp and the card moves down to the last row, still in column CD. A blank card goes in the top left cell, outside all four sets.

## How many cards have exactly two stamps?

Here’s the tally for our fictional walk. Every count is **inclusive**. A volunteer counting AB checks for stamps A and B and ignores whatever else is on the card. A card with all four stamps counts toward every number in this tally.

| Stamps the volunteer checks for | Number of cards |
| --- | --- |
| One | A 41, B 33, C 36, D 40 |
| Two | AB 13, AC 14, AD 15, BC 12, BD 12, CD 15 |
| Three | ABC 5, ABD 4, ACD 6, BCD 5 |
| Four | ABCD 2 |

So **AB in the tally** covers the whole bottom row of your grid. Of those **13** cards, how many go in the first cell, **AB only**?

### Why 13 − 5 − 4 gives too small an answer

Imagine picking up the 13 cards and handing the 5 with a C stamp to a friend. Now try to hand over the 4 with a D stamp.

You’ll only find **2**. Your friend already has the other 2, the ones with all four stamps. Hand over the 2 you found and you’re left holding **6 cards**.

Subtracting both full counts takes the two cards with all four stamps out twice. Add them back once to undo the extra subtraction.

**AB only = 13 − 5 − 4 + 2 = 6**

You can also work across the row. Put 2 in ABCD. That leaves `5 − 2 = 3` in ABC only and `4 − 2 = 2` in ABD only. The first cell gets `13 − 3 − 2 − 2 = 6`. Now the four cells add up to 13.

In [three-set Venn diagram problems](/blog/three-set-venn-diagram-problems/), there’s only one extra stamp to check after A and B. The fourth set gives you two extra stamps, and a card can have both.

### Fill the rest of the table

Finish the triples first. ACD only has `6 − 2 = 4` cards and BCD only has `5 − 2 = 3`.

For each pair below, use the **inclusive** triple counts from the volunteer’s tally. You can find the two triples you need by adding each missing letter to the pair.

| Pair only | Calculation | Cards |
| --- | --- | ---: |
| AB | 13 − 5 − 4 + 2 | 6 |
| AC | 14 − 5 − 6 + 2 | 5 |
| AD | 15 − 4 − 6 + 2 | 7 |
| BC | 12 − 5 − 5 + 2 | 4 |
| BD | 12 − 4 − 5 + 2 | 5 |
| CD | 15 − 6 − 5 + 2 | 6 |

Add the six cells with two letters to count the cards that belong to **exactly two sets**. You get `6 + 5 + 7 + 4 + 5 + 6 = 33` cards.

For **at least two stamps**, include the four cells with three letters and the one with all four. That gives `33 + 3 + 2 + 4 + 3 + 2 = 47` cards.

### How many cards came back blank?

To find A only, look at the rows labeled A and AB. Together they hold 41 cards. The cells AB, AC and AD account for `6 + 5 + 7 = 18` of them. The cells ABC, ABD and ACD account for `3 + 2 + 4 = 9` more. After you set aside the 2 cards with all four stamps, you have `41 − 18 − 9 − 2 = 12` cards with just A.

Use rows B and AB for B. For C, read down columns C and CD. For D, use columns D and CD.

- B only = 33 − 15 − 8 − 2 = **8**
- C only = 36 − 15 − 10 − 2 = **9**
- D only = 40 − 18 − 9 − 2 = **11**

That’s `12 + 8 + 9 + 11 = 40` cards with one stamp. We already counted 47 with at least two, leaving `94 − 40 − 47 = 7` blank cards.

| A and B ↓ / C and D → | Neither | C | D | CD |
| --- | ---: | ---: | ---: | ---: |
| Neither | 7 | 9 | 11 | 6 |
| A | 12 | 5 | 7 | 4 |
| B | 8 | 4 | 5 | 3 |
| AB | 6 | 3 | 2 | 2 |

### Check your answer with inclusion-exclusion for four sets

Go back to the volunteer’s tally. Add the four set totals, subtract the six pair counts, add the four triple counts and subtract the count for all four.

You get `150 − 81 + 20 − 2 = 87` cards with at least one stamp. That leaves `94 − 87 = 7` blank cards, matching the top left cell.

Follow one card with all four stamps through that calculation. You counted it four times, subtracted it six times, added it back four times and subtracted it once more. It contributes `4 − 6 + 4 − 1 = 1` card to the total.

Cover up the AB count in the volunteer’s tally. Can you recover it from the other counts and the 87 cards with at least one stamp? The [four-set Venn diagram flashcards](/catalog/packages/four-set-venn-diagram-flashcards/) give you more practice working backward from the union to find a missing overlap.

## Three practice problems

1. How many trail cards have A and B but no C? The question says nothing about D.
2. A hiker earns a badge for getting exactly one stamp from A and B and exactly one from C and D. How many of the 94 cards qualify?
3. A library runs four workshops on drawing, painting, printing and binding. Of the 24 people who took both drawing and painting, 9 also tried printing, 8 also tried binding and 5 tried both extras. How many took just drawing and painting?

## Worked answers

**1. Eight cards.** In the AB row, keep the columns labeled Neither and D. That gives `6 + 2 = 8`. You can also start with the 13 cards in the row and remove the 5 with C. The cards with all four stamps leave with that group.

**2. Twenty-one cards.** Cover the first and last rows, then the first and last columns. The four cells still visible are AC, AD, BC and BD. They add up to `5 + 7 + 4 + 5 = 21`. The 6 cards with only AB and the 6 with only CD miss out because both stamps come from the same pair of checkpoints.

**3. Twelve people.** Of the 8 who tried binding, 5 are already among the 9 who tried printing. Removing the printing group leaves only 3 more people to remove. That gives `24 − 9 − 3 = 12`, or equivalently `24 − 9 − 8 + 5 = 12`.

Tomorrow, try the workshop problem again with one change. Replace “8 also tried binding” with “**8 tried binding but skipped printing**.” Decide whether to add the 5 back before checking your answer.

The 5 who tried both extras are already among the 9 who tried printing. This time, the 8 explicitly exclude those 5. You can subtract both groups directly and get `24 − 9 − 8 = 7`.

The [38 three-set Venn diagram flashcards in English](/catalog/packages/three-set-venn-diagram-flashcards/) let you practice telling inclusive counts from counts that already exclude an overlap. Try answering from memory before you flip each card. Spacing those attempts over several days helps you remember when a group has already been counted.

*AI assisted with drafting, the illustration and checking the calculations. The examples use invented data.*
