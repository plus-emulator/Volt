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

The official client is the reference for the look; decision 0051 says why. Volt is the reference for behaviour. `python3 -I scripts/unpack-hab.py <bundle.hab> <new folder>` unpacks an official bundle, and `python3 -I scripts/show-layout.py <layout file>` prints each element's position, size, caption and picture.

### Compare a window with its official layout

Two scripts draw a layout with the window engine of the official client itself, so skins, colours, fonts and stretching are the official ones. They start neither the sign-in nor a connection to Habbo.

1. `python3 scripts/official-layout.py <bundle>/<layout> <picture.png>`, for example `friend-list/main_window_xml`, writes the picture and prints each element with its type, style and box. Use it to see what a window must look like before you build it.
2. Open our window, then run `python3 scripts/compare-with-official.py <bundle>/<layout> <browser session> '<css selector>' <picture.png>`. The picture shows the official window, ours, and the differing pixels in red. The output counts those pixels and lists each element whose box differs.
3. A layout shows every state at once and has example texts. The official script hides elements, sets texts and resizes the window. Look up what it does, then give the same state: `--only tab_container_1` shows one tab body and hides its siblings, `--show name,name` and `--hide name,name` change single elements, `--caption name=text` sets a text, and `--size 230x350` resizes. A name that occurs twice needs its parent: `contentArea/furni`. `--part name` compares one element when the layout holds more than the window. Report the options with the number.
4. The official client draws its own letters, so text differs by some pixels even when it is in the right place. Read the count outside the text first, then compare the text by its box, font, size and colour.
5. Lists, avatars, badges and other content that the script adds at runtime are not in the layout. Without them the count measures missing content, not the look. Give both sides the same content: fill our window from the database or a packet, and the drawing from a file with `--state <file.json>`. The keys, each with element names or paths as in point 3:
   - `captions`, `hidden`, `shown`, `only`, `selected` (a tab), `disabled`.
   - `colours` (`#rrggbb`), `boxes` (`[x, y, width, height]`, `null` keeps a side), `spacings` (pixels between the rows of a list), `pictures` (the path of a PNG, or the name of an official picture), `widgets` (properties of a widget, and `messages` for a chat bubble).
   - `rows`: a list of `{"list": name, "items": [state, …]}`. Each item is a state with one key more: `layout` (`<bundle>/<layout>`) for a row that has its own layout, or `template` (a name) for a copy of an element of this window. `"isSelected": true` chooses that row, for example a tab. A list or grid is emptied first; any other element keeps its children. Rows can hold rows.
6. Read the values in the official script. Say which ones you copied from our own window, because those cannot differ. The nearest box in the table is a guess by distance: check it in the picture.
7. `air:<asset>` instead of `<bundle>/<layout>` draws a layout of the AIR client, for example `air:user_view`. AIR is the newer fact where the two differ. When a name occurs twice, the script lists the full names. The skins and pictures stay those of the HTML5 client.

`OFFICIAL_CLIENT` is the folder with `habbo-air` and `generated` (default `/tmp/habbo-official/files`), `AIR_ASSETS` the `assets.jsonl` of the AIR client's index, `HOTEL_TEXTS` the hotel's `ExternalTexts.json`. The scripts know one version of the official client and stop at another. The pictures hold Habbo art: write them to `/tmp` or `.amp/in/artifacts`, never into a commit.

### Compare with Volt

1. Take one part at a time: one button row, one card, one window.
2. Capture it in both clients with the same viewport, the same player and the same room.
3. Measure before you edit: read each element's box with `getBoundingClientRect()` in both clients and write a table of ours, reference and difference. Include text size, weight and colour.
4. Change, capture again, and put the two crops side by side in one picture.
5. Repeat for each state: rest, hover, pressed, chosen, disabled, and for the phone size. On touch our 44 px rule wins over the reference.

For a refactoring, the pass mark is zero differing pixels: `compare -metric AE before.png after.png null:` with animation stopped at the same moment.

## Measure speed, memory and size

- Measure on the built client (`pnpm build`, then serve `apps/hotel/dist`), never on the dev server.
- State one cause you expect and one number that will move, before you change code. Change one thing per measurement.
- Take before and after in the same session. Alternate the two builds for at least 11 rounds, and run the same build against itself once to learn the spread. A gain smaller than the spread is no gain.
- Prefer counts to clocks: bytes transferred, requests, draw calls, allocations, layout passes per frame, script time per drawn frame from a performance trace.
- `pnpm benchmark` runs six room scenes and prints frame times, dropped frames, script time, draw calls, texture memory and the memory made per drawn frame against the targets for the device. Report the whole table before and after.
- For memory, repeat the action many times (enter and leave 60 rooms, open and close a window 50 times), force a collection, and compare heap snapshots. Flat is the pass mark.
- For download size, count the requests and compressed bytes of the first room from the network log of a cold load. `pnpm check:download-size` enforces the budget.

## Report

Say what you saw work and how, with the numbers and the pictures. Name each thing you did not check, such as a theme, a size, Safari, or a state you could not reach. Report a server fault with the emulator's file and line.
