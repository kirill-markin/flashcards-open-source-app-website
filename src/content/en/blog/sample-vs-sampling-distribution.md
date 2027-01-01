---
title: "Sample vs. Sampling Distribution: What Does One Dot Mean?"
description: "No café order took 5 minutes to prepare. Why are there two dots at 5? Label three dot plots in this AP Statistics exercise and check your answers."
date: "2027-01-01"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/24ae2a4bd01d7307d8cb5c1894a059a6dff7130bbf89c105e8b3d1b4f72c97b9.webp"
keywords:
  - "sample vs sampling distribution"
  - "sampling distribution of the sample mean"
  - "population distribution"
  - "AP Statistics dot plot practice"
---

Suppose a café got four orders this morning. They took 2, 4, 6, and 8 minutes to prepare. No order took exactly 5 minutes. So where did those two dots at 5 come from?

A **sample** is the group of orders you picked. Plot their prep times and each dot represents one order. The **sampling distribution of the sample mean** shows the averages you could get from all possible samples of the same size and how likely each average is.

![Two equal-length almond biscotti on a teal tray, one broken near the end and the other closer to the middle](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/24ae2a4bd01d7307d8cb5c1894a059a6dff7130bbf89c105e8b3d1b4f72c97b9.webp)

## Can you label the three dot plots?

Write each prep time on a separate slip of paper. Shuffle the four slips and draw two [without replacement](/blog/probability-without-replacement/). That gives you a simple random sample of two orders. Say you draw 2 and 8.

Read the times in minutes down the left side. Which column shows your sample? Which shows the **population distribution** for all four orders? Which shows the sampling distribution of the mean for samples of two?

```text
	A	B	C
2	•		•
3		•
4		•	•
5		••
6		•	•
7		•
8	•		•
```

A shows 2 and 8. B shows 3, 4, 5, 5, 6, and 7. C shows 2, 4, 6, and 8.

All three plots have a mean of 5. Try explaining what you’d have to write down to put **one dot** on each plot. Which two pairs of slips give you the dots at 5?

## Check your answers

**A shows your sample.** You copied the two times straight off the slips. Your sample mean is (2 + 8) ÷ 2 = 5 minutes, and there’s no dot at 5 in A.

**C shows the population distribution.** You’d need all four slips to draw it. The dot at 8 in A and the dot at 8 in C refer to the very same order.

**B shows the sampling distribution of the sample mean.** Your two slips give you just one dot here, at 5. To find the other five dots, lay out the four slips and list every way to pick two. Picking 8 and then 2 gives you the same pair as picking 2 and then 8.

| Prep times (min) | Mean (min) |
| --- | --- |
| 2 and 4 | 3 |
| 2 and 6 | 4 |
| 2 and 8 | 5 |
| 4 and 6 | 5 |
| 4 and 8 | 6 |
| 6 and 8 | 7 |

The second dot at 5 comes from the two slips you left on the table. Their mean is (4 + 6) ÷ 2 = 5 minutes, too.

All six pairs are equally likely, so the probability of drawing a pair with a mean of 5 minutes is **2/6, or 1/3**. The probability of drawing a single order that took 5 minutes is zero.

You can work out the exact sampling distribution here because you can list every possible sample. [Penn State’s lesson on sampling distributions](https://online.stat.psu.edu/stat500/Lesson04) walks through another example.

A and C both have a mean of 5 minutes. Which mean is the statistic? The [flashcards on sample and population means](/catalog/packages/parameter-vs-statistic-flashcards/) give you a similar puzzle with a crate of apples.

## What if you plot the range?

Keep the six pairs. For each pair, subtract the shorter prep time from the longer one. That’s the **range**. Where do the two dots at 5 go now? Which value gets the most dots?

Your pair, 2 and 8, gives a range of 6 minutes. The pair you left on the table, 4 and 6, gives a range of 2. The two pairs that had the same mean now sit at opposite ends of the plot.

Reading down the table, the ranges are 2, 4, 6, 2, 4, and 2 minutes. You get three dots at 2, two at 4, and one at 6. That’s the sampling distribution of the range.

## How big is the sample if you plot 1,000 means?

Shuffle the four slips, pick two and plot their mean. Put both slips back before you shuffle again. Do this 1,000 times in all.

You’ll have 1,000 dots. That’s how many times you repeated the experiment. **The sample size is still n = 2.** Count how many slips went into one dot.

You’d expect about a third of the dots at 5, though the exact count will vary. The fraction of dots at each value gives you an estimate of its probability in B. The standard deviation of the six equally likely means in B is the [standard error of the mean](/blog/standard-deviation-vs-standard-error/).

Tomorrow, try drawing B from memory using just the four prep times. Can you explain why 5 gets two dots? The [English AP Statistics flashcards](/catalog/packages/ap-statistics-flashcards/) also have questions on sampling distributions and simulation. Say your answer before flipping the card, then try it again a few days later. Recalling the idea after a gap [helps you remember it longer](https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Bauernschmidt_JEPLMC.pdf).

*AI helped write and illustrate this exercise and verify the calculations. The café orders are hypothetical. A Python check covered all six possible pairs, their means and their ranges.*
