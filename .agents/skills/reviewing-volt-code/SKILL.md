---
name: reviewing-volt-code
description: Reviews a change, a branch or an area of the Volt 2 client for faults in speed, memory, security, reactivity and leanness that the linter cannot see. Use before merging any branch, when asked to review or audit code, and as the last step of every change you make yourself.
---

# Reviewing Volt 2 code

`pnpm check` already enforces format, types, names, limits, package boundaries, unused code and the download budget. A review looks for what it cannot see.

## What counts as a finding

Report a finding only when you can name all four:

1. The place: file and lines.
2. The sequence: what a player, a room owner, a plugin or the server does to reach it.
3. The cost or the harm: a count, a size, a time, a leaked value, a wrong picture. Mark each number as measured or estimated.
4. The smallest fix.

Leave out style preferences, risks you cannot reach, and anything the linter already enforces. There is no quota: a clean area gets "no finding". Try to disprove each finding before you write it; look for the guard or the cache that already handles it.

A review changes nothing in the repository. Scratch scripts for measuring go outside it.

## Hotel sentences

The words of a window belong to the hotel. A window reads them by key with `useWindowTexts`, and `pack:assets` writes the keys of our windows to `window-texts.txt`. No sentence of a hotel's texts is written into code, also not as a fallback.

Run this on every branch before it merges, with the texts of the hotel you test in:

`python3 -I .agents/skills/reviewing-volt-code/scripts/find-hotel-sentences.py <ExternalTexts.json> <base>..<tip>`

It lists each added text of four or more words that is a hotel text word for word, with its key. Without a range it reads every tracked file. Each line it prints is a finding; the fix is the key.

## Where faults have been found before

Read the changed code against these. Each one was a real fault in this code.

Interface:
- A `followSource` read or a memo returns a new object or array per announcement, so every reader re-runs: a list re-sorts per room packet, a preview resets.
- A `For` over rows rebuilt from a packet is keyed by identity, so every row and image is created again.
- A long list is rendered whole instead of through `VirtualList` or `VirtualGrid`.
- A prop that holds a derived expression is read several times per event, and recomputes each time.
- Layout is read (`offsetWidth`, `getBoundingClientRect`, `scrollHeight`) in code that runs per frame or per pointer move.
- A lazy component waits under a condition inside a shared loading boundary, and holds the rest of the interface.
- A timer, listener, observer or subscription has no release.
- Props are destructured, or a prop is read once during setup where it must stay live.

Room engine (`scene`, `webgl`, `world`, `assets`):
- An update rebuilds an array, a map, a key string or sprite objects for furniture that did not change. Count the work for 2,000 pieces of furniture and 50 walking avatars.
- A getter recomputes from the whole floor or the whole room on every call, and a pointer move calls it.
- A map or cache grows for the length of a room visit or a session without a limit.
- A texture or buffer is uploaded whole when a few rows changed.
- A room change that nothing shows still causes an update and a draw.
- WebGL state set for one draw leaks into the next frame.

Security:
- A value from a packet, a plugin, a link or the hotel settings reaches an address, `url()`, `href`, `src`, a style, a storage key or an allocation size without an allow-list or a pattern at the point where it enters.
- A room owner or another player can make every visitor's browser send a request, open a page or act without a click.
- A regular expression that is applied to player text is slower than linear.
- A plugin can act as another plugin or as the client: its id, its message names, its storage keys, its links.
- A parse (`JSON.parse`, a number, a URL) of outside text has no failure path.

Leanness:
- Two components or style rules do the same job with small differences.
- A function or bundle of controls is passed through several components that only forward it.
- A helper, setting or wrapper has one caller, or a prop is never passed.
- State of the interface, such as which window is open, lives in `world`.
- A name breaks `docs/glossary.md`, or one thing has two names.
- Lines were joined or names shortened to fit a lint limit.

## Report

Lead with one sentence: how many findings of each rank and the most important one. Then the findings, ranked must fix, should fix, minor, each with its four parts. Then what you checked and found sound, and your coverage: what you read in full, what you sampled, what you did not reach. State what you ran and what you only read.

The person who fixes a finding treats it as a claim and reproduces it first, so give the exact sequence or payload.
