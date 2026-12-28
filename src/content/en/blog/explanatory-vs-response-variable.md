---
title: "Explanatory vs. Response Variable Practice for AP Statistics"
description: "Identify the explanatory and response variables, label a scatterplot both ways, and check your reasoning with five AP Statistics questions and worked answers."
date: "2026-12-24"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/6b94808110b241ad1a25063af2e33bf866b0665016c028f5d3d8d3988cbd58c3.webp"
keywords:
  - "explanatory vs response variable"
  - "explanatory variable examples"
  - "response variable practice"
  - "scatterplot axes"
---

Two square tiles come out of the kiln exactly 90 mm wide. One went in at 100 mm, the other at 105 mm. The labels fell off. You could measure the tiles ten more times and still have no idea which was which.

You can still use the finished width to estimate the original width. That makes the measurement you took **last** the explanatory variable.

![Two green ceramic tiles sit inside chalk outlines of different sizes, with their tags lying loose nearby](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/6b94808110b241ad1a25063af2e33bf866b0665016c028f5d3d8d3988cbd58c3.webp)

To sort out the roles in a prediction question, try filling in this sentence.

> Use \_\_\_ to predict \_\_\_.

The first blank is the **explanatory variable**, the information you use to make the prediction. The second is the **response variable**, the outcome you want to predict. On a scatterplot, the explanatory variable goes on the horizontal **x-axis** and the response goes on the vertical **y-axis**.

## Which tiles count toward the average?

Here’s the log from a fictional ceramics studio. Each row gives the width of one tile before and after firing.

| Tile | Before firing (mm) | After firing (mm) |
| --- | ---: | ---: |
| A | 100 | 88 |
| B | 100 | 90 |
| C | 100 | 92 |
| D | 105 | 90 |
| E | 105 | 93 |
| F | 105 | 96 |

Suppose you’ve just cut a tile **100 mm wide**. How wide will it be after firing? For a simple prediction, take the mean finished width of the tiles that started at 100 mm.

Run your finger down the *before* column. A, B and C qualify. Their finished widths average (88 + 90 + 92) / 3 = **90 mm**. If you’d cut the tile at 105 mm, you’d use D, E and F instead. Their finished widths average **93 mm**.

Now go back to the missing labels. You have a **90 mm finished tile** and want to estimate its original width. It’s tempting to work backward from the first calculation and say 100 mm. Before you do, check which tiles actually came out 90 mm wide.

Only B and D have 90 in the *after* column. Read across to their original widths and take the mean again. You get (100 + 105) / 2 = **102.5 mm**.

Neither tile started at 102.5 mm. That’s the prediction you get for *either* tile using this averaging rule. To put the labels back on the right tiles, you’ll need another clue.

## What changes on the scatterplot?

Sketch both scatterplots. Tile D is a handy check on your axes because its two measurements are different.

| What you want to predict | x-axis | y-axis | Point for D |
| --- | --- | --- | --- |
| Finished width | Width before firing (mm) | Width after firing (mm) | (105, 90) |
| Original width | Width after firing (mm) | Width before firing (mm) | (90, 105) |

On the first graph, draw a vertical line at x = 100. It passes through A, B and C. On the second, draw one at x = 90. This time you’ll find B and D. In both graphs you can read the values you averaged off the y-axis.

Notice what happened on the second graph. The finished width helps you estimate an earlier measurement. It couldn’t have caused that earlier measurement. Calling a variable “explanatory” tells you how you’re using it in the analysis.

The widths swap roles, but both stay quantitative. If you used the original width to predict whether the finished tile would fit a frame, you’d have a categorical response. Practice [classifying measurements and yes/no answers](/catalog/packages/categorical-vs-quantitative-variables-flashcards/) with the flashcards.

Sometimes the whole question is “Are these two measurements associated?” If the study gives neither variable a special role, [either one can go on the x-axis](https://online.stat.psu.edu/stat200/Lesson03). If you’re writing your own [investigative question](/blog/investigative-question-ap-statistics/) and you want a prediction, say which measurement you want to predict.

## Five practice questions

Name the explanatory and response variables wherever you can. For two quantitative variables, label the axes too. In a [group comparison](https://online.stat.psu.edu/stat200/Lesson01), the explanatory variable tells you which group someone belongs to. The response is the outcome you record for that person.

1. A moving company wants to predict unloading time in minutes from the number of boxes on a truck. Which variable goes on the horizontal axis?
2. The crew spent 45 minutes unloading a truck. The box count is missing from the invoice, so the company wants to estimate it from unloading time. On this new scatterplot, where would you plot a past job with 60 boxes and 45 minutes of unloading?
3. A tailor measures each customer’s arm span and height in centimeters. The question asks only how strongly the two measurements are associated. Must height go on the vertical axis?
4. Museum visitors choose a paper map or an audio guide. The museum compares the percentage of visitors in each group who go upstairs to the gallery. What response would you record for one visitor? Would a higher percentage among audio guide users show that the guide caused more visits?
5. A teacher randomly assigns each student to solve a puzzle with or without a diagram. Everyone works alone on a copy of the same puzzle. After five minutes the teacher counts how many pieces each student has placed correctly. What causal question can this experiment address?

## Answers and explanations

1. **Box count goes on x.** It’s the explanatory variable. Unloading time in minutes is the response on y, even though the question mentions it first.
2. **Plot (45, 60).** Unloading time in minutes is now the explanatory variable on x. Box count is the response on y. On the first graph, the same job would be at (60, 45).
3. **Either axis works for height.** The question leaves the roles open. You could put arm span on x and height on y, both in centimeters. Swapping them leaves the correlation unchanged.
4. **Did this visitor go upstairs?** The yes/no answer is the response. The explanatory variable is the visitor’s choice of map or audio guide. Both variables are categorical. The percentage summarizes a whole group’s responses. Visitors who plan to stay longer might be more likely to choose audio and to go upstairs, so the comparison alone can’t establish cause and effect. Try the [confounding variable exercises](/blog/confounding-variable-practice/) for more examples.
5. **Does providing a diagram change the mean number of pieces these students place correctly in five minutes?** Whether the student gets a diagram is the explanatory variable. Each student’s count of correctly placed pieces is the response. Random assignment supports a causal comparison under the study conditions. You’d still need to analyze the results to see whether chance alone could plausibly explain the difference between the groups.

In the [explanatory vs. response variable flashcards](/catalog/packages/explanatory-vs-response-variable-flashcards/), you count apples to estimate the weight of a bag, then weigh a bag to estimate the number of apples inside. Which role does the apple count play each time?

Try the two moving company questions again tomorrow. Cover the answers and sketch both sets of axes from memory. If you draw the same graph twice, check which value is missing from the invoice.

For more practice, the [250-card AP Statistics deck in English](/catalog/packages/ap-statistics-flashcards/) covers the roles of x and y in regression. Recall each answer before you flip the card. Spacing those attempts over several days helps you remember the distinction after the wording of this example fades.

*AI assisted with drafting, editing and illustration. The tile averages were checked in Python.*
