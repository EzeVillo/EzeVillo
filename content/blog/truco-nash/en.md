---
title: I used math to break my own variant of Argentine truco
slug: truco-and-nash
date: 2026-12-28
topic: Truco a 3
summary: My friends and I invented a variant of truco, and some plays were too good. I wanted to know the right way to play it.
image: /assets/blog/truco-nash-en.png
imageAlt: Three truco cards and the result: 52.6% if you play first
project: https://truco.ezevillo.com/
---
Truco is the most popular card game in Argentina. Each player gets three cards, and you score by betting: *envido* is a bet on the points in your hand, and *truco* is a bet on who wins the cards. Bluffing is most of the game.

With friends I play a variant where the winner is whoever reaches **exactly 3 points**. Go over and you lose. That one rule changes everything: sometimes you don't want to win an envido, and sometimes you call it so the other player goes over.

While playing, I started to notice some broken plays. For example, at 2–2, the player who goes first can choose how to finish depending on their cards. With a good envido, you call the version that is worth exactly what you need, and win it. With a bad one, you call a normal envido, the other player wins it and goes over.

I wanted to know if you could find the right way to play **all of it**. I didn't know that already had a name: Nash equilibrium.

## What a Nash equilibrium is

It is a way of playing that nobody can take advantage of in the long run, even if they know exactly how you play. You can lose a game because of the cards. But if you take turns going first, the other player should not beat you more than half the time.

You can't just try every move as in chess, because you don't see the other player's cards. The answer is usually a mix: with these cards, call truco some of the time and stay quiet the rest. If you always did the same thing, they would read you.

The program uses a technique from poker solvers. It plays millions of rounds against itself and, at each decision, records how much it regrets not having done something else. Next time, it does the things it regretted most a bit more often.

Someone scores in every round, so the score always moves forward. That means the nine possible scores can be solved backwards: 2–2 first, 0–0 last.

## The first attempt wasn't enough

The first version is from July. 2–2 was not a problem, because that case can be calculated exactly: whoever goes first wins **75.04%** of the time. The others never quite settled, even with 12-hour runs. The limit was my computer's memory, and I left it there.

I came back to it on December 27, with a different approach to memory.

## The meter was cheating

To know whether the solution is good, a rival that knows it completely tries to beat it. The less it gains, the better. That number had been bad since July, even at 2–2, where I had the exact answer.

The problem was the rival: **it could see the hidden cards**. Of course it won. It had to be rewritten to use only what you can see at the table.

Along the way, each situation went from about 250 bytes to about 60, and situations that differed only in something that no longer mattered started sharing a slot.

## 2–0 wouldn't settle

That same night, all nine scores ran. Almost all of them came out well. 2–0 did not.

According to the solver, a player who is 2–0 up and goes first won about 31% of the time. It didn't add up to me, and that number couldn't be trusted yet: it came from the very score that hadn't settled.

I freed up memory to give it almost twice as much. It improved, but the table filled up again. My computer didn't have much more to add.

So I changed the approach: use the results themselves to throw out what was no longer useful. That unblocked it. Of the 75 million situations stored for one of the scores, only 3 million had been visited twenty times or more. The rest were plays nobody reaches by playing well. The program started to explore less of what was going badly and to delete what nobody reaches:

| 2–0 | Memory | Edge the rival could get |
|---|--:|--:|
| First run | 2.5 GB | 0.171 |
| With twice the room | 5 GB | 0.111 |
| Throwing out what's not useful | 1 GB | 0.058 |

The final run of all nine scores took about 35 minutes. 2–0 went down to 0.02 and the other eight to 0.006 or less. The initial 31% ended up at 32.6%. The number was close, but at that point there was no way to know.

## What the solution says

How often the player who goes first wins, if both play well:

| | Second has 0 | Second has 1 | Second has 2 |
|---|--:|--:|--:|
| **First has 0** | 52.6% | 50.6% | 33.7% |
| **First has 1** | 50.6% | 37.7% | 52.2% |
| **First has 2** | 32.6% | 49.4% | 75.0% |

- **Being ahead can be bad.** At 2–0 up you win 33% of the time if you go first and 66% if you go second.
- **At 1–1 it is better to go second.**
- **Sometimes it is right to fold**, even in the first round.

I had already found several of the broken plays by playing. Others were new. When I'm 2–1 up and go first, I almost never called *real envido*, a bigger bet. The solver calls it almost every time, even with 26, which is not a great hand.

## I beat the bots more often than it does

My game already had a campaign against 100 bots, and I win 95% of those matches. I simulated the same thing with the solver: **it won 87.8%**.

At first it looks like something is wrong, but it makes sense. The solver plays so that nobody can beat it, and it doesn't try to exploit one particular rival's mistakes. I already know those bots' habits.

## Putting it in the game

The full solution is 26.1 million situations in a 184 MB file. My server has 512 MB of memory in total, so the game reads it from disk on each move instead of loading it. It didn't fit on GitHub either, which rejects files over 100 MB, so it is downloaded separately at release time.

Now each bot asks the solver for part of its decisions. Number 100 in the campaign plays as before, and number 1 plays like the solver. If you want to face it, look for «El Nash de Espadas». It has been live since December 29.

## The fine print

It is an approximation. The rival I used to measure it is good, but a better one might find something more. Only 2–2 is solved exactly.
