---
title: "Probability of Drawing Exactly Two Colors Without Replacement"
description: "Draw three or four balls from a bag of 4 red, 3 blue, and 2 green. Count exactly two colors without counting two pairs twice, then try three practice problems."
date: "2026-12-30"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/5a1e56ad6a45508d5a2b96f0adf3aa9c6b61b02fb0912b4c4e1227733e1921d0.webp"
keywords:
  - "probability of drawing exactly two colors"
  - "three balls of different colors"
  - "probability without replacement"
  - "exactly vs at least two colors"
---

A bag holds **4 red, 3 blue, and 2 green balls**. Say you draw two reds and a blue. You’ve got exactly two colors. Draw one more ball and you can keep it that way with either a red or a blue. A red gives you three reds and a blue. A blue gives you two pairs.

Those two pairs are easy to miss. They account for 27 of the 53 groups of four balls that have exactly two colors.

Starting with the full bag each time and drawing at random without replacement, the probability of getting exactly two colors is **55/84 in three draws** and **53/126 in four draws**.

![Two red and two blue rain boots stand in mismatched pairs on a wet doorstep](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/5a1e56ad6a45508d5a2b96f0adf3aa9c6b61b02fb0912b4c4e1227733e1921d0.webp)

## Why count groups of balls?

Imagine numbering the balls from 1 to 9. On each draw, every ball left in the bag has the same chance of coming out. You keep each ball you draw. That’s what [drawing without replacement](/blog/probability-without-replacement/) means.

Suppose you end up with balls 2, 5, and 7. You could have drawn any of the three first, either of the other two second, and the last one third. That’s 3 × 2 × 1 = 6 orders for the same group.

Every group of three comes up in six orders, so all groups are equally likely. Divide the 9 × 8 × 7 possible sequences by 6 and you get **84 groups**. The shorthand is C(9, 3), read as “9 choose 3.” These [permutations and combinations problems](/blog/permutations-vs-combinations-practice/) give you practice deciding when order matters.

Now cover the numbers. You can get two reds and a blue in 18 ways. Two greens and a blue? Just 3 ways. You have six red pairs to choose from and only one green pair, so the first result is six times as likely.

## Three draws with exactly two colors

With three balls, the only way to get exactly two colors is **2 + 1**. One color appears twice, the other once.

Start with the pair. You can pick two of the four reds in 4 × 3 / 2 = 6 ways. You divide by two because picking red ball 1 and then red ball 2 gives you the same pair as picking them in reverse. Each red pair can go with any of the five blue or green balls.

| Pair | Ways to pick the pair | Choices for the other ball | Groups |
| --- | ---: | --- | ---: |
| Red | 6 | 3 blue + 2 green | 6 × 5 = 30 |
| Blue | 3 | 4 red + 2 green | 3 × 6 = 18 |
| Green | 1 | 4 red + 3 blue | 1 × 7 = 7 |

Each group has just one pair, so it appears in just one row. The probability of exactly two colors is **(30 + 18 + 7) / 84 = 55/84**. [Random Services explains the general counting rule](https://www.randomservices.org/random/urn/MultiHypergeometric.html) for samples with several colors.

### What if the question says “at least two colors”?

A red, a blue, and a green now count too. There are 4 × 3 × 2 = 24 ways to pick one of each. Add those 24 groups to the 55 you already counted and you get **79/84**.

You can check that answer by counting what’s left out. There are four ways to take three reds, one for each red you leave behind. There’s one way to take all three blues and you don’t have enough greens. That leaves 84 − 5 = 79 groups with at least two colors.

## Four draws and the problem with two pairs

Start again with all nine balls. Each group of four can come out in 4 × 3 × 2 × 1 = 24 orders. So “9 choose 4” gives you **C(9, 4) = (9 × 8 × 7 × 6) / 24 = 126 groups**.

Now there are two ways to get exactly two colors.

**3 + 1.** Each of the four red triples goes with any of the five blue or green balls. The one blue triple goes with any of the six red or green balls. That gives you 4 × 5 + 1 × 6 = **26 groups**.

**2 + 2.** Suppose you sort the groups by the color of a pair again. Two reds and two blues would go in both the red pair row and the blue pair row. You’d count the same group twice.

Give each combination of colors its own row instead. You already know how many pairs you can make in each color.

| Colors | Ways to choose both pairs |
| --- | ---: |
| Red and blue | 6 × 3 = 18 |
| Red and green | 6 × 1 = 6 |
| Blue and green | 3 × 1 = 3 |

That’s **27 groups** with two pairs. The probability of exactly two colors is **(26 + 27) / 126 = 53/126**.

Only the four reds give you a single color. That leaves 126 − 1 − 53 = 72 groups with all three colors. Each looks something like two reds, a blue, and a green. One color has to repeat.

| What the question asks for | Three draws | Four draws |
| --- | ---: | ---: |
| Exactly two colors | 55/84 | 53/126 |
| At least two colors | 79/84 | 125/126 |
| All three colors present | 24/84 | 72/126 |
| Every ball a different color | 24/84 | 0 |

With three draws, the last two questions have the same answer. With four draws, you can get all three colors, but you’d need a fourth color for every ball to be different.

## Try it with a smaller bag

Start each question with **3 red, 2 blue, and 1 green ball**. Draw at random without replacement. Write down the possible color counts before doing the arithmetic.

1. Draw three balls. What’s the probability that all three have different colors?
2. Draw three balls. How much does the probability increase if you ask for at least two colors instead of exactly two?
3. Draw four balls. A friend counts three reds with any one of the other balls and gets 3/15 for exactly two colors. Which groups did your friend miss? What’s the correct probability?

### Check your answers

1. **6/20.** There are C(6, 3) = (6 × 5 × 4) / 6 = 20 groups. Pick one ball of each color in 3 × 2 × 1 = 6 ways.
2. **It goes up by 6/20, from 13/20 to 19/20.** Only the three reds give you a single color, so 19 groups have at least two. Take away the six groups from question 1 and you’re left with 13 that have exactly two.
3. **Your friend missed three groups with two pairs.** Choosing four balls out of six is the same as choosing which two to leave behind. That gives you C(6, 4) = 6 × 5 / 2 = 15 groups. To get two pairs, take both blues and any two of the three reds. There are three ways to do that, one for each red you leave behind. Add those to your friend’s three groups and you get **6/15**.

Tomorrow, try writing down the ways to get exactly two colors in four draws from memory. A few days later, try the smaller bag again. [Spacing out attempts to recall an idea can help you remember it longer](https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Bauernschmidt_JEPLMC.pdf).

For more practice, the [Probability Without Replacement deck](/catalog/packages/probability-without-replacement-flashcards/) has 43 flashcards in English. You’ll work out what’s left after a draw, count events that can happen in either order, and practice using the complement by counting the outcomes you want to exclude.

*AI assisted with the writing, exercises, and illustration. A Python check enumerated every group of three and four labeled balls in both examples.*
