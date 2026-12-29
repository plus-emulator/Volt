---
name: checking-in-the-hotel
description: Runs a change of the Volt 2 client in a real PlusEMU hotel, compares it with Volt side by side, and measures speed, memory and download size. Use before handing over any change that players can see or that claims to be faster or smaller, and when asked to test, prove, screenshot, benchmark, or match the look of Volt or the official Habbo client.
---

# Checking a change in the hotel

The client has no tests. A change is proven when you saw it work in a running hotel and, where Volt has the same feature, saw that players get the same result there. Code reading, type checks and a green `pnpm check` prove nothing about behaviour.

## What must run

- A PlusEMU emulator with its MariaDB database, the hotel's packed art, our client and Volt. [docs/hotel-setup.md](../../../docs/hotel-setup.md) describes the parts.
- The scripts take addresses from `CLIENT_URL` (default `http://localhost:32164`), `VOLT_URL` (default `http://localhost:8098`), and the database from `DATABASE` (default `plus`), `DATABASE_HOST` and `DATABASE_USER`.
- When one of them does not answer, say so and ask how this machine reaches a hotel. Do not report a change as checked without one.

## Open, act, look

Run the scripts in `scripts/`; each prints its usage without arguments.

1. Seed first. The emulator caches a room once it is loaded and a player once signed in, so insert rooms, furniture and balances before you enter. Change only rows of your own players and rooms.
2. `SESSION=<name> scripts/open-room.sh <shot.png> <room id> <player id>` signs the player in with a fresh ticket, enters the room, prints console errors and takes a 2× screenshot. Set `VIEWPORT='390 844' TOUCH=1` for a phone: `TOUCH=1` starts the browser with a coarse pointer, which the 44 px rules need. A small viewport or `agent-browser set device` alone leaves the mouse rules on. One player can be signed in once at a time.
3. With `AGENT_BROWSER_SESSION=<name>` exported: `scripts/press.sh "<button label>"`, `scripts/click.sh <x> <y>` and `scripts/double-click.sh <x> <y>` on the room, `scripts/say.sh "<chat line>"`, then `agent-browser screenshot <absolute path>` and `agent-browser errors`.
4. `KEEP=1 scripts/open-volt.sh <shot.png> <room id> <player id>` opens the same room in Volt. It needs about 22 seconds.
5. Look at every screenshot you take. A screenshot you did not look at is not a check.

Check more than the happy path: the empty state, the refused or failed state, what a second player in the room sees, and the database row after a change that should be saved.

Tool calls wait at most 60 seconds, so start a long measurement in the background and poll it. The headless browser hides scrollbars. The dev server sometimes serves a CSS Module empty after an edit: `touch` the file.

## Match the look

The reference for what players see is Volt; the official client's window layouts settle sizes that Volt does not show. `python3 -I scripts/unpack-hab.py <bundle.hab> <new folder>` unpacks an official bundle, and `python3 -I scripts/show-layout.py <layout file>` prints each element's position, size, caption and picture.

1. Take one part at a time: one button row, one card, one window.
2. Capture it in both clients with the same viewport, the same player and the same room.
3. Measure before you edit: read each element's box with `getBoundingClientRect()` in both clients and write a table of ours, reference and difference. Include text size, weight and colour.
4. Change, capture again, and put the two crops side by side in one picture.
5. Repeat for each state: rest, hover, pressed, chosen, disabled, and for the Night theme and the phone size. On touch our 44 px rule wins over the reference.

For a refactoring, the pass mark is zero differing pixels: `compare -metric AE before.png after.png null:` with animation stopped at the same moment.

## Measure speed, memory and size

- Measure on the built client (`pnpm build`, then serve `apps/hotel/dist`), never on the dev server.
- State one cause you expect and one number that will move, before you change code. Change one thing per measurement.
- Take before and after in the same session. Alternate the two builds for at least 11 rounds, and run the same build against itself once to learn the spread. A gain smaller than the spread is no gain.
- Prefer counts to clocks: bytes transferred, requests, draw calls, allocations, layout passes per frame, script time per drawn frame from a performance trace.
- `pnpm benchmark` runs five room scenes and prints frame times, dropped frames, script time, draw calls and texture memory against the targets for the device. Report the whole table before and after.
- For memory, repeat the action many times (enter and leave 60 rooms, open and close a window 50 times), force a collection, and compare heap snapshots. Flat is the pass mark.
- For download size, count the requests and compressed bytes of the first room from the network log of a cold load. `pnpm check:download-size` enforces the budget.

## Report

Say what you saw work and how, with the numbers and the pictures. Name each thing you did not check, such as a theme, a size, Safari, or a state you could not reach. Report a server fault with the emulator's file and line.
