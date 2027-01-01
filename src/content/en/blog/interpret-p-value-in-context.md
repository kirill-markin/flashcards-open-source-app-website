---
title: "How to Interpret a P-Value in Context for AP Statistics"
description: "Write and correct p-value interpretations for AP Statistics. See why the same 59 yes votes out of 100 give different one-sided and two-sided p-values."
date: "2026-12-21"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/71940c727eb0edfabdcf2d9d5fe68dc60d8e6f1fde589032cc7c55ddc5b7fdb1.webp"
keywords:
  - "interpret a p-value in context"
  - "one-sided vs two-sided p-values"
  - "AP Stats p-value practice"
---

Suppose 59 of the 100 students you surveyed want the school library to stay open an extra hour. You set out to test whether a majority of the school supports the change. Your calculator gives you a p-value of 0.0359 for a one-proportion z-test.

A survey with **60** yes votes counts toward that probability. A survey with **41** doesn’t. You can make that distinction in two words when you interpret the p-value in context.

> If exactly half of all Riverbend High students support keeping the library open an extra hour, there’s about a 3.59% chance that 59 **or more** students in a simple random sample of 100 would support it.

![Two cats asleep on a library bookcase with their tails hanging down at opposite ends](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/71940c727eb0edfabdcf2d9d5fe68dc60d8e6f1fde589032cc7c55ddc5b7fdb1.webp)

## What goes after “if”

This is the fictional [library survey from the AP Statistics investigative question example](/blog/investigative-question-ap-statistics/). The student council wants to move weekday closing time from 5 p.m. to 6 p.m. Say Riverbend has 2,000 students. The council draws a simple random sample of 100 from the school roster and everyone answers.

Let `p` be the proportion of **all 2,000 students** who support the change. The null hypothesis, `H₀: p = 0.50`, gives you the opening of the sentence. Imagine that exactly 1,000 students at the school support the change.

Now imagine drawing sample after sample of 100 students from that same roster. Each time, put a check mark next to the sample if at least 59 students said yes. The z-test estimates that you’d mark about 3.59% of the samples.

If you write “There’s a 3.59% chance that half the school supports the change,” you’ve put a probability on the very thing you assumed.

The council observed `p̂ = 0.59` in the sample. Use the [flashcards on proportions](/catalog/packages/parameter-vs-statistic-flashcards/) to practice choosing between `p` and `p̂`.

For other problems involving a simple random sample, try filling in this sentence.

> Assuming [the null hypothesis in context], there’s about a [p-value as a percentage] chance of getting [the observed result or one at least as extreme] in a simple random sample of [sample size].

[Topic 3.6 in the AP Statistics course description](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=99) covers this interpretation. The tricky part is translating “at least as extreme” into actual results. That’s where you need the alternative hypothesis.

## When 41 yes votes count too

Imagine three versions of the study. In each one, the council picks a question **before** it sees the responses. Each time, 59 students say yes.

| What the council wants to know | Alternative | Yes votes that count | Approximate p-value |
| --- | --- | --- | --- |
| Do more than half support the change? | `p > 0.50` | 59 or more | 0.03593 |
| Does support differ from half? | `p ≠ 0.50` | 41 or fewer, or 59 or more | 0.07186 |
| Do fewer than half support the change? | `p < 0.50` | 59 or fewer | 0.96407 |

For the majority question, 41 yes votes point in the wrong direction. For the two-sided question, 41 and 59 are equally far from the 50 you’d expect under the null. Both count, as do results even farther out, like 40 and 60. The two tails of the normal curve have equal area here, so the p-value doubles.

The last row can look odd. The council was looking for low support and got 59 yes votes. For a left-tailed test, start at the **observed** 59 and include every smaller count. Even 58 counts. It’s a step in the direction the council was looking for, though it’s still above 50. Almost the entire curve lies to the left of 59.

Cover the last two columns and name the tail or tails for each of the three alternatives. Try the same exercise with the [one-tailed vs. two-tailed test flashcards](/catalog/packages/one-tailed-vs-two-tailed-test-flashcards/).

### Where the numbers come from

The council sampled 5% of the school, small enough to treat the responses as approximately independent under the 10% condition. Under the null, you’d expect 50 yes votes and 50 no votes, both well above 10.

The standard error under the null is `√(0.50 × 0.50 / 100) = 0.05`. The sample proportion of 0.59 is 1.8 standard errors above 0.50.

`z = (0.59 − 0.50) / 0.05 = 1.80`

The area to the right of 1.80 on the standard normal curve is about 0.03593. Double it for the two-sided test, or subtract it from 1 for the left-tailed test. All three p-values use the normal approximation without a continuity correction. An exact calculation for a discrete count can give different results.

## When the question asks for a conclusion

If the prompt asks you to interpret the p-value, the sentence about repeated sampling answers it. For a conclusion, compare the p-value with the [significance level you chose in advance](https://www.itl.nist.gov/div898/handbook/prc/section1/prc131.htm). At `α = 0.05`, the first two study plans lead to different decisions.

For the majority question, `0.03593 < 0.05`, so reject H₀. There’s convincing evidence that more than half of Riverbend High students support the extra hour.

For the two-sided question, `0.07186 > 0.05`, so fail to reject H₀. There’s insufficient evidence that support differs from 50%. The council still doesn’t know whether the school is split evenly.

If you’re asked how either decision could be wrong, try the [Type I and Type II error examples](/blog/type-i-vs-type-ii-errors/).

## AP Stats practice

Cover the answers. Correct the first two interpretations and write the third from scratch.

1. The council tested for a majority. “Assuming half the school supports the extra hour, there’s a 3.59% chance of getting exactly 59 yes votes in a simple random sample of 100.”
2. The council tested for a difference in either direction. “If half the school supports the change, there’s a 7.19% chance of getting 59 or more yes votes in a simple random sample of 100.”
3. The council tested whether fewer than half support the change. Interpret the p-value of 0.96407. Would a sample with 55 yes votes count?

## Answers and explanations

1. Change “exactly 59” to **“59 or more.”** A sample with 60 yes votes would give even stronger evidence of a majority. The p-value includes that result too.
2. If half of all Riverbend students support the extra hour, there’s about a 7.19% chance that a simple random sample of 100 would include **at most 41 supporters or at least 59**. The original sentence gives the probability for two tails and describes only one.
3. If half of all Riverbend students support the extra hour, there’s about a 96.41% chance that **59 or fewer** students in a simple random sample of 100 would support it. Yes, 55 counts. The cutoff is the observed 59, even though the null puts the center at 50.

Try the tail and p-value questions in the English [AP Statistics flashcards](/catalog/packages/ap-statistics-flashcards/). Before you flip a card, say the whole interpretation out loud. A few days later, try the library survey again with 41 yes votes. Recalling the rule at spaced intervals helps you remember how to pick the tail even after you’ve forgotten the wording of this example.

To check your work, the two-sided p-value stays the same. The two one-sided p-values trade places.

*AI helped write this guide and generated the illustration. The survey results and practice questions are fictional. The normal probabilities were checked in Python.*
