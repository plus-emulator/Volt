# Windows share one chunk of parts

Accepted on 30 December 2026.

`apps/hotel/vite.config.ts` names four groups of modules for the bundler. Each becomes one chunk.

- `connection` opens the socket before the rest of the client is there. It must stay small, so it takes its modules first.
- `index` holds everything else that the client needs at its start.
- `window-parts` holds the parts of the interface that at least eight lazy windows use, such as the panel, the tab bar and the fields.
- `window-foundation` holds [the tokens and scrollbars of windows](draft-window-foundation.md).

## Why

Without groups the bundler makes a chunk for each set of windows that share code. That made 133 scripts, out of 239, smaller than 1.5 KB. The shop asked for 34 scripts and 19 stylesheets on its first opening. It now asks for 16 and 8, and they are 3.5 KB smaller, because one larger file compresses better than many small ones.

The first room also gets smaller: 4 scripts of 141.7 KB instead of 7 of 143.1 KB, and 1 stylesheet instead of 3.

In 60 pairs of cold loads at 20 Mbit/s the first paint did not move, 12 ms later in the median with a spread of several hundred. The chat bar showed 50 ms earlier in the median, and earlier in 39 of the 60 pairs.

## What it costs

`window-parts` is 7.6 KB. The first window of a session loads all of it, so a small window costs more when it is the first one: the clothes editor takes 3.7 KB more and the HC Center 4.4 KB. The windows after it do not pay for it again.

When the groups were made, an alert at sign-in went from 7 scripts of 2.9 KB and 3 stylesheets of 2.2 KB to 5 of 6.1 KB and 1 of 2.9 KB. The table in [decision 0043](0043-first-room-budget.md) holds the numbers of today.

Solid is now inside `index`. Plugins still get the same copy through the import map, as [decision 0013](0013-plugins.md) describes. A browser can no longer keep Solid from one release to the next.

## Why eight

| Used by at least | Requests of a window | Size of a window |
| ---------------- | -------------------- | ---------------- |
| no groups        | 23.4                 | 11.4 KB          |
| 20 windows       | 15.4                 | 11.6 KB          |
| 14 windows       | 12.8                 | 12.2 KB          |
| 8 windows        | 9.3                  | 13.0 KB          |

The numbers are the mean of 61 lazy windows, each as the first window of a session, counted from the static imports in the build. A part that fewer windows share stays with its windows.

## Rejected

- Only `window-parts`, without `index`. The bundler split the first room into 31 scripts.
- `entriesAware` groups, which merge small chunks by size. The first room grew by 7 KB or more.
- One script for each kind of Wired box. This was not built. A player who builds with Wired opens several kinds in a row, and would wait at each.
