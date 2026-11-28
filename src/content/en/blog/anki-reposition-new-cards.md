---
title: "How to Insert New Cards Between Existing Cards in Anki"
description: "Use Anki Desktop’s Reposition command to insert new cards in the middle of a deck and check which positions changed across the collection."
date: "2026-11-28"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/0ad296c5cd02a31e35a3671f14dfe667e9546aa7d94f3402844fb7b7dc4ed302.webp"
keywords:
  - "Anki reposition new cards"
  - "Anki insert cards between existing cards"
  - "Anki shift position of existing cards"
  - "Anki new card positions"
---

Say you want two new Anki cards to go between cards at positions `10` and `11`. In Anki Desktop, open **Browse**, select the two new cards you want to move, and choose **Cards → Reposition**. Set **Start position** to `11` and **Step** to `1`. With **Shift position of existing cards** checked, Anki makes room at `11` and `12`. That can also move new cards in other decks, so check the positions across your collection before clicking **OK**. [Anki’s Reposition command](https://docs.ankiweb.net/manual/browsing#cards)

![A volunteer slides jackets along a rack to make room for an orange apron](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/0ad296c5cd02a31e35a3671f14dfe667e9546aa7d94f3402844fb7b7dc4ed302.webp)

## Find the positions you want to fill

1. Open **Browse** and switch to **Cards** mode using the toggle beside the search box. Right-click a column heading to show **Due** and **Deck**. Add **Question** if it helps you identify the cards. The **Due** column shows a queue position for a new card and a date for a review card. [Anki’s Browser columns](https://docs.ankiweb.net/manual/browsing#columns)
2. Search `deck:"Queue Lab" is:new`, replacing `Queue Lab` with your deck’s name. Click **Due** to sort the new cards by position. When the two neighbors are consecutive, use the second neighbor’s position as **Start position**. In the example, **Anchor** is at `10`, and **Next lesson** is at `11`. [Anki’s deck search syntax](https://docs.ankiweb.net/manual/searching#tags-decks-cards-and-notes)
3. Search `is:new` by itself, with no deck filter. Use this view to check positions. You’ll select the cards back in the deck view. Write down the names, decks, and positions of the other new cards whose **Due** number is `11` or higher, including **Other later** at `12` in **Other Deck**. [Anki’s card state search](https://docs.ankiweb.net/manual/searching#card-state)
4. Return to the deck search and select only **Insert A** and **Insert B**. In **Cards → Reposition**, enter `11` for **Start position** and `1` for **Step**. Leave **Randomize order** unchecked. Check **Shift position of existing cards** and click **OK** if the shifts you identified are acceptable. [Anki 26.09.4’s Reposition dialog](https://github.com/ankitects/anki/blob/c06370ff4d87cb48d825f90cc83e02b9a4e84ecd/qt/aqt/operations/scheduling.py#L134-L201)

If your neighbors are at `10` and `13`, positions `11` and `12` may already be free. Check both numbers across the collection. If neither is occupied by another new card, use start `11` and step `1` with **Shift position of existing cards** unchecked. If your target positions are occupied and shifting would move cards you need to keep in place, cancel and reconsider where to insert them.

## What Shift changes across decks

The example used seven synthetic cards in two ordinary decks, with a separate Basic note for each card. Both runs below started from the same numbers and used start `11`, step `1`, and randomization off. The scheduling backend received **Insert A** followed by **Insert B**. [Anki 26.09.4 release](https://github.com/ankitects/anki/releases/tag/26.09.4)

| Card | Deck | Before | Shift off | Shift on |
| --- | --- | ---: | ---: | ---: |
| Anchor | Queue Lab | 10 | 10 | 10 |
| Next lesson | Queue Lab | 11 | 11 | 13 |
| Insert A | Queue Lab | 50 | 11 | 11 |
| Insert B | Queue Lab | 51 | 12 | 12 |
| Other early | Other Deck | 9 | 9 | 9 |
| Other later | Other Deck | 12 | 12 | 14 |
| Seen card (review) | Queue Lab | Review due date | Same date | Same date |

With Shift off, **Insert A** shares `11` with **Next lesson**, and **Insert B** shares `12` with **Other later**. When both cards can enter the same study queue, their shared number leaves their relative order uncertain. With Shift on, **Next lesson** moves from `11` to `13` and **Other later** moves from `12` to `14`. So the shift starts at `11` itself and can reach a card you never selected in another deck. [Anki 26.09.4’s shift implementation](https://github.com/ankitects/anki/blob/c06370ff4d87cb48d825f90cc83e02b9a4e84ecd/rslib/src/scheduler/new.rs#L209-L298)

In both runs, **Seen card** stayed in review and kept its due date, interval, and review count. The collection’s review history was identical before and after each run. If you need to move a review card to another day, see how to use [Set Due Date in Anki](/blog/anki-set-due-date-vs-reset/).

## Verify the inserts and the cards that shifted

Check **Due** for both inserted cards. In the example, **Insert A** should be at `11` and **Insert B** at `12`. Run `is:new` again without a deck filter and compare the positions you wrote down, including **Other later** in the other deck. If the insert order is wrong or a card moved that you wanted to keep in place, choose **Edit → Undo** immediately and recheck the affected rows. Undo restored the original card states and positions after each test run. [Anki’s Browser Edit menu](https://docs.ankiweb.net/manual/browsing#edit)

To study eligible new cards in increasing position order, open **Deck Options** for the deck you study and find **Display Order**. Set **New Card Gather Order** to **Ascending position** and **New Card Sort Order** to **Order gathered**. Your daily limits still affect which cards appear. For examples with parent decks and subdecks, see the [Anki new-card order guide](/blog/anki-new-card-order/).

## What happens if you use a step of 2?

Start from the **Before** column again. Keep start `11`, Shift on, and randomization off. With **Step** set to `2`, where do **Insert A**, **Insert B**, **Next lesson**, and **Other later** land?

**Insert A** takes `11` and **Insert B** takes `13`. Anki shifted the other new cards at or above `11` by `4`, calculated as two selected cards times step `2`. **Next lesson** landed at `15`, and **Other later** at `16`. Use step `1` when you want consecutive positions in this example. [Anki 26.09.4’s position calculation](https://github.com/ankitects/anki/blob/c06370ff4d87cb48d825f90cc83e02b9a4e84ecd/rslib/src/scheduler/new.rs#L209-L298)

*AI helped research, draft, and edit this guide and generated its cover illustration. The example ran in a disposable macOS collection using Anki 26.09.4’s scheduling backend, build `c06370ff`. The desktop instructions follow Anki’s manual and released interface code.*
