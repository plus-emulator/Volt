# Solid stays after the comparison with other frameworks

Accepted on 28 December 2026 against React. Extended on 29 December 2026 with Svelte, Vue Vapor, Gea, Ripple, Octane and code without a framework.

We built the inventory window in each of them, with 5,000 pieces of furniture in 2,000 stacks. All versions share the styles, the stacking and the search, and show the same HTML in twelve states. The times are medians in milliseconds of processor time on the main thread. Every round ran in a fresh headless Chrome, and Solid took part in all three runs.

| Version               | Open and close | Search key | Scroll step | Selection | Furniture arrives | First opening | Memory of the page | JavaScript, Brotli | Of which our window | Rounds |
| --------------------- | -------------- | ---------- | ----------- | --------- | ----------------- | ------------- | ------------------ | ------------------ | ------------------- | ------ |
| No framework          | 6.7            | 1.7        | 2.5         | 1.5       | 2.4               | 14            | 1,017 KB           | 2.2 KB             | 2.2 KB              | 8      |
| Ripple 0.6.1          | 7.3            | 1.9        | 2.6         | 1.5       | 2.5               | 24            | 1,244 KB           | 12.5 KB            | 3.3 KB              | 14     |
| Octane 0.45.0         | 8.3            | 1.8        | 2.6         | 1.7       | 2.4               | 29            | 1,375 KB           | 31.6 KB            | 4.2 KB              | 6      |
| Solid 2.0.6           | 7.8            | 2.0        | 2.8         | 1.7       | 2.7               | 34            | 1,496 KB           | 15.5 KB            | 2.5 KB              | 22     |
| Vue Vapor 3.6.0-rc.21 | 8.2            | 1.9        | 2.7         | 1.6       | 2.7               | 32            | 1,465 KB           | 22.9 KB            | 2.6 KB              | 8      |
| Svelte 5.63.0         | 7.9            | 2.0        | 2.8         | 1.7       | 2.9               | 29            | 1,493 KB           | 17.7 KB            | 2.6 KB              | 14     |
| React 19.3.1          | 8.7            | 3.7        | 2.9         | 1.6       | 2.6               | 42            | 1,786 KB           | 60.6 KB            | 2.9 KB              | 8      |
| Gea 1.5.6             | 9.2            | 3.0        | 3.2         | 1.8       | 3.7               | 29            | 1,447 KB           | 11.6 KB            | 3.0 KB              | 8      |

Solid and Svelte are equally fast. Within one run they differed by less than 0.4 ms per action, and neither won every action. Ripple beat Solid on every action in both runs they shared, by 0.2 to 0.7 ms. It has had no release since 29 October 2026 and needs its own file type.

The first opening after the page loads is the weak spot of Solid. Only React was slower. A profile showed no single cause: the time is spread over many small functions that run for the first time.

Svelte is the more mature project. Version 5 has been stable since October 2024, and its lead developer wrote 24% of the commits of the last twelve months. Solid 2 has been stable since 17 November 2026, and its lead developer wrote 81%. We accept that risk for two reasons. Compiled Svelte components import `svelte/internal/client`, which is private, so a Svelte update could break plugins that were built before it. Our linter checks the script of a Svelte file, but not its markup.

The framework hardly matters in a room, because our own renderer draws it. In a profile of the client, Solid took no measurable time while the player stood still, 0.3% of the time while chatting and 1.4% while opening five panels.

Compare again when a framework saves more than 1 ms per action and has a stable, maintained release, or when Solid loses its lead developer.

## A lazy panel gets a boundary of its own

A Solid `Loading` boundary that has already shown something keeps it on screen while new content under it loads, and holds every change made together with that content until the load ends. A boundary that is new shows its fallback instead. So a `Show` inside an always mounted `LoadedPanel` held the whole interface whenever its lazy panel loaded for the first time: the chat of a room that was just entered, the opening of each panel, and a close pressed meanwhile, which was lost on a slow network.

`LoadedPanel` therefore takes the condition as `when` and builds the boundary inside it, so a boundary is always as new as its content. The code rule `lazy-panel-boundary` fails the check when a lazy component of the same file sits under a condition inside its boundary, or when a condition is a direct child of a `LoadedPanel`. It cannot see a lazy component that another file hides behind a condition. A `Loading` with `on` is allowed around a condition, because it shows its fallback again when `on` changes.
