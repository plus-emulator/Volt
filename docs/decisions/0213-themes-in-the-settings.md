# Two themes come with the client, and the official look stays the standard

Accepted on 2 January 2027.

In a hotel that offers them, Other settings has a Theme list with the official look, Liquid glass and Cyberpunk. Liquid glass also has a Dark mode switch and a Glass clarity slider. Volt has the same choices, and its players missed them here.

Decision 0051 said that the client ships one look. It still opens in that look, to the pixel, until a player chooses another one. The official client has no themes, so the words of these settings are our own, and this record names the difference.

These two themes hold no code, though [a theme may](0025-themes.md). Each is a folder that [a hotel installs](0208-installed-plugins-and-themes.md), and its files load only when a player wears it. The choices stay on the device.

Both themes follow the look of Volt's themes with the same names. They share their shapes in `themes/shared/public/shapes.css`, which the build copies into each theme. The file [selects named parts](0214-named-parts-for-themes.md).

## Themed roles

Most windows write their own official colours, so a theme that sets only the shared tokens leaves light text on light cards. A window now reads such a colour as `var(--themed-sheet, #f6ebd7)`. The name after `--themed-` says what the colour does: text, sheet, edge, band, good. The second value is the official colour.

No file of the client sets a themed role. Without a theme every window therefore keeps its official value, and the first room does not pay for a list of tokens. This replaces the advice of decision 0025 to move each such colour into `window-foundation.css`.

A theme that leaves a role out keeps the official colour there, so a hotel's older theme still opens. Six titles and texts that stood on a dark band now follow `--color-text-on-dark` and `--color-text-on-field` instead of `--color-window-title` and `--color-text-on-bubble`, so an older theme that coloured them must set those tokens.

## Settings of a theme

A `theme.json` may say `hasDarkMode` and `hasGlassClarity`. The client then sets `data-dark` and `--glass-frost` on the page, and the theme decides what they change. A theme without the flags shows no extra settings. Flags are used instead of the title, so a hotel can give its own theme the same settings.

These settings, the themed roles and the named parts came with theme contract 2.1. A client with contract 2.0 refuses a theme that asks for 2.1, because it would show that theme without art and with text that cannot be read.

The theme's stylesheet stands at the end of `body`. Panels add their art to `head` in the same layer when they open, and the later sheet wins.

## Blur behind glass

Liquid glass blurs the room behind its windows, by 8 to 40 pixels as the clarity slider says. Volt's theme does the same, and its players know it as the look of glass.

The blur has a price. A browser draws it again in each frame in which the room moves. We dragged a room under five open windows, with a software renderer, three rounds in turn. The mean time of a frame was 24.4, 22.8 and 22.5 ms in Standard, 23.1, 22.5 and 27.7 ms in Cyberpunk, 22.8, 34.2 and 22.5 ms in Liquid glass without a blur, and 65.0, 54.9 and 59.3 ms in Liquid glass. A graphics card does this work much faster, but we have not measured one.

Only players who choose Liquid glass pay this price. Standard and Cyberpunk blur nothing.

## Sizes

A theme may write radii and text sizes as numbers, because it sets the tokens themselves. The check of decision 0189 therefore skips the folder `themes`.

## Rejected

- Volt's own themes. They are 790 KB of CSS that selects its elements one by one.
- A second set of colours for every window in the client. Every player would download it.
