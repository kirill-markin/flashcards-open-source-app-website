---
title: "Linux umask Practice: Why Eight Masks Give You a 640 File"
description: "Predict new file and directory permissions on Linux. Work backward from a 640 file, then use a second result to identify the umask. Includes worked answers."
date: "2026-12-25"
image: "https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/38c60d2436504d50d486487d9fd951f646ba4207229f760ae39c2860b6006d26.webp"
keywords:
  - "Linux umask practice"
  - "umask calculation"
  - "umask 027"
  - "Linux file and directory permissions"
---

A program asks Linux to create `report.csv` with mode `666`. You check the new file and see `640`. Looks like `umask 027`, right?

You could have it write a million more reports the same way and still have eight possible answers. Have the same process create **one directory** with mode `777`, keeping its umask unchanged, and you can tell exactly which mask it used.

![Eight brass keys with matching round heads sit in a blue canvas roll, one pulled up to reveal its teeth](https://czaixyl0esghkd4s.public.blob.vercel-storage.com/marketing/38c60d2436504d50d486487d9fd951f646ba4207229f760ae39c2860b6006d26.webp)

## Why subtracting 027 gives you the wrong file permissions

With `umask 027`, the file comes out `640` and the directory comes out `750`. Try subtracting the mask from each request in octal. You’ll get the directory right. For the file, you’ll get `666 - 027 = 637`.

Look at that last `7`. Somehow everyone else got permission to execute a CSV file the program never asked anyone to execute.

**A umask can only remove permissions.** The program chooses which ones to request. Its umask tells Linux which ones to cross out when it creates the file or directory.

Read the three octal digits from left to right as owner, group and other. Within each digit, add up the [permission bits](https://manpages.debian.org/trixie/manpages/inode.7.en.html) for read (`r = 4`), write (`w = 2`) and execute (`x = 1`). So `rw-` adds up to `6`, and `rwx` adds up to `7`.

For `027`, leave the owner’s permissions alone, cross out group write and cross out everything for others.

| Step | Owner | Group | Other | Octal |
| --- | --- | --- | --- | --- |
| File request | `rw-` | `rw-` | `rw-` | `666` |
| Directory request | `rwx` | `rwx` | `rwx` | `777` |
| Bits to cross out | `---` | `-w-` | `rwx` | `027` |
| New file | `rw-` | `r--` | `---` | `640` |
| New directory | `rwx` | `r-x` | `---` | `750` |

The umask calculation is `requested mode & ~umask`. The `~` flips the mask’s bits. For `027`, that leaves `750` in the nine ordinary permission bits. The `&` keeps only bits present on both sides, so `666 & 750 = 640`. Subtraction works for `777` because every bit you want to remove is there.

For these exercises, we know what the program requested and nobody changed the permissions afterward. The parent directory has no default access control list (ACL). If it has one, [Linux uses the inherited ACL and ignores the umask](https://manpages.debian.org/trixie/manpages-dev/umask.2.en.html).

## Which other masks give you a 640 file?

Change just the last digit of the mask from `7` to `6`. With `umask 026`, you cross out only `rw-` for others. On the file, that’s all there was to cross out anyway.

On the directory, `x` survives. You get `751` instead of `750`. For a directory, `x` means **search**. Someone in the other class who can reach the directory can now look up a known name inside it, even though they can’t list its contents.

The same trick works for the owner and group. Compare the file request `rw-rw-rw-` with the result `rw-r-----`, three letters at a time.

| Class | What happened | Possible mask digits |
| --- | --- | --- |
| Owner | Both `r` and `w` survived. | `0` or `1` |
| Group | Only `w` disappeared. | `2` or `3` |
| Other | Both `r` and `w` disappeared. | `6` or `7` |

Each row gives you two choices because the file request left out `x` in all three places. You can cross out an absent `x` or leave it alone. Nobody looking at the file will know which you did.

Pick one digit from each row. That gives you 2 × 2 × 2 = 8 masks.

A test on Linux tried all 512 masks from `000` through `777`, creating a fresh file and directory for each one. These were the only eight pairs where the file came out `640`.

| umask | File requested as `666` | Directory requested as `777` |
| --- | --- | --- |
| `026` | `640` | `751` |
| `027` | `640` | `750` |
| `036` | `640` | `741` |
| `037` | `640` | `740` |
| `126` | `640` | `651` |
| `127` | `640` | `650` |
| `136` | `640` | `641` |
| `137` | `640` | `640` |

You can recover the mask from the directory alone. Suppose you got `750`. Since the program asked for all nine bits, every dash in `rwxr-x---` marks a bit the mask removed. Read those missing bits as `--- -w- rwx` and you’ve got **`027`**.

## Try four more pairs

For each pair, the process keeps the same mask. In the first three questions it requests `666` for the file and `777` for the directory. Write down your answers before you scroll.

1. The mask is `002`. What modes do you get?
2. The mask is `111`. Which of the two items keeps every permission the program asked for?
3. You get a `644` file and a `744` directory. Which mask did the program use?
4. This time the program requests `666` for the file and **`770`** for the directory. You get `640` and `750`. Which masks still fit? What’s the smallest change you could make to the next directory request to tell them apart?

## Check your answers

1. **File `664`, directory `775`.** Cross out write for others. Their `rw-` becomes `r--` on the file, and `rwx` becomes `r-x` on the directory.
2. **The file keeps `666`.** The mask removes only `x` bits. The directory loses all three and ends up with `666` too. Even the owner has no search bit on that directory.
3. **`033`.** The directory kept all the owner bits. Group and other each kept only read. The missing bits in both cases are `-wx`, worth `2 + 1 = 3`. On the file, write was the only one of those two bits available to remove.
4. **`026` and `027` both fit.** The directory kept the owner and group `x` bits. Neither request included `x` for others. Ask for `771` on a fresh directory to test just that bit. If you get `751`, the mask was `026`. If you get `750`, it was `027`.

## Run the experiment on Linux

The test used Python 3.12.16 in a Linux 6.12.76-linuxkit container. To reproduce the table, run this as a standalone Python script. It [sets the process umask](https://docs.python.org/3.12/library/os.html#os.umask) for each pair and restores it afterward. The three columns show the mask, file mode and directory mode in octal.

```python
import os
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory() as tmp:
    for mask in range(0o1000):
        report = Path(tmp) / f"report-{mask}.csv"
        folder = Path(tmp) / f"folder-{mask}"
        previous = os.umask(mask)
        try:
            report.touch(mode=0o666, exist_ok=False)
            folder.mkdir(mode=0o777)
        finally:
            os.umask(previous)

        file_mode = report.stat().st_mode & 0o777
        dir_mode = folder.stat().st_mode & 0o777
        if file_mode == 0o640:
            print(f"{mask:03o} {file_mode:03o} {dir_mode:03o}")
```

To check question 4, change the [directory request](https://docs.python.org/3.12/library/pathlib.html#pathlib.Path.mkdir) in `folder.mkdir` to `0o770`, then `0o771`. Leave the `0o777` in the `stat()` lines alone. Those lines read all nine permission bits.

## What to practice tomorrow

Write down just `666 → 640` and `770 → 750`. See if you can name the one permission neither request tested before you do any arithmetic. Then try the [Linux umask flashcards](/catalog/packages/linux-umask-flashcards/). Some cards ask you to choose which mode to request next to tell two masks apart.

If converting `-wx` to `3` slowed you down, the [32 Linux file permissions flashcards in English](/catalog/packages/linux-file-permissions-flashcards/) cover `rwx`, octal modes, directory access and `chmod`. Try to recall each answer before flipping the card. Spacing those attempts over several days helps you remember the conversions long after you’ve finished the worksheet.

For practice deciding who can open a file once it exists, try the [Linux file permissions worksheet](/blog/linux-file-permissions-practice/).

*AI assisted with drafting, testing and editing.*
