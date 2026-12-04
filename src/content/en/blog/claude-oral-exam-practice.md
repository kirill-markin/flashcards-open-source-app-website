---
title: "How to Practice for an Oral Exam with Claude"
description: "Run a mock oral exam with Claude voice mode, take a follow-up question, and check the feedback against your course notes."
date: "2026-12-04"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/7bbf2fb72ac028b0a33bcd511fefc7a1abb6f8372875e88bb3aafa3f69791439.webp"
keywords:
  - "Claude oral exam practice"
  - "mock oral exam with Claude"
  - "Claude voice mode"
  - "practice viva questions"
---

You give a number in an oral exam and the examiner asks, “What did you count to get that?” Now you have to explain your reasoning out loud. To rehearse that moment with Claude, use a short excerpt from your notes and ask for one opening question and one follow-up. Once you’ve answered both, check Claude’s feedback against the excerpt.

![A clarinet player pauses while a rehearsal partner points to a line in the score](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/7bbf2fb72ac028b0a33bcd511fefc7a1abb6f8372875e88bb3aafa3f69791439.webp)

## Set up a mock oral exam in Claude voice mode

Pick one thing your exam will ask you to explain. If your rubric says you’ll need to defend a choice of method, give Claude a short passage about that method and the problem you used it to solve. Check your course’s AI rules before sharing your notes. [University of Melbourne’s guide to interactive oral assessments](https://students.unimelb.edu.au/academic-skills/communication-skills-study-assessment/oral-assessments/interactive-oral-assessments)

Paste the prompt below into a new Claude chat. Read the opening question, then select the sound wave icon to switch to voice in the same chat. On mobile, it’s next to the microphone. Answer aloud and wait for the follow-up. After your second answer, say “feedback.” If Claude keeps cutting in while you think, switch to push-to-talk if it’s available, then release the button when you finish. [Anthropic’s guide to Claude voice mode](https://support.claude.com/en/articles/11101966-use-voice-mode)

## Copy the practice prompt

You can try the two fictional acoustics notes as written. For a round on your own subject, replace them with a few labelled lines you can check later.

```text
You are my examiner for one practice oral-exam round. Use only the practice notes below to check my answers. Ask me one opening question and wait. After I answer, ask one follow-up rooted in what I said. Keep corrections until I say 'feedback'. Then identify what I got right, one correction if needed, and the note that supports it. Flag anything the notes cannot settle. Do not assign a grade.

Practice notes
[A] An experimental unit is the smallest entity that can receive an independent treatment assignment.
[B] In a fictional acoustics experiment, eight rooms receive either panel type A or B, four rooms per type. Each room has three microphone positions. The researcher records one reading at each position. The panel assignment is made per room, and all positions in a room share the same assignment.
```

If Claude jumps to a new topic, say, “Ask one follow-up about a claim I just made that we can check against the notes.” If it starts correcting you early, ask it to repeat the question and wait for “feedback.”

## What the follow-up can uncover

In one three-turn text trial with the prompt above, Claude asked for the experimental unit and the total number of units. Here’s the exchange in paraphrase. The trial used Claude Opus 5.5 in Claude Code 2.1.334 with tools disabled.

> **First answer.** “There are 24 experimental units. That’s three readings in each of the eight rooms.”
>
> **Claude’s follow-up.** “Could one microphone position in the same room get panel A and another get panel B? What would that mean for your count?”
>
> **Second answer.** “Each room gets one panel type, so the three positions in that room share it. There are eight experimental units and 24 readings.”

After “feedback,” Claude credited the count of 24 readings and traced the correction to both notes. Note `[A]` gives the rule about independent assignment. Note `[B]` says the panel type is assigned to the room, which is where the count of eight comes from. Claude also flagged that the notes leave open whether the rooms were assigned at random. [Penn State’s lesson on experimental units and replication](https://online.stat.psu.edu/stat502/Lesson07)

## Check the transcript and try a new version aloud

If the feedback seems off, reopen the chat transcript and check the sentence Claude reacted to. If it says “eighteen rooms” and you said “eight rooms,” type the intended phrase and ask Claude to reassess that answer. Ask Claude to cite the relevant note if it skipped the reference. If that note leaves a claim open, check your course material before using the claim in a retry.

For a second spoken attempt, change how panels are assigned. Ask Claude to replace note `[B]` with the scenario below for one round, then answer aloud before reading the check.

> “The same eight rooms now each have three acoustically isolated booths. Each booth gets its own independent panel assignment and produces one reading. What’s the experimental unit, and how many units and readings are there?”

There are 24 experimental units and 24 readings. The booth is the unit because it can receive its own panel assignment. Say what receives the treatment first, then give your counts. [More experimental unit practice](/blog/experimental-unit-practice/)

If you still count readings first, save one short recall card. Ask “What determines the experimental unit?” and use “The smallest entity that can receive an independent treatment assignment” on the back. Answer from memory when you review it, then use a fresh scenario to practice saying your reasoning aloud. [More ways to study with Claude](/blog/how-to-use-claude-for-studying/)

*AI helped write and edit this guide and generated the cover illustration. The quoted exchange is paraphrased from a text trial. The voice steps follow Anthropic’s documentation, and the booth scenario is a separate practice exercise.*
