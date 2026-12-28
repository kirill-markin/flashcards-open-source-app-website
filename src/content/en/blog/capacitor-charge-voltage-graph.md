---
title: "Capacitor Charge–Voltage Graphs: Slope and Stored Energy"
description: "Read a capacitor charge–voltage graph, swap the axes to see what happens to the slope, and find the energy added when the capacitor starts at 2 V."
date: "2026-12-28"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/a91330b65b38c87a7a805d733cd59cc73e2f781be08ffe3238f40ff7f948f6ec.webp"
keywords:
  - "capacitor charge–voltage graph"
  - "Q vs V graph"
  - "capacitance from slope"
  - "energy stored in a capacitor"
---

Charge a 4 μF capacitor from 0 to 4 V and it gains 32 μJ. Charge the same capacitor from 2 to 6 V and it gains 64 μJ. Both times you raise the voltage by 4 V and add 16 μC to the positive plate. If you count only the triangle from 2 to 6 V, you’ll miss half the energy.

You can find the extra 32 μJ on either graph below. Swapping the axes changes how you read the slope. **With charge on the vertical axis, the slope gives you the capacitance C. With voltage on the vertical axis, it gives you 1/C.**

![A fingertip steadies a teal wooden wedge on a gold rectangular block, forming the two parts of the shaded area on the graphs below](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/a91330b65b38c87a7a805d733cd59cc73e2f781be08ffe3238f40ff7f948f6ec.webp)

## Which slope gives you farads?

Both graphs show the same ideal capacitor with constant capacitance. Its plates carry equal and opposite charges, +Q and −Q. Here Q is the magnitude of the charge on one plate and V is the voltage across the plates.

| Voltage V (V) | Charge Q (μC) |
| --- | --- |
| 0 | 0 |
| 2 | 8 |
| 4 | 16 |
| 6 | 24 |

Each extra volt adds 4 μC to the positive plate. That’s what `Q = CV` means here. Since [charge is proportional to voltage](https://openstax.org/books/university-physics-volume-2/pages/8-1-capacitors-and-capacitance), both graphs show a straight line through the origin.

![Graph A plots charge against voltage from 0 to 6 V. Graph B swaps the axes. Both shade the interval from 2 V and 8 μC to 6 V and 24 μC. A dashed line separates a gold rectangle below from a teal triangle above.](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/af2988917530ee5a1007638add511fc318856a41fda0883409e477661e647f00.webp)

The lines look equally steep because the scales changed along with the axes. To find the slope, read the numbers at the two ends of the shaded interval. Divide the vertical change by the horizontal change.

On **graph A, Q vs V**, charge goes from 8 to 24 μC while voltage goes from 2 to 6 V. The slope is `ΔQ / ΔV = 16 μC / 4 V = 4 μF`.

On **graph B, V vs Q**, the same 16 μC now runs along the horizontal axis. The slope is `ΔV / ΔQ = 4 V / 16 μC = 0.25 V/μC`. Take the reciprocal to get the capacitance, `1 / (0.25 V/μC) = 4 μF`.

If you forget which way to divide, [one farad is one coulomb per volt](https://www.nist.gov/pml/special-publication-811/nist-guide-si-chapter-4-two-classes-si-units-and-si-prefixes). So look for charge divided by voltage. The letter C does two jobs here. In `Q = CV`, C stands for capacitance. In `1 F = 1 C/V`, it’s the unit symbol for the coulomb. You can use the same trick to work out [other derived SI units](/blog/si-base-and-derived-units/).

## Where the extra 32 μJ shows up

Start on graph B at 8 μC. You already have 2 V across the plates. Even the first tiny bit of extra charge takes work to move against that voltage. By the time you reach 24 μC, you’re working against 6 V.

A volt is a joule per coulomb, so `1 V × 1 μC = 1 μJ`. The [prefix μ means one millionth](/blog/metric-prefixes-flashcards/). Picture a narrow vertical strip under the line. Its width tells you how much charge you add. Multiply by the average voltage across that strip and you get the energy gained. [OpenStax derives the stored energy](https://openstax.org/books/university-physics-volume-2/pages/8-3-energy-stored-in-a-capacitor) by adding up those strips.

Follow the dashed line at 2 V across the shaded region. It splits the trapezoid into two pieces.

| On graph B | Energy added from 8 to 24 μC |
| --- | --- |
| Teal triangle above the dashed line | ½ × 4 V × 16 μC = 32 μJ |
| Gold rectangle below it | 2 V × 16 μC = 32 μJ |
| Whole shaded region | **64 μJ** |

If you calculated `½ × ΔQ × ΔV`, you got the triangle. That’s exactly what you’d add going from 0 to 4 V. **The extra 32 μJ is the gold rectangle.** You start 2 V higher and that extra 2 V applies to all 16 μC you add.

For a quicker calculation, multiply the width by the average height. Voltage rises in a straight line as you add charge, so the average over this charge interval is `(2 V + 6 V) / 2 = 4 V`. That gives `16 μC × 4 V = 64 μJ`.

### Can you use the area on graph A?

Try the same calculation with the axes swapped. The width is 4 V and the average height is `(8 μC + 24 μC) / 2 = 16 μC`. You get 64 μJ again. On this graph the dashed line is at 8 μC, so the rectangle alone gives `8 μC × 4 V = 32 μJ`.

The two areas agree because the capacitance is constant. For any step along the line, `ΔQ = C × ΔV`. So the width on graph B is C times the width on A. The average height on B is the average height on A divided by C, since `V = Q / C`. The two factors cancel when you multiply width by average height. If the charge–voltage curve bends, you can’t assume the areas match.

## How much energy was there at the start?

At 2 V the capacitor already stored **8 μJ**. Look for the small unshaded triangle to the left of the gold rectangle on graph B. It covers the first 8 μC of charge.

To find the total energy stored at any point, take the whole triangle from the origin to that point. Its area gives `U = ½QV = ½CV²`. You can check the shaded area by subtracting the two totals.

- At 6 V the capacitor stores `½ × 24 μC × 6 V = 72 μJ`.
- At 2 V it stored `½ × 8 μC × 2 V = 8 μJ`.

That leaves **72 μJ − 8 μJ = 64 μJ added**. If the charging current flows through a resistor, the source also supplies energy that heats the resistor. The graph tells you how much energy the capacitor gains.

## Four practice problems

Use the graphs above for the first two problems. The other two use different ideal capacitors with constant capacitance.

1. Split the shaded interval at 4 V. How much energy does the capacitor gain from 2 to 4 V and from 4 to 6 V? Each step adds 8 μC. Explain why the energy gains differ.
2. The capacitor discharges from 6 to 3 V. Find the charge remaining on the positive plate and the signed change in stored energy.
3. On a new graph, charge is horizontal and voltage is vertical. The line passes through (6 μC, 3 V) and (14 μC, 7 V). Find the slope, the capacitance and the energy added between the two points.
4. A Q vs V graph runs from the origin to (8 V, 4 nC). Find the capacitance and the total stored energy at 8 V. Keep the nano prefix in both answers.

### Worked answers

1. **24 μJ, then 40 μJ.** The first 8 μC moves against an average of 3 V, giving `8 μC × 3 V = 24 μJ`. The next 8 μC moves against an average of 5 V, giving `8 μC × 5 V = 40 μJ`. Each coulomb takes more work to move in the second step. The two areas add up to 64 μJ.
2. **12 μC remains and ΔU = −54 μJ.** At 3 V, halfway between 2 and 4 V, the charge is halfway between 8 and 16 μC. The remaining energy is `½ × 12 μC × 3 V = 18 μJ`. Subtract the starting 72 μJ. The negative sign means the capacitor released energy.
3. **Slope 0.5 V/μC, capacitance 2 μF, energy gain 40 μJ.** Divide the 4 V rise by the 8 μC run. Take the reciprocal of the slope to get 2 μF. The average voltage over the interval is `(3 V + 7 V) / 2 = 5 V`, so the energy gain is `5 V × 8 μC = 40 μJ`.
4. **0.5 nF and 16 nJ.** Charge is vertical, so the slope gives the capacitance directly. You get `4 nC / 8 V = 0.5 nF`. The triangle starts at the origin. Its area is `½ × 4 nC × 8 V = 16 nJ`.

## Try it again from memory

Tomorrow, sketch the line through (2 V, 8 μC) and (6 V, 24 μC). Swap the axes, write the units of each slope, then shade the energy gain on both graphs. Before you check your sketches, point to the energy the capacitor already had at 2 V. A few days later, try again with the points from problem 3.

If you mix up C and F, the [English SI units flashcards](/catalog/packages/si-units-flashcards/) cover the coulomb, volt and farad. Say the answer before you turn a card over so you have to recall the unit yourself. Try again a few days later. Recalling a symbol after a delay helps you remember it long after the example has faded.

*AI helped research, write and edit this article and generated the cover illustration. The graphs were plotted from the ideal capacitor model. The numerical answers were checked in Python.*
