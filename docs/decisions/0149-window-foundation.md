# The tokens and scrollbars of windows load with the first window

Accepted on 1 January 2027.

`window-foundation.css` holds the tokens that only lazy windows, cards and menus read, and the official scrollbars. `design-tokens.css` keeps what the first room shows, which includes the notices that can arrive before any window opens.

## Why

Nothing in the first room reads these 38 tokens, and its only part that always scrolls, the toolbar, hides its scrollbar. They still cost every player 0.6 KB. Without them the styles of the first room go from 8714 to 8103 bytes.

## Which file imports it

A part that loads later and reads one of these tokens, or scrolls, imports `window-foundation.css`. Most get it from a part that they already use: `Panel`, `ModalCard`, `SelectionCard`, `MenuFrame`, `LinkButton`, `VirtualList` or `VirtualGrid`. The plugin host imports it for the plugins.

The client shows a lazy part only after the stylesheets of that part are there, so no window appears without its colours. With this stylesheet held back for three seconds, the first window opened three seconds later and was complete in its first frame.

## A chunk of its own

`apps/hotel/vite.config.ts` gives the stylesheet its own chunk. The first window asks for one file more, which costs 0.2 KB more than one shared file.

Inside `window-parts` it would need no extra request. But then the bubble picker and the plugin host would load all of `window-parts`, which is 17 KB, for a few colours and a scrollbar.

## What it costs

On a very small screen the loading screen can scroll. Its scrollbar there is the one of the browser.
