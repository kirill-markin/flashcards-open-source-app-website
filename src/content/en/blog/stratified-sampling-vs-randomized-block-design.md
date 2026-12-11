---
title: "Stratified Sampling vs Randomized Block Design in AP Statistics"
description: "Trace two random draws in one AP Statistics study. See who enters the sample, who gets each treatment, and how to repair a confounded assignment."
date: "2026-12-11"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/bbe1fc7121a46b544eb31207416d91f4ae3f21b6a844c324a9b2ee776077f491.webp"
keywords:
  - "stratified sampling vs randomized block design"
  - "blocking vs stratifying"
  - "random assignment within blocks"
  - "AP Statistics experimental design practice"
  - "stratified random sampling"
---

**Stratified random sampling decides who enters the study. A randomized block design decides which treatment each participant gets.** The sampling draw picks people from every stratum. The assignment draw gives out treatments within every block. In a typing study, the full roster groups can serve as strata, and the students picked from each stratum can form the blocks.

![A printmaker tests red and blue ink on both smooth and rough paper](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/bbe1fc7121a46b544eb31207416d91f4ae3f21b6a844c324a9b2ee776077f491.webp)

## Set up the typing study

A fictional school program has 32 students. Its instructor wants to know which warm-up leads to more correctly typed words on an immediate three-minute test. For warm-up A, students copy a practice passage for two minutes. For warm-up B, they type letter drills for two minutes. Everyone gets the same test instructions, keyboard model, and test passage. The test passage is new to both groups.

Students who have completed a typing course may type faster regardless of warm-up. The roster has 12 students who have never completed a typing course (`N01`–`N12`) and 20 who have (`T01`–`T20`). Every student belongs to exactly one group. For practice phrasing a question that names the population, comparison, and outcome, see these [AP Statistics investigative question examples](/blog/investigative-question-ap-statistics/).

## Run two draws with the same grouping variable

1. **Draw four students from each roster group.** Write each student ID on a separate slip of the same size and put the slips in two bags by course history. Mix each bag separately and draw four slips from each without replacement. Every set of four in a given bag has the same chance of selection. Together the eight students form a stratified random sample. See [College Board’s AP Statistics Topic 1.11 on random sampling](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=53).
2. **Assign warm-ups within each group of four.** Assume all eight selected students take part. Empty both bags and put only the four selected slips for each course-history group into its bag. Mix each bag again and draw two slips without replacement for warm-up A. The two IDs left in each bag get warm-up B. Each pair has the same chance of getting A within its block. This randomized block design puts both warm-ups in every block, so students with the same course history can be compared. See [College Board’s AP Statistics Topic 1.13 on experimental design](https://apcentral.collegeboard.org/media/pdf/ap-statistics-course-and-exam-description.pdf#page=58).

Here’s one possible result. To try the draws yourself, write down the four selected IDs in each row before filling in the treatment columns. Each selected ID should appear exactly once across A and B in its row.

| Prior typing course | Full roster | Draw 1 picks these students | Draw 2 gives A to | Draw 2 gives B to |
| --- | --- | --- | --- | --- |
| Never completed | 12 (`N01`–`N12`) | `N02`, `N05`, `N08`, `N11` | `N05`, `N11` | `N02`, `N08` |
| Completed | 20 (`T01`–`T20`) | `T03`, `T07`, `T14`, `T19` | `T03`, `T14` | `T07`, `T19` |

Before draw 1, `N05` has a **4/12 = 1/3** chance of being selected and `T03` has a **4/20 = 1/5** chance. The smaller roster group has the same four spots, so each student in it has a better chance of being picked. Once selected, every student has a **2/4 = 1/2** chance of getting A. Before both draws, the chance of being selected *and* getting A is **1/3 × 1/2 = 1/6** for `N05` and **1/5 × 1/2 = 1/10** for `T03`.

## What each draw lets you conclude

Random sampling gives the instructor a basis for generalizing to the 32 students on the roster. To estimate the average effect across the roster, subtract the mean score for B from the mean score for A within each block. Multiply the two differences by their groups’ shares of the roster, **12/32** and **20/32**, then add the results. Those weights reflect the roster, where more students have completed the course. If some selected students decline and those who take part differ in ways that affect their response to the warm-ups, the roster-wide estimate can be biased.

With two students per warm-up in each block, course history is balanced across A and B. Comparing students within each block can make the estimate more precise if course history helps predict test scores. Random assignment within the blocks supports a cause-and-effect conclusion if the experiment is carried out as planned and the results provide sufficient evidence. With only two students per warm-up in each block, chance can put stronger typists in one treatment group and produce different averages even when the warm-ups have identical effects. An analysis should account for the blocks when estimating the effect and its uncertainty. For more practice with these claims, try the [random sampling and random assignment examples](/blog/random-sampling-vs-random-assignment/).

## Practice with four versions of the study

In each version, name how students are selected and how warm-ups are assigned.

1. **One warm-up per course-history group.** The instructor keeps the eight randomly selected students, gives B to everyone who completed a typing course, and gives A to everyone else. Explain why the two warm-ups are hard to compare. Repair the assignment with the same eight students.
2. **Two per warm-up, chosen by the instructor.** The instructor keeps the same sample and gives A to the two fastest students in each group based on a baseline typing test. The other two in each group get B. How could the instructor’s choice skew the comparison even though the counts match the table? Repair it.
3. **Volunteers take all eight spots.** The instructor asks for volunteers and accepts the first four from each course-history group. Within each group, the instructor randomly assigns two volunteers to A and the other two to B. What conclusion can this design support? Change recruitment to give the instructor a basis for a roster-wide conclusion.
4. **Four slips from one bag.** The instructor takes the original four students from each roster group, mixes all eight selected IDs in a single bag, and draws four for A. The other four get B. This time A happens to get two students from each course-history group. Name the experimental design and change the draw to guarantee that balance.

### Check your answers

1. The sample is still stratified. Course history determines treatment and could explain a difference in scores, so it’s confounded with the warm-up. Keep the eight IDs and draw two for A separately within each course-history block. Give B to the two left in each block. The table shows one possible repair. For example, `T03` can now get A and `N02` can get B.
2. The sample is stratified, and the assignment is based on baseline speed. Within each block, A starts with the faster typists, which gives any difference in test scores another explanation. Randomly draw two IDs for A from each block and give B to the remaining two. The counts stay at two per warm-up per block and chance determines who fills those spots.
3. Recruitment gives you a volunteer sample. Random assignment within blocks supports a causal comparison of the two warm-ups for these participants. The strength of any conclusion also depends on how well the experiment runs and what the results show. For a roster-wide inference, start by randomly drawing four IDs from each full roster group. If some students decline, account for possible nonresponse when interpreting the results.
4. The sample remains stratified. The pooled assignment is a **completely randomized design**. The even split across course histories happened by chance. The one-bag draw could also give A to all four students who had completed a typing course. To guarantee balance, give each block its own draw with two spots for each warm-up.

## Put the two draws on one card

| Front | Back |
| --- | --- |
| A school randomly picks four students from each course-history group, then randomly assigns two in each group to each of two warm-ups. Name both methods and say what each draw decides. | Stratified random sampling picks the students. A randomized block design assigns their warm-ups. |

Cover the answer and say it out loud. Try again in a few days. Spacing out these attempts to recall the answer can help you remember it longer. See [Karpicke and Bauernschmidt’s study of spaced retrieval](https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Bauernschmidt_JEPLMC.pdf).

For a variation, try the card on blocking after volunteer recruitment in the [48-card Random Sampling vs Random Assignment deck](/catalog/packages/random-sampling-vs-random-assignment-flashcards/).

*AI assisted with research, drafting, editing, and illustration. The study is fictional.*
