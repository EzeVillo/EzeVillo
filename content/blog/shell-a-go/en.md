---
title: I moved 50,000 lines of shell to Go
slug: from-shell-to-go
date: 2026-12-30
topic: Git Review
summary: Eight working days for the CLI, then a night and a morning for the tests. What broke along the way, and how I kept the behavior from changing.
image: /assets/blog/shell-a-go-en.png
imageAlt: Opening a review: 11.7 seconds in shell and 1.9 in Go
project: https://git-review.ezevillo.com/
---
Git Review is my tool for reviewing pull requests from the terminal or the IDE. Its core, the part that talks to Git, was 16,700 lines of shell. On Windows, opening a review took almost 12 seconds.

On December 6 I hit the case that made me take it seriously. One safety check, the kind that runs before anything is touched, took **2 minutes and 21 seconds** in my own repository. It went through 6,239 folders and started a process for each one.

## Why it was in shell

Because it didn't start as a program. On June 19 it was **three Git aliases**: one to start a review, one to finish it and one to clean up.

The idea was to see the whole pull request at once, as if it were my own uncommitted changes. That way I could read it in my editor, run it and fix things right there. At the end, those fixes moved to a separate branch.

A Git alias that does more than one thing is written in shell, and that was enough: it was a few Git commands, one after another. There was nothing to compile, and a script installed it.

Within 21 minutes the aliases were already three scripts, with 351 lines. Then came reviewing commit by commit, looking again at only what was new, comments, and the IDE extensions, which call the same tool underneath:

| Date | Lines of shell |
|---|--:|
| June 19 | 351 |
| June 27 | 2,553 |
| August 30 | 8,313 |
| November 10 | 12,061 |
| December 6 | 16,739 |

There was never a moment when I chose shell for a 16,000-line program. Each step added a little more to something that worked. In November I had already ruled out changing languages, because I had no measurement to justify it.

## Why it was slow

Shell starts a process for almost everything: cutting a string, reading a line, asking Git something. On Linux that is cheap. On Windows, even an empty subshell cost about 16 milliseconds, and each operation started between 54 and 81 Git processes, not counting the rest.

I had already tried something smaller. In November, a helper written in C took over part of the work, and saving got only 12.6% faster. The coordination was still in shell, and that was where the time went.

I looked at Rust too. Since the expensive part was creating processes, the difference with Go would be minimal, and I was already shipping Go binaries for the terminal interface. I chose Go.

## How long it really took

The first commit is from December 7 and the Go version came out on the 20th. Six of the days in between have no migration commits at all, so it was **eight working days**:

| Day | What happened |
|---|---|
| 7 | First prototype |
| 8 to 10 | Most of the commands |
| 12 | More commands |
| 18 | Back to it after five days |
| 19 | I decide to keep only Go, and the shell is deleted |
| 20 | Last failures fixed, and it ships |

The tests came later, between the night of the 29th and the morning of the 30th: another 33,400 lines of shell gone, replaced by about 21,400 in Go.

## Which models I used

- **Opus 5.5**, orchestrator, with high reasoning.
- **Grok 4.7**, implementer of much of the code. It varied between high and extra high reasoning, and between normal and fast speed.
- **Opus 5.6**, for moving the tests, with high reasoning.

## Migrating without turning anything off

The first step was a Go program that handled the cases it knew and passed anything unusual to the old shell. The condition was that it had to decide **before writing anything**. If Go had already moved the review to the next commit and then called the shell, it would move twice.

To know whether both did the same thing, each case ran with shell and with Go on identical repositories. I compared everything left behind: output, errors, exit code, Git configuration, branches and files. On Windows and on Linux.

That let me go command by command, with the tool working the whole time.

## What broke

**Arguments changed on their own.** When Go started the shell that comes with Git for Windows, it reinterpreted what it received. `origin/x@{0}` arrived as `origin/x@0`, and a `*` arrived as the list of files in the folder. The comparisons had missed it because no case used those characters.

**`010` is not always ten.** One place read it in base eight and another in base ten.

**The colors disappeared.** The change summary came out without colors and with a different width, because Git detects whether it is writing to a terminal or to another program. Comparing text was not enough to notice. Someone had to look at it.

**Tests that simulated failures stopped simulating them.** Many of them planted a fake `mv` or `git` to see what happened when something went wrong. Go moves files by itself, without calling `mv`, and on Windows it did not even see that fake `git`. Those were exactly the tests that make sure you don't lose a comment, so they needed another way to cause the failure.

**Keeping both got stranger every day.** At one point there were about 470 different reasons for Go to fall back to shell. On the 19th I decided to end that: either Go did it, or it stopped existing. That night 31,570 lines were deleted at once.

## The result

A change with 50 files and 13 commits, on Windows. Each number is the median of seven runs:

| Command | Shell | Go | Speedup |
|---|--:|--:|--:|
| `start` | 11.7 s | 1.9 s | 6.2× |
| `next` | 1.4 s | 0.2 s | 7.0× |
| `save` | 7.4 s | 2.8 s | 2.7× |
| `continue` | 7.1 s | 1.4 s | 5.1× |
| `finish` | 7.1 s | 1.5 s | 4.6× |

## The tests were shell too

With the tool already out, I still had one doubt: whether the tests were as good as before. A migration like this can pass every test and still have lost something nobody was testing.

What helped most was making each Git call fail, one at a time, in the commands that write. That turned up real bugs. One of the tests had even been hiding a stuck review: after the failure it cleaned everything up by hand, which no user was going to do.

## The size

The tool and its tests added up to about 50,000 lines of shell. The whole repository, with the IDE extensions, was around 160,000.
