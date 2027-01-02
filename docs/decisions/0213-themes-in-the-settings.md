# The client ships two themes, and the official look stays the standard

Accepted on 2 January 2027.

Other settings has a Theme list with Standard, Liquid glass and Cyberpunk. Liquid glass also has a Dark mode switch and a Glass clarity slider. Volt has the same choices, and its players missed them here.

Decision 0051 said that the client ships one look. It still opens in that look, to the pixel, until a player chooses another one. The official client has no themes, so the words of these settings are our own, and this record names the difference.

A theme is still one stylesheet of tokens without code, as [decision 0025](0025-themes.md) says. Its file loads only when a player chooses it. The choices stay on the device.

Each theme has one rule outside `:root`. The keys of the on-screen keyboard carry dark pictures of arrows, so a dark theme gives the elements with `data-key` a light ground. That rule too sets only properties.

## Themed roles

Most windows write their own official colours, so a theme that sets only the shared tokens leaves light text on light cards. A window now reads such a colour as `var(--themed-sheet, #f6ebd7)`. The name after `--themed-` says what the colour does: text, sheet, edge, band, good. The second value is the official colour.

No file of the client sets a themed role. Without a theme every window therefore keeps its official value, and the first room does not pay for a list of tokens. This replaces the advice of decision 0025 to move each such colour into `window-foundation.css`.

A theme that leaves a role out keeps the official colour there, so a hotel's older theme still opens. Six titles and texts that stood on a dark band now follow `--color-text-on-dark` and `--color-text-on-field` instead of `--color-window-title` and `--color-text-on-bubble`, so an older theme that coloured them must set those tokens.

## Settings of a theme

An entry of `themes` may say `hasDarkMode` and `hasGlassClarity`. The client then sets `data-dark` and `--glass-frost` on the page, and the theme decides what they change. A theme without the flags shows no extra settings. Flags are used instead of the title, so a hotel can give its own theme the same settings.

The theme's stylesheet stands at the end of `body`. Panels add their art to `head` in the same layer when they open, and the later sheet wins.

## No blur behind glass

Liquid glass lets the room shine through its windows, but does not blur it. Clarity changes how much shines through.

A backdrop blur is drawn again in each frame in which the room moves. We dragged a room of 2,006 items under three open windows, with a software renderer, three rounds in turn. The mean time of a frame was 35.1, 33.7 and 26.1 ms in Standard, 34.6, 32.0 and 24.9 ms in Liquid glass, and 62.9, 62.4 and 51.8 ms in Liquid glass with a blur of 12 pixels. A graphics card makes the blur cheaper, but the players with the slowest computers would pay most.

The glass therefore lets at most a sixth of the room through, also at the clear end, so text stays readable without a blur.

## Sizes

A theme may write radii as numbers, because it sets the tokens themselves. The check of decision 0189 therefore skips `public/themes`.

## Rejected

- Volt's own themes. They are 790 KB of CSS that selects its elements one by one.
- A second set of colours for every window in the client. Every player would download it.
