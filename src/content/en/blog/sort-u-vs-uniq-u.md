---
title: "sort -u vs uniq -u: Which Lines Survive?"
description: "Try seven flashcard rows in a Linux shell. Keep one copy of each line, find rows that occur only once, and check repeated fronts for different answers."
date: "2026-12-31"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/feb5d997ec3342946aa8934357af75a66b65bf12d248490ad6cd85387847bd94.webp"
keywords:
  - "sort -u vs uniq -u"
  - "sort | uniq"
  - "sort | uniq -u"
  - "uniq -d"
  - "uniq -c"
---

Run `sort -u` on these seven flashcards and you get five lines. Run `uniq -u` on the same file and you also get five. If you only check the line count with `wc -l`, you'll miss the fact that the second list has two seals and no plums.

`sort -u` prints one copy of each distinct line. `uniq -u` prints a line only if neither neighbor matches it. To find lines that occur **exactly once in the whole file**, put matching lines together first with `sort cards.psv | uniq -u`.

All three commands print their results to the terminal. The file still has seven lines.

![Two seal prints separated by a pear hang beside two matching plum prints on a drying line](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/feb5d997ec3342946aa8934357af75a66b65bf12d248490ad6cd85387847bd94.webp)

## Why both seals survive

Open a fresh terminal and run the examples in the same shell. This creates a temporary directory and sets `LC_ALL=C` so you get the same sort order. Each line in `cards.psv` has two fields, the front and back of a card, separated by a single `|`.

```sh
export LC_ALL=C
lab=$(mktemp -d) &&
  cd "$lab" &&
  cat > cards.psv <<'DATA'
bank|river edge
seal|animal
bank|lender
pear|fruit
seal|animal
plum|fruit
plum|fruit
DATA
```

Look at the lines immediately above and below each `seal|animal`. Now do the same for `plum|fruit`.

```sh
uniq -u cards.psv
```

```text
bank|river edge
seal|animal
bank|lender
pear|fruit
seal|animal
```

[GNU `uniq`](https://www.gnu.org/software/coreutils/manual/html_node/uniq-invocation.html) groups identical lines only when they're next to each other. Two other cards sit between the seals, so each seal forms a group of one. The plums form a group of two. With `-u`, `uniq` skips that whole group.

## One copy of each card or only the cards that appear once?

If you're cleaning up a deck before importing it, you probably want one plum. Run [GNU `sort`](https://www.gnu.org/software/coreutils/manual/html_node/sort-invocation.html) with `-u`.

```sh
sort -u cards.psv
```

```text
bank|lender
bank|river edge
pear|fruit
plum|fruit
seal|animal
```

Same line count. This time there's one plum and one seal. Both meanings of `bank` survive because `sort -u` compares complete lines by default.

`sort cards.psv | uniq` gives the same five lines here. Sorting brings the seals together, and plain `uniq` prints one line from each group.

Now suppose you want a list of cards that appeared just once in the original file. Before you run this, predict which cards will be left.

```sh
sort cards.psv | uniq -u
```

```text
bank|lender
bank|river edge
pear|fruit
```

You can check that result with `uniq -c`. It prints the size of each group next to the card.

```sh
sort cards.psv | uniq -c
```

```text
      1 bank|lender
      1 bank|river edge
      1 pear|fruit
      2 plum|fruit
      2 seal|animal
```

## Which front has two different answers?

Say you're reviewing the five cards from `sort -u`. You see `bank` on the front and answer “lender.” The back says “river edge.”

Try looking for repeated fronts in the original file. `cut` takes the first field of each line. The quotes around `'|'` tell the shell to pass that character to `cut` as the field separator. The other pipes send output to the next command. After sorting, `uniq -d` prints each repeated front once.

```sh
cut -d '|' -f1 cards.psv | sort | uniq -d
```

```text
bank
plum
seal
```

Once you've cut off the backs, there's no way to tell whether two cards had the same answer. So run `sort -u` while you still have both fields, then check the fronts again.

```sh
sort -u cards.psv | cut -d '|' -f1 | sort | uniq -d
```

```text
bank
```

Now every repeated front must have at least two different backs. Only `bank` does.

It's tempting to skip that check and ask `sort` for one card per front. Try it and look at which meaning of `bank` you get.

```sh
sort -t '|' -k1,1 -u cards.psv
```

```text
bank|river edge
pear|fruit
plum|fruit
seal|animal
```

`-t '|'` sets the field separator. The two numbers in `-k1,1` tell `sort` which fields to start and end the comparison on. Both are `1`, so it compares only the front. If you write just `-k1`, the key runs to the end of the line and includes the answer.

With `-k1,1`, both bank cards have the same key. GNU `sort -u` prints the first one it read, `bank|river edge`. Swap the two bank lines in the input and you'd get `bank|lender` instead.

If you want to study both meanings, give each front a clue, such as `bank (geography)` and `bank (finance)`. For a deck with a separate hint column, try the [awk field separator exercise](/blog/awk-field-separator/).

Tomorrow, try writing the pipeline that printed only `bank` from memory. A few days later, try it again and explain why `sort -u` comes before `cut`. Recalling the steps at spaced intervals helps you remember which command goes where. Nibomo’s [Linux Command Line deck](/catalog/packages/linux-command-line-flashcards/) has 100 cards in English covering `sort`, `uniq`, pipes, and other shell basics.

*AI assisted with research, writing, the cover image, and verification. The examples were tested on Debian 13 with GNU Coreutils 9.7 and `LC_ALL=C`.*
