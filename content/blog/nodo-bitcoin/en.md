---
title: A Bitcoin node on a 2014 tablet
slug: bitcoin-node-on-a-tablet
date: 2026-09-23
topic: Bitcoin node
summary: An LG with less than 1 GB of RAM that validates the whole chain. It needed a new system, a sync done somewhere else, and a fight for every megabyte.
image: /assets/blog/nodo-bitcoin-en.png
imageAlt: The tablet with the node's panel running and the text “886 MB of RAM”
project: https://github.com/EzeVillo/lg-v480-bitcoin-node
---
I had an unused LG G Pad 8.0 from 2014 and wanted to know if it could run a Bitcoin node. A node checks for itself that every block follows the rules, without trusting anyone. It doesn't make money.

The tablet has 886 MB of usable RAM. The microSD card, which I thought was 64 GB, turned out to be 32. The full chain takes hundreds of gigabytes, so the node had to be *pruned*: it validates everything but keeps only the latest blocks.

I started on September 19 at midnight. By the night of the 21st it had the full chain, and the 22nd and 23rd went into keeping it from crashing.

## Replacing the system

Bitcoin Core wouldn't start on Android 5. It needed LineageOS 14.1, and to install that I first had to **go back** to Android 4.4.

LG's tool for doing that is from 2014, and on Windows 11 it refused to work. It said a component was missing when it was installed. The real cause was absurd: it was looking for a Windows visual theme setting that no longer exists. With that fixed, it wrote the system and then crashed while closing. I had to read the log to confirm it had finished properly.

Before erasing anything, I saved a copy of the original partitions. It's the boring part that saves you if something goes wrong.

## The Wi-Fi that didn't come back

At four in the morning the node was already starting on its own, except for one detail: after a restart, the tablet remembered the network but didn't connect until you tapped “Connect”.

It was a bug in that build of LineageOS. A startup script didn't work, because the system blocked it. The solution was a small app that makes that tap for you and watches the connection. That app later became the panel.

## Syncing somewhere else

To trust the present, a node has to check all of history since 2009. The tablet was at 2.8% when I decided to do it on the computer and copy it over.

You can: Bitcoin Core's data is the same on both. The PC took about a day. At first I gave it 10 GB of memory and the computer became unusable, with half a gigabyte free, so I went down to 6.

Then came copying 19.5 GB to the microSD card. After 84 minutes of writing, **the card reader disappeared**. Windows no longer recognized it, in another port or after a restart.

What cleared it up was putting the card straight into the tablet: everything was there. The reader was the one failing. All 573 files were verified one by one from the tablet, and the node started with the full chain.

## Android kills the node

On the night of the 22nd I was preparing a post for X with a picture of the panel, and right then the node restarted. Android had killed Bitcoin Core because it ran out of memory.

I had helped: a while earlier I had raised the memory limit for pending transactions from 20 to 64 MB.

From then on it was about collecting megabytes:

- **The configuration.** The limit went back to 20 MB, the cache went from 64 to 32, and connections were capped at 12.
- **The panel.** It was a web page inside an app and used about 60 MB. Rebuilt as a native screen, it ended up between 9 and 12.
- **The panel's data.** Each query started a pile of processes. Two rounds of improvements took it from 1.4 seconds to under half a second.
- **Android.** More than 25 components were disabled, and later the launcher and the keyboard too. Most of them freed very little, because they weren't even in memory.

Every test was slow. On startup, Bitcoin Core checks the last six blocks again, and on that tablet it takes about 12 minutes.

## The battery

It was going to stay plugged in forever, and keeping an old battery at 100% all day is not a good idea. A tiny C program stops charging at 70% and allows it again at 50%.

## Against the official requirements

Bitcoin.org publishes [Bitcoin Core's requirements](https://bitcoin.org/en/bitcoin-core/features/requirements). I'm comparing against two: the bare minimum, with trimmed-down settings, and the recommended one.

| | The tablet | Minimum | Recommended |
|---|---|---|---|
| RAM | 886 MB | 256 MB | 2 GB |
| Disk | 32 GB | 7 GB | 750 GB |
| Processor | 1.2 GHz ARM | Most ARM chips | ARM above 1 GHz |

On paper, the tablet clears the minimum with room to spare. In practice, those 886 MB are also for Android, Tor and the panel, and Android isn't even on the list of systems: they ask for Windows, macOS or Linux.

The disk minimum fell short: my pruned node took 19.5 GB. The blocks are only 3 of those; almost all the rest is the list of unspent coins, which can't be pruned. For a node that runs comfortably, they also [ask for a 100 MB/s disk](https://bitcoin.org/en/full-node#minimum-requirements). The copy to the microSD card had averaged about 4.

For Tor I didn't find a minimum that works as a comparison. The project asks for [512 MB of RAM](https://community.torproject.org/relay/relays-requirements/), but for servers that carry other people's traffic, and the tablet only uses it for its own connections. I didn't find an official requirement for the two together either.

## How it ended up

The node connects through Tor, starts on its own and shows its status on the screen. On October 6 it had been running for 12 days straight, with RAM at around 75%.

In November I updated Bitcoin Core, and had to turn off a new feature that opened eight reading threads. The panel got a fix too: it sometimes said “Starting Bitcoin Core” when the node had been on for weeks, because it took any slow answer for a startup.

I wanted to know if a 2014 tablet could run a Bitcoin node. It can. The computer checked the history since 2009, but since then the tablet has checked every new block itself.
