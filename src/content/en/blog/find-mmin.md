---
title: "Find Files Modified in the Last Hour With GNU find -mmin"
description: "Use GNU find -mmin -60 to list files modified in the last hour on Linux. Try five files to see what changes with -mmin 60, +60, and a one-to-two-hour window."
date: "2026-12-29"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/fc18819a343071efc3e997a4ab680cf7262f03903322d56740f15dc44f8d0624.webp"
keywords:
  - "find files modified in the last hour"
  - "find -mmin"
  - "find -mmin +60"
  - "find mtime hours"
---

To find files modified in the last hour on Linux, use GNU `find` with `-mmin -60`. Leave off the minus sign before `60` and you'll miss a file you saved ten minutes ago.

```bash
find . -type f -mmin -60 -print
```

The dot starts the search in the current directory, including its subdirectories. `-type f` limits the results to regular files. The minus sign in `-60` means **less than 60 minutes** have passed since the file was last modified.

To specify hours, multiply by 60. Use `-mmin -120` for the last two hours or `-mmin -360` for the last six. If you've been using `-mtime -1`, that covers the last **24 hours**.

![An amber marble and a blue marble nearly touch across a chalk line, with three more marbles farther away](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/fc18819a343071efc3e997a4ab680cf7262f03903322d56740f15dc44f8d0624.webp)

## What happens if you drop the minus sign?

Suppose `find` starts at exactly 3:20 p.m. The past hour began at 2:20 p.m. With no sign before `60`, GNU `find` looks at just the **first minute** of that hour.

| Test | Time since the last modification | Matching timestamps in this example |
| --- | --- | --- |
| `-mmin -60` | Less than 60 minutes | After 2:20 p.m. |
| `-mmin 60` | At least 59 minutes and less than 60 minutes | After 2:20 p.m. through 2:21 p.m. inclusive |
| `-mmin +60` | More than 60 minutes | Before 2:20 p.m. |

A file saved at 3:10 p.m. matches only `-mmin -60`. A file saved at 2:20:30 p.m. is 59 minutes and 30 seconds old, so it matches **both** `-mmin -60` and `-mmin 60`. A file stamped exactly 2:20:00 p.m. falls outside all three tests.

These examples use past timestamps and omit `-daystart`. The [GNU manual](https://www.gnu.org/software/findutils/manual/html_node/Age-Ranges.html) explains the time units. You can check the exact cutoffs in the [GNU findutils 4.11.0 source archive](https://ftp.gnu.org/gnu/findutils/findutils-4.11.0.tar.xz). Look for `do_parse_xmin` in `find/parser.c` and `pred_timewindow` in `find/pred.c`.

## Find files modified between one and two hours ago

```bash
find . -type f -mmin +60 -mmin -120 -print
```

Both tests have to pass. At 3:20 p.m., `-mmin +60` selects files modified before 2:20 p.m. Adding `-mmin -120` narrows the list to files modified after 1:20 p.m. That leaves the hour in between, excluding both endpoints.

For longer searches, see [how find counts days](/blog/find-mtime/) or [how to search a calendar date](/blog/find-files-modified-on-date/).

## Try it with five files

Which file will show up in both the `-mmin -60` and `-mmin 60` results? Which files will pass the one-to-two-hour search? Pick the names before you run the commands.

| File | How long ago it was modified |
| --- | --- |
| `draft` | 10 minutes |
| `edge` | 59 minutes 30 seconds |
| `invoice` | 60 minutes 30 seconds |
| `notes` | 90 minutes |
| `archive` | 125 minutes |

Paste the whole block into Bash on Linux with GNU `touch` and GNU `find`. Run it in one go. Each search reads the clock when it starts, so a 30-second pause can push `edge` past the hour.

The script prints the path to a temporary directory, then creates five empty files there. The parentheses keep your shell in its original directory. The files stay in the temporary directory so you can inspect them afterward.

```bash
(
  set -euo pipefail
  lab=$(mktemp -d /tmp/find-mmin.XXXXXXXX)
  cd "$lab" || exit 1
  pwd

  touch -d '10 minutes ago' draft
  touch -d '3570 seconds ago' edge
  touch -d '3630 seconds ago' invoice
  touch -d '90 minutes ago' notes
  touch -d '125 minutes ago' archive

  for n in -60 60 +60 -120; do
    printf 'find -mmin %s\n' "$n"
    find . -type f -mmin "$n" -print | sort
  done
  echo 'find -mmin +60 -mmin -120'
  find . -type f -mmin +60 -mmin -120 -print | sort
  echo 'find -mtime -1'
  find . -type f -mtime -1 -print | sort
)
```

### Check your predictions

On Debian 13 with GNU findutils 4.10.0, the commands printed these files. The table leaves out the `./` prefix.

| Test | Files printed |
| --- | --- |
| `-mmin -60` | `draft`, `edge` |
| `-mmin 60` | `edge` |
| `-mmin +60` | `archive`, `invoice`, `notes` |
| `-mmin -120` | `draft`, `edge`, `invoice`, `notes` |
| `-mmin +60 -mmin -120` | `invoice`, `notes` |
| `-mtime -1` | All five |

Only `edge` matches both `-60` and `60`. It's just under an hour old. The other file in the last hour, `draft`, is too recent to match `60`.

For the one-to-two-hour search, start with the three files that match `+60`. Adding `-120` drops `archive` because it's five minutes over the limit. That leaves `invoice` and `notes`.

In a few days, try writing the one-to-two-hour search from memory. Once the example is less familiar, you'll have to recall which sign goes with each limit. Check your answer with a fresh set of files. The [40-card GNU find deck in English](/catalog/packages/gnu-find-mtime-time-window-flashcards/) offers more practice with `-mmin` and other time filters.

*Nibomo publishes this article and offers the linked deck. AI assisted with research and writing and generated the illustration.*
