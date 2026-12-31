---
title: I turned an old tablet into a touch monitor
slug: tablet-as-a-touch-monitor
date: 2026-12-31
topic: Glitch
summary: Over a cable, at 30 frames per second, with a finger as the mouse. The hardest part was a hang that depended on the exact size of the data.
image: /assets/blog/tablet-monitor.jpg
imageAlt: The desk with two monitors and, below them, the tablet as a third screen, showing the Truco a 3 scorekeeper and the Windows taskbar
project: https://github.com/EzeVillo/glitch
---
Glitch is a pet that lives on an LG G Pad 7.0 from 2014, next to my computer. It tells me when an AI agent has finished or needs permission for something.

The tablet has a 7-inch screen, a quad-core 1.2 GHz processor, 878 MB of usable RAM and Android 5.

On December 30, at 11:56 pm, I decided it should also be an extra monitor. Fifteen minutes later it was already showing part of my screen. By 1:08 it worked with a finger, and by 1:25 I had restarted the computer and it was still working.

## How it works

1. A driver makes Windows believe there is one more monitor, at 1280 × 800, the tablet's resolution.
2. The graphics card captures that screen and compresses it.
3. The video travels over the USB cable and the tablet draws it.
4. Touches come back over the same cable, and Windows receives them as if from a touch screen.

The driver is [Virtual Display Driver](https://github.com/VirtualDrivers/Virtual-Display-Driver), an open project. The rest is in Glitch.

## It had to be over the cable

There were two options for sending the video:

- **Over Wi-Fi**, the way Glitch already worked. In early December the USB connection kept dropping, so I had moved it to the network.
- **Over the cable**, which was already plugged in to charge the tablet. That way the video doesn't depend on the network.

I chose the cable. Windows showed the tablet's files without any trouble, so the cable worked. Two things were failing:

- **The computer couldn't find it.** The new version of `adb`, the program that talks to Android, doesn't get along with LG's 2014 driver. It has a compatibility option that solves it.
- **The connection dropped.** A harmless query, asking for the list of open connections, takes down the service on that Android. The solution was to never make it.

## The 512-byte hang

With a still picture it worked perfectly. When I added touch and things started to move, the video froze.

USB sends data in 512-byte packets. The receiver knows a transfer has ended when a shorter packet arrives. If the transfer is **an exact multiple of 512**, there is no shorter packet, and the tablet keeps waiting for something that never comes.

The size of each video frame changes all the time, so sooner or later one landed on it. To confirm it, I forced transfers of that size, and it hung three times out of three.

The fix is to add a few bytes of padding so that none of them has that size. The first attempt solved half of it: it stopped hanging, but dropped to 14 frames per second. I also had to adjust how much data could be on its way at once.

It ended up at **30 frames per second**, with about 27 milliseconds between the computer sending the picture and the tablet drawing it. That number doesn't include the capture.

## Using it with a finger

| On the tablet | On Windows |
|---|---|
| Tap | Click |
| Swipe | Scroll |
| Press and hold | Right click |
| Two fingers | Zoom |
| Three fingers, one second | Turn the monitor off |

There is one limit set by Windows: windows opened as administrator can't be touched this way.

## The details you find by using it

**If I unplug the cable, the monitor goes away instantly.** Otherwise, windows stay on a screen that no longer exists.

**While it's a monitor, Glitch doesn't ask anything.** If I'm using it that way, I'm at the computer. It only plays its sounds.

**If I lock the PC, Glitch comes back.** At first it didn't until you pressed Enter. The lock screen that shows the time still counts as your desktop, and I had to ask Windows in another way.

**Now everything goes over the cable**, including notifications and permissions. If it's unplugged, it continues over Wi-Fi. In the test it took less than half a second to switch.
